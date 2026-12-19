import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  Clock,
  KeyRound,
  Lock,
  Plus,
  ShieldAlert,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import {
  AiAjustesAgente,
  AiCanal,
  AiChannelId,
  AiConocimientoItem,
  AiKnowledgeCategory,
} from '../../../types/aiAgent';
import { getChannelSetupGuide } from '../../../services/aiChannelsConnector';
import { AdminCheckbox, AdminHorizontalScroll } from '../AdminUI';
import { CHANNEL_META } from './ChannelBadge';

interface AiSettingsTabProps {
  canManageSettings: boolean;
  canales: AiCanal[];
  ajustes: AiAjustesAgente;
  conocimiento: AiConocimientoItem[];
  onToggleChannelActive: (canal: AiChannelId) => void;
  onUpdateAjustes: (updates: Partial<AiAjustesAgente>, logLabel: string) => void;
  onAddKnowledge: (item: {
    categoria: AiKnowledgeCategory;
    titulo: string;
    contenido: string;
  }) => void;
  onUpdateKnowledge: (
    id: string,
    updates: { categoria: AiKnowledgeCategory; titulo: string; contenido: string }
  ) => void;
  onDeleteKnowledge: (id: string) => void;
}

const KNOWLEDGE_CATEGORIES: Array<{ id: AiKnowledgeCategory; label: string }> = [
  { id: 'horarios', label: 'Horarios' },
  { id: 'tarifas', label: 'Tarifas' },
  { id: 'normas', label: 'Normas' },
  { id: 'ubicacion', label: 'Ubicación' },
  { id: 'faq', label: 'Preguntas frecuentes del club' },
];

export const AiSettingsTab: React.FC<AiSettingsTabProps> = ({
  canManageSettings,
  canales,
  ajustes,
  conocimiento,
  onToggleChannelActive,
  onUpdateAjustes,
  onAddKnowledge,
  onUpdateKnowledge,
  onDeleteKnowledge,
}) => {
  const [setupGuideChannel, setSetupGuideChannel] = useState<AiChannelId | null>(null);
  const [knowledgeFilter, setKnowledgeFilter] = useState<AiKnowledgeCategory | 'all'>('all');
  const [newKnowledgeOpen, setNewKnowledgeOpen] = useState(false);
  const [editingKnowledgeId, setEditingKnowledgeId] = useState<string | null>(null);
  const [kForm, setKForm] = useState<{
    categoria: AiKnowledgeCategory;
    titulo: string;
    contenido: string;
  }>({
    categoria: 'faq',
    titulo: '',
    contenido: '',
  });

  const [identityDraft, setIdentityDraft] = useState({
    nombre_agente: ajustes.nombre_agente,
    saludo_inicial: ajustes.saludo_inicial,
    idioma: ajustes.idioma,
  });

  const [ownAiDraft, setOwnAiDraft] = useState(ajustes.ia_propia);
  const [limitsDraft, setLimitsDraft] = useState(ajustes.limites);

  React.useEffect(() => {
    setIdentityDraft({
      nombre_agente: ajustes.nombre_agente,
      saludo_inicial: ajustes.saludo_inicial,
      idioma: ajustes.idioma,
    });
    setOwnAiDraft(ajustes.ia_propia);
    setLimitsDraft(ajustes.limites);
  }, [ajustes.nombre_agente, ajustes.saludo_inicial, ajustes.idioma, ajustes.ia_propia, ajustes.limites]);

  const filteredKnowledge =
    knowledgeFilter === 'all'
      ? conocimiento
      : conocimiento.filter((k) => k.categoria === knowledgeFilter);

  const openAddKnowledge = () => {
    setEditingKnowledgeId(null);
    setKForm({ categoria: 'faq', titulo: '', contenido: '' });
    setNewKnowledgeOpen(true);
  };

  const openEditKnowledge = (item: AiConocimientoItem) => {
    setEditingKnowledgeId(item.id);
    setKForm({
      categoria: item.categoria,
      titulo: item.titulo,
      contenido: item.contenido,
    });
    setNewKnowledgeOpen(true);
  };

  const handleSaveKnowledge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kForm.titulo.trim() || !kForm.contenido.trim()) return;
    if (editingKnowledgeId) {
      onUpdateKnowledge(editingKnowledgeId, {
        categoria: kForm.categoria,
        titulo: kForm.titulo.trim(),
        contenido: kForm.contenido.trim(),
      });
    } else {
      onAddKnowledge({
        categoria: kForm.categoria,
        titulo: kForm.titulo.trim(),
        contenido: kForm.contenido.trim(),
      });
    }
    setNewKnowledgeOpen(false);
    setEditingKnowledgeId(null);
  };

  const guide = setupGuideChannel ? getChannelSetupGuide(setupGuideChannel) : null;

  return (
    <div className="space-y-6">
      {!canManageSettings && (
        <div className="bg-white dark:bg-[#0E2239] rounded-[16px] p-4 border border-[#8B5CF6]/35 flex items-center gap-3 text-xs">
          <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0" />
          <span className="text-slate-600 dark:text-slate-300">
            Modo solo lectura: necesitas permiso de Propietario o Administrador para modificar canales, reglas o conocimiento del agente.
          </span>
        </div>
      )}

      {/* 1. Motor de IA Propia o Setmio Cloud */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                Motor de IA (Setmio o IA propia)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Usa el asistente integrado de Setmio o conecta tu propio proveedor y clave API/webhook.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200">
            {ajustes.motor_ia === 'ia_propia' ? 'IA Propia activa' : 'Setmio IA Cloud'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            {
              id: 'setmio_cloud' as const,
              title: 'Setmio IA integrada',
              desc: 'Configuración lista con lectura directa de pistas, precios y escuela sin credenciales extra.',
            },
            {
              id: 'ia_propia' as const,
              title: 'IA propia del club',
              desc: 'Conecta tu cuenta de OpenAI, Anthropic o un endpoint/webhook propio con modelo personalizado.',
            },
          ].map((mode) => {
            const active = ajustes.motor_ia === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                disabled={!canManageSettings}
                onClick={() =>
                  onUpdateAjustes(
                    { motor_ia: mode.id },
                    `Cambió motor de IA a "${mode.title}"`
                  )
                }
                className={`p-3.5 rounded-[18px] border text-left transition cursor-pointer disabled:opacity-60 ${
                  active
                    ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-slate-50 dark:bg-[#071220]'
                    : 'border-slate-200/80 dark:border-[#1A314D] hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                    {mode.title}
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{mode.desc}</p>
              </button>
            );
          })}
        </div>

        {ajustes.motor_ia === 'ia_propia' && (
          <div className="p-4 rounded-[18px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Proveedor
                </label>
                <select
                  disabled={!canManageSettings}
                  value={ownAiDraft.proveedor}
                  onChange={(e) =>
                    setOwnAiDraft((prev) => ({
                      ...prev,
                      proveedor: e.target.value as 'openai' | 'anthropic' | 'webhook',
                    }))
                  }
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] font-semibold"
                >
                  <option value="openai">OpenAI (API propia)</option>
                  <option value="anthropic">Anthropic Claude</option>
                  <option value="webhook">Webhook / Servidor propio</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Modelo
                </label>
                <input
                  type="text"
                  disabled={!canManageSettings}
                  value={ownAiDraft.modelo}
                  onChange={(e) => setOwnAiDraft((prev) => ({ ...prev, modelo: e.target.value }))}
                  placeholder="gpt-4o-mini"
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Tono de respuesta
                </label>
                <select
                  disabled={!canManageSettings}
                  value={ownAiDraft.tono}
                  onChange={(e) =>
                    setOwnAiDraft((prev) => ({
                      ...prev,
                      tono: e.target.value as 'cercano' | 'formal' | 'directo',
                    }))
                  }
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] font-semibold"
                >
                  <option value="cercano">Cercano y deportivo</option>
                  <option value="formal">Formal institucional</option>
                  <option value="directo">Directo y breve</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-8">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Endpoint / Webhook del modelo
                </label>
                <input
                  type="url"
                  disabled={!canManageSettings}
                  value={ownAiDraft.endpoint}
                  onChange={(e) => setOwnAiDraft((prev) => ({ ...prev, endpoint: e.target.value }))}
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] font-mono text-[11px]"
                />
              </div>
              <div className="sm:col-span-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canManageSettings}
                  onClick={() =>
                    onUpdateAjustes(
                      { ia_propia: { ...ownAiDraft, apiKeyConfigured: true } },
                      `Configuró IA propia (${ownAiDraft.proveedor} · ${ownAiDraft.modelo})`
                    )
                  }
                  className="w-full min-h-[40px] px-4 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Guardar IA propia</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Canales */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              Canales de atención
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Activa o pausa cada canal y revisa los pasos de conexión técnica.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            Canales
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {canales.map((ch) => {
            const meta = CHANNEL_META[ch.canal];
            const Icon = meta.icon;
            const statusLabel =
              ch.estado === 'conectado'
                ? 'Conectado'
                : ch.estado === 'error'
                ? 'Error'
                : 'Sin conectar';
            const statusColor =
              ch.estado === 'conectado'
                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                : ch.estado === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#64748B] dark:text-slate-400';

            return (
              <div
                key={ch.id}
                className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Icon className={`w-[18px] h-[18px] shrink-0 ${meta.iconColor}`} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {ch.nombre}
                      </span>
                      <span className={`text-[11px] font-semibold shrink-0 whitespace-nowrap ${statusColor}`}>
                        · {statusLabel}
                      </span>
                    </div>
                    {ch.cuenta_etiqueta && (
                      <span className="text-[11px] text-slate-400 block leading-snug break-words mt-0.5">
                        {ch.cuenta_etiqueta}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pl-12 sm:pl-0 shrink-0">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
                    <span>{ch.activo ? 'Activo' : 'En pausa'}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ch.activo}
                      disabled={!canManageSettings}
                      onClick={() => onToggleChannelActive(ch.canal)}
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer disabled:opacity-50 shrink-0 ${
                        ch.activo
                          ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                          : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                          ch.activo ? 'translate-x-4 bg-[#B7F229]' : 'translate-x-0 bg-white dark:bg-[#64748B]'
                        }`}
                      />
                    </button>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setSetupGuideChannel(
                        setupGuideChannel === ch.canal ? null : ch.canal
                      )
                    }
                    className="min-h-[38px] px-4 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-slate-50 dark:hover:bg-[#132A45] transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Conectar
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Guía de pasos de conexión (sin simular conexión real) */}
        {guide && (
          <div className="p-5 bg-slate-50 dark:bg-[#071220] border-t border-slate-200/80 dark:border-[#1A314D] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#B7F229]">
                  Pasos de conexión · {guide.proveedor}
                </span>
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                  Cómo conectar {guide.nombre}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {guide.descripcion}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSetupGuideChannel(null)}
                className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] transition cursor-pointer"
                aria-label="Cerrar guía"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {guide.setupSteps.map((step) => (
                <div
                  key={step.orden}
                  className="flex items-start gap-3 text-xs bg-white dark:bg-[#0E2239] p-3.5 rounded-[16px] border border-slate-200/80 dark:border-[#1A314D]"
                >
                  <span className="w-5 h-5 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-bold text-[11px] flex items-center justify-center shrink-0">
                    {step.orden}
                  </span>
                  <div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {step.titulo}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                      {step.descripcion}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>
                Endpoint previsto:{' '}
                <code className="font-mono text-[#0B1A2D] dark:text-slate-200">
                  {guide.webhookPathTemplate}
                </code>
              </span>
              <span className="font-semibold text-[#64748B] dark:text-slate-300">
                Estado actual: pendiente de conectar (sin simulación)
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 2. Horario + Capacidades + Escalado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Horario y Capacidades */}
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#0E2239] rounded-[20px] p-5 border border-slate-200/80 dark:border-[#1A314D] space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Horario de actuación
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  id: 'siempre_activo' as const,
                  title: 'Siempre activo',
                  desc: 'Responde 24/7 en todos los canales activos.',
                },
                {
                  id: 'solo_fuera_horario' as const,
                  title: 'Solo fuera del horario del club',
                  desc: `Actúa fuera de ${ajustes.horario_club_resumen}.`,
                },
              ].map((opt) => {
                const active = ajustes.horario === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!canManageSettings}
                    onClick={() =>
                      onUpdateAjustes(
                        { horario: opt.id },
                        `Cambió horario del agente a "${opt.title}"`
                      )
                    }
                    className={`p-3.5 rounded-[18px] border text-left transition cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-slate-50 dark:bg-[#071220]'
                        : 'border-slate-200/80 dark:border-[#1A314D] hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        {opt.title}
                      </span>
                      {active && (
                        <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/5 flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Permisos operativos del agente
              </h2>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {[
                {
                  key: 'consultar_disponibilidad' as const,
                  label: 'Consultar disponibilidad en vivo',
                  desc: 'Lee pistas libres, horarios de escuela y stock de tienda.',
                },
                {
                  key: 'crear_reservas' as const,
                  label: 'Proponer y crear reservas',
                  desc: 'Genera pre-reservas sujetas a confirmación en bandeja.',
                },
                {
                  key: 'modificar_reservas' as const,
                  label: 'Modificar o reprogramar turnos',
                  desc: 'Permite proponer cambios de pista u hora dentro del límite.',
                },
                {
                  key: 'aplicar_descuentos' as const,
                  label: 'Aplicar bonos y descuentos',
                  desc: 'Habilita compensaciones o cupones hasta el tope configurado.',
                },
                {
                  key: 'enviar_avisos' as const,
                  label: 'Enviar recordatorios y avisos',
                  desc: 'Notifica confirmaciones o cambios de pista por el mismo canal.',
                },
              ].map((perm) => {
                const enabled = ajustes.permisos[perm.key];
                return (
                  <div
                    key={perm.key}
                    className="px-5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        {perm.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {perm.desc}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      disabled={!canManageSettings}
                      onClick={() =>
                        onUpdateAjustes(
                          {
                            permisos: {
                              ...ajustes.permisos,
                              [perm.key]: !enabled,
                            },
                          },
                          `${!enabled ? 'Activó' : 'Pausó'} permiso: ${perm.label}`
                        )
                      }
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer disabled:opacity-50 ${
                        enabled
                          ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                          : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                          enabled ? 'translate-x-4 bg-[#B7F229]' : 'translate-x-0 bg-white dark:bg-[#64748B]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white dark:bg-[#0E2239] rounded-[20px] p-5 border border-slate-200/80 dark:border-[#1A314D] space-y-3.5 text-xs">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Límites de seguridad
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 tabular-nums">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Máx. días antelación
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  disabled={!canManageSettings}
                  value={limitsDraft.max_dias_antelacion}
                  onChange={(e) =>
                    setLimitsDraft((p) => ({
                      ...p,
                      max_dias_antelacion: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Descuento máx. (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  disabled={!canManageSettings}
                  value={limitsDraft.max_descuento_pct}
                  onChange={(e) =>
                    setLimitsDraft((p) => ({
                      ...p,
                      max_descuento_pct: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Máx. reservas auto / día
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  disabled={!canManageSettings}
                  value={limitsDraft.max_reservas_auto_dia}
                  onChange={(e) =>
                    setLimitsDraft((p) => ({
                      ...p,
                      max_reservas_auto_dia: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-full min-h-[40px] px-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] font-bold"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                <AdminCheckbox
                  size="sm"
                  disabled={!canManageSettings}
                  checked={limitsDraft.solo_socios_bonos}
                  onChange={(e) =>
                    setLimitsDraft((p) => ({ ...p, solo_socios_bonos: e.target.checked }))
                  }
                />
                <span>Restringir tarifas con bono a socios verificados</span>
              </label>

              {canManageSettings && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAjustes({ limites: limitsDraft }, 'Actualizó límites operativos del Agente IA')
                  }
                  className="min-h-[38px] px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold cursor-pointer"
                >
                  Guardar límites
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Cuándo pasar a una persona + Identidad / Marca blanca */}
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/5 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#8B5CF6]" />
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Cuándo pasar a una persona
              </h2>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {[
                {
                  key: 'cliente_enfadado' as const,
                  label: 'Cliente enfadado',
                  desc: 'Detecta malestar o queja y cede el control a recepción.',
                },
                {
                  key: 'pagos_o_devoluciones' as const,
                  label: 'Pagos o devoluciones',
                  desc: 'Deriva automáticamente incidencias de cobros, bonos o reembolsos.',
                },
                {
                  key: 'peticion_persona' as const,
                  label: 'Petición de hablar con alguien',
                  desc: 'Escala al instante cuando el jugador pide atención humana.',
                },
                {
                  key: 'tras_dos_sin_entender' as const,
                  label: 'Tras 2 respuestas sin entender',
                  desc: 'Evita bucles derivando si tras 2 turnos no resuelve la consulta.',
                },
              ].map((esc) => {
                const enabled = ajustes.escalado[esc.key];
                return (
                  <div
                    key={esc.key}
                    className="px-5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        {esc.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {esc.desc}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      disabled={!canManageSettings}
                      onClick={() =>
                        onUpdateAjustes(
                          {
                            escalado: {
                              ...ajustes.escalado,
                              [esc.key]: !enabled,
                            },
                          },
                          `${!enabled ? 'Activó' : 'Desactivó'} escalado: ${esc.label}`
                        )
                      }
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer disabled:opacity-50 ${
                        enabled
                          ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                          : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                          enabled ? 'translate-x-4 bg-[#B7F229]' : 'translate-x-0 bg-white dark:bg-[#64748B]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Identidad, saludo, idioma y marca blanca */}
          <section className="bg-white dark:bg-[#0E2239] rounded-[20px] p-5 border border-slate-200/80 dark:border-[#1A314D] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Identidad y marca blanca
              </h2>
              <span className="text-[11px] font-semibold text-slate-400">
                Marca: {ajustes.marca_blanca_nombre}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Nombre del agente
                </label>
                <input
                  type="text"
                  disabled={!canManageSettings}
                  value={identityDraft.nombre_agente}
                  onChange={(e) =>
                    setIdentityDraft((prev) => ({ ...prev, nombre_agente: e.target.value }))
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  Idioma principal
                </label>
                <select
                  disabled={!canManageSettings}
                  value={identityDraft.idioma}
                  onChange={(e) =>
                    setIdentityDraft((prev) => ({
                      ...prev,
                      idioma: e.target.value as AiAjustesAgente['idioma'],
                    }))
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white focus:outline-none"
                >
                  <option value="es">Español</option>
                  <option value="gl">Galego</option>
                  <option value="en">English</option>
                  <option value="pt">Português</option>
                  <option value="fr">Français</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                Saludo inicial (con marca blanca del club)
              </label>
              <textarea
                rows={2}
                disabled={!canManageSettings}
                value={identityDraft.saludo_inicial}
                onChange={(e) =>
                  setIdentityDraft((prev) => ({ ...prev, saludo_inicial: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white focus:outline-none resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Regla fija: siempre se presenta con el nombre del club e indica que es un asistente con IA.
              </p>
              {canManageSettings && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAjustes(
                      identityDraft,
                      'Actualizó nombre, idioma o saludo de marca blanca'
                    )
                  }
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold transition cursor-pointer"
                >
                  Guardar identidad
                </button>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* 3. Conocimiento editable por el club */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                Conocimiento del club
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Horarios, tarifas, normas, ubicación y preguntas frecuentes que utiliza el agente.
              </p>
            </div>
          </div>

          {canManageSettings && (
            <button
              type="button"
              onClick={openAddKnowledge}
              className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir dato</span>
            </button>
          )}
        </div>

        {/* Filtro de categoría */}
        <div className="px-5 py-2.5 border-b border-slate-100 dark:border-white/5">
          <AdminHorizontalScroll fadeSurface="card" trackClassName="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setKnowledgeFilter('all')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition ${
                knowledgeFilter === 'all'
                  ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                  : 'text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#132A45]'
              }`}
            >
              Todo ({conocimiento.length})
            </button>
            {KNOWLEDGE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setKnowledgeFilter(cat.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition ${
                  knowledgeFilter === cat.id
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#132A45]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </AdminHorizontalScroll>
        </div>

        {newKnowledgeOpen && canManageSettings && (
          <form
            onSubmit={handleSaveKnowledge}
            className="p-5 bg-slate-50 dark:bg-[#071220] border-b border-slate-200/80 dark:border-[#1A314D] space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={kForm.categoria}
                onChange={(e) =>
                  setKForm((p) => ({
                    ...p,
                    categoria: e.target.value as AiKnowledgeCategory,
                  }))
                }
                className="min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white"
              >
                {KNOWLEDGE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={kForm.titulo}
                onChange={(e) => setKForm((p) => ({ ...p, titulo: e.target.value }))}
                placeholder="Título o pregunta frecuente..."
                className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white"
              />
            </div>
            <textarea
              rows={2}
              value={kForm.contenido}
              onChange={(e) => setKForm((p) => ({ ...p, contenido: e.target.value }))}
              placeholder="Respuesta oficial que debe dar el agente del club..."
              className="w-full px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewKnowledgeOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] text-white text-xs font-bold cursor-pointer"
              >
                {editingKnowledgeId ? 'Actualizar dato' : 'Guardar en conocimiento'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {filteredKnowledge.map((item) => {
            const catLabel =
              KNOWLEDGE_CATEGORIES.find((c) => c.id === item.categoria)?.label ||
              item.categoria;
            return (
              <div
                key={item.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#B7F229]">
                      {catLabel}
                    </span>
                    <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {item.titulo}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.contenido}
                  </p>
                  <span className="text-[11px] text-slate-400 block">
                    Editado {item.updated_at} · {item.updated_by}
                  </span>
                </div>

                {canManageSettings && (
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => openEditKnowledge(item)}
                      className="min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteKnowledge(item.id)}
                      className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      aria-label="Eliminar conocimiento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
