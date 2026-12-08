/**
 * PUNTO ÚNICO DE CONEXIÓN DE CANALES DEL AGENTE IA
 * ---------------------------------------------------------------------------
 * Este archivo centraliza toda la definición, pasos de alta y adaptadores
 * futuros para conectar canales reales (webhooks, tokens OAuth y envío saliente).
 *
 * IMPORTANTE:
 * Actualmente NINGÚN canal está conectado de verdad.
 * No se simulan conexiones automáticas ni envíos reales a APIs externas.
 */

import {
  AiChannelConnectionStatus,
  AiChannelId,
  AiMensaje,
} from '../types/aiAgent';

export interface ChannelSetupStep {
  orden: number;
  titulo: string;
  descripcion: string;
}

export interface ChannelDescriptor {
  id: AiChannelId;
  nombre: string;
  nombreCorto: string;
  proveedor: string;
  descripcion: string;
  webhookPathTemplate: string;
  requiredEnvKeys: string[];
  setupSteps: ChannelSetupStep[];
}

export interface ChannelConnectStubResult {
  connected: false;
  status: AiChannelConnectionStatus;
  pendingIntegration: true;
  message: string;
}

export interface OutboundDispatchPayload {
  club_id: string;
  canal: AiChannelId;
  id_externo: string;
  texto: string;
  autor: 'IA' | 'persona';
}

export interface NormalizedInboundWebhook {
  club_id: string;
  sede_id: string;
  canal: AiChannelId;
  id_externo: string;
  remitente_nombre?: string;
  remitente_telefono?: string;
  texto: string;
  recibido_en: string;
}

export const AI_CHANNEL_REGISTRY: Record<AiChannelId, ChannelDescriptor> = {
  whatsapp: {
    id: 'whatsapp',
    nombre: 'WhatsApp',
    nombreCorto: 'WhatsApp',
    proveedor: 'Meta WhatsApp Cloud API',
    descripcion: 'Atención automática en el número oficial del club vía WhatsApp Business.',
    webhookPathTemplate: '/api/ai-agent/webhooks/whatsapp/:clubId',
    requiredEnvKeys: [
      'WHATSAPP_PHONE_NUMBER_ID',
      'WHATSAPP_ACCESS_TOKEN',
      'WHATSAPP_WEBHOOK_VERIFY_TOKEN',
    ],
    setupSteps: [
      {
        orden: 1,
        titulo: 'Crear aplicación en Meta for Developers',
        descripcion: 'Activa el producto WhatsApp Cloud API y vincula el número comercial del club.',
      },
      {
        orden: 2,
        titulo: 'Configurar el Webhook entrante',
        descripcion: 'Registra la URL del endpoint de Setmio para recibir mensajes y estados de entrega.',
      },
      {
        orden: 3,
        titulo: 'Guardar credenciales del club',
        descripcion: 'Introduce Phone Number ID, token permanente y Verify Token en el conector del servidor.',
      },
    ],
  },
  instagram: {
    id: 'instagram',
    nombre: 'Instagram',
    nombreCorto: 'Instagram',
    proveedor: 'Meta Instagram Messaging API',
    descripcion: 'Respuestas en mensajes directos (DM) e interacciones desde la cuenta del club.',
    webhookPathTemplate: '/api/ai-agent/webhooks/instagram/:clubId',
    requiredEnvKeys: [
      'INSTAGRAM_ACCOUNT_ID',
      'META_PAGE_ACCESS_TOKEN',
      'META_APP_SECRET',
    ],
    setupSteps: [
      {
        orden: 1,
        titulo: 'Vincular cuenta profesional de Instagram',
        descripcion: 'Asegura que la cuenta de Instagram del club sea profesional y esté conectada a una Página de Facebook.',
      },
      {
        orden: 2,
        titulo: 'Activar permisos de mensajería',
        descripcion: 'Autoriza instagram_manage_messages y pages_messaging mediante OAuth de Meta.',
      },
      {
        orden: 3,
        titulo: 'Suscribir el webhook de mensajes',
        descripcion: 'Suscribe el campo messages al endpoint único de Setmio para este club.',
      },
    ],
  },
  facebook: {
    id: 'facebook',
    nombre: 'Facebook',
    nombreCorto: 'Facebook',
    proveedor: 'Meta Messenger Platform',
    descripcion: 'Atención en Messenger de la página oficial de Facebook del club.',
    webhookPathTemplate: '/api/ai-agent/webhooks/facebook/:clubId',
    requiredEnvKeys: [
      'FACEBOOK_PAGE_ID',
      'META_PAGE_ACCESS_TOKEN',
      'META_WEBHOOK_VERIFY_TOKEN',
    ],
    setupSteps: [
      {
        orden: 1,
        titulo: 'Seleccionar Página de Facebook del club',
        descripcion: 'Conecta la página administrada por el propietario o administrador del club.',
      },
      {
        orden: 2,
        titulo: 'Generar token de acceso de página',
        descripcion: 'Obtén el token con permiso pages_messaging y guárdalo de forma cifrada por club_id.',
      },
      {
        orden: 3,
        titulo: 'Verificar webhook Messenger',
        descripcion: 'Valida la suscripción a eventos messaging y standby en el servidor.',
      },
    ],
  },
  club_web: {
    id: 'club_web',
    nombre: 'Chat de la web del club',
    nombreCorto: 'Web del club',
    proveedor: 'Widget Web Marca Blanca',
    descripcion: 'Burbuja de chat integrada directamente en la web pública de marca blanca del club.',
    webhookPathTemplate: '/api/ai-agent/webhooks/club-web/:clubId',
    requiredEnvKeys: ['CLUB_WIDGET_PUBLIC_KEY', 'ALLOWED_CLUB_DOMAINS'],
    setupSteps: [
      {
        orden: 1,
        titulo: 'Verificar dominio de la web del club',
        descripcion: 'Comprueba que el dominio personalizado del club esté autorizado en la lista blanca.',
      },
      {
        orden: 2,
        titulo: 'Activar el widget en Marca Blanca',
        descripcion: 'Habilita el script ligero del chat con los colores, logo y nombre del club.',
      },
      {
        orden: 3,
        titulo: 'Conectar sesión en tiempo real',
        descripcion: 'Enlaza el canal WebSocket/HTTP del widget con la bandeja del Agente IA.',
      },
    ],
  },
  setmio_web: {
    id: 'setmio_web',
    nombre: 'Chat de la web de Setmio',
    nombreCorto: 'Web Setmio',
    proveedor: 'Directorio & Portal Setmio',
    descripcion: 'Consultas de jugadores desde la ficha del club en el directorio público de Setmio.',
    webhookPathTemplate: '/api/ai-agent/webhooks/setmio-web/:clubId',
    requiredEnvKeys: ['SETMIO_PORTAL_ROUTING_SECRET'],
    setupSteps: [
      {
        orden: 1,
        titulo: 'Habilitar recepción de consultas desde Setmio',
        descripcion: 'Permite que la ficha pública del club en Setmio derive preguntas al Agente IA.',
      },
      {
        orden: 2,
        titulo: 'Mapear sedes y pistas públicas',
        descripcion: 'Vincula cada sede visible en el portal con su sede_id en la bandeja del club.',
      },
      {
        orden: 3,
        titulo: 'Activar puente de reservas',
        descripcion: 'Conecta el enlace directo de confirmación de reserva para usuarios registrados en Setmio.',
      },
    ],
  },
};

export const AI_CHANNEL_ORDER: AiChannelId[] = [
  'whatsapp',
  'instagram',
  'facebook',
  'club_web',
  'setmio_web',
];

/**
 * Devuelve la guía oficial de conexión para un canal.
 * No realiza ninguna conexión real ni la simula.
 */
export function getChannelSetupGuide(canal: AiChannelId): ChannelDescriptor {
  return AI_CHANNEL_REGISTRY[canal];
}

/**
 * Punto único futuro para iniciar la conexión real de un canal.
 * Por ahora devuelve estado pendiente sin simular conexión.
 */
export async function connectChannelStub(
  _clubId: string,
  canal: AiChannelId
): Promise<ChannelConnectStubResult> {
  const descriptor = AI_CHANNEL_REGISTRY[canal];
  return {
    connected: false,
    status: 'sin_conectar',
    pendingIntegration: true,
    message: `Canal ${descriptor.nombre} pendiente de conectar en producción mediante ${descriptor.proveedor}.`,
  };
}

/**
 * Punto único futuro para enviar un mensaje saliente hacia el proveedor real.
 * En modo Demo solo construye la estructura de mensaje local para vista previa.
 */
export function buildLocalOutboundMessage(
  conversacionId: string,
  payload: OutboundDispatchPayload,
  authorName?: string
): AiMensaje {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return {
    id: `msg-local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conversacion_id: conversacionId,
    club_id: payload.club_id,
    autor: payload.autor,
    autor_nombre: authorName,
    texto: payload.texto,
    hora: `${hh}:${mm}`,
    canal: payload.canal,
    created_at: now.toISOString(),
  };
}

/**
 * Firma reservada para el parser único de webhooks entrantes cuando se conecten las APIs reales.
 */
export function parseIncomingChannelWebhookStub(
  _canal: AiChannelId,
  _rawBody: unknown
): NormalizedInboundWebhook | null {
  return null;
}
