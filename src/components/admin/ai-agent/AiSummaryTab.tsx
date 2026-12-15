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
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-4 sm:p-5 border border-amber-300 dark:border-amber-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/12 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                {waitingCount === 1
                  ? '1 conversación esperando a una persona'
                  : `${waitingCount} conversaciones esperando a una persona`}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                El agente pausó sus respuestas automáticas para que el equipo del club intervenga.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenWaitingInbox}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a6df17] text-white dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <span>Atender ahora</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Barra de periodo + filtro activo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]">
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
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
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
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <span>Filtro canal: {CHANNEL_META[selectedChannel].shortLabel}</span>
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
      </div>

      {/* Rejilla coherente con Inicio · medidas proporcionadas a subpágina (2x3 móvil / 3x2 desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 tabular-nums">
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3.5 sm:p-4 min-h-[102px] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
              Conversaciones
            </span>
            <MessageSquare className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
          </div>
          <div>
            <div className="text-[20px] sm:text-[23px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white">
              {totalCount}
            </div>
            <div className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
              Actividad multicanal
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3.5 sm:p-4 min-h-[102px] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
              Resueltas por la IA
            </span>
            <Bot className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
          </div>
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-[20px] sm:text-[23px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white">
                {resolvedByAiCount}
              </span>
              {totalCount > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10.5px] font-bold">
                  {Math.round((resolvedByAiCount / totalCount) * 100)}%
                </span>
              )}
            </div>
            <div className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
              {totalCount > 0 ? 'Resolución autónoma' : 'Sin actividad'}
            </div>
          </div>
        </div>

        <div
          className={`bg-white dark:bg-[#0E2239] rounded-[20px] p-3.5 sm:p-4 min-h-[102px] border shadow-2xs flex flex-col justify-between gap-2 ${
            escalatedCount > 0
              ? 'border-amber-300 dark:border-amber-500/45'
              : 'border-[#E5E7EB] dark:border-[#1A314D]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
              Pasadas a persona
            </span>
            <UserCheck
              className={`w-4 h-4 shrink-0 ${
                escalatedCount > 0
                  ? 'text-amber-600 dark:text-amber-300'
                  : 'text-[#64748B] dark:text-slate-400'
              }`}
            />
          </div>
          <div>
            <div
              className={`text-[20px] sm:text-[23px] leading-tight font-extrabold ${
                escalatedCount > 0
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-[#0B1A2D] dark:text-white'
              }`}
            >
              {escalatedCount}
            </div>
            <div className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
              Atención humana o en espera
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3.5 sm:p-4 min-h-[102px] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
              Reservas conseguidas
            </span>
            <CalendarCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
          </div>
          <div>
            <div className="text-[20px] sm:text-[23px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white">
              {bookingsCount}
            </div>
            <div className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
              Confirmadas por el cliente
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3.5 sm:p-4 min-h-[102px] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
              Respuesta media
            </span>
            <Clock className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
          </div>
          <div>
            <div className="text-[20px] sm:text-[23px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white">
              {totalCount > 0 ? `${avgResponseSec} s` : '—'}
            </div>
            <div className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
              Primera respuesta automática
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3.5 sm:p-4 min-h-[102px] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
              Valoración
            </span>
            <Star className="w-4 h-4 text-amber-500 dark:text-amber-300 shrink-0" />
          </div>
          <div>
            <div className="text-[20px] sm:text-[23px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white">
              {avgRating === '—' ? '—' : `${avgRating} / 5`}
            </div>
            <div className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5">
              {rated.length} valoraciones
            </div>
          </div>
        </div>
      </div>

      {/* Lectura de datos reales del club desde la web de gestión */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              Datos del club conectados al agente
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              El agente consulta en directo la disponibilidad y catálogo de tu gestión web antes de proponer acciones.
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]">
            Lectura en vivo
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 tabular-nums text-xs">
          {[
            { label: 'Pistas activas', value: liveContext.courtsCount },
            { label: 'Reservas hoy', value: liveContext.todayBookingsCount },
            { label: 'Grupos escuela', value: liveContext.academyGroupsCount },
            { label: 'Torneos', value: liveContext.tournamentsCount },
            { label: 'Productos tienda', value: liveContext.productsCount },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`px-3.5 py-2.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] ${
                idx === 0 ? 'col-span-2 sm:col-span-1' : 'col-span-1'
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 truncate">
                {item.label}
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white mt-0.5">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Distribución por canal (una fila por canal con barra de proporción; pulsar filtra todo) */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              Conversaciones por canal
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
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
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline self-end sm:self-auto shrink-0 cursor-pointer"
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
