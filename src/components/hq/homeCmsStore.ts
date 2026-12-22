import {
  DEFAULT_HOME_CONTENT,
  HomeContent,
  loadHomeContent,
  resetHomeContent,
  saveHomeContent,
} from '../../content/home';
import {
  PUBLIC_LANGUAGES,
  PublicLanguageCode,
  PublicLanguageOption,
} from '../../lib/publicEsAr';
import { getHomeLocalized } from '../../locales/corporate';

export const HQ_HOME_CMS_LOCALES_KEY = 'setmio_hq_home_cms_locales_v1';
export const HQ_HOME_CMS_DRAFT_KEY = 'setmio_hq_home_cms_draft_v1';
export const HQ_HOME_CMS_META_KEY = 'setmio_hq_home_cms_meta_v1';

export type HomeCmsPublicationStatus = 'published' | 'draft';
export type HomeCmsHistoryAction = 'published' | 'draft_saved' | 'media_updated' | 'restored';
export type HomeCmsLanguageBadgeState = 'base' | 'custom' | 'draft';

export interface HomeCmsHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  language: PublicLanguageCode | 'all';
  languageName: string;
  action: HomeCmsHistoryAction;
  version: number;
  summary: string;
  details: string;
}

export interface HomeCmsMeta {
  status: HomeCmsPublicationStatus;
  version: number;
  lastPublishedAt: string;
  lastPublishedBy: string;
  lastEditedLanguage: PublicLanguageCode;
  draftUpdatedAt: string | null;
  draftLanguages: PublicLanguageCode[];
  history: HomeCmsHistoryEntry[];
}

export interface HomeCmsLocalePatch {
  hero?: {
    title?: string;
    subtitle?: string;
    primaryCta?: string;
    secondaryCta?: string;
    imageAlt?: string;
  };
  splitCards?: {
    pro?: {
      prefix?: string;
      highlight?: string;
      subtitle?: string;
      ctaLabel?: string;
      imageAlt?: string;
    };
    player?: {
      prefix?: string;
      highlight?: string;
      subtitle?: string;
      ctaLabel?: string;
      imageAlt?: string;
    };
  };
  platformSection?: {
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    featuresCtaLabel?: string;
    whiteLabel?: {
      title?: string;
      description?: string;
      adminLabel?: string;
      clubViewLabel?: string;
      sampleClubName?: string;
    };
    publicWeb?: {
      title?: string;
      description?: string;
      domainPreview?: string;
      sampleHeading?: string;
    };
    aiAgentCard?: {
      title?: string;
      description?: string;
      highlightNote?: string;
    };
    appCard?: {
      title?: string;
      description?: string;
      clientsLabel?: string;
      staffLabel?: string;
    };
    aiAgent?: {
      agentName?: string;
      welcomeMessage?: string;
      title?: string;
      subtitle?: string;
      ctaLabel?: string;
      disclaimer?: string;
      whiteLabelNote?: string;
      channels?: HomeContent['platformSection']['aiAgent']['channels'];
    };
  };
  proSection?: {
    title?: string;
    rolesTitle?: string;
    allSolutionsCtaLabel?: string;
    clubRoleCtaLabel?: string;
    modules?: HomeContent['proSection']['modules'];
    roles?: HomeContent['proSection']['roles'];
  };
  playerSection?: {
    title?: string;
    subtitle?: string;
    backgroundImageAlt?: string;
    ctaLabel?: string;
    points?: HomeContent['playerSection']['points'];
  };
  ctaSection?: {
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    primaryLabel?: string;
    secondaryLabel?: string;
    contactEmail?: string;
  };
}

export type HomeCmsLocaleOverridesMap = Partial<Record<PublicLanguageCode, HomeCmsLocalePatch>>;

export interface HomeCmsDraftBundle {
  baseContent?: HomeContent;
  locales: HomeCmsLocaleOverridesMap;
}

export interface HomeCmsState {
  publishedBase: HomeContent;
  publishedLocales: HomeCmsLocaleOverridesMap;
  draftBase: HomeContent | null;
  draftLocales: HomeCmsLocaleOverridesMap;
  meta: HomeCmsMeta;
}

export const HOME_CMS_LANGUAGE_OPTIONS: PublicLanguageOption[] = PUBLIC_LANGUAGES;

const SHORT_CODE_MAP: Record<PublicLanguageCode, string> = {
  es: 'ES',
  'es-AR': 'AR',
  gl: 'GL',
  en: 'EN',
  pt: 'PT',
  fr: 'FR',
  de: 'DE',
  it: 'IT',
  ca: 'CA',
  eu: 'EU',
  va: 'VA',
  ar: 'ع',
};

export function getHomeLanguageShortCode(code: PublicLanguageCode): string {
  return SHORT_CODE_MAP[code] || code.toUpperCase();
}

export function getHomeLanguageName(code: PublicLanguageCode | 'all'): string {
  if (code === 'all') return 'Todos los idiomas';
  return PUBLIC_LANGUAGES.find((l) => l.code === code)?.name || code;
}

export function isRtlLanguage(code: PublicLanguageCode): boolean {
  return code === 'ar';
}

export function isSafeHeroMediaUrl(raw?: string | null): boolean {
  const value = (raw || '').trim();
  if (!value) return false;
  if (/^javascript:/i.test(value)) return false;
  if (/^data:video\//i.test(value)) return false;
  if (/^data:image\//i.test(value)) return true;
  if (/^https?:\/\//i.test(value)) return true;
  if (value.startsWith('/')) return true;
  return false;
}

function nowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(key);
}

function buildSeedMeta(): HomeCmsMeta {
  return {
    status: 'published',
    version: 1,
    lastPublishedAt: '2026-04-12 18:45',
    lastPublishedBy: 'contactomafsports@gmail.com',
    lastEditedLanguage: 'es',
    draftUpdatedAt: null,
    draftLanguages: [],
    history: [
      {
        id: 'home-hist-seed-1',
        timestamp: '2026-04-12 18:45',
        actor: 'contactomafsports@gmail.com',
        language: 'all',
        languageName: 'Todos los idiomas',
        action: 'published',
        version: 1,
        summary: 'Versión inicial publicada',
        details: 'Portada pública activa con textos base en 12 idiomas, bloques editoriales y canales del asistente IA.',
      },
    ],
  };
}

export function loadHomeCmsState(): HomeCmsState {
  const publishedBase = loadHomeContent();
  const publishedLocales = readJsonStorage<HomeCmsLocaleOverridesMap>(HQ_HOME_CMS_LOCALES_KEY, {});
  const draftBundle = readJsonStorage<HomeCmsDraftBundle | null>(HQ_HOME_CMS_DRAFT_KEY, null);
  const rawMeta = readJsonStorage<Partial<HomeCmsMeta> | null>(HQ_HOME_CMS_META_KEY, null);
  const seed = buildSeedMeta();

  const meta: HomeCmsMeta = rawMeta
    ? {
        status: rawMeta.status === 'draft' ? 'draft' : 'published',
        version: Number.isFinite(rawMeta.version) && Number(rawMeta.version) >= 1 ? Number(rawMeta.version) : 1,
        lastPublishedAt: rawMeta.lastPublishedAt || seed.lastPublishedAt,
        lastPublishedBy: rawMeta.lastPublishedBy || seed.lastPublishedBy,
        lastEditedLanguage: rawMeta.lastEditedLanguage || 'es',
        draftUpdatedAt: rawMeta.draftUpdatedAt || null,
        draftLanguages: Array.isArray(rawMeta.draftLanguages) ? rawMeta.draftLanguages : [],
        history: Array.isArray(rawMeta.history) && rawMeta.history.length > 0 ? rawMeta.history : seed.history,
      }
    : seed;

  const draftBase = draftBundle?.baseContent ? draftBundle.baseContent : null;
  const draftLocales = draftBundle?.locales || {};
  const hasDraftData = Boolean(draftBase) || Object.keys(draftLocales).length > 0;

  if (!hasDraftData && meta.status === 'draft') {
    meta.status = 'published';
    meta.draftLanguages = [];
    meta.draftUpdatedAt = null;
  }

  return {
    publishedBase,
    publishedLocales,
    draftBase,
    draftLocales,
    meta,
  };
}

function mergeLocalePatch(base: HomeContent, patch?: HomeCmsLocalePatch): HomeContent {
  if (!patch) return base;
  return {
    ...base,
    hero: {
      ...base.hero,
      ...(patch.hero || {}),
    },
    splitCards: {
      pro: {
        ...base.splitCards.pro,
        ...(patch.splitCards?.pro || {}),
      },
      player: {
        ...base.splitCards.player,
        ...(patch.splitCards?.player || {}),
      },
    },
    platformSection: {
      ...base.platformSection,
      ...(patch.platformSection || {}),
      whiteLabel: {
        ...base.platformSection.whiteLabel,
        ...(patch.platformSection?.whiteLabel || {}),
      },
      publicWeb: {
        ...base.platformSection.publicWeb,
        ...(patch.platformSection?.publicWeb || {}),
      },
      aiAgentCard: {
        ...base.platformSection.aiAgentCard,
        ...(patch.platformSection?.aiAgentCard || {}),
      },
      appCard: {
        ...base.platformSection.appCard,
        ...(patch.platformSection?.appCard || {}),
      },
      aiAgent: {
        ...base.platformSection.aiAgent,
        ...(patch.platformSection?.aiAgent || {}),
        channels: patch.platformSection?.aiAgent?.channels
          ? patch.platformSection.aiAgent.channels
          : base.platformSection.aiAgent.channels,
      },
    },
    proSection: {
      ...base.proSection,
      ...(patch.proSection || {}),
      modules: patch.proSection?.modules ? patch.proSection.modules : base.proSection.modules,
      roles: patch.proSection?.roles ? patch.proSection.roles : base.proSection.roles,
    },
    playerSection: {
      ...base.playerSection,
      ...(patch.playerSection || {}),
      points: patch.playerSection?.points ? patch.playerSection.points : base.playerSection.points,
    },
    ctaSection: {
      ...base.ctaSection,
      ...(patch.ctaSection || {}),
    },
  };
}

/**
 * Resolves the effective HomeContent for any public language, combining
 * shared media/settings from `base`, default public translations from `getHomeLocalized`,
 * and any CMS overrides saved in `/superadmin`.
 */
export function resolveHomeContentForLanguage(
  base: HomeContent,
  language: PublicLanguageCode,
  localeOverrides: HomeCmsLocaleOverridesMap
): HomeContent {
  if (language === 'es') {
    return deepClone(base);
  }

  const loc = getHomeLocalized(language);
  const localizedBase: HomeContent = {
    introBrand: { ...base.introBrand },
    hero: {
      ...base.hero,
      title: loc.hero.title,
      subtitle: loc.hero.subtitle,
      primaryCta: loc.hero.primaryCta,
      secondaryCta: loc.hero.secondaryCta,
      imageAlt: loc.hero.imageAlt,
    },
    splitCards: {
      pro: {
        ...base.splitCards.pro,
        ...loc.splitCards.pro,
        imageUrl: base.splitCards.pro.imageUrl,
      },
      player: {
        ...base.splitCards.player,
        ...loc.splitCards.player,
        imageUrl: base.splitCards.player.imageUrl,
      },
    },
    platformSection: {
      ...loc.platformSection,
      aiAgent: {
        ...loc.platformSection.aiAgent,
        channels: loc.platformSection.aiAgent.channels.map((ch) => {
          const baseCh = base.platformSection.aiAgent.channels.find((b) => b.id === ch.id);
          return baseCh ? { ...ch, enabled: baseCh.enabled } : ch;
        }),
      },
    },
    proSection: {
      ...base.proSection,
      title: loc.proSection.title,
      rolesTitle: loc.proSection.rolesTitle,
      laptopMockup: { ...base.proSection.laptopMockup, ...loc.proSection.laptopMockup },
      mobileMockup: { ...base.proSection.mobileMockup, ...loc.proSection.mobileMockup },
      roles: deepClone(loc.proSection.roles),
    },
    playerSection: {
      ...base.playerSection,
      title: loc.playerSection.title,
      subtitle: loc.playerSection.subtitle,
      backgroundImageAlt: loc.playerSection.backgroundImageAlt,
      ctaLabel: loc.playerSection.ctaLabel,
      points: deepClone(loc.playerSection.points),
      mockup: { ...base.playerSection.mockup, ...loc.playerSection.mockup },
    },
    ctaSection: {
      ...loc.ctaSection,
      contactEmail: base.ctaSection.contactEmail,
    },
  };

  return mergeLocalePatch(localizedBase, localeOverrides[language]);
}

export function extractLocalePatch(content: HomeContent): HomeCmsLocalePatch {
  return {
    hero: {
      title: content.hero.title,
      subtitle: content.hero.subtitle,
      primaryCta: content.hero.primaryCta,
      secondaryCta: content.hero.secondaryCta,
      imageAlt: content.hero.imageAlt,
    },
    splitCards: {
      pro: {
        prefix: content.splitCards.pro.prefix,
        highlight: content.splitCards.pro.highlight,
        subtitle: content.splitCards.pro.subtitle,
        ctaLabel: content.splitCards.pro.ctaLabel,
        imageAlt: content.splitCards.pro.imageAlt,
      },
      player: {
        prefix: content.splitCards.player.prefix,
        highlight: content.splitCards.player.highlight,
        subtitle: content.splitCards.player.subtitle,
        ctaLabel: content.splitCards.player.ctaLabel,
        imageAlt: content.splitCards.player.imageAlt,
      },
    },
    platformSection: {
      eyebrow: content.platformSection.eyebrow,
      title: content.platformSection.title,
      subtitle: content.platformSection.subtitle,
      featuresCtaLabel: content.platformSection.featuresCtaLabel,
      whiteLabel: deepClone(content.platformSection.whiteLabel),
      publicWeb: deepClone(content.platformSection.publicWeb),
      aiAgentCard: deepClone(content.platformSection.aiAgentCard),
      appCard: deepClone(content.platformSection.appCard),
      aiAgent: {
        agentName: content.platformSection.aiAgent.agentName,
        welcomeMessage: content.platformSection.aiAgent.welcomeMessage,
        title: content.platformSection.aiAgent.title,
        subtitle: content.platformSection.aiAgent.subtitle,
        ctaLabel: content.platformSection.aiAgent.ctaLabel,
        disclaimer: content.platformSection.aiAgent.disclaimer,
        whiteLabelNote: content.platformSection.aiAgent.whiteLabelNote,
        channels: deepClone(content.platformSection.aiAgent.channels),
      },
    },
    proSection: {
      title: content.proSection.title,
      rolesTitle: content.proSection.rolesTitle,
      allSolutionsCtaLabel: content.proSection.allSolutionsCtaLabel,
      clubRoleCtaLabel: content.proSection.clubRoleCtaLabel,
      modules: deepClone(content.proSection.modules),
      roles: deepClone(content.proSection.roles),
    },
    playerSection: {
      title: content.playerSection.title,
      subtitle: content.playerSection.subtitle,
      backgroundImageAlt: content.playerSection.backgroundImageAlt,
      ctaLabel: content.playerSection.ctaLabel,
      points: deepClone(content.playerSection.points),
    },
    ctaSection: deepClone(content.ctaSection),
  };
}

export function getHomeContentForMode(
  state: HomeCmsState,
  language: PublicLanguageCode,
  mode: 'draft' | 'published'
): HomeContent {
  if (mode === 'published') {
    return resolveHomeContentForLanguage(state.publishedBase, language, state.publishedLocales);
  }
  const effectiveBase = state.draftBase || state.publishedBase;
  const effectiveLocales: HomeCmsLocaleOverridesMap = {
    ...state.publishedLocales,
    ...state.draftLocales,
  };
  return resolveHomeContentForLanguage(effectiveBase, language, effectiveLocales);
}

export function getLanguageBadgeState(
  state: HomeCmsState,
  language: PublicLanguageCode
): HomeCmsLanguageBadgeState {
  if (state.meta.draftLanguages.includes(language)) return 'draft';
  if (language === 'es') {
    const isModifiedEs =
      JSON.stringify(state.publishedBase.hero.title) !==
        JSON.stringify(DEFAULT_HOME_CONTENT.hero.title) ||
      JSON.stringify(state.publishedBase.hero.subtitle) !==
        JSON.stringify(DEFAULT_HOME_CONTENT.hero.subtitle) ||
      Boolean(state.publishedBase.hero.videoUrl?.trim());
    return isModifiedEs ? 'custom' : 'base';
  }
  return state.publishedLocales[language] ? 'custom' : 'base';
}

export function countCustomizedLanguages(state: HomeCmsState): number {
  let count = 0;
  for (const lang of HOME_CMS_LANGUAGE_OPTIONS) {
    if (getLanguageBadgeState(state, lang.code) !== 'base') {
      count += 1;
    }
  }
  return count;
}

function appendHistory(
  meta: HomeCmsMeta,
  entry: Omit<HomeCmsHistoryEntry, 'id' | 'timestamp'>
): HomeCmsHistoryEntry[] {
  const next: HomeCmsHistoryEntry = {
    id: `home-hist-${Date.now()}`,
    timestamp: nowTimestamp(),
    ...entry,
  };
  return [next, ...meta.history].slice(0, 50);
}

function mergeSharedMediaIntoBase(base: HomeContent, updated: HomeContent): HomeContent {
  return {
    ...base,
    introBrand: { ...updated.introBrand },
    hero: {
      ...base.hero,
      imageUrl: updated.hero.imageUrl,
      videoUrl: updated.hero.videoUrl,
      focalPoint: updated.hero.focalPoint,
    },
    splitCards: {
      pro: {
        ...base.splitCards.pro,
        imageUrl: updated.splitCards.pro.imageUrl,
      },
      player: {
        ...base.splitCards.player,
        imageUrl: updated.splitCards.player.imageUrl,
      },
    },
    platformSection: {
      ...base.platformSection,
      aiAgent: {
        ...base.platformSection.aiAgent,
        channels: base.platformSection.aiAgent.channels.map((ch) => {
          const edited = updated.platformSection.aiAgent.channels.find((c) => c.id === ch.id);
          return edited ? { ...ch, enabled: edited.enabled } : ch;
        }),
      },
    },
    proSection: {
      ...base.proSection,
      laptopMockup: {
        ...base.proSection.laptopMockup,
        imageUrl: updated.proSection.laptopMockup.imageUrl,
      },
      mobileMockup: {
        ...base.proSection.mobileMockup,
        imageUrl: updated.proSection.mobileMockup.imageUrl,
      },
    },
    playerSection: {
      ...base.playerSection,
      backgroundImageUrl: updated.playerSection.backgroundImageUrl,
      mockup: {
        ...base.playerSection.mockup,
        imageUrl: updated.playerSection.mockup.imageUrl,
      },
    },
    ctaSection: {
      ...base.ctaSection,
      contactEmail: updated.ctaSection.contactEmail,
    },
  };
}

export function saveHomeCmsDraft(params: {
  language: PublicLanguageCode;
  content: HomeContent;
  actor: string;
  mediaChanged?: boolean;
}): HomeCmsState {
  const current = loadHomeCmsState();
  const prevBase = current.draftBase || current.publishedBase;
  const nextLocales: HomeCmsLocaleOverridesMap = { ...current.draftLocales };

  let nextBase: HomeContent;
  if (params.language === 'es') {
    nextBase = deepClone(params.content);
  } else {
    nextBase = mergeSharedMediaIntoBase(prevBase, params.content);
    nextLocales[params.language] = extractLocalePatch(params.content);
  }

  const nextDraftBundle: HomeCmsDraftBundle = {
    baseContent: nextBase,
    locales: nextLocales,
  };
  writeJsonStorage(HQ_HOME_CMS_DRAFT_KEY, nextDraftBundle);

  const draftLanguages = Array.from(
    new Set([...current.meta.draftLanguages, params.language])
  ) as PublicLanguageCode[];

  const mediaAction = Boolean(params.mediaChanged);
  const nextMeta: HomeCmsMeta = {
    ...current.meta,
    status: 'draft',
    lastEditedLanguage: params.language,
    draftUpdatedAt: nowTimestamp(),
    draftLanguages,
    history: appendHistory(current.meta, {
      actor: params.actor,
      language: params.language,
      languageName: getHomeLanguageName(params.language),
      action: mediaAction ? 'media_updated' : 'draft_saved',
      version: current.meta.version,
      summary: mediaAction
        ? `Portada actualizada en borrador (${getHomeLanguageName(params.language)})`
        : `Borrador guardado en ${getHomeLanguageName(params.language)}`,
      details: mediaAction
        ? `Se modificó la imagen, vídeo o encuadre del Hero. Pendiente de publicar para hacerlo visible.`
        : `Cambios guardados en los bloques de ${getHomeLanguageName(params.language)}. Pendiente de publicación.`,
    }),
  };
  writeJsonStorage(HQ_HOME_CMS_META_KEY, nextMeta);

  return loadHomeCmsState();
}

export function publishHomeCms(params: {
  actor: string;
  language?: PublicLanguageCode;
  content?: HomeContent;
  summary?: string;
}): HomeCmsState {
  const current = loadHomeCmsState();
  let nextBase = current.draftBase ? deepClone(current.draftBase) : deepClone(current.publishedBase);
  const nextLocales: HomeCmsLocaleOverridesMap = {
    ...current.publishedLocales,
    ...current.draftLocales,
  };
  const affectedLangs = new Set<PublicLanguageCode>(current.meta.draftLanguages);

  if (params.language && params.content) {
    affectedLangs.add(params.language);
    if (params.language === 'es') {
      nextBase = deepClone(params.content);
    } else {
      nextBase = mergeSharedMediaIntoBase(nextBase, params.content);
      nextLocales[params.language] = extractLocalePatch(params.content);
    }
  }

  // Persist Spanish base & shared hero media into the live HomeContent storage key
  saveHomeContent(nextBase);
  writeJsonStorage(HQ_HOME_CMS_LOCALES_KEY, nextLocales);
  removeStorage(HQ_HOME_CMS_DRAFT_KEY);

  const nextVersion = current.meta.version + 1;
  const langList = Array.from(affectedLangs);
  const singleLang = langList.length === 1 ? langList[0] : 'all';
  const langLabel =
    singleLang === 'all'
      ? langList.length > 1
        ? `${langList.length} idiomas`
        : 'Todos los idiomas'
      : getHomeLanguageName(singleLang);

  const nextMeta: HomeCmsMeta = {
    ...current.meta,
    status: 'published',
    version: nextVersion,
    lastPublishedAt: nowTimestamp(),
    lastPublishedBy: params.actor,
    lastEditedLanguage: params.language || current.meta.lastEditedLanguage || 'es',
    draftUpdatedAt: null,
    draftLanguages: [],
    history: appendHistory(current.meta, {
      actor: params.actor,
      language: singleLang,
      languageName: langLabel,
      action: 'published',
      version: nextVersion,
      summary: params.summary || `Publicación v${nextVersion} · ${langLabel}`,
      details:
        langList.length > 0
          ? `Versión v${nextVersion} publicada con cambios en: ${langList.map((c) => getHomeLanguageName(c)).join(', ')}.`
          : `Versión v${nextVersion} publicada y activa en la portada.`,
    }),
  };
  writeJsonStorage(HQ_HOME_CMS_META_KEY, nextMeta);

  return loadHomeCmsState();
}

export function discardHomeCmsDraft(): HomeCmsState {
  const current = loadHomeCmsState();
  removeStorage(HQ_HOME_CMS_DRAFT_KEY);
  const nextMeta: HomeCmsMeta = {
    ...current.meta,
    status: 'published',
    draftUpdatedAt: null,
    draftLanguages: [],
  };
  writeJsonStorage(HQ_HOME_CMS_META_KEY, nextMeta);
  return loadHomeCmsState();
}

export function restoreHomeCmsLanguage(
  language: PublicLanguageCode,
  actor: string
): HomeCmsState {
  const current = loadHomeCmsState();
  const nextPublishedLocales = { ...current.publishedLocales };
  const nextDraftLocales = { ...current.draftLocales };

  if (language === 'es') {
    resetHomeContent();
  } else {
    delete nextPublishedLocales[language];
    delete nextDraftLocales[language];
    writeJsonStorage(HQ_HOME_CMS_LOCALES_KEY, nextPublishedLocales);
  }

  const remainingDraftLangs = current.meta.draftLanguages.filter((c) => c !== language);
  if (language === 'es' && remainingDraftLangs.length === 0) {
    removeStorage(HQ_HOME_CMS_DRAFT_KEY);
  } else if (Object.keys(nextDraftLocales).length === 0 && !current.draftBase) {
    removeStorage(HQ_HOME_CMS_DRAFT_KEY);
  } else {
    writeJsonStorage(HQ_HOME_CMS_DRAFT_KEY, {
      baseContent: language === 'es' ? undefined : current.draftBase || undefined,
      locales: nextDraftLocales,
    });
  }

  const nextVersion = current.meta.version + 1;
  const langName = getHomeLanguageName(language);
  const nextMeta: HomeCmsMeta = {
    ...current.meta,
    status: remainingDraftLangs.length > 0 ? 'draft' : 'published',
    version: nextVersion,
    lastPublishedAt: nowTimestamp(),
    lastPublishedBy: actor,
    lastEditedLanguage: language,
    draftLanguages: remainingDraftLangs,
    draftUpdatedAt: remainingDraftLangs.length > 0 ? current.meta.draftUpdatedAt : null,
    history: appendHistory(current.meta, {
      actor,
      language,
      languageName: langName,
      action: 'restored',
      version: nextVersion,
      summary: `${langName} restaurado a los valores originales`,
      details: `Se han eliminado las ediciones personalizadas de ${langName} y se muestran de nuevo los textos base.`,
    }),
  };
  writeJsonStorage(HQ_HOME_CMS_META_KEY, nextMeta);

  return loadHomeCmsState();
}

export function restoreAllHomeCms(actor: string): HomeCmsState {
  const current = loadHomeCmsState();
  resetHomeContent();
  removeStorage(HQ_HOME_CMS_LOCALES_KEY);
  removeStorage(HQ_HOME_CMS_DRAFT_KEY);

  const nextVersion = current.meta.version + 1;
  const nextMeta: HomeCmsMeta = {
    ...current.meta,
    status: 'published',
    version: nextVersion,
    lastPublishedAt: nowTimestamp(),
    lastPublishedBy: actor,
    lastEditedLanguage: 'es',
    draftLanguages: [],
    draftUpdatedAt: null,
    history: appendHistory(current.meta, {
      actor,
      language: 'all',
      languageName: 'Todos los idiomas',
      action: 'restored',
      version: nextVersion,
      summary: 'Inicio restaurado a su configuración original',
      details: 'Se han restablecido los textos, imágenes y portada de todos los idiomas a la versión base.',
    }),
  };
  writeJsonStorage(HQ_HOME_CMS_META_KEY, nextMeta);

  return loadHomeCmsState();
}
