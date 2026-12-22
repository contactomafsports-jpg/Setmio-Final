import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Laptop,
  Moon,
  Pencil,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Sun,
} from 'lucide-react';
import { HomeContent } from '../../content/home';
import { PublicLanguageCode } from '../../lib/publicEsAr';
import { formatSpanishDateTime } from './hqData';
import {
  HOME_CMS_LANGUAGE_OPTIONS,
  HomeCmsHistoryAction,
  HomeCmsHistoryEntry,
  HomeCmsState,
  getHomeContentForMode,
  getHomeLanguageName,
  getHomeLanguageShortCode,
  getLanguageBadgeState,
  isRtlLanguage,
  isSafeHeroMediaUrl,
} from './homeCmsStore';
import {
  HQ_BADGE_NEUTRAL,
  HQ_BADGE_SUCCESS,
  HQ_BADGE_WARNING,
  HQ_BTN_PRIMARY,
  HQ_BTN_SECONDARY,
  HQ_CARD_CLASS,
  HQ_DIVIDER_LIST_CLASS,
  HqCollapsibleTitle,
  useHqScrollReset,
} from './HqUI';

/* ============================================================================
   LANGUAGE SELECTOR STRIP (Readable in Light & Dark modes, scrollable on mobile)
   ============================================================================ */

export const HomeCmsLanguageStrip: React.FC<{
  cmsState: HomeCmsState;
  selectedLanguage: PublicLanguageCode;
  onSelect: (lang: PublicLanguageCode) => void;
  showLegend?: boolean;
}> = ({ cmsState, selectedLanguage, onSelect, showLegend = true }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
          <Globe className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400" />
          <span>Idioma de la web pública</span>
        </div>
        {showLegend && (
          <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Borrador
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Editado
            </span>
          </div>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label="Seleccionar idioma de la web pública"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1"
      >
        {HOME_CMS_LANGUAGE_OPTIONS.map((lang) => {
          const active = selectedLanguage === lang.code;
          const badgeState = getLanguageBadgeState(cmsState, lang.code);
          return (
            <button
              key={lang.code}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(lang.code)}
              className={`min-h-[40px] px-3 py-1.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer active:scale-[0.98] ${
                active
                  ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D] dark:border-[#64748B] dark:text-[#FFFFFF] shadow-2xs'
                  : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
              }`}
            >
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  active
                    ? 'bg-white/15 text-[#FFFFFF]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                }`}
              >
                {getHomeLanguageShortCode(lang.code)}
              </span>
              <span className={active ? 'text-[#FFFFFF]' : 'text-[#0B1A2D] dark:text-slate-200'}>
                {lang.name.replace(' (Árabe)', '')}
              </span>
              {badgeState === 'draft' && (
                <span
                  aria-label="Cambios en borrador"
                  className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                />
              )}
              {badgeState === 'custom' && (
                <span
                  aria-label="Idioma editado"
                  className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   HERO MEDIA & COPY PREVIEW CARD (Graceful fallback when video is empty/broken)
   ============================================================================ */

export const HomeHeroPreviewCard: React.FC<{
  content: HomeContent;
  language: PublicLanguageCode;
  compact?: boolean;
  darkSurface?: boolean;
}> = ({ content, language, compact = false, darkSurface = true }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const safeImageUrl = isSafeHeroMediaUrl(content.hero.imageUrl)
    ? content.hero.imageUrl.trim()
    : '/media/hero.jpg';
  const rawVideoUrl = (content.hero.videoUrl || '').trim();
  const hasSafeVideo = isSafeHeroMediaUrl(rawVideoUrl);
  const showVideo = hasSafeVideo && !videoFailed;
  const focalPoint = (content.hero.focalPoint || '50% 50%').trim();
  const rtl = isRtlLanguage(language);

  useEffect(() => {
    setImgFailed(false);
  }, [safeImageUrl]);

  useEffect(() => {
    setVideoFailed(false);
  }, [rawVideoUrl]);

  const mediaStatus = !rawVideoUrl
    ? {
        label: 'Sin vídeo · Imagen de portada',
        tone: 'neutral' as const,
        icon: ImageIcon,
      }
    : videoFailed || !hasSafeVideo
      ? {
          label: 'Vídeo no disponible · Mostrando imagen',
          tone: 'warning' as const,
          icon: AlertTriangle,
        }
      : {
          label: 'Vídeo de portada activo',
          tone: 'success' as const,
          icon: Film,
        };

  const StatusIcon = mediaStatus.icon;
  void darkSurface;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`relative w-full ${
        compact ? 'min-h-[210px] sm:min-h-[240px]' : 'min-h-[290px] sm:min-h-[340px]'
      } rounded-[18px] overflow-hidden bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col justify-end text-white`}
    >
      {/* Background image (always mounted as poster/fallback when video is missing or fails) */}
      {!imgFailed ? (
        <img
          src={safeImageUrl}
          alt={content.hero.imageAlt || content.hero.title}
          onError={() => setImgFailed(true)}
          style={{ objectPosition: focalPoint }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#1A314D_0%,#0B1A2D_58%,#071220_100%)]"
        />
      )}

      {/* Optional muted looping video layer */}
      {showVideo && (
        <video
          key={rawVideoUrl}
          src={rawVideoUrl}
          poster={imgFailed ? undefined : safeImageUrl}
          muted
          loop
          playsInline
          autoPlay
          onError={() => setVideoFailed(true)}
          style={{ objectPosition: focalPoint }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Contrast veil */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,45,0.45)_0%,rgba(11,26,45,0.35)_38%,rgba(11,26,45,0.92)_100%)]"
      />

      {/* Top status badges */}
      <div className="absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 z-10">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B1A2D]/80 backdrop-blur-xs border border-white/15 text-[11px] font-bold text-white">
          <StatusIcon
            className={`w-3.5 h-3.5 shrink-0 ${
              mediaStatus.tone === 'success'
                ? 'text-[#B7F229]'
                : mediaStatus.tone === 'warning'
                  ? 'text-amber-300'
                  : 'text-slate-200'
            }`}
          />
          <span>{mediaStatus.label}</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B1A2D]/80 backdrop-blur-xs border border-white/15 text-[10.5px] font-bold text-white">
          {getHomeLanguageName(language)}
        </span>
      </div>

      {/* Hero text overlay */}
      <div className="relative z-10 p-4 sm:p-6 space-y-2.5 max-w-2xl">
        {imgFailed && !showVideo && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-300/35 text-amber-100 text-[11px] font-semibold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Imagen no disponible · Usando fondo Setmio</span>
          </div>
        )}
        <h3
          className={`${
            compact ? 'text-[20px] sm:text-[24px]' : 'text-[24px] sm:text-[32px]'
          } leading-[1.12] font-extrabold tracking-tight text-white break-words`}
        >
          {content.hero.title}
        </h3>
        <p className="text-[12.5px] sm:text-[13.5px] text-slate-200 leading-relaxed line-clamp-3">
          {content.hero.subtitle}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="min-h-[34px] px-4 py-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-xs font-extrabold inline-flex items-center">
            {content.hero.primaryCta}
          </span>
          <span className="min-h-[34px] px-4 py-1.5 rounded-full bg-white/12 border border-white/25 text-white text-xs font-bold inline-flex items-center">
            {content.hero.secondaryCta}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   HISTORY ACTION BADGE HELPER
   ============================================================================ */

export function getHistoryActionBadge(action: HomeCmsHistoryAction): {
  label: string;
  className: string;
  icon: React.FC<{ className?: string }>;
} {
  switch (action) {
    case 'published':
      return { label: 'Publicado', className: HQ_BADGE_SUCCESS, icon: CheckCircle2 };
    case 'media_updated':
      return { label: 'Portada', className: HQ_BADGE_WARNING, icon: Film };
    case 'restored':
      return { label: 'Restaurado', className: HQ_BADGE_NEUTRAL, icon: RotateCcw };
    case 'draft_saved':
    default:
      return { label: 'Borrador', className: HQ_BADGE_WARNING, icon: Save };
  }
}

export const HomeCmsHistoryRow: React.FC<{ entry: HomeCmsHistoryEntry }> = ({ entry }) => {
  const badge = getHistoryActionBadge(entry.action);
  const Icon = badge.icon;
  return (
    <div className="px-4 py-3.5 flex items-start gap-3">
      <div
        aria-hidden="true"
        className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0 mt-0.5"
      >
        <Icon className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
            {entry.summary}
          </span>
          <span className={badge.className}>{badge.label}</span>
          <span className={HQ_BADGE_NEUTRAL}>{entry.languageName}</span>
        </div>
        <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed break-words">
          {entry.details}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatSpanishDateTime(entry.timestamp)}
          </span>
          <span>Versión v{entry.version}</span>
          <span className="break-words">{entry.actor}</span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   DEDICATED PREVIEW PAGE (/superadmin/inicio/vista-previa)
   ============================================================================ */

export const HomeCmsPreviewPage: React.FC<{
  cmsState: HomeCmsState;
  language: PublicLanguageCode;
  onLanguageChange: (lang: PublicLanguageCode) => void;
  onBack: () => void;
  onEdit: () => void;
  onPublishDraft: () => void;
  onOpenPublicWeb: () => void;
}> = ({
  cmsState,
  language,
  onLanguageChange,
  onBack,
  onEdit,
  onPublishDraft,
  onOpenPublicWeb,
}) => {
  useHqScrollReset(`home-preview-${language}`);
  const hasDraft = cmsState.meta.status === 'draft';
  const [sourceMode, setSourceMode] = useState<'draft' | 'published'>(
    hasDraft ? 'draft' : 'published'
  );
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    if (!hasDraft && sourceMode === 'draft') {
      setSourceMode('published');
    }
  }, [hasDraft, sourceMode]);

  const effectiveContent = getHomeContentForMode(cmsState, language, sourceMode);
  const channels = effectiveContent.platformSection.aiAgent.channels || [];
  const activeChannels = channels.filter((c) => c.enabled);
  const rtl = isRtlLanguage(language);
  const isDarkPreview = previewTheme === 'dark';

  const frameSurface = isDarkPreview ? 'bg-[#0B1A2D] text-white' : 'bg-[#F5F7F8] text-[#0B1A2D]';
  const cardSurface = isDarkPreview
    ? 'bg-[#0E2239] border-[#1A314D] text-white'
    : 'bg-white border-[#E5E7EB] text-[#0B1A2D]';
  const mutedText = isDarkPreview ? 'text-slate-300' : 'text-[#64748B]';

  return (
    <div className="space-y-5 pb-12 max-w-5xl mx-auto">
      <HqCollapsibleTitle
        eyebrow="CMS · Web pública Setmio"
        title="Vista previa de Inicio"
        onBack={onBack}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onOpenPublicWeb} className={HQ_BTN_SECONDARY}>
              <ExternalLink className="w-4 h-4" />
              <span>Abrir web</span>
            </button>
            {hasDraft ? (
              <button type="button" onClick={onPublishDraft} className={HQ_BTN_PRIMARY}>
                <Send className="w-4 h-4" />
                <span>Publicar cambios</span>
              </button>
            ) : (
              <button type="button" onClick={onEdit} className={HQ_BTN_PRIMARY}>
                <Pencil className="w-4 h-4" />
                <span>Editar</span>
              </button>
            )}
          </div>
        }
      />

      {/* Preview Controls */}
      <div className={`${HQ_CARD_CLASS} p-4 space-y-4 shadow-2xs`}>
        <HomeCmsLanguageStrip
          cmsState={cmsState}
          selectedLanguage={language}
          onSelect={onLanguageChange}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Device switcher */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                  device === 'mobile'
                    ? 'bg-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Móvil</span>
              </button>
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                  device === 'desktop'
                    ? 'bg-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>Escritorio</span>
              </button>
            </div>

            {/* Theme switcher */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setPreviewTheme('light')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                  previewTheme === 'light'
                    ? 'bg-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Claro</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTheme('dark')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                  previewTheme === 'dark'
                    ? 'bg-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Oscuro</span>
              </button>
            </div>
          </div>

          {hasDraft && (
            <div className="inline-flex items-center p-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setSourceMode('draft')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-bold cursor-pointer transition ${
                  sourceMode === 'draft'
                    ? 'bg-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                Borrador
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('published')}
                className={`min-h-[34px] px-3 rounded-full text-xs font-bold cursor-pointer transition ${
                  sourceMode === 'published'
                    ? 'bg-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                Publicado (v{cmsState.meta.version})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex justify-center">
        <div
          dir={rtl ? 'rtl' : 'ltr'}
          className={`w-full ${
            device === 'mobile' ? 'max-w-[400px]' : 'max-w-full'
          } rounded-[24px] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden shadow-lg transition-all duration-200 ${frameSurface}`}
        >
          {/* Mini fake public top bar */}
          <div
            className={`px-4 py-3 flex items-center justify-between border-b ${
              isDarkPreview ? 'bg-[#071220] border-[#1A314D]' : 'bg-white border-[#E5E7EB]'
            }`}
          >
            <span className="font-extrabold tracking-tight text-sm">Setmio</span>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cardSurface}`}>
                {getHomeLanguageShortCode(language)}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold">
                {effectiveContent.hero.primaryCta}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-5">
            {/* Hero */}
            <HomeHeroPreviewCard
              content={effectiveContent}
              language={language}
              compact={device === 'mobile'}
              darkSurface={isDarkPreview}
            />

            {/* Split Cards: Pro & Player */}
            <div
              className={`grid gap-3 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}
            >
              {[effectiveContent.splitCards.pro, effectiveContent.splitCards.player].map(
                (card, idx) => (
                  <div
                    key={idx}
                    className={`rounded-[18px] border p-4 space-y-2 ${cardSurface}`}
                  >
                    <div className="text-base font-extrabold">
                      <span>{card.prefix} </span>
                      <span className={isDarkPreview ? 'text-[#B7F229]' : 'text-[#4D7C0F]'}>
                        {card.highlight}
                      </span>
                    </div>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>{card.subtitle}</p>
                    <span className="inline-flex text-xs font-bold underline underline-offset-4">
                      {card.ctaLabel}
                    </span>
                  </div>
                )
              )}
            </div>

            {/* Platform */}
            <div className={`rounded-[18px] border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
              <div className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                {effectiveContent.platformSection.eyebrow}
              </div>
              <h4 className="text-base sm:text-lg font-extrabold leading-snug">
                {effectiveContent.platformSection.title}
              </h4>
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                {effectiveContent.platformSection.subtitle}
              </p>

              <div className={`grid gap-2.5 pt-1 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {[
                  effectiveContent.platformSection.whiteLabel,
                  effectiveContent.platformSection.publicWeb,
                  effectiveContent.platformSection.aiAgentCard,
                  effectiveContent.platformSection.appCard,
                ].map((blk, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-[14px] border space-y-1 ${
                      isDarkPreview ? 'bg-[#071220] border-[#1A314D]' : 'bg-[#F5F7F8] border-[#E5E7EB]'
                    }`}
                  >
                    <div className="text-xs font-bold">{blk.title}</div>
                    <p className={`text-[11px] leading-relaxed ${mutedText}`}>{blk.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Agent */}
            <div className={`rounded-[18px] border p-4 space-y-3 ${cardSurface}`}>
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#8B5CF6]" />
                <span className="text-sm font-extrabold">
                  {effectiveContent.platformSection.aiAgent.title}
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                {effectiveContent.platformSection.aiAgent.subtitle}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeChannels.map((ch) => (
                  <span
                    key={ch.id}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${
                      isDarkPreview ? 'bg-[#071220] border-[#1A314D] text-slate-200' : 'bg-[#F5F7F8] border-[#E5E7EB] text-[#0B1A2D]'
                    }`}
                  >
                    {ch.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Pro & Player summary */}
            <div className={`grid gap-3 ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div className={`rounded-[18px] border p-4 space-y-2 ${cardSurface}`}>
                <div className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                  <Layers className="w-3.5 h-3.5" />
                  <span>{effectiveContent.proSection.rolesTitle}</span>
                </div>
                <div className="text-sm font-extrabold leading-snug">
                  {effectiveContent.proSection.title}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {effectiveContent.proSection.roles.slice(0, 4).map((r) => (
                    <span
                      key={r.id}
                      className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${
                        isDarkPreview ? 'bg-[#071220] border-[#1A314D]' : 'bg-[#F5F7F8] border-[#E5E7EB]'
                      }`}
                    >
                      {r.title}
                    </span>
                  ))}
                  {effectiveContent.proSection.roles.length > 4 && (
                    <span className={`text-[10.5px] font-semibold px-1.5 py-0.5 ${mutedText}`}>
                      +{effectiveContent.proSection.roles.length - 4} más
                    </span>
                  )}
                </div>
              </div>

              <div className={`rounded-[18px] border p-4 space-y-2 ${cardSurface}`}>
                <div className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                  Setmio Player
                </div>
                <div className="text-sm font-extrabold leading-snug">
                  {effectiveContent.playerSection.title}
                </div>
                <p className={`text-xs leading-relaxed line-clamp-3 ${mutedText}`}>
                  {effectiveContent.playerSection.subtitle}
                </p>
                <span className="inline-flex text-xs font-bold underline underline-offset-4">
                  {effectiveContent.playerSection.ctaLabel}
                </span>
              </div>
            </div>

            {/* Closing CTA */}
            <div className="rounded-[18px] bg-[#0B1A2D] text-white p-5 space-y-3 text-center border border-[#1A314D]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#B7F229]">
                {effectiveContent.ctaSection.eyebrow}
              </div>
              <h4 className="text-lg font-extrabold leading-snug">
                {effectiveContent.ctaSection.title}
              </h4>
              <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                {effectiveContent.ctaSection.subtitle}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <span className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-xs font-extrabold inline-flex items-center">
                  {effectiveContent.ctaSection.primaryLabel}
                </span>
                <span className="min-h-[38px] px-4 py-1.5 rounded-full bg-white/10 border border-white/25 text-white text-xs font-bold inline-flex items-center">
                  {effectiveContent.ctaSection.secondaryLabel}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">{effectiveContent.ctaSection.contactEmail}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   DEDICATED HISTORY PAGE (/superadmin/inicio/historial)
   ============================================================================ */

export const HomeCmsHistoryPage: React.FC<{
  cmsState: HomeCmsState;
  onBack: () => void;
  onEdit: () => void;
}> = ({ cmsState, onBack, onEdit }) => {
  useHqScrollReset('home-history');
  const [filter, setFilter] = useState<'all' | HomeCmsHistoryAction>('all');

  const items = cmsState.meta.history.filter((entry) =>
    filter === 'all' ? true : entry.action === filter
  );

  const filterOptions: Array<{ value: 'all' | HomeCmsHistoryAction; label: string }> = [
    { value: 'all', label: 'Todos' },
    { value: 'published', label: 'Publicaciones' },
    { value: 'draft_saved', label: 'Borradores' },
    { value: 'media_updated', label: 'Portada' },
    { value: 'restored', label: 'Restauraciones' },
  ];

  return (
    <div className="space-y-5 pb-12 max-w-4xl mx-auto">
      <HqCollapsibleTitle
        eyebrow="CMS · Web pública Setmio"
        title="Historial de cambios"
        onBack={onBack}
        rightSlot={
          <button type="button" onClick={onEdit} className={HQ_BTN_PRIMARY}>
            <Pencil className="w-4 h-4" />
            <span>Editar Inicio</span>
          </button>
        }
      />

      <div className={`${HQ_CARD_CLASS} p-4 flex flex-wrap items-center justify-between gap-3`}>
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
            <History className="w-4 h-4 text-[#64748B] dark:text-slate-300" />
            <span>Estado actual: Versión v{cmsState.meta.version}</span>
            <span className={cmsState.meta.status === 'draft' ? HQ_BADGE_WARNING : HQ_BADGE_SUCCESS}>
              {cmsState.meta.status === 'draft' ? 'Cambios en borrador' : 'Publicado'}
            </span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Última publicación: {formatSpanishDateTime(cmsState.meta.lastPublishedAt)} ·{' '}
            {cmsState.meta.lastPublishedBy}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filterOptions.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value)}
                className={`min-h-[36px] px-3 py-1 rounded-full border text-xs font-bold cursor-pointer transition ${
                  active
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D] dark:border-[#64748B]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {items.length === 0 ? (
        <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-1.5`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Sin cambios en este filtro
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Prueba con otra categoría o realiza una edición en Editar Inicio.
          </p>
        </div>
      ) : (
        <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Registros de cambios de Inicio">
          {items.map((entry) => (
            <HomeCmsHistoryRow key={entry.id} entry={entry} />
          ))}
        </section>
      )}
    </div>
  );
};
