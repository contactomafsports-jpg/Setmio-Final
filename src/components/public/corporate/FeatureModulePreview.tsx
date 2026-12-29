import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Calendar,
  Check,
  CreditCard,
  Globe,
  GraduationCap,
  MessageCircle,
  Shield,
  ShoppingBag,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { usePublicLanguage } from '../../../context/PublicLanguageContext';
import { getFeaturesCopy } from '../../../locales/corporate';
import { FeatureModuleDetail } from './corporateData';

interface FeatureModulePreviewProps {
  module: FeatureModuleDetail;
  reducedMotion: boolean;
}

const SingleFadeIn: React.FC<{
  children: React.ReactNode;
  reducedMotion: boolean;
  delayMs?: number;
  className?: string;
}> = ({ children, reducedMotion, delayMs = 55, className = '' }) => {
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
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, reducedMotion]);

  const show = reducedMotion || visible;
  const clampedDelay = !reducedMotion && delayMs ? Math.min(delayMs, 180) : 0;

  return (
    <div
      ref={ref}
      style={clampedDelay ? { transitionDelay: `${clampedDelay}ms` } : undefined}
      className={`transition-[opacity,transform] duration-[480ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const FeatureModulePreview: React.FC<FeatureModulePreviewProps> = ({
  module,
  reducedMotion,
}) => {
  const { publicLanguage: language } = usePublicLanguage();
  const copy = getFeaturesCopy(language);
  const p = copy.preview;
  const localizedTitle = copy.modules[module.id]?.title || module.title;

  const renderBody = () => {
    switch (module.id) {
      case 'asistente-ia':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] overflow-hidden flex flex-col">
              <div className="px-4 sm:px-5 py-3.5 bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] text-white flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.14]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#B7F229] text-[#0B1A2D] inline-flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 text-start">
                    <div className="text-xs font-bold text-white truncate">
                      {p.aiClubTitle}
                    </div>
                    <div className="text-[11px] text-slate-300 dark:text-slate-200">
                      {p.aiClubSub}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D] shrink-0">
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.aiWhatsappBadge}</span>
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-[13px] flex-1">
                <div className="flex justify-end">
                  <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-ee-sm bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_18%,#0B1A2D)] dark:border dark:border-white/[0.20] text-white px-4 py-3 space-y-1 shadow-xs text-start">
                    <p className="leading-relaxed">
                      {p.aiUserMsg}
                    </p>
                    <div className="text-[10px] text-slate-300 text-end font-mono">10:22</div>
                  </div>
                </div>

                <SingleFadeIn reducedMotion={reducedMotion} delayMs={55}>
                  <div className="flex items-start gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#0B1A2D] dark:bg-[#B7F229] text-[#B7F229] dark:text-[#0B1A2D] inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </span>
                    <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl rounded-ss-sm bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.22] text-[#0B1A2D] dark:text-white px-4 py-3 space-y-3 shadow-xs text-start">
                      <p className="leading-relaxed text-slate-700 dark:text-slate-100">
                        {p.aiAssistantReplyPre}{' '}
                        <strong className="text-[#0B1A2D] dark:text-white">{p.aiAssistantReplyCourt1}</strong>{' '}
                        {p.aiAssistantReplyAnd}{' '}
                        <strong className="text-[#0B1A2D] dark:text-white">{p.aiAssistantReplyCourt2}</strong>.{' '}
                        {p.aiAssistantReplyPrice}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] px-3 py-1.5 text-[11px] font-bold">
                          <Check className="w-3 h-3 shrink-0" />
                          <span>{p.aiBtnBook}</span>
                        </span>
                        <span className="inline-flex items-center rounded-full border border-slate-300 dark:border-white/25 px-3 py-1.5 text-[11px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                          {p.aiBtnPeak}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-300 font-mono">
                        {p.aiTimestampNote}
                      </div>
                    </div>
                  </div>
                </SingleFadeIn>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 flex flex-col justify-between gap-4 text-xs text-start">
              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300">
                  {p.aiConnectedHeading}
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">{p.aiAvailTitle}</div>
                  <p className="text-slate-600 dark:text-slate-200 leading-relaxed">
                    {p.aiAvailDesc}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">{p.aiHandoffTitle}</div>
                  <p className="text-slate-600 dark:text-slate-200 leading-relaxed">
                    {p.aiHandoffDesc}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.14] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
                <span>{p.aiIdentityLabel}</span>
                <span className="font-mono font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                  clubpadelnorte.es
                </span>
              </div>
            </div>
          </div>
        );

      case 'cuadrante-reservas':
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Calendar className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.gridHeader}</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                {p.gridRateBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {p.gridCourts.map((row, idx) => (
                <SingleFadeIn key={row.court} reducedMotion={reducedMotion} delayMs={idx * 50}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-2.5 h-full text-start">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">{row.court}</div>
                    <div className="space-y-2">
                      {row.slots.map((slot) => (
                        <div
                          key={slot.time}
                          className={`px-3 py-2 rounded-lg flex items-center justify-between gap-2 font-medium ${
                            slot.type === 'free'
                              ? 'bg-[#B7F229] text-[#0B1A2D] font-bold'
                              : slot.type === 'booked'
                              ? 'bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_24%,#0B1A2D)] text-white'
                              : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_20%,#0B1A2D)] border border-slate-200 dark:border-white/[0.24] text-[#0B1A2D] dark:text-slate-100'
                          }`}
                        >
                          <span className="font-mono tabular-nums">{slot.time}</span>
                          <span className="truncate">{slot.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'escuela-academias':
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <GraduationCap className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.schoolHeader}</span>
              </div>
              <span className="rounded-full bg-[#B7F229] text-[#0B1A2D] px-2.5 py-0.5 text-[10px] font-bold">
                {p.schoolBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {p.schoolStudents.map((st, idx) => (
                <SingleFadeIn key={st.name} reducedMotion={reducedMotion} delayMs={idx * 50}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-2 h-full text-start">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0B1A2D] dark:text-white">{st.name}</span>
                      <UserCheck className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    </div>
                    <p className="text-slate-600 dark:text-slate-200 leading-relaxed">{st.note}</p>
                    <span className="inline-block rounded-full bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_22%,#0B1A2D)] border border-slate-200 dark:border-white/[0.24] px-2.5 py-0.5 text-[10px] font-semibold text-[#0B1A2D] dark:text-slate-100">
                      {st.badge}
                    </span>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'torneos-ligas':
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Trophy className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.tournHeader}</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                {p.tournBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {p.tournMatches.map((match, idx) => (
                <SingleFadeIn key={match.court} reducedMotion={reducedMotion} delayMs={idx * 50}>
                  <div className="p-4 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-2.5 text-start">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
                      <span className="font-semibold">{match.court}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {match.score}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {`${match.pairA} vs ${match.pairB}`}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-200">{match.state}</div>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'equipos-convocatorias':
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Shield className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.teamHeader}</span>
              </div>
              <span className="rounded-full bg-[#B7F229] text-[#0B1A2D] px-2.5 py-0.5 text-[10px] font-bold">
                {p.teamBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {p.teamPairs.map((pair, idx) => (
                <SingleFadeIn key={pair.label} reducedMotion={reducedMotion} delayMs={idx * 50}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-1.5 h-full text-start">
                    <div className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {pair.label}
                    </div>
                    <div className="font-semibold text-[#0B1A2D] dark:text-white leading-snug">
                      {pair.players}
                    </div>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'pagos-divididos':
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.payHeader}</span>
              </div>
              <span className="text-[11px] font-mono font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                {p.payBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {p.payRows.map((row, idx) => (
                <SingleFadeIn key={row.player} reducedMotion={reducedMotion} delayMs={idx * 50}>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-2 h-full text-start">
                    <div className="font-bold text-[#0B1A2D] dark:text-white">{row.player}</div>
                    <div className="text-slate-600 dark:text-slate-200 font-mono">{row.method}</div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        row.paid
                          ? 'bg-[#B7F229] text-[#0B1A2D]'
                          : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_22%,#0B1A2D)] border border-slate-300 dark:border-white/[0.24] text-slate-600 dark:text-slate-100'
                      }`}
                    >
                      {row.paid ? row.paidLabel : row.pendingLabel}
                    </span>
                  </div>
                </SingleFadeIn>
              ))}
            </div>
          </div>
        );

      case 'tpv-facturacion':
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <ShoppingBag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.posHeader}</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                {p.posBadge}
              </span>
            </div>
            <SingleFadeIn reducedMotion={reducedMotion} delayMs={55}>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs text-start">
                <div className="md:col-span-8 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] divide-y divide-slate-100 dark:divide-white/[0.12]">
                  {p.posLines.map((line) => (
                    <div key={line.item} className="px-4 py-2.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-[#0B1A2D] dark:text-white">{line.item}</span>
                      <span className="font-mono font-bold text-[#0B1A2D] dark:text-[#B7F229]">{line.price}</span>
                    </div>
                  ))}
                </div>
                <div className="md:col-span-4 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-white/[0.14] dark:border-white/[0.22] p-4 text-white flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-300 dark:text-slate-200">{p.posTotalLabel}</div>
                    <div className="text-xl font-extrabold font-mono text-[#B7F229] mt-0.5">16,00 €</div>
                  </div>
                  <div className="text-[11px] text-slate-200">
                    {p.posNote}
                  </div>
                </div>
              </div>
            </SingleFadeIn>
          </div>
        );

      case 'marca-blanca':
      default:
        return (
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.14] text-xs">
              <div className="flex items-center gap-2 font-bold text-[#0B1A2D] dark:text-white">
                <Globe className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{p.wlHeader}</span>
              </div>
              <span className="rounded-full bg-[#B7F229] text-[#0B1A2D] px-2.5 py-0.5 text-[10px] font-bold">
                {p.wlBadge}
              </span>
            </div>
            <SingleFadeIn reducedMotion={reducedMotion} delayMs={55}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-start">
                <div className="p-4 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-2">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">{p.wlCard1Title}</div>
                  <p className="text-slate-600 dark:text-slate-200 leading-relaxed">
                    {p.wlCard1Desc}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_16%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.22] space-y-2">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">{p.wlCard2Title}</div>
                  <p className="text-slate-600 dark:text-slate-200 leading-relaxed">
                    {p.wlCard2Desc}
                  </p>
                </div>
              </div>
            </SingleFadeIn>
          </div>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-5 sm:p-7 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300">
          {p.exampleLabel}
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
          {localizedTitle}
        </span>
      </div>
      {renderBody()}
    </div>
  );
};

