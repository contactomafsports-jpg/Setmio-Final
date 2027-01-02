export type AiChannelId =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'club_web'
  | 'setmio_web';

export type AiChannelConnectionStatus = 'sin_conectar' | 'conectado' | 'error';

export type AiConversationStatus =
  | 'ia_atendiendo'
  | 'esperando_persona'
  | 'resuelta';

export type AiMessageAuthor = 'cliente' | 'IA' | 'persona';

export type AiKnowledgeCategory =
  | 'horarios'
  | 'tarifas'
  | 'normas'
  | 'ubicacion'
  | 'faq';

export type AiPeriodFilter = 'today' | '7d' | '30d';

/**
 * Tabla separada: `canales`
 * Configuración de canales por club (aislada por club_id).
 */
export interface AiCanal {
  id: string;
  club_id: string;
  canal: AiChannelId;
  nombre: string;
  activo: boolean;
  estado: AiChannelConnectionStatus;
  cuenta_etiqueta?: string;
  ultima_sincronizacion?: string;
  isDemo: boolean;
}

export interface AiClienteRef {
  id?: string;
  nombre: string;
  telefono?: string;
  esSocio?: boolean;
}

/**
 * Tabla separada: `conversaciones`
 */
export interface AiConversacion {
  id: string;
  club_id: string;
  sede_id: string;
  canal: AiChannelId;
  id_externo: string;
  cliente: AiClienteRef | null;
  estado: AiConversationStatus;
  ia_pausada: boolean;
  ultima_actividad: string; // ISO string
  ultima_actividad_label: string;
  fecha_bucket: AiPeriodFilter; // Para filtrado rápido en Demo (today | 7d | 30d)
  ultimo_mensaje: string;
  reserva_conseguida: boolean;
  booking_id?: string;
  tiempo_respuesta_seg: number;
  valoracion?: number; // 1..5
  asignado_a?: string;
  anonimizada?: boolean;
  isDemo: boolean;
}

/**
 * Tabla separada: `mensajes`
 */
export interface AiMensaje {
  id: string;
  conversacion_id: string;
  club_id: string;
  autor: AiMessageAuthor;
  autor_nombre?: string;
  texto: string;
  hora: string;
  canal: AiChannelId;
  created_at: string;
}

export type AiActionType =
  | 'consulto_disponibilidad'
  | 'creo_reserva'
  | 'pidio_confirmacion'
  | 'recogio_datos'
  | 'paso_a_persona'
  | 'aviso_privacidad';

export interface AiPendingAction {
  id: string;
  conversacion_id: string;
  club_id: string;
  tipo: 'crear_reserva' | 'inscribir_prueba' | 'aplicar_descuento' | 'modificar_reserva';
  titulo: string;
  resumen: string;
  courtId?: string;
  courtName?: string;
  fecha?: string;
  horaInicio?: string;
  duracionMin?: number;
  importe?: number;
  status: 'pendiente' | 'confirmada' | 'descartada';
}

/**
 * Tabla separada: `acciones_del_agente`
 */
export interface AiAccionAgente {
  id: string;
  conversacion_id: string;
  club_id: string;
  tipo: AiActionType;
  etiqueta: string;
  detalle: string;
  hora: string;
}

/**
 * Tabla separada: `ajustes_del_agente`
 */
export interface AiAjustesAgente {
  club_id: string;
  nombre_agente: string;
  saludo_inicial: string;
  idioma: 'es' | 'gl' | 'en' | 'pt' | 'fr';
  marca_blanca_nombre: string;
  mostrar_aviso_privacidad: boolean;
  aviso_privacidad_primer_mensaje: string;
  horario: 'siempre_activo' | 'solo_fuera_horario';
  horario_club_resumen: string;
  motor_ia: 'setmio_cloud' | 'ia_propia';
  ia_propia: {
    proveedor: 'openai' | 'anthropic' | 'webhook';
    modelo: string;
    endpoint: string;
    tono: 'cercano' | 'formal' | 'directo';
    apiKeyConfigured: boolean;
  };
  capacidades: {
    responder_dudas: boolean;
    consultar_disponibilidad: boolean;
    crear_reservas_con_confirmacion: boolean;
    tomar_datos_contacto: boolean;
  };
  permisos: {
    consultar_disponibilidad: boolean;
    crear_reservas: boolean;
    modificar_reservas: boolean;
    aplicar_descuentos: boolean;
    enviar_avisos: boolean;
  };
  limites: {
    max_dias_antelacion: number;
    max_descuento_pct: number;
    max_reservas_auto_dia: number;
    solo_socios_bonos: boolean;
  };
  escalado: {
    cliente_enfadado: boolean;
    pagos_o_devoluciones: boolean;
    peticion_persona: boolean;
    tras_dos_sin_entender: boolean;
  };
  updated_at: string;
  updated_by: string;
}

/**
 * Tabla separada: `conocimiento`
 */
export interface AiConocimientoItem {
  id: string;
  club_id: string;
  sede_id?: string;
  categoria: AiKnowledgeCategory;
  titulo: string;
  contenido: string;
  updated_at: string;
  updated_by: string;
  isDemo?: boolean;
}

/**
 * Elementos dudosos o mal valorados para revisión humana
 */
export interface AiRevisionItem {
  id: string;
  club_id: string;
  conversacion_id: string;
  canal: AiChannelId;
  cliente_nombre: string;
  pregunta_cliente: string;
  respuesta_ia: string;
  motivo: 'baja_valoracion' | 'dudosa' | 'sin_entender';
  valoracion?: number;
  hora: string;
  estado: 'pendiente' | 'corregida';
  correccion_aplicada?: string;
  conocimiento_id?: string;
  isDemo: boolean;
}

/**
 * Registro de actividad (quién cambió ajustes o conocimiento y cuándo)
 */
export interface AiActivityLogEntry {
  id: string;
  club_id: string;
  usuario: string;
  rol: string;
  accion: string;
  detalle: string;
  fecha_hora: string;
}
