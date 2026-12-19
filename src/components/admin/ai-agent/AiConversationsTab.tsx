import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CalendarPlus,
  Check,
  CheckCircle2,
  Lock,
  Plus,
  Search,
  Send,
  User,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import {
  AiAccionAgente,
  AiChannelId,
  AiConversacion,
  AiConversationStatus,
  AiMensaje,
  AiPendingAction,
  AiPeriodFilter,
} from '../../../types/aiAgent';
import { ClubVenue } from '../../../context/AppContext';
import { AI_CHANNEL_ORDER } from '../../../services/aiChannelsConnector';
import { CHANNEL_META, ChannelBadge, getStatusLabel } from './ChannelBadge';

interface AiConversationsTabProps {
  canViewConversations: boolean;
  conversaciones: AiConversacion[];
  mensajes: AiMensaje[];
  acciones: AiAccionAgente[];
  pendingActions: AiPendingAction[];
  venues: ClubVenue[];
  selectedChannelFilter: AiChannelId | 'all';
  onChangeChannelFilter: (c: AiChannelId | 'all') => void;
  selectedStatusFilter: AiConversationStatus | 'all';
  onChangeStatusFilter: (s: AiConversationStatus | 'all') => void;
  selectedVenueFilter: string;
  onChangeVenueFilter: (v: string) => void;
  selectedDateFilter: AiPeriodFilter | 'all';
  onChangeDateFilter: (d: AiPeriodFilter | 'all') => void;
  activeConversationId: string | null;
  onSelectConversation: (id: string | null) => void;
  onTakeOver: (convId: string) => void;
  onReturnToAi: (convId: string) => void;
  onMarkResolved: (convId: string) => void;
  onSendStaffReply: (convId: string, text: string) => void;
  onCreateBookingFromConv: (conv: AiConversacion) => void;
  onViewCustomerProfile: (customerId: string) => void;
  onConfirmPendingAction: (actionId: string) => void;
  onDiscardPendingAction: (actionId: string) => void;
  onCreateInboxThread: (payload: { canal: AiChannelId; nombre: string; consulta: string }) => void;
}

export const AiConversationsTab: React.FC<AiConversationsTabProps> = ({
  canViewConversations,
  conversaciones,
  mensajes,
  acciones,
  pendingActions,
  venues,
  selectedChannelFilter,
  onChangeChannelFilter,
  selectedStatusFilter,
  onChangeStatusFilter,
  selectedVenueFilter,
  onChangeVenueFilter,
  selectedDateFilter,
  onChangeDateFilter,
  activeConversationId,
  onSelectConversation,
  onTakeOver,
  onReturnToAi,
  onMarkResolved,
  onSendStaffReply,
  onCreateBookingFromConv,
  onViewCustomerProfile,
  onConfirmPendingAction,
  onDiscardPendingAction,
  onCreateInboxThread,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [newThreadOpen, setNewThreadOpen] = useState(false);
  const [newThreadChannel, setNewThreadChannel] = useState<AiChannelId>('whatsapp');
  const [newThreadName, setNewThreadName] = useState('');
  const [newThreadQuery, setNewThreadQuery] = useState('');

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversaciones.filter((c) => {
      if (selectedChannelFilter !== 'all' && c.canal !== selectedChannelFilter) {
        return false;
      }
      if (selectedStatusFilter !== 'all' && c.estado !== selectedStatusFilter) {
        return false;
      }
      if (selectedVenueFilter !== 'all' && c.sede_id !== selectedVenueFilter) {
        return false;
      }
      if (selectedDateFilter === 'today' && c.fecha_bucket !== 'today') {
        return false;
      }
      if (
        selectedDateFilter === '7d' &&
        c.fecha_bucket !== 'today' &&
        c.fecha_bucket !== '7d'
      ) {
        return false;
      }
      if (q) {
        const name = c.cliente?.nombre?.toLowerCase() || '';
        const phone = c.cliente?.telefono?.toLowerCase() || '';
        const ext = c.id_externo.toLowerCase();
        const last = c.ultimo_mensaje.toLowerCase();
        if (
          !name.includes(q) &&
          !phone.includes(q) &&
          !ext.includes(q) &&
          !last.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    conversaciones,
    selectedChannelFilter,
    selectedStatusFilter,
    selectedVenueFilter,
    selectedDateFilter,
    searchQuery,
  ]);

  if (!canViewConversations) {
    return (
      <div className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] p-8 text-center space-y-3">
        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#071220] text-slate-500 mx-auto flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
          Acceso restringido por rol
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Por privacidad, solo los roles autorizados del club pueden consultar las conversaciones y datos de clientes atendidos por el Agente IA.
        </p>
      </div>
    );
  }

  const activeConv =
    filteredConversations.find((c) => c.id === activeConversationId) ||
    conversaciones.find((c) => c.id === activeConversationId) ||
    null;

  const activeMessages = activeConv
    ? mensajes.filter((m) => m.conversacion_id === activeConv.id)
    : [];
  const activeActions = activeConv
    ? acciones.filter((a) => a.conversacion_id === activeConv.id)
    : [];
  const activePendingActions = activeConv
    ? pendingActions.filter((a) => a.conversacion_id === activeConv.id)
    : [];

  const getVenueShortName = (sedeId: string) => {
    const v = venues.find((item) => item.id === sedeId);
    if (!v) return venues.find((item) => item.id !== 'all')?.shortName || 'Sede';
    return v.shortName || v.name;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !replyText.trim()) return;
    onSendStaffReply(activeConv.id, replyText.trim());
    setReplyText('');
  };

  const handleCreateThreadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadQuery.trim()) return;
    onCreateInboxThread({
      canal: newThreadChannel,
      nombre: newThreadName.trim() || 'Nuevo jugador',
      consulta: newThreadQuery.trim(),
    });
    setNewThreadName('');
    setNewThreadQuery('');
    setNewThreadOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Barra de filtros limpia sin cajas pesadas */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre o teléfono"
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
          />
        </div>

        <select
          aria-label="Filtrar por canal"
          value={selectedChannelFilter}
          onChange={(e) => onChangeChannelFilter(e.target.value as AiChannelId | 'all')}
          className="min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none"
        >
          <option value="all">Todos los canales</option>
          {AI_CHANNEL_ORDER.map((c) => (
            <option key={c} value={c}>
              {CHANNEL_META[c].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por estado"
          value={selectedStatusFilter}
          onChange={(e) =>
            onChangeStatusFilter(e.target.value as AiConversationStatus | 'all')
          }
          className="min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none"
        >
          <option value="all">Todos los estados</option>
          <option value="ia_atendiendo">IA atendiendo</option>
          <option value="esperando_persona">Esperando persona</option>
          <option value="resuelta">Resuelta</option>
        </select>

        <select
          aria-label="Filtrar por sede"
          value={selectedVenueFilter}
          onChange={(e) => onChangeVenueFilter(e.target.value)}
          className="min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none"
        >
          <option value="all">Todas las sedes</option>
          {venues
            .filter((v) => v.id !== 'all')
            .map((v) => (
              <option key={v.id} value={v.id}>
                {v.shortName || v.name}
              </option>
            ))}
        </select>

        <select
          aria-label="Filtrar por fecha"
          value={selectedDateFilter}
          onChange={(e) => onChangeDateFilter(e.target.value as AiPeriodFilter | 'all')}
          className="min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none"
        >
          <option value="all">Cualquier fecha</option>
          <option value="today">Hoy</option>
          <option value="7d">Últimos 7 días</option>
          <option value="30d">Últimos 30 días</option>
        </select>

        <button
          type="button"
          onClick={() => setNewThreadOpen((v) => !v)}
          className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva conversación</span>
        </button>
      </div>

      {newThreadOpen && (
        <form
          onSubmit={handleCreateThreadSubmit}
          className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
        >
          <select
            value={newThreadChannel}
            onChange={(e) => setNewThreadChannel(e.target.value as AiChannelId)}
            className="sm:col-span-3 min-h-[42px] px-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white"
          >
            {AI_CHANNEL_ORDER.map((c) => (
              <option key={c} value={c}>
                {CHANNEL_META[c].label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newThreadName}
            onChange={(e) => setNewThreadName(e.target.value)}
            placeholder="Nombre jugador o socio"
            className="sm:col-span-3 min-h-[42px] px-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white"
          />
          <input
            type="text"
            required
            value={newThreadQuery}
            onChange={(e) => setNewThreadQuery(e.target.value)}
            placeholder="Ej. ¿Hay pista libre hoy a las 20:00 o clase en escuela?"
            className="sm:col-span-4 min-h-[42px] px-3 rounded-[14px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white"
          />
          <div className="sm:col-span-2 flex items-center gap-1.5">
            <button
              type="submit"
              className="flex-1 min-h-[42px] px-3 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer"
            >
              Crear
            </button>
            <button
              type="button"
              onClick={() => setNewThreadOpen(false)}
              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* Layout maestro-detalle: lista limpia + hilo completo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Lista de conversaciones */}
        <div
          className={`lg:col-span-5 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden ${
            activeConv ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
            <span className="font-bold text-[#0B1A2D] dark:text-white">
              Bandeja multicanal ({filteredConversations.length})
            </span>
            <span className="text-[11px] font-semibold text-[#8B5CF6] tabular-nums">
              {pendingActions.filter((p) => p.status === 'pendiente').length} por confirmar
            </span>
          </div>

          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No hay conversaciones que coincidan con los filtros seleccionados.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/5 max-h-[620px] overflow-y-auto">
              {filteredConversations.map((conv) => {
                const statusInfo = getStatusLabel(conv.estado);
                const selected = activeConv?.id === conv.id;
                const displayName = conv.anonimizada
                  ? 'Usuario anonimizado'
                  : conv.cliente?.nombre || conv.cliente?.telefono || conv.id_externo;

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => onSelectConversation(conv.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors cursor-pointer block ${
                      selected
                        ? 'bg-slate-50 dark:bg-white/[0.06]'
                        : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B1A2D] dark:text-white truncate">
                        {displayName}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {conv.ultima_actividad_label}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1 mt-1">
                      {conv.ultimo_mensaje}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <ChannelBadge canal={conv.canal} compact />
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold shrink-0 ${statusInfo.textClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
                        {statusInfo.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Hilo de conversación y acciones */}
        <div
          className={`lg:col-span-7 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden ${
            activeConv ? 'block' : 'hidden lg:block'
          }`}
        >
          {!activeConv ? (
            <div className="p-10 text-center space-y-2">
              <Bot className="w-6 h-6 text-[#0B1A2D] dark:text-[#B7F229] mx-auto" />
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Selecciona una conversación
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aquí verás el hilo completo, las acciones que requieren confirmación y los controles de atención humana.
              </p>
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Cabecera del hilo */}
              <div className="px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-white/5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectConversation(null)}
                      className="lg:hidden w-10 h-10 -ml-1.5 rounded-full inline-flex items-center justify-center shrink-0 text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                      aria-label="Volver a la lista"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {activeConv.anonimizada
                            ? 'Usuario anonimizado'
                            : activeConv.cliente?.nombre || activeConv.id_externo}
                        </h3>
                        <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                          {activeConv.anonimizada ? 'ID oculto' : activeConv.id_externo}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <ChannelBadge canal={activeConv.canal} />
                        <span>{' '}·{' '}</span>
                        <span>{getVenueShortName(activeConv.sede_id)}</span>
                        <span>{' '}·{' '}</span>
                        <span className={getStatusLabel(activeConv.estado).textClass}>
                          {getStatusLabel(activeConv.estado).label}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Acciones de conversación */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activeConv.ia_pausada ? (
                    <button
                      type="button"
                      onClick={() => onReturnToAi(activeConv.id)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-slate-50 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>Devolver a la IA</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTakeOver(activeConv.id)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#B7F229]" />
                      <span>Tomar la conversación</span>
                    </button>
                  )}

                  {activeConv.estado !== 'resuelta' && (
                    <button
                      type="button"
                      onClick={() => onMarkResolved(activeConv.id)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>Marcar resuelta</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onCreateBookingFromConv(activeConv)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-slate-300" />
                    <span>Crear reserva</span>
                  </button>

                  {activeConv.cliente?.id && !activeConv.anonimizada && (
                    <button
                      type="button"
                      onClick={() => onViewCustomerProfile(activeConv.cliente!.id!)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300" />
                      <span>Ver ficha del cliente</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Acciones que realizó la IA */}
              {activeActions.length > 0 && (
                <div className="px-4 sm:px-5 py-2.5 bg-slate-50/70 dark:bg-[#071220]/60 border-b border-slate-100 dark:border-white/5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Wrench className="w-3 h-3" />
                    <span>Acciones realizadas por el agente</span>
                  </div>
                  <div className="space-y-1">
                    {activeActions.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-baseline justify-between gap-2 text-xs"
                      >
                        <span className="text-[#0B1A2D] dark:text-slate-200">
                          <strong className="font-semibold">{act.etiqueta}:</strong>{' '}
                          <span className="text-slate-500 dark:text-slate-400">
                            {act.detalle}
                          </span>
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                          {act.hora}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hilo de mensajes diferenciando cliente, IA y persona del club */}
              <div className="p-4 sm:p-5 space-y-3.5 max-h-[380px] overflow-y-auto tabular-nums">
                {activeMessages.map((msg) => {
                  const isClient = msg.autor === 'cliente';
                  const isAi = msg.autor === 'IA';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isClient ? 'items-start' : 'items-end'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[11px] font-semibold text-slate-400">
                        {isClient ? (
                          <span>
                            Cliente ·{' '}
                            {activeConv.anonimizada
                              ? 'Usuario anonimizado'
                              : msg.autor_nombre || activeConv.cliente?.nombre || 'Cliente'}
                          </span>
                        ) : isAi ? (
                          <span className="text-[#8B5CF6] inline-flex items-center gap-1">
                            <Bot className="w-3 h-3" />
                            IA del club
                          </span>
                        ) : (
                          <span className="text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1">
                            <UserCheck className="w-3 h-3" />
                            Equipo del club · {msg.autor_nombre || 'Recepción'}
                          </span>
                        )}
                        <span>· {msg.hora}</span>
                      </div>

                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                          isClient
                            ? 'bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-100 rounded-tl-sm border border-slate-200/70 dark:border-[#1A314D]'
                            : isAi
                            ? 'bg-[#0B1A2D] dark:bg-[#132A45] text-white border border-[#0B1A2D] dark:border-[#1A314D] rounded-tr-sm'
                            : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] rounded-tr-sm'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.texto}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Acciones propuestas por la IA con confirmación */}
              {activePendingActions.length > 0 && (
                <div className="px-4 sm:px-5 py-3 bg-[#F5F7F8] dark:bg-[#071220] border-t border-slate-200/80 dark:border-[#1A314D] space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
                    Acciones propuestas por la IA (requieren confirmación)
                  </div>
                  {activePendingActions.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-[18px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2 flex-wrap">
                          <span>{act.titulo}</span>
                          {act.status !== 'pendiente' && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                act.status === 'confirmada'
                                  ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                  : 'bg-slate-100 dark:bg-[#071220] text-slate-500'
                              }`}
                            >
                              {act.status === 'confirmada' ? 'Confirmada' : 'Descartada'}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{act.resumen}</p>
                      </div>

                      {act.status === 'pendiente' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onDiscardPendingAction(act.id)}
                            className="min-h-[36px] px-3.5 rounded-full bg-slate-100 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#132A45] cursor-pointer"
                          >
                            Descartar
                          </button>
                          <button
                            type="button"
                            onClick={() => onConfirmPendingAction(act.id)}
                            className="min-h-[36px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Confirmar acción</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Respuesta manual del equipo del club */}
              <form
                onSubmit={handleSend}
                className="p-3.5 sm:p-4 border-t border-slate-100 dark:border-white/5 space-y-2"
              >
                {activeConv.ia_pausada ? (
                  <p className="text-[11px] font-medium text-[#0B1A2D] dark:text-[#B7F229]">
                    IA detenida en esta conversación: tus mensajes se envían como equipo del club.
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Al enviar una respuesta manual tomarás la conversación y la IA dejará de responder aquí.
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Escribe una respuesta como equipo del club..."
                    className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
