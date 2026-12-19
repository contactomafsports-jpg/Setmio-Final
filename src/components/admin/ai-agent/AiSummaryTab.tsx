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
import { formatEuro } from '../../../lib/format';
import { AdminKPICard } from '../AdminUI';
import { CHANNEL_META } from './ChannelBadge';

export interface AiLiveClubContext {
  venueLabel: string;
  occupancyPercent: number;
  occupiedCourtsCount: number;
  courtsCount: number;
  todayBookingsCount: number;
  todayBookingsAmount: number;
  paidFullCount: number;
  paidTodaySum: number;
  pendingTodayCount: number;
  pendingTodaySum: number;
  openMatchesCount: number;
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
    ? (rated.reduce((acc, c) => acc + (c.valoracion || 0), 0) / rated.length).toFixed(1).replace('.', ',')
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
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-4 sm:p-5 border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#B7F229] flex items-center justify-center text-white dark:text-[#0B1A2D] shrink-0">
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
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 self-start sm:self-auto"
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

      {/* Rejilla KPI unificada (2x3 móvil / 3x2 desktop · 5 chips neutros + 1 chip violeta #8B5CF6) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 items-stretch tabular-nums">
        <AdminKPICard
          size="standard"
          icon={MessageSquare}
          label="Conversaciones"
          value={totalCount}
          hint="Actividad multicanal"
        />

        <AdminKPICard
          size="standard"
          icon={Bot}
          label="Resueltas IA"
          value={resolvedByAiCount}
          hint={
            totalCount > 0
              ? `${Math.round((resolvedByAiCount / totalCount) * 100)}% del total`
              : 'Sin actividad'
          }
        />

        <AdminKPICard
          size="standard"
          icon={UserCheck}
          label="A persona"
          value={escalatedCount}
          hint={escalatedCount > 0 ? 'Requiere atención' : 'Todo atendido'}
        />

        <AdminKPICard
          size="standard"
          icon={CalendarCheck}
          accent
          accentColor="violet"
          label="Reservas IA"
          value={bookingsCount}
          hint="Confirmadas por chat"
        />

        <AdminKPICard
          size="standard"
          icon={Clock}
          label="Resp. media"
          value={totalCount > 0 ? `${avgResponseSec} s` : '—'}
          hint="Primera respuesta"
        />

        <AdminKPICard
          size="standard"
          icon={Star}
          label="Valoración"
          value={avgRating === '—' ? '—' : `${avgRating} / 5`}
          hint={`${rated.length} valoraciones`}
        />
      </div>

      {/* Lectura de datos reales del club sin contenedor envolvente (filas con líneas divisorias) */}
      <section className="space-y-2.5 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              Datos del club conectados al agente
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              Sincronizados en vivo con Inicio para la sede seleccionada.
            </p>
          </div>
          <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-300 shrink-0 whitespace-nowrap">
            Hoy {'·'} {liveContext.venueLabel}
          </span>
        </div>

        <dl className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D] tabular-nums">
          {[
            {
              label: 'Ocupación actual',
              detail: `${liveContext.occupiedCourtsCount}/${liveContext.courtsCount} pistas en curso ahora`,
              value: `${liveContext.occupancyPercent}%`,
            },
            {
              label: 'Pistas operativas',
              detail: 'Disponibles en la sede activa',
              value: String(liveContext.courtsCount),
            },
            {
              label: 'Reservas hoy',
              detail: `Cobrado ${formatEuro(liveContext.paidTodaySum)} · ${liveContext.paidFullCount} ${
                liveContext.paidFullCount === 1 ? 'pagada' : 'pagadas'
              } de ${liveContext.todayBookingsCount}`,
              value: formatEuro(liveContext.todayBookingsAmount),
            },
            {
              label: 'Pendiente de cobro hoy',
              detail:
                liveContext.pendingTodaySum > 0
                  ? `${liveContext.pendingTodayCount} por liquidar hoy`
                  : 'Al día hoy',
              value: formatEuro(liveContext.pendingTodaySum),
            },
            {
              label: 'Partidas con plazas libres',
              detail: 'Próximas partidas abiertas incompletas',
              value: String(liveContext.openMatchesCount),
            },
            {
              label: 'Grupos de escuela',
              detail: 'Clases y grupos activos',
              value: String(liveContext.academyGroupsCount),
            },
            {
              label: 'Torneos',
              detail: 'Competiciones en gestión',
              value: String(liveContext.tournamentsCount),
            },
            {
              label: 'Productos en tienda',
              detail: 'Catálogo visible para la sede',
              value: String(liveContext.productsCount),
            },
          ].map((row) => (
            <div
              key={row.label}
              className="py-3 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <dt className="text-[13px] sm:text-sm font-semibold text-[#0B1A2D] dark:text-white leading-snug">
                  {row.label}
                </dt>
                <p className="text-[11.5px] text-[#64748B] dark:text-slate-400 mt-0.5 leading-snug">
                  {row.detail}
                </p>
              </div>
              <dd className="text-[15px] sm:text-base font-extrabold text-[#0B1A2D] dark:text-white shrink-0 whitespace-nowrap text-right">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Distribución por canal (una fila por canal con icono completo y sin truncado en móvil) */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              Conversaciones por canal
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              Pulsa cualquier canal para filtrar las cifras y abrir sus conversaciones.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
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
                className={`px-4 sm:px-5 py-3.5 transition-colors ${
                  isSelected
                    ? 'bg-slate-50 dark:bg-white/[0.05]'
                    : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectChannel(isSelected ? 'all' : canal)}
                    className="w-full sm:flex-1 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-left cursor-pointer min-w-0"
                  >
                    <div className="flex items-center justify-between gap-3 w-full sm:w-auto sm:flex-1 min-w-0">
                      <div className="flex items-center gap-3 min-w-0 sm:w-52 sm:shrink-0">
                        <span className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                          <Icon className={`w-[18px] h-[18px] shrink-0 ${meta.iconColor}`} />
                        </span>
                        <span className="text-sm font-semibold text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {meta.label}
                        </span>
                      </div>

                      {/* Contador visible arriba a la derecha en móvil */}
                      <div className="sm:hidden text-right tabular-nums shrink-0 whitespace-nowrap">
                        <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                          {count}
                        </span>{' '}
                        <span className="text-xs text-slate-400">({sharePct}%)</span>
                      </div>
                    </div>

                    {/* Barra de proporción */}
                    <div className="flex items-center gap-3 sm:flex-1 w-full min-w-0">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-[#071220] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
                          style={{ width: `${count === 0 ? 0 : Math.max(6, widthPct)}%` }}
                        />
                      </div>

                      {/* Contador alineado en desktop */}
                      <div className="hidden sm:block w-20 text-right tabular-nums shrink-0 whitespace-nowrap">
                        <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                          {count}
                        </span>{' '}
                        <span className="text-xs text-slate-400">({sharePct}%)</span>
                      </div>

                      {/* Acción compacta en móvil */}
                      <span
                        role="link"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenChannelInInbox(canal);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            onOpenChannelInInbox(canal);
                          }
                        }}
                        className="sm:hidden text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:underline shrink-0 whitespace-nowrap"
                      >
                        ver bandeja
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenChannelInInbox(canal)}
                    className="hidden sm:inline-block text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:underline shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    ver bandeja
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
