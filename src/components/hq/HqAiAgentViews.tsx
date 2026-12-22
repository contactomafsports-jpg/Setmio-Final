import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  ChevronRight,
  Copy,
  Globe,
  Layers,
  Link2,
  MessageCircle,
  MessageSquare,
  Pencil,
  PlugZap,
  RotateCcw,
  Share2,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { formatSpanishDateTime } from './hqData';
import {
  HQ_AI_BOOKING_MODE_OPTIONS,
  HQ_AI_LENGTH_OPTIONS,
  HQ_AI_TONE_OPTIONS,
  HqAiBookingMode,
  HqAiChannelConfig,
  HqAiChannelId,
  HqAiConnectionStatus,
  HqAiResponseLength,
  HqAiTone,
  formatAiBookingMode,
  formatAiConnectionStatus,
  formatAiResponseLength,
  formatAiTone,
} from './hqAiAgentStore';
import {
  HQ_BADGE_NEUTRAL,
  HQ_BADGE_SUCCESS,
  HQ_BADGE_WARNING,
  HQ_BTN_SECONDARY,
  HQ_CARD_CLASS,
  HQ_DIVIDER_LIST_CLASS,
  HQ_FORM_HELPER_CLASS,
  HQ_FORM_LABEL_CLASS,
  HQ_FORM_SECTION_CLASS,
  HQ_FORM_SECTION_TITLE_CLASS,
  HQ_INPUT_CLASS,
  HqCollapsibleTitle,
  HqDetailHeader,
  HqFilterFormPage,
  HqFilterOptionGrid,
  HqFormFooter,
  HqFormHeader,
  HqInfoRow,
  HqKPIStrip,
  HqSearchFilterRow,
  HqSwitchRow,
  useHqScrollReset,
} from './HqUI';

function getChannelIcon(id: HqAiChannelId): LucideIcon {
  switch (id) {
    case 'web':
      return Globe;
    case 'whatsapp':
      return MessageCircle;
    case 'instagram':
      return Share2;
    case 'facebook':
      return MessageSquare;
    default:
      return Bot;
  }
}

function getConnectionBadge(status: HqAiConnectionStatus): {
  label: string;
  className: string;
} {
  if (status === 'pending_verification') {
    return { label: 'Pendiente verificación', className: HQ_BADGE_WARNING };
  }
  return { label: 'Sin conectar', className: HQ_BADGE_NEUTRAL };
}

/* ============================================================================
   1. LIST PAGE (/superadmin/agente-ia)
   ============================================================================ */

export const HqAiAgentListPage: React.FC<{
  channels: HqAiChannelConfig[];
  search: string;
  onSearchChange: (val: string) => void;
  enabledFilter: 'all' | 'enabled' | 'disabled';
  connectionFilter: 'all' | HqAiConnectionStatus;
  onClearFilters: () => void;
  onOpenFilters: () => void;
  onOpenChannel: (id: HqAiChannelId) => void;
  onOpenHomeCms: () => void;
}> = ({
  channels,
  search,
  onSearchChange,
  enabledFilter,
  connectionFilter,
  onClearFilters,
  onOpenFilters,
  onOpenChannel,
  onOpenHomeCms,
}) => {
  const q = search.trim().toLowerCase();
  const filtered = channels.filter((ch) => {
    if (enabledFilter === 'enabled' && !ch.enabled) return false;
    if (enabledFilter === 'disabled' && ch.enabled) return false;
    if (connectionFilter !== 'all' && ch.connectionStatus !== connectionFilter) return false;
    if (!q) return true;
    return (
      ch.name.toLowerCase().includes(q) ||
      ch.channelTypeLabel.toLowerCase().includes(q) ||
      ch.providerLabel.toLowerCase().includes(q) ||
      ch.summary.toLowerCase().includes(q) ||
      ch.accountIdentifier.toLowerCase().includes(q)
    );
  });

  const enabledCount = channels.filter((c) => c.enabled).length;
  const pendingCount = channels.filter((c) => c.connectionStatus === 'pending_verification').length;
  const activeFiltersCount =
    (enabledFilter !== 'all' ? 1 : 0) + (connectionFilter !== 'all' ? 1 : 0);

  return (
    <div className="space-y-5">
      <HqCollapsibleTitle
        eyebrow="Plataforma · Atención automatizada"
        title="Agente IA"
        rightSlot={
          <button type="button" onClick={onOpenHomeCms} className={HQ_BTN_SECONDARY}>
            <Layers className="w-4 h-4" />
            <span>Editar Inicio</span>
          </button>
        }
      />

      <HqKPIStrip
        items={[
          {
            id: 'total',
            label: 'Canales',
            value: channels.length,
            hint: 'Web y redes sociales',
            icon: Bot,
          },
          {
            id: 'enabled',
            label: 'Habilitados',
            value: `${enabledCount}/${channels.length}`,
            hint: 'Visibles en config.',
            icon: SlidersHorizontal,
          },
          {
            id: 'connected',
            label: 'Conectados',
            value: `0/${channels.length}`,
            hint: pendingCount > 0 ? `${pendingCount} por verificar` : 'Sin vinculación real',
            icon: PlugZap,
          },
        ]}
      />

      {/* Aviso claro y honesto de estado real de conexión */}
      <div className={`${HQ_CARD_CLASS} p-4 flex items-start gap-3 shadow-2xs`}>
        <div
          aria-hidden="true"
          className="w-9 h-9 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0"
        >
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Ningún canal tiene conexión real activa todavía
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            Puedes configurar tono, instrucciones, restricciones y cuenta prevista en cada canal. El estado pasará a conectado solo cuando se complete la integración técnica con cada proveedor.
          </p>
        </div>
      </div>

      <HqSearchFilterRow
        searchValue={search}
        onSearchChange={onSearchChange}
        placeholder="Buscar canal o proveedor..."
        onOpenFilters={onOpenFilters}
        activeFiltersCount={activeFiltersCount}
      />

      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {enabledFilter !== 'all' && (
            <span className={HQ_BADGE_NEUTRAL}>
              Estado: {enabledFilter === 'enabled' ? 'Habilitados' : 'Deshabilitados'}
            </span>
          )}
          {connectionFilter !== 'all' && (
            <span className={HQ_BADGE_WARNING}>
              Conexión: {formatAiConnectionStatus(connectionFilter)}
            </span>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-2`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            No hay canales que coincidan con tu búsqueda
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Prueba a limpiar los filtros o buscar por web, WhatsApp, Instagram o Facebook.
          </p>
        </div>
      ) : (
        <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Canales del Agente IA">
          {filtered.map((ch) => {
            const Icon = getChannelIcon(ch.id);
            const conn = getConnectionBadge(ch.connectionStatus);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onOpenChannel(ch.id)}
                className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0"
                >
                  <Icon className="w-5 h-5 text-[#B7F229]" strokeWidth={2} />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
                      {ch.name}
                    </span>
                    <span className={ch.enabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
                      {ch.enabled ? 'Habilitado' : 'Deshabilitado'}
                    </span>
                    <span className={conn.className}>{conn.label}</span>
                  </div>

                  <p className="text-xs text-[#64748B] dark:text-slate-300 leading-snug line-clamp-2">
                    {ch.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                    <span>{ch.providerLabel}</span>
                    <span>
                      {ch.accountIdentifier
                        ? `Cuenta: ${ch.accountIdentifier}`
                        : 'Sin cuenta vinculada'}
                    </span>
                    <span>Tono: {formatAiTone(ch.tone)}</span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
};

/* ============================================================================
   2. FILTERS PAGE (/superadmin/agente-ia/filtros)
   ============================================================================ */

export const HqAiAgentFiltersPage: React.FC<{
  enabledFilter: 'all' | 'enabled' | 'disabled';
  connectionFilter: 'all' | HqAiConnectionStatus;
  onBack: () => void;
  onApply: (next: {
    enabledFilter: 'all' | 'enabled' | 'disabled';
    connectionFilter: 'all' | HqAiConnectionStatus;
  }) => void;
  onClear: () => void;
}> = ({ enabledFilter, connectionFilter, onBack, onApply }) => {
  const [draftEnabled, setDraftEnabled] = useState(enabledFilter);
  const [draftConn, setDraftConn] = useState(connectionFilter);

  return (
    <HqFilterFormPage
      eyebrow="Agente IA · Plataforma"
      onBack={onBack}
      onApply={() => onApply({ enabledFilter: draftEnabled, connectionFilter: draftConn })}
      canClear={draftEnabled !== 'all' || draftConn !== 'all'}
      onClear={() => {
        setDraftEnabled('all');
        setDraftConn('all');
      }}
    >
      <HqFilterOptionGrid
        label="Configuración del canal"
        value={draftEnabled}
        onChange={setDraftEnabled}
        columnsClass="grid-cols-1 sm:grid-cols-3"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'enabled', label: 'Habilitados' },
          { value: 'disabled', label: 'Deshabilitados' },
        ]}
      />

      <HqFilterOptionGrid
        label="Estado de conexión real"
        value={draftConn}
        onChange={setDraftConn}
        columnsClass="grid-cols-1 sm:grid-cols-3"
        options={[
          { value: 'all', label: 'Todas' },
          { value: 'disconnected', label: 'Sin conectar' },
          { value: 'pending_verification', label: 'Pendiente verificación' },
        ]}
      />
    </HqFilterFormPage>
  );
};

/* ============================================================================
   3. DETAIL PAGE (/superadmin/agente-ia/:id)
   ============================================================================ */

export const HqAiAgentDetailPage: React.FC<{
  channel: HqAiChannelConfig;
  onBack: () => void;
  onEdit: () => void;
  onOpenHomeCms: () => void;
  onResetChannel: () => void;
  onCopySummary: () => void;
}> = ({ channel, onBack, onEdit, onOpenHomeCms, onResetChannel, onCopySummary }) => {
  useHqScrollReset(`ai-detail-${channel.id}`);
  const Icon = getChannelIcon(channel.id);
  const conn = getConnectionBadge(channel.connectionStatus);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <HqDetailHeader
        title={channel.name}
        compactTitle={channel.name}
        icon={Icon}
        onBack={onBack}
        stickyBadge={<span className={conn.className}>{conn.label}</span>}
        primaryMeta={
          <>
            <span>{channel.providerLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={channel.enabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
              {channel.enabled ? 'Habilitado' : 'Deshabilitado'}
            </span>
            <span className={conn.className}>{conn.label}</span>
          </>
        }
        secondaryMeta={
          <span>Actualizado: {formatSpanishDateTime(channel.updatedAt)}</span>
        }
        actions={[
          {
            id: 'edit-channel',
            label: 'Editar',
            icon: Pencil,
            variant: 'primary',
            onClick: onEdit,
          },
        ]}
        menuItems={[
          {
            id: 'copy-summary',
            label: 'Copiar resumen',
            icon: Copy,
            onClick: onCopySummary,
          },
          {
            id: 'go-home-cms',
            label: 'Ver en Editar Inicio',
            icon: Layers,
            onClick: onOpenHomeCms,
          },
          {
            id: 'reset-channel',
            label: 'Restaurar valores base',
            icon: RotateCcw,
            dividerBefore: true,
            onClick: onResetChannel,
          },
        ]}
      />

      {/* 1. Estado real de conexión */}
      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Estado de conexión">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Estado real de conexión
          </h2>
        </div>
        <HqInfoRow
          label="Conexión con proveedor"
          value={<span className={conn.className}>{formatAiConnectionStatus(channel.connectionStatus)}</span>}
        />
        <HqInfoRow
          label={channel.endpointOrHandleLabel}
          value={channel.accountIdentifier || 'No configurada'}
        />
        <HqInfoRow
          label="Diagnóstico"
          value={channel.connectionNote}
        />
        <div className="px-4 py-3 space-y-1.5">
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 block">
            Qué falta para activar la conexión real
          </span>
          <ul className="space-y-1 text-[13px] text-[#0B1A2D] dark:text-slate-200 list-disc pl-4">
            {channel.missingRequirements.map((req, idx) => (
              <li key={idx}>{req}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Configuración del canal */}
      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Configuración del canal">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Configuración del canal
          </h2>
        </div>
        <HqInfoRow
          label="Estado en plataforma"
          value={
            <span className={channel.enabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
              {channel.enabled ? 'Habilitado' : 'Deshabilitado'}
            </span>
          }
        />
        <HqInfoRow label="Tipo de canal" value={channel.channelTypeLabel} />
        <HqInfoRow label="Nombre del asistente" value={channel.assistantName} />
        <HqInfoRow label="Tono de respuesta" value={formatAiTone(channel.tone)} />
        <HqInfoRow label="Longitud habitual" value={formatAiResponseLength(channel.responseLength)} />
        <HqInfoRow label="Idioma principal" value={channel.primaryLanguage} />
        <HqInfoRow label="Horario de atención" value={channel.scheduleLabel} />
        <HqInfoRow label="Gestión de reservas" value={formatAiBookingMode(channel.bookingMode)} />
      </section>

      {/* 3. Instrucciones y restricciones */}
      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Instrucciones del canal">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
          <Bot className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Instrucciones del asistente
          </h2>
        </div>
        <div className="px-4 py-3 space-y-1">
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 block">
            Mensaje de bienvenida
          </span>
          <p className="text-[13.5px] font-medium text-[#0B1A2D] dark:text-white leading-relaxed">
            {channel.welcomeMessage}
          </p>
        </div>
        <div className="px-4 py-3 space-y-1">
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 block">
            Directrices específicas de este canal
          </span>
          <p className="text-[13.5px] font-medium text-[#0B1A2D] dark:text-white leading-relaxed">
            {channel.instructions}
          </p>
        </div>
        <div className="px-4 py-3 space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400">
            <ShieldAlert className="w-3.5 h-3.5" />
            Límites y qué debe evitar
          </span>
          <p className="text-[13.5px] font-medium text-[#0B1A2D] dark:text-white leading-relaxed">
            {channel.restrictions}
          </p>
        </div>
      </section>

      {/* 4. Ejemplo de conversación */}
      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Ejemplo de respuesta">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Ejemplo de conversación
          </h2>
        </div>
        <HqInfoRow label="Consulta habitual" value={channel.sampleQuestion} />
        <HqInfoRow label="Respuesta orientativa" value={channel.sampleAnswer} />
      </section>

      {/* 5. Derivación al equipo humano */}
      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Derivación al equipo">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Derivación al equipo
          </h2>
        </div>
        <HqInfoRow
          label="Escalado a persona"
          value={
            <span className={channel.handoffEnabled ? HQ_BADGE_SUCCESS : HQ_BADGE_NEUTRAL}>
              {channel.handoffEnabled ? 'Activado' : 'Desactivado'}
            </span>
          }
        />
        <HqInfoRow label="Contacto de derivación" value={channel.handoffContact || 'No indicado'} />
        <HqInfoRow label="Mensaje al derivar" value={channel.handoffMessage} />
      </section>
    </div>
  );
};

/* ============================================================================
   4. EDIT FORM PAGE (/superadmin/agente-ia/:id/editar)
   ============================================================================ */

export const HqAiAgentEditPage: React.FC<{
  channel: HqAiChannelConfig;
  onBack: () => void;
  onSave: (updated: HqAiChannelConfig) => void;
}> = ({ channel, onBack, onSave }) => {
  useHqScrollReset(`ai-edit-${channel.id}`);
  const [draft, setDraft] = useState<HqAiChannelConfig>(channel);

  useEffect(() => {
    setDraft(channel);
  }, [channel]);

  const formId = `hq-ai-edit-${channel.id}`;
  const previewConnectionStatus: HqAiConnectionStatus = draft.accountIdentifier.trim()
    ? 'pending_verification'
    : 'disconnected';

  return (
    <div className="space-y-5 pb-32 max-w-3xl mx-auto">
      <HqFormHeader
        eyebrow={`Agente IA · ${channel.providerLabel}`}
        title={`Editar ${channel.name}`}
        onBack={onBack}
      />

      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            ...draft,
            connectionStatus: previewConnectionStatus,
          });
        }}
        className="space-y-5"
      >
        {/* 1. Estado y cuenta prevista */}
        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Estado y vinculación</h2>

          <div className="px-3.5 rounded-[15px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
            <HqSwitchRow
              label="Canal habilitado en la plataforma"
              description="Define si este canal aparece habilitado en el panel y en Editar Inicio. No sustituye la conexión real con el proveedor."
              checked={draft.enabled}
              onChange={(checked) => setDraft({ ...draft, enabled: checked })}
            />
          </div>

          <div>
            <label htmlFor={`${formId}-account`} className={HQ_FORM_LABEL_CLASS}>
              {draft.endpointOrHandleLabel}
            </label>
            <input
              id={`${formId}-account`}
              type="text"
              value={draft.accountIdentifier}
              onChange={(e) => setDraft({ ...draft, accountIdentifier: e.target.value })}
              placeholder={draft.endpointOrHandlePlaceholder}
              className={HQ_INPUT_CLASS}
            />
            <p className={`mt-1.5 ${HQ_FORM_HELPER_CLASS}`}>
              Estado resultante:{' '}
              <strong>{formatAiConnectionStatus(previewConnectionStatus)}</strong>. Guardar este dato deja el canal preparado, sin activar una conexión real hasta verificarlo.
            </p>
          </div>
        </section>

        {/* 2. Identidad y comportamiento */}
        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Identidad y comportamiento</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${formId}-name`} className={HQ_FORM_LABEL_CLASS}>
                Nombre del asistente en este canal
              </label>
              <input
                id={`${formId}-name`}
                type="text"
                value={draft.assistantName}
                onChange={(e) => setDraft({ ...draft, assistantName: e.target.value })}
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor={`${formId}-lang`} className={HQ_FORM_LABEL_CLASS}>
                Idioma principal
              </label>
              <input
                id={`${formId}-lang`}
                type="text"
                value={draft.primaryLanguage}
                onChange={(e) => setDraft({ ...draft, primaryLanguage: e.target.value })}
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor={`${formId}-tone`} className={HQ_FORM_LABEL_CLASS}>
                Tono de respuesta
              </label>
              <select
                id={`${formId}-tone`}
                value={draft.tone}
                onChange={(e) => setDraft({ ...draft, tone: e.target.value as HqAiTone })}
                className={HQ_INPUT_CLASS}
              >
                {HQ_AI_TONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${formId}-length`} className={HQ_FORM_LABEL_CLASS}>
                Longitud habitual
              </label>
              <select
                id={`${formId}-length`}
                value={draft.responseLength}
                onChange={(e) =>
                  setDraft({ ...draft, responseLength: e.target.value as HqAiResponseLength })
                }
                className={HQ_INPUT_CLASS}
              >
                {HQ_AI_LENGTH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${formId}-booking`} className={HQ_FORM_LABEL_CLASS}>
                Gestión de reservas
              </label>
              <select
                id={`${formId}-booking`}
                value={draft.bookingMode}
                onChange={(e) =>
                  setDraft({ ...draft, bookingMode: e.target.value as HqAiBookingMode })
                }
                className={HQ_INPUT_CLASS}
              >
                {HQ_AI_BOOKING_MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${formId}-schedule`} className={HQ_FORM_LABEL_CLASS}>
                Horario de atención
              </label>
              <input
                id={`${formId}-schedule`}
                type="text"
                value={draft.scheduleLabel}
                onChange={(e) => setDraft({ ...draft, scheduleLabel: e.target.value })}
                className={HQ_INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* 3. Instrucciones específicas */}
        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Instrucciones del canal</h2>

          <div>
            <label htmlFor={`${formId}-summary`} className={HQ_FORM_LABEL_CLASS}>
              Resumen corto del canal
            </label>
            <input
              id={`${formId}-summary`}
              type="text"
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className={HQ_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor={`${formId}-welcome`} className={HQ_FORM_LABEL_CLASS}>
              Mensaje de bienvenida
            </label>
            <textarea
              id={`${formId}-welcome`}
              rows={2}
              value={draft.welcomeMessage}
              onChange={(e) => setDraft({ ...draft, welcomeMessage: e.target.value })}
              className={`${HQ_INPUT_CLASS} resize-y`}
            />
          </div>

          <div>
            <label htmlFor={`${formId}-instructions`} className={HQ_FORM_LABEL_CLASS}>
              Directrices e instrucciones específicas
            </label>
            <textarea
              id={`${formId}-instructions`}
              rows={4}
              value={draft.instructions}
              onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
              className={`${HQ_INPUT_CLASS} resize-y`}
            />
            <p className={`mt-1.5 ${HQ_FORM_HELPER_CLASS}`}>
              Indica qué temas priorizar, qué datos pedir y cómo orientar al usuario en {draft.name}.
            </p>
          </div>

          <div>
            <label htmlFor={`${formId}-restrictions`} className={HQ_FORM_LABEL_CLASS}>
              Límites y qué debe evitar
            </label>
            <textarea
              id={`${formId}-restrictions`}
              rows={3}
              value={draft.restrictions}
              onChange={(e) => setDraft({ ...draft, restrictions: e.target.value })}
              className={`${HQ_INPUT_CLASS} resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            <div>
              <label htmlFor={`${formId}-sample-q`} className={HQ_FORM_LABEL_CLASS}>
                Pregunta de ejemplo
              </label>
              <input
                id={`${formId}-sample-q`}
                type="text"
                value={draft.sampleQuestion}
                onChange={(e) => setDraft({ ...draft, sampleQuestion: e.target.value })}
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor={`${formId}-sample-a`} className={HQ_FORM_LABEL_CLASS}>
                Respuesta orientativa
              </label>
              <input
                id={`${formId}-sample-a`}
                type="text"
                value={draft.sampleAnswer}
                onChange={(e) => setDraft({ ...draft, sampleAnswer: e.target.value })}
                className={HQ_INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* 4. Derivación al equipo humano */}
        <section className={HQ_FORM_SECTION_CLASS}>
          <h2 className={HQ_FORM_SECTION_TITLE_CLASS}>Derivación al equipo</h2>

          <div className="px-3.5 rounded-[15px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
            <HqSwitchRow
              label="Permitir derivar conversaciones a una persona del equipo"
              checked={draft.handoffEnabled}
              onChange={(checked) => setDraft({ ...draft, handoffEnabled: checked })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${formId}-handoff-contact`} className={HQ_FORM_LABEL_CLASS}>
                Correo o contacto de escalado
              </label>
              <input
                id={`${formId}-handoff-contact`}
                type="text"
                value={draft.handoffContact}
                onChange={(e) => setDraft({ ...draft, handoffContact: e.target.value })}
                placeholder="contacto@setmio.com"
                className={HQ_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor={`${formId}-handoff-msg`} className={HQ_FORM_LABEL_CLASS}>
                Mensaje al derivar
              </label>
              <input
                id={`${formId}-handoff-msg`}
                type="text"
                value={draft.handoffMessage}
                onChange={(e) => setDraft({ ...draft, handoffMessage: e.target.value })}
                className={HQ_INPUT_CLASS}
              />
            </div>
          </div>
        </section>
      </form>

      <HqFormFooter
        formId={formId}
        summaryLeft={`Canal: ${channel.name}`}
        summaryRight={draft.enabled ? 'Habilitado' : 'Deshabilitado'}
        onCancel={onBack}
        cancelLabel="Cancelar"
        submitLabel="Guardar cambios"
      />
    </div>
  );
};
