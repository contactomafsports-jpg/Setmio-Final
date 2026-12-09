import React, { useState } from 'react';
import {
  DEFAULT_HOME_CONTENT,
  HomeContent,
  loadHomeContent,
  resetHomeContent,
  saveHomeContent,
} from '../../content/home';
import {
  Upload,
  Save,
  RotateCcw,
  Eye,
  Image as ImageIcon,
  CheckCircle2,
  Type,
  Layers,
  Smartphone,
  Laptop,
  Bot,
  Sparkles,
  Film,
} from 'lucide-react';

interface HomeContentEditorProps {
  onSaved?: (title: string, description: string, type?: 'success' | 'info' | 'warning') => void;
  onPreviewHome?: () => void;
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

interface ImageSlotFieldProps {
  label: string;
  targetPathHint: string;
  value: string;
  defaultValue: string;
  onChange: (nextValue: string) => void;
}

const ImageSlotField: React.FC<ImageSlotFieldProps> = ({
  label,
  targetPathHint,
  value,
  defaultValue,
  onChange,
}) => {
  const [uploadStatus, setUploadStatus] = useState<string>('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsOptimizedDataUrl(file);
      onChange(dataUrl);
      setUploadStatus(`Archivo listo (${file.name}) → referencia en ${targetPathHint}`);
    } catch {
      setUploadStatus('No se pudo procesar la imagen.');
    }
    e.target.value = '';
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">{label}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{targetPathHint}</div>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer transition">
            <Upload className="w-3.5 h-3.5" />
            <span>Subir imagen</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>
          {value !== defaultValue && (
            <button
              type="button"
              onClick={() => {
                onChange(defaultValue);
                setUploadStatus('');
              }}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#1A314D] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
            >
              Restaurar
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 items-center">
        <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] flex items-center justify-center">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-1 text-slate-400 text-[10px] px-2 text-center">
              <ImageIcon className="w-4 h-4" />
              <span>Mockup en código activo</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5 min-w-0">
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            Ruta pública o imagen cargada
          </label>
          <input
            type="text"
            value={value.startsWith('data:') ? targetPathHint.replace('public/', '/') : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={targetPathHint.replace('public/', '/')}
            className="w-full rounded-xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] px-3 py-2 text-xs font-mono text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
          />
          {uploadStatus && (
            <p className="text-[11px] text-emerald-700 dark:text-[#B7F229] font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{uploadStatus}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const HomeContentEditor: React.FC<HomeContentEditorProps> = ({
  onSaved,
  onPreviewHome,
}) => {
  const [draft, setDraft] = useState<HomeContent>(() => loadHomeContent());
  const [savedNotice, setSavedNotice] = useState(false);

  const inputClass =
    'w-full rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] px-3 py-2 text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]';
  const labelClass = 'block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1';
  const cardClass =
    'p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] space-y-4 shadow-sm';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = saveHomeContent(draft);
      setDraft(saved);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
      onSaved?.(
        'Inicio actualizado',
        'Los textos, canales de IA e imágenes de Inicio se han guardado y ya se reflejan en la web pública.',
        'success'
      );
    } catch {
      onSaved?.(
        'Error al guardar',
        'El tamaño combinado de las imágenes supera el almacenamiento local del navegador. Usa imágenes más ligeras.',
        'warning'
      );
    }
  };

  const handleReset = () => {
    const restored = resetHomeContent();
    setDraft(restored);
    onSaved?.(
      'Inicio restaurado',
      'Se han restablecido los textos e imágenes originales de public/media/.',
      'info'
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Barra superior del editor */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
            <Sparkles className="w-4 h-4" />
            <span>Solo Superadministrador · Editor de Inicio</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1A2D] dark:text-white">
            Editar Inicio de la web pública
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Modifica textos, agente IA, canales y fotografías de <code className="font-mono">public/media/</code> para aplicar al instante en claro y oscuro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onPreviewHome && (
            <button
              type="button"
              onClick={onPreviewHome}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-slate-50 dark:bg-[#071220] text-xs font-bold text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Ver Inicio</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar original</span>
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#B7F229] hover:bg-[#a6e61f] text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{savedNotice ? 'Guardado en Inicio' : 'Guardar cambios'}</span>
          </button>
        </div>
      </div>

      {/* 0 & 1. Animación de entrada y Hero */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Type className="w-4 h-4 text-[#8B5CF6]" />
          <span>0. Animación inicial (logo oficial) y 1. Hero</span>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.introBrand.enabled}
            onChange={(e) =>
              setDraft({
                ...draft,
                introBrand: { ...draft.introBrand, enabled: e.target.checked },
              })
            }
            className="rounded border-slate-300"
          />
          <span>Mostrar animación sutil de marca con el logo oficial al entrar en Inicio (3,0 s, saltable)</span>
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Título principal (H1)</label>
            <input
              type="text"
              value={draft.hero.title}
              onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, title: e.target.value } })}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Subtítulo del Hero</label>
            <textarea
              rows={2}
              value={draft.hero.subtitle}
              onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón principal</label>
            <input
              type="text"
              value={draft.hero.primaryCta}
              onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, primaryCta: e.target.value } })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón secundario</label>
            <input
              type="text"
              value={draft.hero.secondaryCta}
              onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, secondaryCta: e.target.value } })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ImageSlotField
            label="Imagen de respaldo del Hero (si no hay vídeo o falla la carga)"
            targetPathHint="public/media/hero.jpg"
            value={draft.hero.imageUrl}
            defaultValue={DEFAULT_HOME_CONTENT.hero.imageUrl}
            onChange={(nextUrl) =>
              setDraft({
                ...draft,
                hero: {
                  ...draft.hero,
                  imageUrl: nextUrl,
                },
              })
            }
          />

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Vídeo de fondo del Hero (sin sonido)</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  public/media/hero-setmio.mp4
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir vídeo</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 2_500_000) {
                        onSaved?.(
                          'Vídeo demasiado pesado para navegador',
                          'Para vídeos mayores de 2,5 MB, súbelo a public/media/hero-setmio.mp4 o pega su URL pública abajo.',
                          'warning'
                        );
                        e.target.value = '';
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, videoUrl: reader.result as string },
                          }));
                        }
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
                {draft.hero.videoUrl !== DEFAULT_HOME_CONTENT.hero.videoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, videoUrl: DEFAULT_HOME_CONTENT.hero.videoUrl },
                      })
                    }
                    className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#1A314D] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                  >
                    Restaurar
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                URL pública del vídeo MP4 / WebM (por defecto /media/hero-setmio.mp4)
              </label>
              <input
                type="text"
                value={draft.hero.videoUrl.startsWith('data:') ? '/media/hero-setmio.mp4' : draft.hero.videoUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hero: { ...draft.hero, videoUrl: e.target.value },
                  })
                }
                placeholder="/media/hero-setmio.mp4"
                className="w-full rounded-xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] px-3 py-2 text-xs font-mono text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Guarda la URL pública en el repositorio o CDN para que todos los visitantes vean el vídeo en bucle silenciado; la imagen superior queda como póster y respaldo.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Tarjetas Pro y Player */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Layers className="w-4 h-4 text-[#B7F229]" />
          <span>2. Tarjetas principales: Setmio Pro y Setmio Player</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Pro */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#1A314D] space-y-3">
            <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">Tarjeta Setmio Pro (enlaza a /soluciones)</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Prefijo blanco</label>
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
                <label className={labelClass}>Destacado verde lima</label>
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
              <label className={labelClass}>Subtítulo HTML sobre la foto</label>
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
              <label className={labelClass}>Línea de valor compacta</label>
              <input
                type="text"
                value={draft.splitCards.pro.valueLine}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    splitCards: {
                      ...draft.splitCards,
                      pro: { ...draft.splitCards.pro, valueLine: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Texto botón tarjeta Pro</label>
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
            <ImageSlotField
              label="Foto de fondo Setmio Pro"
              targetPathHint="public/media/setmio-pro-fondo.jpg"
              value={draft.splitCards.pro.imageUrl}
              defaultValue={DEFAULT_HOME_CONTENT.splitCards.pro.imageUrl}
              onChange={(nextUrl) =>
                setDraft({
                  ...draft,
                  splitCards: {
                    ...draft.splitCards,
                    pro: { ...draft.splitCards.pro, imageUrl: nextUrl },
                  },
                })
              }
            />
          </div>

          {/* Player */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#1A314D] space-y-3">
            <div className="text-xs font-extrabold text-[#8B5CF6]">Tarjeta Setmio Player (enlaza a /para-jugadores)</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Prefijo blanco</label>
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
                <label className={labelClass}>Destacado morado</label>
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
              <label className={labelClass}>Subtítulo HTML sobre la foto</label>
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
              <label className={labelClass}>Línea de valor compacta</label>
              <input
                type="text"
                value={draft.splitCards.player.valueLine}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    splitCards: {
                      ...draft.splitCards,
                      player: { ...draft.splitCards.player, valueLine: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Texto botón tarjeta Player</label>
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
            <ImageSlotField
              label="Foto de fondo Setmio Player"
              targetPathHint="public/media/setmio-player-fondo.jpg"
              value={draft.splitCards.player.imageUrl}
              defaultValue={DEFAULT_HOME_CONTENT.splitCards.player.imageUrl}
              onChange={(nextUrl) =>
                setDraft({
                  ...draft,
                  splitCards: {
                    ...draft.splitCards,
                    player: { ...draft.splitCards.player, imageUrl: nextUrl },
                  },
                })
              }
            />
          </div>
        </div>
      </div>

      {/* 3 & 4. Todo lo necesario en una plataforma + Agente IA y canales */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Bot className="w-4 h-4 text-[#8B5CF6]" />
          <span>3 y 4. Todo lo necesario en una plataforma · Marca blanca, Web pública y Agente IA</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Subtítulo superior</label>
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
            <label className={labelClass}>Título principal</label>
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
          <div>
            <label className={labelClass}>Botón final a Funcionalidades</label>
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
          <div className="md:col-span-3">
            <label className={labelClass}>Resumen de capacidades (subtítulo de sección)</label>
            <input
              type="text"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2">
            <label className={labelClass}>Tarjeta 1 · Marca blanca</label>
            <input
              type="text"
              value={draft.platformSection.whiteLabel.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    whiteLabel: { ...draft.platformSection.whiteLabel, title: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
            <textarea
              rows={3}
              value={draft.platformSection.whiteLabel.description}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    whiteLabel: { ...draft.platformSection.whiteLabel, description: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2">
            <label className={labelClass}>Tarjeta 2 · Web pública</label>
            <input
              type="text"
              value={draft.platformSection.publicWeb.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    publicWeb: { ...draft.platformSection.publicWeb, title: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
            <textarea
              rows={2}
              value={draft.platformSection.publicWeb.description}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    publicWeb: { ...draft.platformSection.publicWeb, description: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
            <input
              type="text"
              value={draft.platformSection.publicWeb.domainPreview}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    publicWeb: { ...draft.platformSection.publicWeb, domainPreview: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2">
            <label className={labelClass}>Tarjeta 3 · Resumen Agente IA</label>
            <input
              type="text"
              value={draft.platformSection.aiAgentCard.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    aiAgentCard: { ...draft.platformSection.aiAgentCard, title: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
            <textarea
              rows={3}
              value={draft.platformSection.aiAgentCard.description}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    aiAgentCard: { ...draft.platformSection.aiAgentCard, description: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2">
            <label className={labelClass}>Tarjeta 4 · App para clientes y personal</label>
            <input
              type="text"
              value={draft.platformSection.appCard.title}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    appCard: { ...draft.platformSection.appCard, title: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
            <textarea
              rows={3}
              value={draft.platformSection.appCard.description}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  platformSection: {
                    ...draft.platformSection,
                    appCard: { ...draft.platformSection.appCard, description: e.target.value },
                  },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        {/* Configuración completa del Agente IA */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-4">
          <div className="text-xs font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
            Configuración editable del Agente IA (nombre, bienvenida y canales activados)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nombre del agente</label>
              <input
                type="text"
                value={draft.platformSection.aiAgent.agentName}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      aiAgent: { ...draft.platformSection.aiAgent, agentName: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Título subsección Agente IA</label>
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
            <div className="md:col-span-2">
              <label className={labelClass}>Mensaje de bienvenida del agente</label>
              <textarea
                rows={2}
                value={draft.platformSection.aiAgent.welcomeMessage}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      aiAgent: { ...draft.platformSection.aiAgent, welcomeMessage: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Subtítulo subsección Agente IA</label>
              <input
                type="text"
                value={draft.platformSection.aiAgent.subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    platformSection: {
                      ...draft.platformSection,
                      aiAgent: { ...draft.platformSection.aiAgent, subtitle: e.target.value },
                    },
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.platformSection.aiAgent.channels.map((channel, idx) => (
              <div
                key={channel.id}
                className="p-3.5 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                    {channel.name}
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channel.enabled}
                      onChange={(e) => {
                        const next = [...draft.platformSection.aiAgent.channels];
                        next[idx] = { ...channel, enabled: e.target.checked };
                        setDraft({
                          ...draft,
                          platformSection: {
                            ...draft.platformSection,
                            aiAgent: { ...draft.platformSection.aiAgent, channels: next },
                          },
                        });
                      }}
                      className="rounded border-slate-300"
                    />
                    <span>Canal activado</span>
                  </label>
                </div>

                <div>
                  <label className={labelClass}>Pregunta de ejemplo</label>
                  <input
                    type="text"
                    value={channel.sampleQuestion}
                    onChange={(e) => {
                      const next = [...draft.platformSection.aiAgent.channels];
                      next[idx] = { ...channel, sampleQuestion: e.target.value };
                      setDraft({
                        ...draft,
                        platformSection: {
                          ...draft.platformSection,
                          aiAgent: { ...draft.platformSection.aiAgent, channels: next },
                        },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Respuesta de ejemplo</label>
                  <textarea
                    rows={2}
                    value={channel.sampleAnswer}
                    onChange={(e) => {
                      const next = [...draft.platformSection.aiAgent.channels];
                      next[idx] = { ...channel, sampleAnswer: e.target.value };
                      setDraft({
                        ...draft,
                        platformSection: {
                          ...draft.platformSection,
                          aiAgent: { ...draft.platformSection.aiAgent, channels: next },
                        },
                      });
                    }}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Setmio Pro: módulos, mockups y los 7 roles */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Laptop className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>5. Setmio Pro / Club · Módulos, mockups y 7 roles</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Título sección Setmio Pro</label>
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
            <label className={labelClass}>Título bloque roles</label>
            <input
              type="text"
              value={draft.proSection.rolesTitle}
              onChange={(e) =>
                setDraft({ ...draft, proSection: { ...draft.proSection, rolesTitle: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Botón general a /soluciones</label>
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
          <div>
            <label className={labelClass}>Botón tarjeta Clubes (/soluciones/clubes)</label>
            <input
              type="text"
              value={draft.proSection.clubRoleCtaLabel}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  proSection: { ...draft.proSection, clubRoleCtaLabel: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {draft.proSection.modules.map((mod, idx) => (
            <div
              key={mod.id}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2"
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ImageSlotField
            label="Mockup Portátil Pro (opcional: sustituye el mockup en código si subes captura)"
            targetPathHint="public/media/mockup-pro-portatil.jpg"
            value={draft.proSection.laptopMockup.imageUrl}
            defaultValue=""
            onChange={(nextUrl) =>
              setDraft({
                ...draft,
                proSection: {
                  ...draft.proSection,
                  laptopMockup: { ...draft.proSection.laptopMockup, imageUrl: nextUrl },
                },
              })
            }
          />
          <ImageSlotField
            label="Mockup Móvil Pro (opcional: sustituye el mockup en código si subes captura)"
            targetPathHint="public/media/mockup-pro-movil.jpg"
            value={draft.proSection.mobileMockup.imageUrl}
            defaultValue=""
            onChange={(nextUrl) =>
              setDraft({
                ...draft,
                proSection: {
                  ...draft.proSection,
                  mobileMockup: { ...draft.proSection.mobileMockup, imageUrl: nextUrl },
                },
              })
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {draft.proSection.roles.map((role, idx) => (
            <div
              key={role.id}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2"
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

      {/* 6 & 7. Setmio Player y CTA */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white">
          <Smartphone className="w-4 h-4 text-[#8B5CF6]" />
          <span>6. Setmio Player y 7. CTA final</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
            <label className={labelClass}>Subtítulo Setmio Player</label>
            <input
              type="text"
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
          <div>
            <label className={labelClass}>Fecha próximo partido en mockup</label>
            <input
              type="text"
              value={draft.playerSection.mockup.nextMatchDate}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  playerSection: {
                    ...draft.playerSection,
                    mockup: { ...draft.playerSection.mockup, nextMatchDate: e.target.value },
                  },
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {draft.playerSection.points.map((point, idx) => (
            <div
              key={point.id}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-2"
            >
              <input
                type="text"
                value={point.title}
                onChange={(e) => {
                  const next = [...draft.playerSection.points];
                  next[idx] = { ...point, title: e.target.value };
                  setDraft({ ...draft, playerSection: { ...draft.playerSection, points: next } });
                }}
                className={inputClass}
              />
              <textarea
                rows={2}
                value={point.description}
                onChange={(e) => {
                  const next = [...draft.playerSection.points];
                  next[idx] = { ...point, description: e.target.value };
                  setDraft({ ...draft, playerSection: { ...draft.playerSection, points: next } });
                }}
                className={inputClass}
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ImageSlotField
            label="Foto de fondo de Setmio Player (jugador en pista)"
            targetPathHint="public/media/player-court.jpg"
            value={draft.playerSection.backgroundImageUrl}
            defaultValue={DEFAULT_HOME_CONTENT.playerSection.backgroundImageUrl}
            onChange={(nextUrl) =>
              setDraft({
                ...draft,
                playerSection: {
                  ...draft.playerSection,
                  backgroundImageUrl: nextUrl,
                },
              })
            }
          />
          <ImageSlotField
            label="Mockup Móvil Player (opcional: sustituye el mockup en código si subes captura)"
            targetPathHint="public/media/mockup-player-movil.jpg"
            value={draft.playerSection.mockup.imageUrl}
            defaultValue=""
            onChange={(nextUrl) =>
              setDraft({
                ...draft,
                playerSection: {
                  ...draft.playerSection,
                  mockup: { ...draft.playerSection.mockup, imageUrl: nextUrl },
                },
              })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-[#1A314D]">
          <div>
            <label className={labelClass}>Título CTA final</label>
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
          <div>
            <label className={labelClass}>Email de contacto</label>
            <input
              type="email"
              value={draft.ctaSection.contactEmail}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ctaSection: { ...draft.ctaSection, contactEmail: e.target.value },
                })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Subtítulo CTA final</label>
            <input
              type="text"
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
        </div>
      </div>
    </form>
  );
};

export default HomeContentEditor;
