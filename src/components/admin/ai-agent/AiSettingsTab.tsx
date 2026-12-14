import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Lock,
  Plus,
  ShieldAlert,
  Sparkles,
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
import { AdminHorizontalScroll } from '../AdminUI';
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

  React.useEffect(() => {
    setIdentityDraft({
      nombre_agente: ajustes.nombre_agente,
      saludo_inicial: ajustes.saludo_inicial,
      idioma: ajustes.idioma,
    });
  }, [ajustes.nombre_agente, ajustes.saludo_inicial, ajustes.idioma]);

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
        <div className="bg-white dark:bg-[#0E2239] rounded-[16px] p-4 border border-[#8B5CF6]/40 flex items-center gap-3 text-xs">
          <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0" />
          <span className="text-slate-600 dark:text-slate-300">
            Modo solo lectura: necesitas permiso de Propietario o Administrador para modificar canales, reglas o conocimiento del agente.
          </span>
        </div>
      )}

      {/* 1. Canales */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              Canales de atención
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Los canales aún no están conectados. Al pulsar Conectar verás los pasos necesarios para integrarlos más adelante.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            Demo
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
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${meta.iconColor}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#0B1A2D] dark:text-white truncate">
                        {ch.nombre}
                      </span>
                      <span className={`text-[11px] font-semibold ${statusColor}`}>
                        · {statusLabel}
                      </span>
                    </div>
                    {ch.cuenta_etiqueta && (
                      <span className="text-[11px] text-slate-400 block truncate">
                        {ch.cuenta_etiqueta}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                    <span>{ch.activo ? 'Activo' : 'En pausa'}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ch.activo}
                      disabled={!canManageSettings}
                      onClick={() => onToggleChannelActive(ch.canal)}
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer disabled:opacity-50 ${
                        ch.activo
                          ? 'bg-[#0B1A2D] dark:bg-[#B7F229]'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white dark:bg-[#0B1A2D] transition-transform ${
                          ch.activo ? 'translate-x-4' : 'translate-x-0'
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
                    className="min-h-[38px] px-4 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-slate-50 dark:hover:bg-[#132A45] transition cursor-pointer"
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
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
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
          <section className="bg-white dark:bg-[#0E2239] rounded-[22px] p-5 border border-slate-200/80 dark:border-[#1A314D] space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#8B5CF6]" />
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

          <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Qué puede hacer el agente
              </h2>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {[
                {
                  key: 'responder_dudas' as const,
                  label: 'Responder dudas',
                  desc: 'Usa el conocimiento del club para resolver preguntas habituales.',
                },
                {
                  key: 'consultar_disponibilidad' as const,
                  label: 'Consultar disponibilidad',
                  desc: 'Comprueba pistas libres por sede, fecha y franja horaria.',
                },
                {
                  key: 'crear_reservas_con_confirmacion' as const,
                  label: 'Crear reservas (con confirmación del cliente)',
                  desc: 'Siempre pide confirmación explícita antes de bloquear la pista.',
                },
                {
                  key: 'tomar_datos_contacto' as const,
                  label: 'Tomar datos de contacto',
                  desc: 'Recoge nombre, teléfono y preferencia si aún no es socio.',
                },
              ].map((cap) => {
                const enabled = ajustes.capacidades[cap.key];
                return (
                  <div
                    key={cap.key}
                    className="px-5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                        {cap.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {cap.desc}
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
                            capacidades: {
                              ...ajustes.capacidades,
                              [cap.key]: !enabled,
                            },
                          },
                          `${!enabled ? 'Activó' : 'Pausó'} capacidad: ${cap.label}`
                        )
                      }
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer disabled:opacity-50 ${
                        enabled
                          ? 'bg-[#0B1A2D] dark:bg-[#B7F229]'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white dark:bg-[#0B1A2D] transition-transform ${
                          enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Cuándo pasar a una persona + Identidad / Marca blanca */}
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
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
                          ? 'bg-[#0B1A2D] dark:bg-[#B7F229]'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white dark:bg-[#0B1A2D] transition-transform ${
                          enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Identidad, saludo, idioma y marca blanca */}
          <section className="bg-white dark:bg-[#0E2239] rounded-[22px] p-5 border border-slate-200/80 dark:border-[#1A314D] space-y-3.5">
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
      <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#8B5CF6]" />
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
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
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
                      className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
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
