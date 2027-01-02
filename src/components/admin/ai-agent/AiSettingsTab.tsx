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
import { CHANNEL_META, getChannelLabel } from './ChannelBadge';
import { useApp } from '../../../context/AppContext';
import { adminT, localizeRelativeTimestamp, localizeWeekdayRangeSchedule } from '../../../lib/adminI18n';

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

const KNOWLEDGE_CATEGORY_IDS: AiKnowledgeCategory[] = [
  'horarios',
  'tarifas',
  'normas',
  'ubicacion',
  'faq',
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
  const { adminLanguage } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const KNOWLEDGE_CATEGORIES: Array<{ id: AiKnowledgeCategory; label: string }> =
    KNOWLEDGE_CATEGORY_IDS.map((id) => ({ id, label: tt(`ai.set.cat.${id}`) }));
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
    <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
      {!canManageSettings && (
        <div className="pb-5 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0" />
          <span>
            {tt('ai.set.readOnly')}
          </span>
        </div>
      )}

      {/* 1. Motor de IA Propia o Setmio Cloud */}
      <section className="pb-7 pt-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Bot className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('ai.set.engineTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tt('ai.set.engineDesc')}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#64748B] dark:text-[#B7F229] shrink-0 whitespace-nowrap">
            {ajustes.motor_ia === 'ia_propia' ? tt('ai.engine.ownActive') : tt('ai.engine.setmioCloud')}
          </span>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
          {[
            {
              id: 'setmio_cloud' as const,
              title: tt('ai.set.engineSetmioTitle'),
              desc: tt('ai.set.engineSetmioDesc'),
            },
            {
              id: 'ia_propia' as const,
              title: tt('ai.set.engineOwnTitle'),
              desc: tt('ai.set.engineOwnDesc'),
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
                    mode.title
                  )
                }
                className="w-full py-3.5 text-left transition flex items-start justify-between gap-3 cursor-pointer disabled:opacity-60 hover:opacity-90"
              >
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#0B1A2D] dark:text-white block">
                    {mode.title}
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {mode.desc}
                  </p>
                </div>
                <span
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                      : 'border-[#CBD5E1] dark:border-[#1A314D]'
                  }`}
                >
                  {active && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>

        {ajustes.motor_ia === 'ia_propia' && (
          <div className="pt-2 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  {tt('ai.set.provider')}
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
                  <option value="openai">{tt('ai.set.provOpenai')}</option>
                  <option value="anthropic">{tt('ai.set.provAnthropic')}</option>
                  <option value="webhook">{tt('ai.set.provWebhook')}</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  {tt('ai.set.model')}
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
                  {tt('ai.set.tone')}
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
                  <option value="cercano">{tt('ai.set.toneFriendly')}</option>
                  <option value="formal">{tt('ai.set.toneFormal')}</option>
                  <option value="directo">{tt('ai.set.toneDirect')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-8">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  {tt('ai.set.endpoint')}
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
                      `${tt('ai.set.saveOwnAi')} (${ownAiDraft.proveedor} · ${ownAiDraft.modelo})`
                    )
                  }
                  className="w-full min-h-[40px] px-4 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{tt('ai.set.saveOwnAi')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Canales */}
      <section className="py-7 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.set.channelsTitle')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {tt('ai.set.channelsDesc')}
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            {tt('ai.set.channelsLabel')}
          </span>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
          {canales.map((ch) => {
            const meta = CHANNEL_META[ch.canal];
            const Icon = meta.icon;
            const isConnected = ch.estado === 'conectado';
            const isEffectiveActive = isConnected && ch.activo;
            const statusLabel =
              isConnected
                ? tt('ai.set.chConnected')
                : ch.estado === 'error'
                ? tt('ai.set.chError')
                : tt('ai.set.chDisconnected');
            const statusColor =
              isConnected
                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                : ch.estado === 'error'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#64748B] dark:text-slate-400';
            const toggleLabel = isEffectiveActive
              ? tt('ai.set.chActive')
              : isConnected
              ? tt('ai.set.chPaused')
              : adminT(adminLanguage, 'ai.set.chInactive', undefined, tt('ai.set.chPaused'));

            return (
              <div
                key={ch.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                    <Icon className={`w-[18px] h-[18px] shrink-0 ${meta.iconColor}`} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {getChannelLabel(ch.canal, adminLanguage)}
                      </span>
                      <span className={`text-[11px] font-semibold shrink-0 whitespace-nowrap ${statusColor}`}>
                        {' '}· {statusLabel}
                      </span>
                    </div>
                    {ch.cuenta_etiqueta && (
                      <span className="text-[11px] text-slate-400 block leading-snug break-words mt-0.5">
                        {adminT(adminLanguage, `ai.chAcct.${ch.canal}`, undefined, ch.cuenta_etiqueta)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pl-12 sm:pl-0 shrink-0">
                  <label
                    className={`inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 select-none whitespace-nowrap ${
                      !canManageSettings || !isConnected ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
                    }`}
                  >
                    <span>{toggleLabel}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEffectiveActive}
                      disabled={!canManageSettings || !isConnected}
                      title={!isConnected ? tt('ai.set.chDisconnected') : undefined}
                      onClick={() => onToggleChannelActive(ch.canal)}
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 disabled:opacity-50 ${
                        !canManageSettings || !isConnected ? 'cursor-not-allowed' : 'cursor-pointer'
                      } ${
                        isEffectiveActive
                          ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                          : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                          isEffectiveActive ? 'translate-x-4 bg-[#B7F229]' : 'translate-x-0 bg-white dark:bg-[#64748B]'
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
                    {tt('ai.set.connect')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Guía de pasos de conexión (sin simular conexión real) */}
        {guide && (
          <div className="pt-4 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#B7F229]">
                  {tt('ai.set.guideEyebrow', { provider: guide.proveedor })}
                </span>
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                  {tt('ai.set.guideTitle', { name: getChannelLabel(guide.id, adminLanguage) })}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {adminT(adminLanguage, `ai.chDesc.${guide.id}`, undefined, guide.descripcion)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSetupGuideChannel(null)}
                className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#132A45] transition cursor-pointer"
                aria-label={tt('ai.set.guideCloseAria')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
              {guide.setupSteps.map((step) => (
                <div
                  key={step.orden}
                  className="py-3 flex items-start gap-3 text-xs"
                >
                  <span className="w-5 h-5 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-bold text-[11px] flex items-center justify-center shrink-0">
                    {step.orden}
                  </span>
                  <div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {adminT(adminLanguage, `ai.chStep.${guide.id}.${step.orden}.title`, undefined, step.titulo)}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                      {adminT(adminLanguage, `ai.chStep.${guide.id}.${step.orden}.desc`, undefined, step.descripcion)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>
                {tt('ai.set.guideEndpoint')}:{' '}
                <code className="font-mono text-[#0B1A2D] dark:text-slate-200">
                  {guide.webhookPathTemplate}
                </code>
              </span>
              <span className="font-semibold text-[#64748B] dark:text-slate-300">
                {canales.find((c) => c.canal === guide.id)?.estado === 'conectado'
                  ? adminT(adminLanguage, 'ai.set.guideStatusConnected', undefined, 'Estado actual: conectado en modo demo')
                  : tt('ai.set.guideStatus')}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 3. Horario + Capacidades + Escalado */}
      <div className="py-7 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Horario y Capacidades */}
          <div className="space-y-8">
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                  {tt('ai.set.scheduleTitle')}
                </h2>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
                {[
                  {
                    id: 'siempre_activo' as const,
                    title: tt('ai.set.schedAlways'),
                    desc: tt('ai.set.schedAlwaysDesc'),
                  },
                  {
                    id: 'solo_fuera_horario' as const,
                    title: tt('ai.set.schedAfter'),
                    desc: tt('ai.set.schedAfterDesc', { hours: localizeWeekdayRangeSchedule(ajustes.horario_club_resumen, adminLanguage) }),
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
                          opt.title
                        )
                      }
                      className="w-full py-3.5 text-left transition flex items-start justify-between gap-3 cursor-pointer disabled:opacity-60 hover:opacity-90"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#0B1A2D] dark:text-white block">
                          {opt.title}
                        </span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {opt.desc}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                            : 'border-[#CBD5E1] dark:border-[#1A314D]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                  {tt('ai.set.permsTitle')}
                </h2>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
              {[
                {
                  key: 'consultar_disponibilidad' as const,
                  label: tt('ai.set.perm.avail'),
                  desc: tt('ai.set.perm.availDesc'),
                },
                {
                  key: 'crear_reservas' as const,
                  label: tt('ai.set.perm.book'),
                  desc: tt('ai.set.perm.bookDesc'),
                },
                {
                  key: 'modificar_reservas' as const,
                  label: tt('ai.set.perm.modify'),
                  desc: tt('ai.set.perm.modifyDesc'),
                },
                {
                  key: 'aplicar_descuentos' as const,
                  label: tt('ai.set.perm.discount'),
                  desc: tt('ai.set.perm.discountDesc'),
                },
                {
                  key: 'enviar_avisos' as const,
                  label: tt('ai.set.perm.notify'),
                  desc: tt('ai.set.perm.notifyDesc'),
                },
              ].map((perm) => {
                const enabled = ajustes.permisos[perm.key];
                return (
                  <div
                    key={perm.key}
                    className="py-3 flex items-center justify-between gap-3"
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
                          perm.label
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

          <section className="space-y-3.5 text-xs pt-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('ai.set.limitsTitle')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 tabular-nums">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  {tt('ai.set.limDays')}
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
                  {tt('ai.set.limDiscount')}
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
                  {tt('ai.set.limAutoBookings')}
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
                <span>{tt('ai.set.limMembersOnly')}</span>
              </label>

              {canManageSettings && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAjustes({ limites: limitsDraft }, tt('ai.set.limitsTitle'))
                  }
                  className="min-h-[38px] px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold cursor-pointer"
                >
                  {tt('ai.set.saveLimits')}
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Cuándo pasar a una persona + Identidad / Marca blanca */}
        <div className="space-y-8">
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#8B5CF6]" />
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('ai.set.escTitle')}
              </h2>
            </div>

            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
              {[
                {
                  key: 'cliente_enfadado' as const,
                  label: tt('ai.set.esc.angry'),
                  desc: tt('ai.set.esc.angryDesc'),
                },
                {
                  key: 'pagos_o_devoluciones' as const,
                  label: tt('ai.set.esc.refunds'),
                  desc: tt('ai.set.esc.refundsDesc'),
                },
                {
                  key: 'peticion_persona' as const,
                  label: tt('ai.set.esc.human'),
                  desc: tt('ai.set.esc.humanDesc'),
                },
                {
                  key: 'tras_dos_sin_entender' as const,
                  label: tt('ai.set.esc.twoFail'),
                  desc: tt('ai.set.esc.twoFailDesc'),
                },
              ].map((esc) => {
                const enabled = ajustes.escalado[esc.key];
                return (
                  <div
                    key={esc.key}
                    className="py-3 flex items-center justify-between gap-3"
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
                          esc.label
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
          <section className="space-y-3.5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('ai.set.identityTitle')}
              </h2>
              <span className="text-[11px] font-semibold text-slate-400">
                {tt('ai.set.brandLabel', { brand: ajustes.marca_blanca_nombre })}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                  {tt('ai.set.agentName')}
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
                  {tt('ai.set.mainLang')}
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
                {tt('ai.set.greetingLabel')}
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
                {tt('ai.set.greetingRule')}
              </p>
              {canManageSettings && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAjustes(
                      identityDraft,
                      tt('ai.set.saveIdentity')
                    )
                  }
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold transition cursor-pointer"
                >
                  {tt('ai.set.saveIdentity')}
                </button>
              )}
            </div>
          </section>
        </div>
        </div>
      </div>

      {/* 4. Conocimiento editable por el club */}
      <section className="py-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('ai.set.kbTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tt('ai.set.kbDesc')}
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
              <span>{tt('ai.set.kbAdd')}</span>
            </button>
          )}
        </div>

        {/* Filtro de categoría */}
        <div>
          <AdminHorizontalScroll fadeSurface="page" trackClassName="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setKnowledgeFilter('all')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition ${
                knowledgeFilter === 'all'
                  ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                  : 'text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#132A45]'
              }`}
            >
              {tt('ai.set.kbAll', { count: conocimiento.length })}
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
                placeholder={tt('ai.set.kbTitlePh')}
                className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white"
              />
            </div>
            <textarea
              rows={2}
              value={kForm.contenido}
              onChange={(e) => setKForm((p) => ({ ...p, contenido: e.target.value }))}
              placeholder={tt('ai.set.kbContentPh')}
              className="w-full px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewKnowledgeOpen(false)}
                className="min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                {tt('common.cancel')}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] text-white text-xs font-bold cursor-pointer"
              >
                {editingKnowledgeId ? tt('ai.set.kbUpdate') : tt('ai.set.kbSave')}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D]">
          {filteredKnowledge.map((item) => {
            const catLabel =
              KNOWLEDGE_CATEGORIES.find((c) => c.id === item.categoria)?.label ||
              item.categoria;
            return (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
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
                    {tt('ai.set.kbEdited', { at: localizeRelativeTimestamp(item.updated_at, adminLanguage), by: item.updated_by })}
                  </span>
                </div>

                {canManageSettings && (
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => openEditKnowledge(item)}
                      className="min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                    >
                      {tt('ai.set.kbEdit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteKnowledge(item.id)}
                      className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                      aria-label={tt('ai.set.kbDeleteAria')}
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
