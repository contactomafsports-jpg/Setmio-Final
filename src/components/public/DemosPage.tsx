import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Globe,
  GraduationCap,
  Layers,
  Smartphone,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import {
  CorporateContainer,
  CorporateCtaBanner,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { getCorporateCommon, getPagesCopy } from '../../locales/corporate';

interface DemosPageProps {
  onOpenRegister?: () => void;
}

type DemoFilter = 'all' | 'business' | 'player_hq';

export const DemosPage: React.FC<DemosPageProps> = ({ onOpenRegister }) => {
  const { switchDemoAccount, setPublicPage, navigateToEntityWeb } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const [activeFilter, setActiveFilter] = useState<DemoFilter>('all');
  const common = getCorporateCommon(language);
  const copy = getPagesCopy(language).demos;
  const viewPublicWebLabel =
    language === 'en'
      ? 'View public website'
      : language === 'pt'
        ? 'Ver site público'
        : language === 'it'
          ? 'Vedi sito pubblico'
          : language === 'ca' || language === 'va'
            ? 'Veure web pública'
            : 'Ver web pública';
  const athleteWhiteLabelVal =
    language === 'en'
      ? 'Official website'
      : language === 'pt'
        ? 'Site oficial'
        : language === 'it'
          ? 'Sito ufficiale'
          : language === 'ca' || language === 'va'
            ? 'Web oficial'
            : 'Web oficial';
  const organizerWhiteLabelVal =
    language === 'en'
      ? 'Official portal'
      : language === 'pt'
        ? 'Portal oficial'
        : language === 'it'
          ? 'Portale ufficiale'
          : language === 'ca' || language === 'va'
            ? 'Portal oficial'
            : 'Portal oficial';

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = copy.pageTitle;
    }
  }, [copy.pageTitle]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleLaunch = (
    demoId: 'club' | 'academy' | 'coach' | 'pro_athlete' | 'organizer' | 'setmio_player',
    subRole?: string
  ) => {
    switchDemoAccount(demoId, subRole);
  };

  const handleRegisterClick = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const filters: { id: DemoFilter; label: string; count: string }[] = [
    { id: 'all', label: copy.filters.all, count: '06' },
    { id: 'business', label: copy.filters.business, count: '05' },
    { id: 'player_hq', label: copy.filters.player, count: '01' },
  ];

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white overflow-x-clip">
      {/* 1. COMPACT SINGLE-LINE BREADCRUMB, HERO & WRAPPED FILTERS */}
      <section className="border-b border-slate-200/80 dark:border-white/[0.10] py-7 sm:py-11">
        <CorporateContainer className="space-y-5 sm:space-y-6">
          <nav
            aria-label={common.breadcrumbs.ariaLabel}
            className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0"
          >
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-white/70 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </button>
            <ChevronRight
              className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/45 shrink-0 rtl:rotate-180"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {copy.breadcrumbCurrent}
            </span>
          </nav>

          <div className="max-w-3xl space-y-3 animate-float-in">
            <CorporateEyebrow accent="lime">
              {copy.eyebrow}
            </CorporateEyebrow>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {copy.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={copy.filterAria}
            className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-1"
          >
            {filters.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                      : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-white/[0.15] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/55 hover:text-[#0B1A2D] dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      active
                        ? 'text-[#B7F229] dark:text-[#0B1A2D]/80'
                        : 'text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </CorporateContainer>
      </section>

      {/* 2. UNIFIED 6 DEMO PROFILES GRID */}
      <section className="py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-slate-200/80 dark:border-white/[0.12]">
        <CorporateContainer className="space-y-8">
          <div
            key={activeFilter}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch animate-float-in"
          >
            {/* CLUB */}
            {(activeFilter === 'all' || activeFilter === 'business') && (
              <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] active:border-[#0B1A2D]/55 dark:active:border-[#B7F229]/75 active:bg-slate-50/90 dark:active:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] motion-reduce:transition-none p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-end">
                      {copy.cards.club.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {copy.cards.club.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {copy.cards.club.desc}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.entryLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.club.person}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.setmioLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.club.setmioRoles}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.whiteLabelClubLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.club.whiteLabelRoles}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunch('club', 'admin')}
                  data-demo-card-cta="true"
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 active:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-[background-color,filter,border-color] duration-150 motion-reduce:transition-none cursor-pointer"
                >
                  <span>{copy.cards.club.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                </button>
              </article>
            )}

            {/* ACADEMIA / ESCUELA */}
            {(activeFilter === 'all' || activeFilter === 'business') && (
              <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] active:border-[#0B1A2D]/55 dark:active:border-[#B7F229]/75 active:bg-slate-50/90 dark:active:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] motion-reduce:transition-none p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-end">
                      {copy.cards.academy.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {copy.cards.academy.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {copy.cards.academy.desc}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.entryLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.academy.person}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.setmioLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.academy.setmioRoles}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.whiteLabelLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.academy.whiteLabelRoles}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunch('academy', 'admin')}
                  data-demo-card-cta="true"
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 active:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-[background-color,filter,border-color] duration-150 motion-reduce:transition-none cursor-pointer"
                >
                  <span>{copy.cards.academy.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                </button>
              </article>
            )}

            {/* PROFESOR INDEPENDIENTE */}
            {(activeFilter === 'all' || activeFilter === 'business') && (
              <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] active:border-[#0B1A2D]/55 dark:active:border-[#B7F229]/75 active:bg-slate-50/90 dark:active:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] motion-reduce:transition-none p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-end">
                      {copy.cards.coach.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {copy.cards.coach.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {copy.cards.coach.desc}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.entryLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.coach.person}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.setmioLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.coach.setmioRoles}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.whiteLabelLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.coach.whiteLabelRoles}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunch('coach', 'coach')}
                  data-demo-card-cta="true"
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 active:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-[background-color,filter,border-color] duration-150 motion-reduce:transition-none cursor-pointer"
                >
                  <span>{copy.cards.coach.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                </button>
              </article>
            )}

            {/* ATLETA PROFESIONAL */}
            {(activeFilter === 'all' || activeFilter === 'business') && (
              <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] active:border-[#0B1A2D]/55 dark:active:border-[#B7F229]/75 active:bg-slate-50/90 dark:active:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] motion-reduce:transition-none p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-end">
                      {copy.cards.proAthlete.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {copy.cards.proAthlete.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {copy.cards.proAthlete.desc}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.entryLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.proAthlete.person}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.setmioLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.proAthlete.setmioRoles}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.whiteLabelLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {athleteWhiteLabelVal}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.circuitLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.proAthlete.circuitVal}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleLaunch('pro_athlete')}
                    data-demo-card-cta="true"
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 active:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-[background-color,filter,border-color] duration-150 motion-reduce:transition-none cursor-pointer"
                  >
                    <span>{copy.cards.proAthlete.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                  </button>
                  <a
                    href="/p/martinsanchez"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToEntityWeb('martinsanchez');
                    }}
                    data-demo-card-cta="true"
                    className="w-full min-h-[40px] py-2 px-4 rounded-full border border-slate-300/90 dark:border-white/[0.18] bg-transparent hover:bg-slate-100 dark:hover:bg-white/[0.08] active:bg-slate-200/70 dark:active:bg-white/[0.12] text-[#0B1A2D] dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition-[background-color,border-color,color] duration-150 motion-reduce:transition-none"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>{viewPublicWebLabel}</span>
                  </a>
                </div>
              </article>
            )}

            {/* ORGANIZADOR DE EVENTOS */}
            {(activeFilter === 'all' || activeFilter === 'business') && (
              <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] active:border-[#0B1A2D]/55 dark:active:border-[#B7F229]/75 active:bg-slate-50/90 dark:active:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] motion-reduce:transition-none p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-end">
                      {copy.cards.organizer.tag}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {copy.cards.organizer.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {copy.cards.organizer.desc}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.entryLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.organizer.person}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.setmioLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.organizer.setmioRoles}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.whiteLabelLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {organizerWhiteLabelVal}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.scopeLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.organizer.scopeVal}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleLaunch('organizer')}
                    data-demo-card-cta="true"
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 active:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-[background-color,filter,border-color] duration-150 motion-reduce:transition-none cursor-pointer"
                  >
                    <span>{copy.cards.organizer.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                  </button>
                  <a
                    href="/p/circuitogalegopadel"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToEntityWeb('circuitogalegopadel');
                    }}
                    data-demo-card-cta="true"
                    className="w-full min-h-[40px] py-2 px-4 rounded-full border border-slate-300/90 dark:border-white/[0.18] bg-transparent hover:bg-slate-100 dark:hover:bg-white/[0.08] active:bg-slate-200/70 dark:active:bg-white/[0.12] text-[#0B1A2D] dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition-[background-color,border-color,color] duration-150 motion-reduce:transition-none"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>{viewPublicWebLabel}</span>
                  </a>
                </div>
              </article>
            )}

            {/* SETMIO PLAYER */}
            {(activeFilter === 'all' || activeFilter === 'player_hq') && (
              <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] active:border-[#0B1A2D]/55 dark:active:border-[#B7F229]/75 active:bg-slate-50/90 dark:active:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] motion-reduce:transition-none p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-white/[0.12] text-[#B7F229] flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 text-end">
                      <Smartphone className="w-3 h-3 text-[#8B5CF6] dark:text-[#8B5CF6] shrink-0" />
                      <span>{copy.cards.player.tag}</span>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                      {copy.cards.player.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {copy.cards.player.desc}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.entryLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.player.person}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.playerAppLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.player.appVal}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">{copy.envLabel}</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-end min-w-0">
                        {copy.cards.player.envVal}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunch('setmio_player')}
                  data-demo-card-cta="true"
                  className="w-full min-h-[42px] py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 active:brightness-95 text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-[background-color,filter,border-color] duration-150 motion-reduce:transition-none cursor-pointer"
                >
                  <span>{copy.cards.player.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                </button>
              </article>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-4 sm:p-5 flex items-start sm:items-center gap-3 text-xs text-slate-600 dark:text-slate-200">
            <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              {copy.footerNote}
            </span>
          </div>
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER */}
      <section className="py-14 sm:py-18">
        <CorporateContainer>
          <CorporateCtaBanner
            eyebrow={copy.ctaBanner.eyebrow}
            title={copy.ctaBanner.title}
            subtitle={copy.ctaBanner.subtitle}
            primaryLabel={common.nav.register}
            onPrimary={handleRegisterClick}
            secondaryLabel={copy.ctaBanner.secondaryLabel}
            onSecondary={() => navigate('/precios', 'pricing')}
          />
        </CorporateContainer>
      </section>
    </div>
  );
};

export default DemosPage;
