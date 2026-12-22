import { HomeContent, loadHomeContent, saveHomeContent } from '../../content/home';

export const HQ_AI_AGENT_STORAGE_KEY = 'setmio_hq_ai_agent_channels_v1';

export type HqAiChannelId = 'web' | 'whatsapp' | 'instagram' | 'facebook';
export type HqAiConnectionStatus = 'disconnected' | 'pending_verification';
export type HqAiTone = 'professional_warm' | 'direct_concise' | 'formal' | 'friendly';
export type HqAiResponseLength = 'short' | 'medium' | 'detailed';
export type HqAiBookingMode = 'info_only' | 'human_confirm';

export interface HqAiChannelConfig {
  id: HqAiChannelId;
  name: string;
  channelTypeLabel: string;
  providerLabel: string;
  badge: string;
  summary: string;
  enabled: boolean;
  connectionStatus: HqAiConnectionStatus;
  connectionNote: string;
  missingRequirements: string[];
  accountIdentifier: string;
  endpointOrHandleLabel: string;
  endpointOrHandlePlaceholder: string;
  assistantName: string;
  tone: HqAiTone;
  responseLength: HqAiResponseLength;
  primaryLanguage: string;
  scheduleLabel: string;
  bookingMode: HqAiBookingMode;
  welcomeMessage: string;
  instructions: string;
  restrictions: string;
  handoffEnabled: boolean;
  handoffContact: string;
  handoffMessage: string;
  sampleQuestion: string;
  sampleAnswer: string;
  updatedAt: string;
}

const TONE_LABELS: Record<HqAiTone, string> = {
  professional_warm: 'Profesional y cercano',
  direct_concise: 'Directo y conciso',
  formal: 'Formal e institucional',
  friendly: 'Cercano y dinámico',
};

const RESPONSE_LENGTH_LABELS: Record<HqAiResponseLength, string> = {
  short: 'Corta (1-2 frases)',
  medium: 'Media (equilibrada)',
  detailed: 'Detallada (con pasos)',
};

const BOOKING_MODE_LABELS: Record<HqAiBookingMode, string> = {
  info_only: 'Solo información y guía',
  human_confirm: 'Derivar reserva al equipo',
};

export const HQ_AI_TONE_OPTIONS: Array<{ value: HqAiTone; label: string }> = [
  { value: 'professional_warm', label: TONE_LABELS.professional_warm },
  { value: 'direct_concise', label: TONE_LABELS.direct_concise },
  { value: 'formal', label: TONE_LABELS.formal },
  { value: 'friendly', label: TONE_LABELS.friendly },
];

export const HQ_AI_LENGTH_OPTIONS: Array<{ value: HqAiResponseLength; label: string }> = [
  { value: 'short', label: RESPONSE_LENGTH_LABELS.short },
  { value: 'medium', label: RESPONSE_LENGTH_LABELS.medium },
  { value: 'detailed', label: RESPONSE_LENGTH_LABELS.detailed },
];

export const HQ_AI_BOOKING_MODE_OPTIONS: Array<{ value: HqAiBookingMode; label: string }> = [
  { value: 'info_only', label: BOOKING_MODE_LABELS.info_only },
  { value: 'human_confirm', label: BOOKING_MODE_LABELS.human_confirm },
];

export function formatAiTone(tone: HqAiTone): string {
  return TONE_LABELS[tone] || TONE_LABELS.professional_warm;
}

export function formatAiResponseLength(len: HqAiResponseLength): string {
  return RESPONSE_LENGTH_LABELS[len] || RESPONSE_LENGTH_LABELS.medium;
}

export function formatAiBookingMode(mode: HqAiBookingMode): string {
  return BOOKING_MODE_LABELS[mode] || BOOKING_MODE_LABELS.info_only;
}

export function formatAiConnectionStatus(status: HqAiConnectionStatus): string {
  return status === 'pending_verification' ? 'Pendiente de verificación' : 'Sin conectar';
}

function nowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function buildDefaultAiChannels(homeContent?: HomeContent): HqAiChannelConfig[] {
  const baseHome = homeContent || loadHomeContent();
  const homeChannels = baseHome.platformSection?.aiAgent?.channels || [];
  const findHomeChannel = (id: HqAiChannelId) => homeChannels.find((c) => c.id === id);

  const webHome = findHomeChannel('web');
  const waHome = findHomeChannel('whatsapp');
  const igHome = findHomeChannel('instagram');
  const fbHome = findHomeChannel('facebook');

  return [
    {
      id: 'web',
      name: webHome?.name || 'Web propia',
      channelTypeLabel: 'Widget web',
      providerLabel: 'Web pública Setmio',
      badge: webHome?.badge || 'Destacado',
      summary:
        webHome?.summary ||
        'Orientación sobre planes, funcionalidades, demos y contacto en la web pública de Setmio.',
      enabled: webHome ? webHome.enabled : true,
      connectionStatus: 'disconnected',
      connectionNote:
        'La conexión de chat real con servidor todavía no está activa. En la web pública solo se muestra una vista informativa.',
      missingRequirements: [
        'Activar el servicio de chat en servidor y vincular las respuestas en tiempo real.',
        'Validar el dominio permitido para cargar el widget público.',
      ],
      accountIdentifier: '',
      endpointOrHandleLabel: 'Dominio autorizado del widget',
      endpointOrHandlePlaceholder: 'Ej. setmio.com',
      assistantName: 'Asistente Setmio',
      tone: 'professional_warm',
      responseLength: 'medium',
      primaryLanguage: 'Auto-detectar idioma del visitante',
      scheduleLabel: 'Atención continua (pendiente de conexión)',
      bookingMode: 'info_only',
      welcomeMessage:
        baseHome.platformSection?.aiAgent?.welcomeMessage ||
        'Hola, te ayudo a conocer Setmio, resolver dudas de planes o solicitar una demostración.',
      instructions:
        'Responde dudas sobre Setmio Pro (para clubes, escuelas, entrenadores y organizadores) y Setmio Player (para jugadores). Explica que los planes son por suscripción mensual o anual sin plan gratuito y deriva al equipo comercial para altas guiadas.',
      restrictions:
        'No prometas fechas cerradas de desarrollo, no inventes precios ni descuentos fuera de catálogo, y no solicites datos bancarios o contraseñas en el chat.',
      handoffEnabled: true,
      handoffContact: baseHome.ctaSection?.contactEmail || 'contacto@setmio.com',
      handoffMessage:
        'Puedo pasar tu consulta al equipo de Setmio para que te respondan personalmente por correo.',
      sampleQuestion:
        webHome?.sampleQuestion || '¿Qué diferencia hay entre Setmio Pro y Setmio Player?',
      sampleAnswer:
        webHome?.sampleAnswer ||
        'Setmio Pro está pensado para gestionar clubes, escuelas y profesionales con su propia marca. Setmio Player acompaña al jugador aficionado en sus partidos y evolución.',
      updatedAt: '2026-04-12 18:45',
    },
    {
      id: 'whatsapp',
      name: waHome?.name || 'WhatsApp',
      channelTypeLabel: 'Mensajería directa',
      providerLabel: 'WhatsApp Business API',
      badge: waHome?.badge || 'WhatsApp Business',
      summary:
        waHome?.summary ||
        'Respuestas breves sobre demos, soporte y alta de clientes en WhatsApp Business.',
      enabled: waHome ? waHome.enabled : true,
      connectionStatus: 'disconnected',
      connectionNote:
        'No hay ninguna línea de WhatsApp Business ni webhook oficial conectado todavía.',
      missingRequirements: [
        'Vincular una cuenta verificada de WhatsApp Business API.',
        'Configurar y validar el webhook de mensajes entrantes y plantillas aprobadas.',
      ],
      accountIdentifier: '',
      endpointOrHandleLabel: 'Número de WhatsApp Business',
      endpointOrHandlePlaceholder: 'Ej. +34 600 000 000',
      assistantName: 'Asistente Setmio WhatsApp',
      tone: 'direct_concise',
      responseLength: 'short',
      primaryLanguage: 'Español (con cambio automático)',
      scheduleLabel: 'Lunes a viernes, 09:00 a 19:00 h',
      bookingMode: 'human_confirm',
      welcomeMessage:
        'Hola, gracias por escribir a Setmio. Indícanos si tienes un club, escuela o juegas al pádel para ayudarte más rápido.',
      instructions:
        'Mantén mensajes cortos y fáciles de leer en móvil. Prioriza resolver en 2 o 3 líneas, pide nombre del club y ciudad si preguntan por alta, y ofrece agendar una demo guiada con el equipo.',
      restrictions:
        'No envíes mensajes masivos ni promociones sin consentimiento. No confirmes integraciones personalizadas ni precios especiales sin revisión humana.',
      handoffEnabled: true,
      handoffContact: baseHome.ctaSection?.contactEmail || 'contacto@setmio.com',
      handoffMessage:
        'Dejo tu mensaje marcado para que una persona de nuestro equipo continúe contigo por aquí o por correo.',
      sampleQuestion:
        waHome?.sampleQuestion || '¿Cómo puedo pedir una demo para mi club?',
      sampleAnswer:
        waHome?.sampleAnswer ||
        'Cuéntanos el nombre del club, número de pistas y un correo de contacto, y el equipo te propone horario para la demo.',
      updatedAt: '2026-04-12 18:45',
    },
    {
      id: 'instagram',
      name: igHome?.name || 'Instagram',
      channelTypeLabel: 'Mensajes directos',
      providerLabel: 'Meta · Instagram Messaging',
      badge: igHome?.badge || 'Mensajes directos',
      summary:
        igHome?.summary ||
        'Atención en mensajes directos para consultas sobre Setmio, demos y eventos.',
      enabled: igHome ? igHome.enabled : true,
      connectionStatus: 'disconnected',
      connectionNote:
        'Falta autorizar la cuenta profesional de Instagram en Meta Business para recibir y responder mensajes.',
      missingRequirements: [
        'Conectar la cuenta profesional de Instagram con la página de empresa.',
        'Activar los permisos de mensajería directa y verificación de webhook en Meta.',
      ],
      accountIdentifier: '',
      endpointOrHandleLabel: 'Usuario profesional de Instagram',
      endpointOrHandlePlaceholder: 'Ej. @setmio.oficial',
      assistantName: 'Setmio Social',
      tone: 'friendly',
      responseLength: 'short',
      primaryLanguage: 'Español (con cambio automático)',
      scheduleLabel: 'Atención automatizada (pendiente de conexión)',
      bookingMode: 'info_only',
      welcomeMessage:
        '¡Hola! Gracias por escribirnos. ¿Quieres información sobre Setmio para tu club o sobre Setmio Player?',
      instructions:
        'Usa un tono cercano, claro y breve adaptado a Instagram. Comparte enlaces oficiales de la web cuando pregunten por funcionalidades o demos, e invita a dejar correo profesional si desean seguimiento comercial.',
      restrictions:
        'No gestiones incidencias técnicas complejas ni datos de facturación por mensaje directo; deriva siempre al canal de soporte oficial.',
      handoffEnabled: true,
      handoffContact: baseHome.ctaSection?.contactEmail || 'contacto@setmio.com',
      handoffMessage:
        'Para ayudarte mejor con tu caso, pásanos tu correo o escríbenos al equipo de soporte.',
      sampleQuestion:
        igHome?.sampleQuestion || '¿Sirve para academias o solo para clubes?',
      sampleAnswer:
        igHome?.sampleAnswer ||
        'Sirve para clubes, escuelas, entrenadores independientes, organizadores de torneos y equipos.',
      updatedAt: '2026-04-12 18:45',
    },
    {
      id: 'facebook',
      name: fbHome?.name || 'Facebook',
      channelTypeLabel: 'Mensajería social',
      providerLabel: 'Meta · Facebook Messenger',
      badge: fbHome?.badge || 'Messenger',
      summary:
        fbHome?.summary ||
        'Información general de plataforma, soluciones por perfil y derivación a contacto en Messenger.',
      enabled: fbHome ? fbHome.enabled : true,
      connectionStatus: 'disconnected',
      connectionNote:
        'La página de Facebook y el conector de Messenger no están vinculados todavía.',
      missingRequirements: [
        'Autorizar la página oficial de Facebook desde Meta Business.',
        'Habilitar el webhook de Messenger y probar la recepción real de mensajes.',
      ],
      accountIdentifier: '',
      endpointOrHandleLabel: 'Nombre o URL de la página de Facebook',
      endpointOrHandlePlaceholder: 'Ej. facebook.com/setmio',
      assistantName: 'Asistente Setmio Messenger',
      tone: 'professional_warm',
      responseLength: 'medium',
      primaryLanguage: 'Español (con cambio automático)',
      scheduleLabel: 'Lunes a viernes, 09:00 a 19:00 h',
      bookingMode: 'info_only',
      welcomeMessage:
        'Hola, bienvenido a Setmio. Dinos qué necesitas y te orientamos hacia la solución adecuada.',
      instructions:
        'Explica con claridad las soluciones para clubes, escuelas, federaciones, ayuntamientos y jugadores. Invita a visitar la web pública o dejar un correo si desean una reunión informativa.',
      restrictions:
        'No solicites datos sensibles ni información de pago por Messenger. No confirmes disponibilidad ni contratos sin intervención del equipo.',
      handoffEnabled: true,
      handoffContact: baseHome.ctaSection?.contactEmail || 'contacto@setmio.com',
      handoffMessage:
        'Te derivo con nuestro equipo para responderte con el detalle que necesitas.',
      sampleQuestion:
        fbHome?.sampleQuestion || '¿Trabajáis con clubes con varias sedes?',
      sampleAnswer:
        fbHome?.sampleAnswer ||
        'Sí, Setmio permite gestionar sedes, marca blanca y dominios propios desde el mismo entorno.',
      updatedAt: '2026-04-12 18:45',
    },
  ];
}

function normalizeChannel(raw: Partial<HqAiChannelConfig>, fallback: HqAiChannelConfig): HqAiChannelConfig {
  const accountIdentifier =
    typeof raw.accountIdentifier === 'string' ? raw.accountIdentifier.trim() : fallback.accountIdentifier;
  // Never falsely report a live 'connected' status without backend verification.
  const connectionStatus: HqAiConnectionStatus = accountIdentifier
    ? 'pending_verification'
    : 'disconnected';

  return {
    ...fallback,
    ...raw,
    id: fallback.id,
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : fallback.enabled,
    accountIdentifier,
    connectionStatus,
    connectionNote: accountIdentifier
      ? 'Identificador guardado en configuración local. Falta completar la verificación técnica con el proveedor para activar la conexión real.'
      : fallback.connectionNote,
    missingRequirements: Array.isArray(raw.missingRequirements) && raw.missingRequirements.length > 0
      ? raw.missingRequirements
      : fallback.missingRequirements,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt.trim() ? raw.updatedAt : fallback.updatedAt,
  };
}

export function loadHqAiChannels(): HqAiChannelConfig[] {
  const defaults = buildDefaultAiChannels();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(HQ_AI_AGENT_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;
    return defaults.map((def) => {
      const match = parsed.find((item: Partial<HqAiChannelConfig>) => item && item.id === def.id);
      return match ? normalizeChannel(match, def) : def;
    });
  } catch {
    return defaults;
  }
}

function syncEnabledStateToHomeContent(channels: HqAiChannelConfig[]): void {
  try {
    const currentHome = loadHomeContent();
    if (!currentHome.platformSection?.aiAgent?.channels) return;
    const nextHomeChannels = currentHome.platformSection.aiAgent.channels.map((ch) => {
      const updated = channels.find((item) => item.id === ch.id);
      return updated ? { ...ch, enabled: updated.enabled } : ch;
    });
    saveHomeContent({
      ...currentHome,
      platformSection: {
        ...currentHome.platformSection,
        aiAgent: {
          ...currentHome.platformSection.aiAgent,
          channels: nextHomeChannels,
        },
      },
    });
  } catch {
    // ignore storage sync errors
  }
}

export function saveHqAiChannel(updated: HqAiChannelConfig): HqAiChannelConfig[] {
  const current = loadHqAiChannels();
  const next = current.map((ch) => {
    if (ch.id !== updated.id) return ch;
    const accountId = (updated.accountIdentifier || '').trim();
    const defaults = buildDefaultAiChannels().find((d) => d.id === ch.id) || ch;
    return normalizeChannel(
      {
        ...updated,
        accountIdentifier: accountId,
        updatedAt: nowTimestamp(),
      },
      defaults
    );
  });

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(HQ_AI_AGENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  syncEnabledStateToHomeContent(next);
  return next;
}

export function resetHqAiChannel(channelId: HqAiChannelId): HqAiChannelConfig[] {
  const current = loadHqAiChannels();
  const defaults = buildDefaultAiChannels();
  const fallback = defaults.find((d) => d.id === channelId);
  if (!fallback) return current;

  const next = current.map((ch) =>
    ch.id === channelId ? { ...fallback, updatedAt: nowTimestamp() } : ch
  );

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(HQ_AI_AGENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  syncEnabledStateToHomeContent(next);
  return next;
}
