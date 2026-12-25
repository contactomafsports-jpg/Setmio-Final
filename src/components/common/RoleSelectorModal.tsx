import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import {
  X,
  Building2,
  Globe,
  GraduationCap,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Trophy,
  Users,
  Layers,
} from 'lucide-react';
import { getCorporateCommon, getPagesCopy } from '../../locales/corporate';

interface RoleSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSelectorModal: React.FC<RoleSelectorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { switchDemoAccount, navigateToEntityWeb } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const [activeFilter, setActiveFilter] = useState<'all' | 'business' | 'player_hq'>('all');

  if (!isOpen) return null;

  const modal = getCorporateCommon(language).roleModal;
  const demosCopy = getPagesCopy(language).demos;
  const coachOwnSub = demosCopy.cards.coach.ownSub;
  const whiteLabelLabel = demosCopy.whiteLabelLabel;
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

  const handleLaunch = (
    demoId: 'club' | 'academy' | 'coach' | 'pro_athlete' | 'organizer' | 'setmio_player',
    subRole?: string
  ) => {
    switchDemoAccount(demoId, subRole);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#071220]/80 backdrop-blur-xs">
      <div
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:max-w-5xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border-0 sm:border sm:border-slate-200/90 sm:dark:border-white/[0.18] sm:dark:shadow-[0_24px_60px_rgba(3,9,20,0.72)] rounded-none sm:rounded-2xl px-4 py-5 sm:p-8 space-y-6 overflow-y-auto overscroll-contain text-[#0B1A2D] dark:text-white animate-float-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-modal-title"
      >
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center absolute top-4 end-4 sm:top-5 sm:end-5 p-2 rounded-xl text-slate-400 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.10] transition-colors cursor-pointer"
          aria-label={modal.closeAria}
          title={modal.closeAria}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-2 pe-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-200">
            <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
            <span>{modal.eyebrow}</span>
          </div>
          <h2
            id="role-modal-title"
            className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-display"
          >
            {modal.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 max-w-2xl leading-relaxed">
            {modal.subtitle}
          </p>
        </div>

        {/* Wrapped Category Filters */}
        <div
          role="tablist"
          aria-label={modal.filterAria}
          className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-slate-200/80 dark:border-white/[0.14] pb-3.5"
        >
          {[
            { id: 'all', label: modal.filterAll },
            { id: 'business', label: modal.filterBusiness },
            { id: 'player_hq', label: modal.filterPlayer },
          ].map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                  active
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        <div key={activeFilter} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-float-in">
          {(activeFilter === 'all' || activeFilter === 'business') && (
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 dark:shadow-[0_8px_22px_rgba(3,9,20,0.34)] p-5 flex flex-col justify-between space-y-4 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 truncate">
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] me-1">01</span>
                    · {modal.cards.club.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                    {modal.cards.club.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 leading-relaxed">
                    {modal.cards.club.desc}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/[0.15] grid grid-cols-2 gap-1.5">
                  {[
                    { role: 'admin', label: modal.cards.club.roles.admin, sub: 'Setmio' },
                    { role: 'player', label: modal.cards.club.roles.player, sub: 'Marca Blanca' },
                    { role: 'coach', label: modal.cards.club.roles.coach, sub: 'Setmio' },
                    { role: 'reception', label: modal.cards.club.roles.reception, sub: 'Setmio' },
                  ].map((r) => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => handleLaunch('club', r.role)}
                      className="px-2.5 py-1.5 rounded-lg text-start bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors cursor-pointer min-w-0"
                    >
                      <div className="text-[11px] font-bold text-[#0B1A2D] dark:text-white truncate">{r.label}</div>
                      <div className="text-[9px] font-mono text-slate-500 dark:text-slate-300 truncate">{r.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleLaunch('club', 'admin')}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{modal.cards.club.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          )}

          {(activeFilter === 'all' || activeFilter === 'business') && (
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 dark:shadow-[0_8px_22px_rgba(3,9,20,0.34)] p-5 flex flex-col justify-between space-y-4 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 truncate">
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] me-1">02</span>
                    · {modal.cards.academy.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                    {modal.cards.academy.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 leading-relaxed">
                    {modal.cards.academy.desc}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/[0.15] grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleLaunch('academy', 'admin')}
                    className="px-2.5 py-1.5 rounded-lg text-start bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors cursor-pointer min-w-0"
                  >
                    <div className="text-[11px] font-bold text-[#0B1A2D] dark:text-white truncate">{modal.cards.academy.adminRole}</div>
                    <div className="text-[9px] font-mono text-slate-500 dark:text-slate-300 truncate">Setmio</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunch('academy', 'student')}
                    className="px-2.5 py-1.5 rounded-lg text-start bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors cursor-pointer min-w-0"
                  >
                    <div className="text-[11px] font-bold text-[#0B1A2D] dark:text-white truncate">{modal.cards.academy.studentRole}</div>
                    <div className="text-[9px] font-mono text-slate-500 dark:text-slate-300 truncate">Marca Blanca</div>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleLaunch('academy', 'admin')}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{modal.cards.academy.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          )}

          {(activeFilter === 'all' || activeFilter === 'business') && (
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 dark:shadow-[0_8px_22px_rgba(3,9,20,0.34)] p-5 flex flex-col justify-between space-y-4 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 truncate">
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] me-1">03</span>
                    · {modal.cards.coach.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                    {modal.cards.coach.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 leading-relaxed">
                    {modal.cards.coach.desc}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/[0.15] grid grid-cols-3 gap-1">
                  {[
                    { role: 'coach', label: modal.cards.coach.panelRole, sub: 'Setmio Pro' },
                    { role: 'player', label: modal.cards.coach.playerRole, sub: coachOwnSub },
                    { role: 'student', label: modal.cards.coach.studentRole, sub: 'Marca Blanca' },
                  ].map((r) => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => handleLaunch('coach', r.role)}
                      className="px-2 py-1.5 rounded-lg text-start bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors cursor-pointer min-w-0"
                    >
                      <div className="text-[10px] font-bold text-[#0B1A2D] dark:text-white truncate">{r.label}</div>
                      <div className="text-[8px] font-mono text-slate-500 dark:text-slate-300 truncate">{r.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleLaunch('coach', 'coach')}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{modal.cards.coach.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          )}

          {(activeFilter === 'all' || activeFilter === 'business') && (
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 dark:shadow-[0_8px_22px_rgba(3,9,20,0.34)] p-5 flex flex-col justify-between space-y-4 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 truncate">
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] me-1">04</span>
                    · {modal.cards.proAthlete.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                    {modal.cards.proAthlete.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 leading-relaxed">
                    {modal.cards.proAthlete.desc}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">{modal.environment}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-end">Atleta Pro Setmio</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">{whiteLabelLabel}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-end">{athleteWhiteLabelVal}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">{modal.circuit}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-end">Premier Padel / FIP</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleLaunch('pro_athlete')}
                  className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{modal.cards.proAthlete.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
                <a
                  href="/p/martinsanchez"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToEntityWeb('martinsanchez');
                    onClose();
                  }}
                  className="w-full min-h-[38px] py-1.5 px-3 rounded-xl border border-slate-300/90 dark:border-white/[0.18] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-[#0B1A2D] dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>{viewPublicWebLabel}</span>
                </a>
              </div>
            </div>
          )}

          {(activeFilter === 'all' || activeFilter === 'business') && (
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 dark:shadow-[0_8px_22px_rgba(3,9,20,0.34)] p-5 flex flex-col justify-between space-y-4 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 truncate">
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] me-1">05</span>
                    · {modal.cards.organizer.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                    {modal.cards.organizer.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 leading-relaxed">
                    {modal.cards.organizer.desc}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">{modal.environment}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-end">Organizador de Eventos</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">{whiteLabelLabel}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-end">{organizerWhiteLabelVal}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">{modal.scope}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-end">{modal.cards.organizer.scopeVal}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleLaunch('organizer')}
                  className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{modal.cards.organizer.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
                <a
                  href="/p/circuitogalegopadel"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToEntityWeb('circuitogalegopadel');
                    onClose();
                  }}
                  className="w-full min-h-[38px] py-1.5 px-3 rounded-xl border border-slate-300/90 dark:border-white/[0.18] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-[#0B1A2D] dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>{viewPublicWebLabel}</span>
                </a>
              </div>
            </div>
          )}

          {(activeFilter === 'all' || activeFilter === 'player_hq') && (
            <div className="rounded-2xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 dark:shadow-[0_8px_22px_rgba(3,9,20,0.34)] p-5 flex flex-col justify-between space-y-4 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-300 truncate">
                    <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229] me-0.5">06</span>
                    <Sparkles className="w-3 h-3 text-[#8B5CF6] dark:text-[#A78BFA] shrink-0" />
                    <span>{modal.cards.player.tag}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                    {modal.cards.player.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 leading-relaxed">
                    {modal.cards.player.desc}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>{modal.environment}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white">{modal.cards.player.envVal}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>{modal.linkLabel}</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white">{modal.cards.player.linkVal}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleLaunch('setmio_player')}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{modal.cards.player.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>

        {/* Footer info note */}
        <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.18] text-xs text-slate-600 dark:text-slate-200 flex items-start sm:items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            {modal.footerNote}
          </span>
        </div>
      </div>
    </div>
  );
};
