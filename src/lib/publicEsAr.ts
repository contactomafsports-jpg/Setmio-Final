import { SUPPORTED_LANGUAGES, type LanguageOption, type SupportedLanguage } from './i18n';

export type PublicLanguageCode = SupportedLanguage | 'es-AR';

export interface PublicLanguageOption {
  code: PublicLanguageCode;
  name: string;
  flag: string;
}

export const PUBLIC_LANG_STORAGE_KEY = 'setmio_public_lang';

const ES_AR_OPTION: PublicLanguageOption = {
  code: 'es-AR',
  name: 'Español (Argentina)',
  flag: 'AR',
};

const esIndex = SUPPORTED_LANGUAGES.findIndex((l) => l.code === 'es');
export const PUBLIC_LANGUAGES: PublicLanguageOption[] =
  esIndex >= 0
    ? [
        ...(SUPPORTED_LANGUAGES.slice(0, esIndex + 1) as PublicLanguageOption[]),
        ES_AR_OPTION,
        ...(SUPPORTED_LANGUAGES.slice(esIndex + 1) as PublicLanguageOption[]),
      ]
    : [ES_AR_OPTION, ...(SUPPORTED_LANGUAGES as PublicLanguageOption[])];

export function isPublicLanguageCode(code?: string | null): code is PublicLanguageCode {
  if (!code) return false;
  return PUBLIC_LANGUAGES.some((l) => l.code.toLowerCase() === code.trim().toLowerCase());
}

export function normalizePublicLanguage(code?: string | null): PublicLanguageCode | null {
  if (!code) return null;
  const raw = code.trim().toLowerCase();
  if (raw === 'es-ar' || raw === 'es_ar') return 'es-AR';
  const base = raw.split(/[-_]/)[0];
  const matched = SUPPORTED_LANGUAGES.find((l: LanguageOption) => l.code === base);
  return matched ? matched.code : null;
}

export function getBaseLanguage(code: PublicLanguageCode): SupportedLanguage {
  return code === 'es-AR' ? 'es' : code;
}

/** Preserve leading capitalization pattern (UPPER / Title / lower). */
function matchCase(source: string, target: string): string {
  if (!source) return target;
  if (source === source.toUpperCase() && source !== source.toLowerCase()) {
    return target.toUpperCase();
  }
  const first = source[0];
  if (first && first === first.toUpperCase() && first !== first.toLowerCase()) {
    return target.charAt(0).toUpperCase() + target.slice(1);
  }
  return target;
}

const SKIP_OBJECT_KEYS = new Set([
  'id',
  'slug',
  'path',
  'href',
  'url',
  'to',
  'route',
  'icon',
  'image',
  'src',
  'imageSrc',
  'videoSrc',
  'coverImage',
  'avatar',
  'logo',
  'color',
  'accent',
  'variant',
  'className',
  'badgeColor',
  'page',
  'pageKey',
  'targetPage',
  'demoId',
  'subRole',
  'email',
  'phone',
  'code',
  'lang',
  'currency',
  'planId',
  'key',
  'type',
  'role',
  'publishedAt',
  'readingTime',
  'domoticaHref',
]);

// Regex rules applied in order. Protects URLs/domains/emails and non-padel idioms.
const ES_AR_REPLACEMENTS: Array<[RegExp, (match: string, ...args: string[]) => string]> = [
  // Multi-word phrases & duplicates first (order matters)
  [/\b([Rr]eservas)\s+y\s+turnos\b/g, (m) => matchCase(m, 'turnos')],
  [/\b([Rr]eserva)\s+y\s+turno\b/g, (m) => matchCase(m, 'turno')],
  [/\b([Rr]eservas),\s*turnos\s+y\s+permisos\b/g, (m) => matchCase(m, 'turnos y permisos')],
  [/\b([Cc]uadrante)\s+multi-?pistas?\b/g, (m) => matchCase(m, 'grilla multicancha')],
  [/\b([Cc]uadrantes?)\s+de\s+pistas\b/g, (m, c) => `${matchCase(c, c.toLowerCase().endsWith('s') ? 'grillas' : 'grilla')} de canchas`],
  [/\b([Cc]uadrantes?)\s+de\s+reservas\b/g, (m, c) => `${matchCase(c, c.toLowerCase().endsWith('s') ? 'grillas' : 'grilla')} de turnos`],
  [/\b([Cc]uadrante)\s+en\s+vivo\b/g, (m) => matchCase(m, 'grilla en vivo')],
  [/\b([Cc]uadrante)\s+[Ii]nteligente\s+de\s+[Rr]eservas\b/g, (m) => matchCase(m, 'grilla inteligente de turnos')],
  [/\b([Mm]otor)\s+de\s+reservas\b/g, (m) => matchCase(m, 'motor de turnos')],
  [/\b([Mm]otor)\s+de\s+cuadrantes\b/g, (m) => matchCase(m, 'motor de grillas')],
  [/\b([Ww]eb)\s+de\s+reservas\b/g, (m) => matchCase(m, 'web de turnos')],
  [/\b([Aa]pp)\s+de\s+reservas\b/g, (m) => matchCase(m, 'app de turnos')],
  [/\b([Ss]istema)\s+de\s+reservas\b/g, (m) => matchCase(m, 'sistema de turnos')],
  [/\b([Gg]estión)\s+de\s+reservas\b/g, (m) => matchCase(m, 'gestión de turnos')],
  [/\b([Rr]eserva)\s+de\s+pistas\b/g, (m) => matchCase(m, 'turno de canchas')],
  [/\b([Rr]eserva)\s+de\s+pista\b/g, (m) => matchCase(m, 'turno de cancha')],
  [/\b([Rr]eservas)\s+de\s+pistas\b/g, (m) => matchCase(m, 'turnos de canchas')],
  [/\b([Rr]eservas)\s+y\s+pistas\b/g, (m) => matchCase(m, 'turnos y canchas')],
  [/\b([Rr]eservas)\s+y\s+PIN\b/g, (m) => matchCase(m, 'turnos y PIN')],
  [/\b([Rr]eservas)\s+y\s+agenda\b/g, (m) => matchCase(m, 'turnos y agenda')],
  [/\b([Rr]eservas)\s+y\s+horarios\b/g, (m) => matchCase(m, 'turnos y horarios')],
  [/\b([Rr]eservas)\s+hoy\b/g, (m) => matchCase(m, 'turnos hoy')],
  [/\b([Rr]eservas)\s+futuras\b/g, (m) => matchCase(m, 'turnos futuros')],
  [/\b([Rr]eserva)\s+futura\b/g, (m) => matchCase(m, 'turno futuro')],
  [/\b([Rr]eservas)\s+aprobadas\b/g, (m) => matchCase(m, 'turnos aprobados')],
  [/\b([Rr]eserva)\s+aprobada\b/g, (m) => matchCase(m, 'turno aprobado')],
  [/\b([Rr]eservas)\s+confirmadas\b/g, (m) => matchCase(m, 'turnos confirmados')],
  [/\b([Rr]eserva)\s+confirmada\b/g, (m) => matchCase(m, 'turno confirmado')],
  [/\b([Rr]eservas)\s+canceladas\b/g, (m) => matchCase(m, 'turnos cancelados')],
  [/\b([Rr]eserva)\s+cancelada\b/g, (m) => matchCase(m, 'turno cancelado')],
  [/\b([Rr]eservas)\s+activas\b/g, (m) => matchCase(m, 'turnos activos')],
  [/\b([Rr]eserva)\s+activa\b/g, (m) => matchCase(m, 'turno activo')],
  [/\b([Rr]eservas)\s+directas\b/g, (m) => matchCase(m, 'turnos directos')],
  [/\b([Rr]eserva)\s+directa\b/g, (m) => matchCase(m, 'turno directo')],
  [/\b([Rr]eservas)\s+rápidas\b/g, (m) => matchCase(m, 'turnos rápidos')],
  [/\b([Rr]eserva)\s+rápida\b/g, (m) => matchCase(m, 'turno rápido')],
  [/\b([Rr]eservas)\s+recurrentes\b/g, (m) => matchCase(m, 'turnos recurrentes')],
  [/\b([Rr]eserva)\s+recurrente\b/g, (m) => matchCase(m, 'turno recurrente')],
  [/\b([Rr]eservas)\s+fijas\b/g, (m) => matchCase(m, 'turnos fijos')],
  [/\b([Rr]eserva)\s+fija\b/g, (m) => matchCase(m, 'turno fijo')],
  [/\b([Rr]eservas)\s+automáticas\b/g, (m) => matchCase(m, 'turnos automáticos')],
  [/\b([Rr]eserva)\s+automática\b/g, (m) => matchCase(m, 'turno automático')],
  [/\b([Rr]eservas)\s+divididas\b/g, (m) => matchCase(m, 'turnos divididos')],
  [/\b([Rr]eservas)\s+diarias\b/g, (m) => matchCase(m, 'turnos diarios')],
  [/\b([Rr]eserva)\s+diaria\b/g, (m) => matchCase(m, 'turno diario')],
  [/\b([Rr]eservas)\s+online\b/g, (m) => matchCase(m, 'turnos online')],
  [/\b([Rr]eserva)\s+online\b/g, (m) => matchCase(m, 'turno online')],
  [/\b([Pp]or)\s+reserva\b/g, (m) => matchCase(m, 'por turno')],
  [/\b([Ss]obre)\s+reservas\b/g, (m) => matchCase(m, 'sobre turnos')],
  [/\b([Dd]e)\s+las\s+reservas\b/g, (m) => matchCase(m, 'de los turnos')],
  [/\b([Dd]e)\s+la\s+reserva\b/g, (m) => matchCase(m, 'del turno')],
  [/\b([Dd]e)\s+reservas\b/g, (m) => matchCase(m, 'de turnos')],
  [/\b([Aa])\s+reservas\b/g, (m) => matchCase(m, 'a turnos')],
  [/\b([Ee]n)\s+reservas\b/g, (m) => matchCase(m, 'en turnos')],
  [/\b([Cc]on)\s+reservas\b/g, (m) => matchCase(m, 'con turnos')],
  [/\b([Ss]in)\s+reserva\b/g, (m) => matchCase(m, 'sin turno')],
  [/\b([Cc]ada)\s+reserva\b/g, (m) => matchCase(m, 'cada turno')],
  [/\b([Ll]as)\s+reservas\b/g, (m, a) => `${matchCase(a, 'los')} turnos`],
  [/\b([Ll]a)\s+reserva\b/g, (m, a) => `${matchCase(a, 'el')} turno`],
  [/\b([Uu]na)\s+reserva\b/g, (m, a) => `${matchCase(a, 'un')} turno`],
  [/\b([Ee]sta)\s+reserva\b/g, (m, a) => `${matchCase(a, 'este')} turno`],
  [/\b([Ee]sa)\s+reserva\b/g, (m, a) => `${matchCase(a, 'ese')} turno`],
  [/\b([Tt]u)\s+reserva\b/g, (m, a) => `${a} turno`],
  [/\b([Tt]us)\s+reservas\b/g, (m, a) => `${a} turnos`],
  [/\b([Nn]uestra)\s+reserva\b/g, (m, a) => `${matchCase(a, 'nuestro')} turno`],
  [/\b([Nn]uestras)\s+reservas\b/g, (m, a) => `${matchCase(a, 'nuestros')} turnos`],
  [/\b([Nn]ueva)\s+reserva\b/g, (m, a) => `${matchCase(a, 'nuevo')} turno`],
  [/\b([Nn]uevas)\s+reservas\b/g, (m, a) => `${matchCase(a, 'nuevos')} turnos`],
  [/\b([Pp]róxima)\s+reserva\b/g, (m, a) => `${matchCase(a, 'próximo')} turno`],
  [/\b([Pp]róximas)\s+reservas\b/g, (m, a) => `${matchCase(a, 'próximos')} turnos`],
  [/\b([Tt]odas)\s+las\s+reservas\b/g, (m, a) => `${matchCase(a, 'todos')} los turnos`],
  [/\b([Tt]oda)\s+reserva\b/g, (m, a) => `${matchCase(a, 'todo')} turno`],
  [/\b([Oo]tras)\s+reservas\b/g, (m, a) => `${matchCase(a, 'otros')} turnos`],
  [/\b([Oo]tra)\s+reserva\b/g, (m, a) => `${matchCase(a, 'otro')} turno`],
  [/\b([Pp]rimera)\s+reserva\b/g, (m, a) => `${matchCase(a, 'primer')} turno`],
  [/\b([Ss]us)\s+reservas\b/g, (m, a) => `${a} turnos`],
  [/\b([Ss]u)\s+reserva\b/g, (m, a) => `${a} turno`],
  [/\b([Mm]is)\s+reservas\b/g, (m, a) => `${a} turnos`],
  [/\b([Mm]i)\s+reserva\b/g, (m, a) => `${a} turno`],
  [/\b([Rr]eservas)\b/g, (m) => matchCase(m, 'turnos')],
  // Lone capitalized "Reserva" when clearly a noun/heading (not imperative "Reserva tu cancha / canchas / huecos / ahora")
  [/\bReserva\b(?!\s+(?:tu|tus|un|una|cancha|canchas|pista|pistas|hora|horarios?|huecos?|plazas?|lugares?|ahora|hoy|online\s+en|directamente|a\s+través|en\s+tiempo))/g, () => 'Turno'],

  // Partida / partidas → partido / partidos (with gender concordance)
  [/\b([Ll]as)\s+partidas\s+(abiertas|privadas|completas|amistosas|competitivas|finalizadas|canceladas|creadas|cerradas|niveladas|organizadas|rápidas|activas|programadas|publicadas)\b/g, (_, a, adj) => {
    const masc = adj.replace(/as$/, 'os');
    return `${matchCase(a, 'los')} partidos ${masc}`;
  }],
  [/\b([Ll]a)\s+partida\s+(abierta|privada|completa|amistosa|competitiva|finalizada|cancelada|creada|cerrada|nivelada|organizada|rápida|activa|programada|publicada)\b/g, (_, a, adj) => {
    const masc = adj.replace(/a$/, 'o');
    return `${matchCase(a, 'el')} partido ${masc}`;
  }],
  [/\b([Uu]na)\s+partida\s+(abierta|privada|completa|amistosa|competitiva|finalizada|cancelada|creada|cerrada|nivelada|organizada|rápida|activa|programada|publicada)\b/g, (_, a, adj) => {
    const masc = adj.replace(/a$/, 'o');
    return `${matchCase(a, 'un')} partido ${masc}`;
  }],
  [/\b([Ee]sta)\s+partida\s+(abierta|privada|completa|amistosa|competitiva|finalizada|cancelada|creada|cerrada|nivelada|organizada|rápida|activa|programada|publicada)\b/g, (_, a, adj) => {
    const masc = adj.replace(/a$/, 'o');
    return `${matchCase(a, 'este')} partido ${masc}`;
  }],
  [/\b([Tt]orneos)\s+y\s+partidas\b/g, (m) => matchCase(m, 'torneos y partidos')],
  [/\b([Mm]is)\s+partidas\b/g, (_, a) => `${a} partidos`],
  [/\b([Tt]us)\s+partidas\b/g, (_, a) => `${a} partidos`],
  [/\b([Ss]us)\s+partidas\b/g, (_, a) => `${a} partidos`],
  [/\b([Ll]as)\s+partidas\b/g, (_, a) => `${matchCase(a, 'los')} partidos`],
  [/\b([Ll]a)\s+partida\b/g, (_, a) => `${matchCase(a, 'el')} partido`],
  [/\b([Uu]na)\s+partida\b/g, (_, a) => `${matchCase(a, 'un')} partido`],
  [/\b([Ee]sta)\s+partida\b/g, (_, a) => `${matchCase(a, 'este')} partido`],
  [/\b([Ee]sa)\s+partida\b/g, (_, a) => `${matchCase(a, 'ese')} partido`],
  [/\b([Tt]odas)\s+las\s+partidas\b/g, (_, a) => `${matchCase(a, 'todos')} los partidos`],
  [/\b([Nn]uevas)\s+partidas\b/g, (_, a) => `${matchCase(a, 'nuevos')} partidos`],
  [/\b([Nn]ueva)\s+partida\b/g, (_, a) => `${matchCase(a, 'nuevo')} partido`],
  [/\b([Oo]tras)\s+partidas\b/g, (_, a) => `${matchCase(a, 'otros')} partidos`],
  [/\b([Oo]tra)\s+partida\b/g, (_, a) => `${matchCase(a, 'otro')} partido`],
  [/\b([Dd]e)\s+la\s+partida\b/g, (m) => matchCase(m, 'del partido')],
  [/\b([Aa])\s+la\s+partida\b/g, (m) => matchCase(m, 'al partido')],
  [/\b([Pp]artidas)\s+(abiertas|privadas|completas|amistosas|competitivas|finalizadas|canceladas|creadas|cerradas|niveladas|organizadas|rápidas|activas|programadas|publicadas)\b/g, (_, p, adj) => {
    const masc = adj.replace(/as$/, 'os');
    return `${matchCase(p, 'partidos')} ${masc}`;
  }],
  [/\b([Pp]artida)\s+(abierta|privada|completa|amistosa|competitiva|finalizada|cancelada|creada|cerrada|nivelada|organizada|rápida|activa|programada|publicada)\b/g, (_, p, adj) => {
    const masc = adj.replace(/a$/, 'o');
    return `${matchCase(p, 'partido')} ${masc}`;
  }],
  [/\bPARTIDAS\b/g, () => 'PARTIDOS'],
  [/\bPARTIDA\b/g, () => 'PARTIDO'],
  [/\b([Pp]artidas)\b/g, (m) => matchCase(m, 'partidos')],
  [/\b([Pp]artida)\b/g, (m) => matchCase(m, 'partido')],

  // Pista / pistas → cancha / canchas (both feminine, direct agreement)
  [/\bPISTAS\b/g, () => 'CANCHAS'],
  [/\bPISTA\b/g, () => 'CANCHA'],
  [/\b([Pp]istas)\b/g, (m) => matchCase(m, 'canchas')],
  [/\b([Pp]ista)\b/g, (m) => matchCase(m, 'cancha')],

  // Pala / palas → paleta / paletas (both feminine, strict word boundary)
  [/\bPALAS\b/g, () => 'PALETAS'],
  [/\bPALA\b/g, () => 'PALETA'],
  [/\b([Pp]alas)\b/g, (m) => matchCase(m, 'paletas')],
  [/\b([Pp]ala)\b/g, (m) => matchCase(m, 'paleta')],

  // Cuadrante → grilla (common Argentine scheduling term)
  [/\bCUADRANTES\b/g, () => 'GRILLAS'],
  [/\bCUADRANTE\b/g, () => 'GRILLA'],
  [/\b([Cc]uadrantes)\b/g, (m) => matchCase(m, 'grillas')],
  [/\b([Cc]uadrante)\b/g, (m) => matchCase(m, 'grilla')],
];

export function toArgentinePublicText(text: string): string {
  if (!text) return text;
  // Skip URLs, emails, paths, and bare domains
  const trimmed = text.trim();
  if (
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed) ||
    /^\/[^\s]*$/.test(trimmed) ||
    /^data:/i.test(trimmed)
  ) {
    return text;
  }

  // Quick bailout if text contains none of the target stems
  if (!/(pista|pala|partida|reserva|cuadrante)/i.test(text)) {
    return text;
  }

  // Protect domains like reservas.tupadelclub.com and non-padel "punto de partida"
  const protectedTokens: string[] = [];
  let result = text.replace(
    /https?:\/\/[^\s)]+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\b[a-z0-9-]+\.[a-z0-9-]+\.(?:com|es|org|net|app|io|ar)\b|\bpuntos?\s+de\s+partida\b|\blínea\s+de\s+partida\b/gi,
    (match) => {
      const token = `__ESAR_PROTECT_${protectedTokens.length}__`;
      protectedTokens.push(match);
      return token;
    }
  );

  for (const [pattern, replacer] of ES_AR_REPLACEMENTS) {
    result = result.replace(pattern, replacer);
  }

  if (protectedTokens.length > 0) {
    result = result.replace(/__ESAR_PROTECT_(\d+)__/g, (_, idx) => protectedTokens[Number(idx)] ?? '');
  }

  return result;
}

const adaptedCache = new WeakMap<object, unknown>();

export function adaptCorporateCopyToEsAr<T>(input: T): T {
  if (input === null || input === undefined) return input;
  if (typeof input === 'string') return toArgentinePublicText(input) as T;
  if (typeof input !== 'object') return input;

  if (adaptedCache.has(input as object)) {
    return adaptedCache.get(input as object) as T;
  }

  if (Array.isArray(input)) {
    const out = input.map((item) => adaptCorporateCopyToEsAr(item));
    adaptedCache.set(input as object, out);
    return out as unknown as T;
  }

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (SKIP_OBJECT_KEYS.has(key)) {
      out[key] = value;
    } else {
      out[key] = adaptCorporateCopyToEsAr(value);
    }
  }
  adaptedCache.set(input as object, out);
  return out as T;
}

export function getPublicEsArLanguageName(): string {
  return 'Español (Argentina)';
}
