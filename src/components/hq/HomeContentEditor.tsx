import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_HOME_CONTENT,
  HomeContent,
} from '../../content/home';
import { PublicLanguageCode } from '../../lib/publicEsAr';
import {
  AlertTriangle,
  Bot,
  ChevronDown,
  Eye,
  Film,
  Image as ImageIcon,
  Laptop,
  Layers,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { HeroMediaManager } from './HeroMediaManager';
import {
  HomeCmsState,
  getHomeContentForMode,
  getHomeLanguageName,
  getLanguageBadgeState,
  isRtlLanguage,
  loadHomeCmsState,
  publishHomeCms,
  saveHomeCmsDraft,
} from './homeCmsStore';
import { HomeCmsLanguageStrip, HomeHeroPreviewCard } from './HomeCmsViews';
import {
  HQ_BADGE_NEUTRAL,
  HQ_BADGE_SUCCESS,
  HQ_BADGE_WARNING,
  HQ_FORM_LABEL_CLASS,
  HQ_FORM_SECTION_CLASS,
  HQ_INPUT_CLASS,
  HqSwitchRow,
} from './HqUI';

interface HomeContentEditorProps {
  selectedLanguage?: PublicLanguageCode;
  onLanguageChange?: (lang: PublicLanguageCode) => void;
  cmsState?: HomeCmsState;
  actorEmail?: string;
  onStateChange?: (next: HomeCmsState) => void;
  onSaved?: (title: string, description: string, type?: 'success' | 'info' | 'warning') => void;
  onDraftSaved?: (title: string, description: string, lang: PublicLanguageCode) => void;
  onRestoreLanguage?: (lang: PublicLanguageCode) => void;
  onPreviewHome?: () => void;
  formId?: string;
  draftTriggerRef?: React.MutableRefObject<(() => void) | null>;
  hideToolbar?: boolean;
}

async function readImageFileAsOptimizedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.onload = () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : '';
      if (!rawResult || file.type === 'image/svg+xml' || file.size <= 350_000) {
        resolve(rawResult);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 1600;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.round(img.width * scale);
        const targetHeight = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawResult);
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(rawResult);
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}

const FOCAL_PRESETS = [
  { label: 'Centro', value: '50% 50%' },
  { label: 'Arriba', value: '50% 25%' },
  { label: 'Abajo', value: '50% 75%' },
  { label: 'Izquierda', value: '28% 50%' },
  { label: 'Derecha', value: '72% 50%' },
];

export const HomeContentEditor: React.FC<HomeContentEditorProps> = ({
  selectedLanguage,
  onLanguageChange,
  cmsState: externalState,
  actorEmail = 'contactomafsports@gmail.com',
  onStateChange,
  onSaved,
  onDraftSaved,
  onRestoreLanguage,
  onPreviewHome,
  formId,
  draftTriggerRef,
  hideToolbar = false,
}) => {
  const [internalState, setInternalState] = useState<HomeCmsState>(() => loadHomeCmsState());
  const cmsState = externalState || internalState;

  const [internalLang, setInternalLang] = useState<PublicLanguageCode>('es');
  const activeLang = selectedLanguage || internalLang;

  const [draft, setDraft] = useState<HomeContent>(() =>
    getHomeContentForMode(cmsState, activeLang, 'draft')
  );
  const [uploadNotice, setUploadNotice] = useState<string>('');
  const [videoRemovedNote, setVideoRemovedNote] = useState<boolean>(false);
  const [mediaDirty, setMediaDirty] = useState<boolean>(false);
  const lastLoadedKeyRef = useRef<string>(`${activeLang}|${cmsState.meta.version}|${cmsState.meta.draftUpdatedAt || ''}`);

  useEffect(() => {
    const key = `${activeLang}|${cmsState.meta.version}|${cmsState.meta.draftUpdatedAt || ''}`;
    if (lastLoadedKeyRef.current !== key) {
      lastLoadedKeyRef.current = key;
      setDraft(getHomeContentForMode(cmsState, activeLang, 'draft'));
      setMediaDirty(false);
      setUploadNotice('');
      setVideoRemovedNote(false);
    }
  }, [activeLang, cmsState]);

  const inputClass = HQ_INPUT_CLASS;
  const labelClass = HQ_FORM_LABEL_CLASS;
  const cardClass = HQ_FORM_SECTION_CLASS;

  const commitState = (next: HomeCmsState) => {
    if (!externalState) setInternalState(next);
    onStateChange?.(next);
  };

  const handleSelectLanguage = (nextLang: PublicLanguageCode) => {
    if (nextLang === activeLang) return;
    if (onLanguageChange) onLanguageChange(nextLang);
    else setInternalLang(nextLang);
    setDraft(getHomeContentForMode(cmsState, nextLang, 'draft'));
    setUploadNotice('');
    setVideoRemovedNote(false);
    setMediaDirty(false);
  };

  const handleSaveDraft = () => {
    try {
      const next = saveHomeCmsDraft({
        language: activeLang,
        content: draft,
        actor: actorEmail,
        mediaChanged: mediaDirty,
      });
      lastLoadedKeyRef.current = `${activeLang}|${next.meta.version}|${next.meta.draftUpdatedAt || ''}`;
      setMediaDirty(false);
      commitState(next);
      onDraftSaved?.(
        'Borrador guardado',
        `Los cambios en ${getHomeLanguageName(activeLang)} se guardaron como borrador. Publica cuando estés listo.`,
        activeLang
      );
    } catch {
      onSaved?.(
        'No se pudo guardar el borrador',
        'El tamaño combinado de las imágenes supera el espacio local. Usa imágenes más ligeras.',
        'warning'
      );
    }
  };

  useEffect(() => {
    if (draftTriggerRef) {
      draftTriggerRef.current = handleSaveDraft;
    }
    return () => {
      if (draftTriggerRef) {
        draftTriggerRef.current = null;
      }
    };
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = publishHomeCms({
        actor: actorEmail,
        language: activeLang,
        content: draft,
      });
      lastLoadedKeyRef.current = `${activeLang}|${next.meta.version}|${next.meta.draftUpdatedAt || ''}`;
      setMediaDirty(false);
      commitState(next);
      onSaved?.(
        `Inicio publicado (v${next.meta.version})`,
        `Cambios de ${getHomeLanguageName(activeLang)} publicados correctamente.`,
        'success'
      );
    } catch {
      onSaved?.(
        'Error al publicar',
        'El tamaño combinado de las imágenes supera el almacenamiento local del navegador. Usa imágenes más ligeras.',
        'warning'
      );
    }
  };

  const handleHeroImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsOptimizedDataUrl(file);
      setDraft((prev) => ({
        ...prev,
        hero: { ...prev.hero, imageUrl: dataUrl },
      }));
      setMediaDirty(true);
      setUploadNotice(`Imagen cargada (${file.name}). Lista para guardar o publicar.`);
    } catch {
      setUploadNotice('No se pudo procesar la imagen seleccionada.');
    }
    e.target.value = '';
  };

  const langBadgeState = getLanguageBadgeState(cmsState, activeLang);
  const langName = getHomeLanguageName(activeLang);
  const rtl = isRtlLanguage(activeLang);
  const hasVideoUrl = Boolean(draft.hero.videoUrl.trim());

  return (
    <form id={formId} onSubmit={handlePublish} className="space-y-5">
      {/* Toolbar opcional cuando se usa fuera de SuperadminHQ */}
      {!hideToolbar && (
        <div className={`${cardClass} flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              <Sparkles className="w-4 h-4" />
              <span>CMS · Editor de Inicio</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1A2D] dark:text-white">
              Editar Inicio de la web pública
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onPreviewHome && (
              <button
                type="button"
                onClick={onPreviewHome}
                className="min-h-[44px] px-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Vista previa</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveDraft}
              className="min-h-[44px] px-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Guardar borrador</span>
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <span>Publicar cambios</span>
            </button>
          </div>
        </div>
      )}

      {/* Selector de idioma de la web pública */}
      <section className={cardClass} aria-label="Idioma de edición">
        <HomeCmsLanguageStrip
          cmsState={cmsState}
          selectedLanguage={activeLang}
          onSelect={handleSelectLanguage}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0B1A2D] dark:text-slate-200">
            <span>Editando:</span>
            <strong>{langName}</strong>
            <span
              className={
                langBadgeState === 'draft'
                  ? HQ_BADGE_WARNING
                  : langBadgeState === 'custom'
                    ? HQ_BADGE_SUCCESS
                    : HQ_BADGE_NEUTRAL
              }
            >
              {langBadgeState === 'draft'
                ? 'Con borrador'
                : langBadgeState === 'custom'
                  ? 'Personalizado'
                  : 'Textos base'}
            </span>
          </div>

          {onRestoreLanguage && (langBadgeState !== 'base' || activeLang === 'es') && (
            <button
              type="button"
              onClick={() => onRestoreLanguage(activeLang)}
              className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar {activeLang === 'es' ? 'Español' : langName}</span>
            </button>
          )}
        </div>
      </section>

      {/* 1. Portada principal (Hero) — Textos por idioma */}
      <section className={cardClass} aria-label="Textos de portada Hero">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Type className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <span>1. Portada principal (Hero) · {langName}</span>
        </div>

        <div className="px-3.5 rounded-[15px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
          <HqSwitchRow
            compact
            label="Mostrar transición inicial con el logo oficial al cargar Inicio"
            checked={draft.introBrand.enabled}
            onChange={(checked) => {
              setMediaDirty(true);
              setDraft({
                ...draft,
                introBrand: { ...draft.introBrand, enabled: checked },
              });
            }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir={rtl ? 'rtl' : 'ltr'}>
          <div className="md:col-span-2">
            <label className={labelClass}>Título principal (H1)</label>
            <input
              type="text"
              value={draft.hero.title}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, title: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Subtítulo de portada</label>
            <textarea
              rows={2}
              value={draft.hero.subtitle}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón principal</label>
            <input
              type="text"
              value={draft.hero.primaryCta}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, primaryCta: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón secundario</label>
            <input
              type="text"
              value={draft.hero.secondaryCta}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, secondaryCta: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Texto alternativo de la imagen (accesibilidad)</label>
            <input
              type="text"
              value={draft.hero.imageAlt}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, imageAlt: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 2. Imagen y vídeo de portada (común a todos los idiomas, con vista previa en vivo) */}
      <section className={cardClass} aria-label="Imagen y vídeo de portada">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
            <Film className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
            <span>2. Imagen y vídeo de portada</span>
          </div>
          <span className={HQ_BADGE_NEUTRAL}>Compartido en todos los idiomas</span>
        </div>

        {/* Vista previa en vivo del hero */}
        <HomeHeroPreviewCard content={draft} language={activeLang} compact />

        {!hasVideoUrl && (
          <div className="p-3 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-start gap-2.5 text-xs text-[#0B1A2D] dark:text-slate-200">
            <ImageIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#64748B] dark:text-slate-300" />
            <div className="space-y-0.5">
              <div className="font-bold">Sin vídeo de portada configurado</div>
              <p className="text-[#64748B] dark:text-slate-400">
                La portada muestra la imagen principal con total seguridad y sin errores. Puedes añadir una URL de vídeo MP4 o WebM cuando quieras.
              </p>
            </div>
          </div>
        )}

        {videoRemovedNote && !hasVideoUrl && (
          <div className="p-2.5 rounded-[12px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Vídeo retirado. La portada usará solo la imagen principal.</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Imagen de portada */}
          <div className="space-y-2">
            <label className={labelClass}>Imagen de portada (URL o archivo)</label>
            <input
              type="text"
              value={draft.hero.imageUrl.startsWith('data:') ? 'Imagen cargada desde el equipo' : draft.hero.imageUrl}
              onChange={(e) => {
                setMediaDirty(true);
                setDraft({
                  ...draft,
                  hero: { ...draft.hero, imageUrl: e.target.value },
                });
              }}
              placeholder="/media/hero.jpg o https://..."
              className={inputClass}
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                <span>Subir imagen</span>
                <input type="file" accept="image/*" onChange={handleHeroImageFile} className="sr-only" />
              </label>
              {draft.hero.imageUrl !== DEFAULT_HOME_CONTENT.hero.imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setMediaDirty(true);
                    setUploadNotice('');
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, imageUrl: DEFAULT_HOME_CONTENT.hero.imageUrl },
                    });
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 text-xs font-semibold cursor-pointer hover:text-[#0B1A2D] dark:hover:text-white"
                >
                  Usar imagen base
                </button>
              )}
            </div>
            {uploadNotice && (
              <p className="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300">
                {uploadNotice}
              </p>
            )}
          </div>

          {/* Vídeo de portada */}
          <div className="space-y-2">
            <label className={labelClass}>Vídeo de portada opcional (MP4 o WebM)</label>
            <input
              type="text"
              value={draft.hero.videoUrl}
              onChange={(e) => {
                setMediaDirty(true);
                setVideoRemovedNote(false);
                setDraft({
                  ...draft,
                  hero: { ...draft.hero, videoUrl: e.target.value },
                });
              }}
              placeholder="https://... (dejar vacío para solo imagen)"
              className={inputClass}
            />
            <div className="flex flex-wrap items-center gap-2">
              {hasVideoUrl ? (
                <button
                  type="button"
                  onClick={() => {
                    setMediaDirty(true);
                    setVideoRemovedNote(true);
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, videoUrl: '' },
                    });
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Quitar vídeo</span>
                </button>
              ) : (
                <span className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                  Si el vídeo falla al cargar, se muestra automáticamente la imagen de portada.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Punto focal */}
        <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200">
              Encuadre de portada (punto focal)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FOCAL_PRESETS.map((preset) => {
                const active = draft.hero.focalPoint.trim() === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => {
                      setMediaDirty(true);
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, focalPoint: preset.value },
                      });
                    }}
                    className={`min-h-[32px] px-3 rounded-full border text-[11.5px] font-bold cursor-pointer transition ${
                      active
                        ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D] dark:border-[#64748B]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Gestor avanzado en almacenamiento externo (desplegable opcional) */}
        <details className="rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8]/60 dark:bg-[#071220]/60 group">
          <summary className="px-4 py-3 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center justify-between cursor-pointer list-none">
            <span>Gestor avanzado de archivos (almacenamiento multimedia)</span>
            <ChevronDown className="w-4 h-4 text-[#64748B] transition-transform group-open:rotate-180" />
          </summary>
          <div className="p-3 pt-0">
            <HeroMediaManager
              fallbackPosterUrl={draft.hero.imageUrl || DEFAULT_HOME_CONTENT.hero.imageUrl}
              draftFocalPoint={draft.hero.focalPoint}
              draftImageAlt={draft.hero.imageAlt}
              onDraftVideoUrlChange={(nextVideoUrl) => {
                setMediaDirty(true);
                setDraft((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, videoUrl: nextVideoUrl },
                }));
              }}
              onDraftImageUrlChange={(nextImageUrl) => {
                setMediaDirty(true);
                setDraft((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, imageUrl: nextImageUrl },
                }));
              }}
              onDraftFocalPointChange={(nextFocalPoint) => {
                setMediaDirty(true);
                setDraft((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, focalPoint: nextFocalPoint },
                }));
              }}
              onDraftImageAltChange={(nextImageAlt) =>
                setDraft((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, imageAlt: nextImageAlt },
                }))
              }
              onNotify={onSaved}
            />
          </div>
        </details>
      </section>

      {/* 3. Tarjetas Setmio Pro y Setmio Player */}
      <section className={cardClass} aria-label="Tarjetas principales">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Layers className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <span>3. Tarjetas principales · {langName}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" dir={rtl ? 'rtl' : 'ltr'}>
          {/* Setmio Pro */}
          <div className="p-4 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
            <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
              Tarjeta Setmio Pro
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Prefijo</label>
                <input
                  type="text"
                  value={draft.splitCards.pro.prefix}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      splitCards: {
                        ...draft.splitCards,
                        pro: { ...draft.splitCards.pro, prefix: e.target.value },
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Destacado</label>
                <input
                  type="text"
                  value={draft.splitCards.pro.highlight}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      splitCards: {
                        ...draft.splitCards,
                        pro: { ...draft.splitCards.pro, highlight: e.target.value },
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Descripción</label>
              <textarea
                rows={2}
                value={draft.splitCards.pro.subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    splitCards: {
                      ...draft.splitCards,
                      pro: { ...draft.splitCards.pro, subtitle: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Texto del botón</label>
              <input
                type="text"
                value={draft.splitCards.pro.ctaLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    splitCards: {
                      ...draft.splitCards,
                      pro: { ...draft.splitCards.pro, ctaLabel: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          {/* Setmio Player */}
          <div className="p-4 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
            <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
              Tarjeta Setmio Player
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Prefijo</label>
                <input
                  type="text"
                  value={draft.splitCards.player.prefix}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      splitCards: {
                        ...draft.splitCards,
                        player: { ...draft.splitCards.player, prefix: e.target.value },
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Destacado</label>
                <input
                  type="text"
                  value={draft.splitCards.player.highlight}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      splitCards: {
                        ...draft.splitCards,
                        player: { ...draft.splitCards.player, highlight: e.target.value },
                      },
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Descripción</label>
              <textarea
                rows={2}
                value={draft.splitCards.player.subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    splitCards: {
                      ...draft.splitCards,
                      player: { ...draft.splitCards.player, subtitle: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Texto del botón</label>
              <input
                type="text"
                value={draft.splitCards.player.ctaLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    splitCards: {
                      ...draft.splitCards,
                      player: { ...draft.splitCards.player, ctaLabel: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Plataforma y Asistente IA */}
      <section className={cardClass} aria-label="Plataforma y Asistente IA">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Bot className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <span>4. Plataforma y Asistente IA · {langName}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir={rtl ? 'rtl' : 'ltr'}>
          <div>
            <label className={labelClass}>Etiqueta superior</label>
            <input
              type="text"
              value={draft.platformSection.eyebrow}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: { ...draft.platformSection, eyebrow: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón de funcionalidades</label>
            <input
              type="text"
              value={draft.platformSection.featuresCtaLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: { ...draft.platformSection, featuresCtaLabel: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Título de la plataforma</label>
            <input
              type="text"
              value={draft.platformSection.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: { ...draft.platformSection, title: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Subtítulo de la plataforma</label>
            <textarea
              rows={2}
              value={draft.platformSection.subtitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: { ...draft.platformSection, subtitle: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" dir={rtl ? 'rtl' : 'ltr'}>
          {[
            { key: 'whiteLabel' as const, label: 'Bloque Marca blanca' },
            { key: 'publicWeb' as const, label: 'Bloque Web pública' },
            { key: 'aiAgentCard' as const, label: 'Bloque Asistente IA' },
            { key: 'appCard' as const, label: 'Bloque App clientes y personal' },
          ].map(({ key, label }) => (
            <div
              key={key}
              className="p-3.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2"
            >
              <div className="text-[11.5px] font-bold text-[#64748B] dark:text-slate-400">
                {label}
              </div>
              <input
                type="text"
                value={draft.platformSection[key].title}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      [key]: { ...draft.platformSection[key], title: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
              <textarea
                rows={2}
                value={draft.platformSection[key].description}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      [key]: { ...draft.platformSection[key], description: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
          ))}
        </div>

        {/* Canales IA */}
        <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3" dir={rtl ? 'rtl' : 'ltr'}>
            <div>
              <label className={labelClass}>Título del Asistente IA</label>
              <input
                type="text"
                value={draft.platformSection.aiAgent.title}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      aiAgent: { ...draft.platformSection.aiAgent, title: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Mensaje de bienvenida</label>
              <input
                type="text"
                value={draft.platformSection.aiAgent.welcomeMessage}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      aiAgent: {
                        ...draft.platformSection.aiAgent,
                        welcomeMessage: e.target.value,
                      },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {draft.platformSection.aiAgent.channels.map((ch, idx) => (
              <div
                key={ch.id}
                className="p-3 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white break-words">
                    {ch.name}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                      {ch.enabled ? 'Activo' : 'Inactivo'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ch.enabled}
                      aria-label={`Activar canal ${ch.name}`}
                      onClick={() => {
                        setMediaDirty(true);
                        const nextChannels = [...draft.platformSection.aiAgent.channels];
                        nextChannels[idx] = { ...ch, enabled: !ch.enabled };
                        setDraft({
                          ...draft,
                          platformSection: {
                            ...draft.platformSection,
                            aiAgent: {
                              ...draft.platformSection.aiAgent,
                              channels: nextChannels,
                            },
                          },
                        });
                      }}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer flex items-center ${
                        ch.enabled
                          ? 'bg-[#0B1A2D] border border-[#0B1A2D] dark:bg-[#0B1A2D] dark:border-[#B7F229]/60'
                          : 'bg-[#E5E7EB] border border-[#E5E7EB] dark:bg-[#0E2239] dark:border-[#1A314D]'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full transition-transform ${
                          ch.enabled
                            ? 'translate-x-4 bg-[#B7F229]'
                            : 'translate-x-0 bg-white dark:bg-[#64748B]'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={ch.summary}
                  onChange={(e) => {
                    const nextChannels = [...draft.platformSection.aiAgent.channels];
                    nextChannels[idx] = { ...ch, summary: e.target.value };
                    setDraft({
                      ...draft,
                      platformSection: {
                        ...draft.platformSection,
                        aiAgent: {
                          ...draft.platformSection.aiAgent,
                          channels: nextChannels,
                        },
                      },
                    });
                  }}
                  dir={rtl ? 'rtl' : 'ltr'}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Setmio Pro */}
      <section className={cardClass} aria-label="Sección Setmio Pro">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Laptop className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <span>5. Bloque Setmio Pro · {langName}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir={rtl ? 'rtl' : 'ltr'}>
          <div className="md:col-span-2">
            <label className={labelClass}>Título principal</label>
            <input
              type="text"
              value={draft.proSection.title}
              onChange={(e) =>
                setDraft({ ...draft, proSection: { ...draft.proSection, title: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Título bloque perfiles</label>
            <input
              type="text"
              value={draft.proSection.rolesTitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  proSection: { ...draft.proSection, rolesTitle: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón general de soluciones</label>
            <input
              type="text"
              value={draft.proSection.allSolutionsCtaLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  proSection: { ...draft.proSection, allSolutionsCtaLabel: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <details className="rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8]/60 dark:bg-[#071220]/60 group">
          <summary className="px-4 py-3 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center justify-between cursor-pointer list-none">
            <span>
              Editar módulos ({draft.proSection.modules.length}) y perfiles ({draft.proSection.roles.length})
            </span>
            <ChevronDown className="w-4 h-4 text-[#64748B] transition-transform group-open:rotate-180" />
          </summary>
          <div className="p-3 pt-0 space-y-4" dir={rtl ? 'rtl' : 'ltr'}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.proSection.modules.map((mod, idx) => (
                <div
                  key={mod.id}
                  className="p-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2"
                >
                  <input
                    type="text"
                    value={mod.title}
                    onChange={(e) => {
                      const next = [...draft.proSection.modules];
                      next[idx] = { ...mod, title: e.target.value };
                      setDraft({ ...draft, proSection: { ...draft.proSection, modules: next } });
                    }}
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={mod.description}
                    onChange={(e) => {
                      const next = [...draft.proSection.modules];
                      next[idx] = { ...mod, description: e.target.value };
                      setDraft({ ...draft, proSection: { ...draft.proSection, modules: next } });
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.proSection.roles.map((role, idx) => (
                <div
                  key={role.id}
                  className="p-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2"
                >
                  <input
                    type="text"
                    value={role.title}
                    onChange={(e) => {
                      const next = [...draft.proSection.roles];
                      next[idx] = { ...role, title: e.target.value };
                      setDraft({ ...draft, proSection: { ...draft.proSection, roles: next } });
                    }}
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={role.description}
                    onChange={(e) => {
                      const next = [...draft.proSection.roles];
                      next[idx] = { ...role, description: e.target.value };
                      setDraft({ ...draft, proSection: { ...draft.proSection, roles: next } });
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        </details>
      </section>

      {/* 6. Setmio Player y Cierre (CTA) */}
      <section className={cardClass} aria-label="Setmio Player y cierre final">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Smartphone className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <span>6. Setmio Player y cierre final · {langName}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir={rtl ? 'rtl' : 'ltr'}>
          <div>
            <label className={labelClass}>Título Setmio Player</label>
            <input
              type="text"
              value={draft.playerSection.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  playerSection: { ...draft.playerSection, title: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón Setmio Player</label>
            <input
              type="text"
              value={draft.playerSection.ctaLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  playerSection: { ...draft.playerSection, ctaLabel: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Subtítulo Setmio Player</label>
            <textarea
              rows={2}
              value={draft.playerSection.subtitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  playerSection: { ...draft.playerSection, subtitle: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]" dir={rtl ? 'rtl' : 'ltr'}>
          <div>
            <label className={labelClass}>Etiqueta del cierre</label>
            <input
              type="text"
              value={draft.ctaSection.eyebrow}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, eyebrow: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Correo de contacto (global)</label>
            <input
              type="email"
              value={draft.ctaSection.contactEmail}
              onChange={(e) => {
                setMediaDirty(true);
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, contactEmail: e.target.value },
                });
              }}
              dir="ltr"
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Título del cierre</label>
            <input
              type="text"
              value={draft.ctaSection.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, title: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Subtítulo del cierre</label>
            <textarea
              rows={2}
              value={draft.ctaSection.subtitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, subtitle: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón principal del cierre</label>
            <input
              type="text"
              value={draft.ctaSection.primaryLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, primaryLabel: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón secundario del cierre</label>
            <input
              type="text"
              value={draft.ctaSection.secondaryLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, secondaryLabel: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>
      </section>
    </form>
  );
};

export default HomeContentEditor;
