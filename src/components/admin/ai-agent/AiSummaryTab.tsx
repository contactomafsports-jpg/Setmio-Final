import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CalendarCheck,
  Clock,
  MessageSquare,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AiChannelId,
  AiConversacion,
  AiPeriodFilter,
} from '../../../types/aiAgent';
import { AI_CHANNEL_ORDER } from '../../../services/aiChannelsConnector';
import { CHANNEL_META } from './ChannelBadge';

export interface AiLiveClubContext {
  courtsCount: number;
  todayBookingsCount: number;
  academyGroupsCount: number;
  tournamentsCount: number;
  productsCount: number;
}

interface AiSummaryTabProps {
  conversaciones: AiConversacion[];
  period: AiPeriodFilter;
  onChangePeriod: (p: AiPeriodFilter) => void;
  selectedChannel: AiChannelId | 'all';
  onSelectChannel: (c: AiChannelId | 'all') => void;
  waitingCount: number;
  liveContext: AiLiveClubContext;
  onOpenWaitingInbox: () => void;
  onOpenChannelInInbox: (c: AiChannelId) => void;
}

function matchesPeriod(conv: AiConversacion, period: AiPeriodFilter): boolean {
  if (period === 'today') return conv.fecha_bucket === 'today';
  if (period === '7d') return conv.fecha_bucket === 'today' || conv.fecha_bucket === '7d';
  return true;
}

export const AiSummaryTab: React.FC<AiSummaryTabProps> = ({
  conversaciones,
  period,
  onChangePeriod,
  selectedChannel,
  onSelectChannel,
  waitingCount,
  liveContext,
  onOpenWaitingInbox,
  onOpenChannelInInbox,
}) => {
  const periodConversations = React.useMemo(
    () => conversaciones.filter((c) => matchesPeriod(c, period)),
    [conversaciones, period]
  );

  const scopedConversations = React.useMemo(
    () =>
      selectedChannel === 'all'
        ? periodConversations
        : periodConversations.filter((c) => c.canal === selectedChannel),
    [periodConversations, selectedChannel]
  );

  const totalCount = scopedConversations.length;
  const resolvedByAiCount = scopedConversations.filter(
    (c) => c.estado === 'resuelta' && !c.ia_pausada
  ).length;
  const escalatedCount = scopedConversations.filter(
    (c) => c.estado === 'esperando_persona' || c.ia_pausada
  ).length;
  const bookingsCount = scopedConversations.filter((c) => c.reserva_conseguida).length;
  const avgResponseSec = totalCount
    ? Math.round(
        scopedConversations.reduce((acc, c) => acc + c.tiempo_respuesta_seg, 0) / totalCount
      )
    : 0;
  const rated = scopedConversations.filter((c) => typeof c.valoracion === 'number');
  const avgRating = rated.length
    ? (rated.reduce((acc, c) => acc + (c.valoracion || 0), 0) / rated.length).toFixed(1)
    : '—';

  const channelCounts = React.useMemo(() => {
    const counts: Record<AiChannelId, number> = {
      whatsapp: 0,
      instagram: 0,
      facebook: 0,
      club_web: 0,
      setmio_web: 0,
    };
    periodConversations.forEach((c) => {
      counts[c.canal] = (counts[c.canal] || 0) + 1;
    });
    return counts;
  }, [periodConversations]);

  const maxChannelCount = Math.max(1, ...Object.values(channelCounts));

  const periodOptions: Array<{ id: AiPeriodFilter; label: string }> = [
    { id: 'today', label: 'Hoy' },
    { id: '7d', label: '7 días' },
    { id: '30d', label: '30 días' },
  ];

  return (
    <div className="space-y-5">
      {/* Aviso superior si hay conversaciones esperando a una persona */}
      {waitingCount > 0 && (
        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-[#8B5CF6]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 flex items-center justify-center text-[#8B5CF6] shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                {waitingCount === 1
                  ? '1 conversación esperando a una persona'
                  : `${waitingCount} conversaciones esperando a una persona`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                El agente pausó sus respuestas automáticas para que el equipo del club intervenga.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenWaitingInbox}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <span>Atender ahora</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Barra de periodo + filtro activo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D]">
          {periodOptions.map((opt) => {
            const active = period === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangePeriod(opt.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {selectedChannel !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectChannel('all')}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <span>Filtro canal: {CHANNEL_META[selectedChannel].shortLabel}</span>
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
      </div>

      {/* Rejilla limpia de 6 métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 tabular-nums">
        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Conversaciones</span>
            <MessageSquare className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white mt-2">
            {totalCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Actividad multicanal
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Resueltas por la IA</span>
            <Bot className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white mt-2">
            {resolvedByAiCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {totalCount > 0 ? `${Math.round((resolvedByAiCount / totalCount) * 100)}% del total` : 'Sin actividad'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Pasadas a una persona</span>
            <UserCheck className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white mt-2">
            {escalatedCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Atención humana o en espera
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Reservas conseguidas</span>
            <CalendarCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white mt-2">
            {bookingsCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Confirmadas por el cliente
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tiempo medio de respuesta</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white mt-2">
            {totalCount > 0 ? `${avgResponseSec} s` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Primera respuesta automática
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D]">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Valoración</span>
            <Star className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white mt-2">
            {avgRating === '—' ? '—' : `${avgRating} / 5`}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tracking-normal mt-1">
            {rated.length} valoraciones
          </div>
        </div>
      </div>

      {/* Lectura de datos reales del club desde la web de gestión */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              Datos del club conectados al agente
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              El agente consulta en directo la disponibilidad y catálogo de tu gestión web antes de proponer acciones.
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]">
            Lectura en vivo
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 tabular-nums text-xs">
          {[
            { label: 'Pistas activas', value: liveContext.courtsCount },
            { label: 'Reservas hoy', value: liveContext.todayBookingsCount },
            { label: 'Grupos escuela', value: liveContext.academyGroupsCount },
            { label: 'Torneos', value: liveContext.tournamentsCount },
            { label: 'Productos tienda', value: liveContext.productsCount },
          ].map((item) => (
            <div
              key={item.label}
              className="px-3.5 py-2.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D]"
            >
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.label}</div>
              <div className="text-base font-extrabold text-[#0B1A2D] dark:text-white mt-0.5">{item.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Distribución por canal (una fila por canal con barra de proporción; pulsar filtra todo) */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              Conversaciones por canal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pulsa cualquier canal para filtrar las cifras y abrir sus conversaciones.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400">
            Multicanal
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {AI_CHANNEL_ORDER.map((canal) => {
            const meta = CHANNEL_META[canal];
            const Icon = meta.icon;
            const count = channelCounts[canal] || 0;
            const widthPct = Math.round((count / maxChannelCount) * 100);
            const sharePct =
              periodConversations.length > 0
                ? Math.round((count / periodConversations.length) * 100)
                : 0;
            const isSelected = selectedChannel === canal;

            return (
              <div
                key={canal}
                className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 transition-colors ${
                  isSelected
                    ? 'bg-slate-50 dark:bg-white/[0.05]'
                    : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectChannel(isSelected ? 'all' : canal)}
                  className="flex-1 flex items-center gap-3 text-left cursor-pointer min-w-0"
                >
                  <Icon className={`w-4 h-4 shrink-0 ${meta.iconColor}`} />
                  <div className="w-44 sm:w-52 shrink-0 min-w-0">
                    <span className="text-sm font-semibold text-[#0B1A2D] dark:text-white truncate block">
                      {meta.label}
                    </span>
                  </div>

                  {/* Barra de proporción */}
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-[#071220] overflow-hidden min-w-[60px]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
                      style={{ width: `${count === 0 ? 0 : Math.max(6, widthPct)}%` }}
                    />
                  </div>

                  <div className="w-20 text-right tabular-nums shrink-0">
                    <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {count}
                    </span>
                    <span className="text-xs text-slate-400 ml-1">({sharePct}%)</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenChannelInInbox(canal)}
                  className="text-xs font-semibold text-[#8B5CF6] hover:underline self-end sm:self-auto shrink-0 cursor-pointer"
                >
                  ver bandeja
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
