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
import { useApp } from '../../../context/AppContext';
import { adminT, formatAdminCurrency, formatAdminNumber } from '../../../lib/adminI18n';
import { AdminKPICard } from '../AdminUI';
import { CHANNEL_META, getChannelLabel } from './ChannelBadge';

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
  activeBookingIds: Set<string>;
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
  activeBookingIds,
  period,
  onChangePeriod,
  selectedChannel,
  onSelectChannel,
  waitingCount,
  liveContext,
  onOpenWaitingInbox,
  onOpenChannelInInbox,
}) => {
  const { adminLanguage, currentTenant } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const fmtCurrency = (val: number) => formatAdminCurrency(adminLanguage, val, currentTenant?.currency || 'EUR');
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
  const bookingsCount = scopedConversations.filter(
    (c) => c.reserva_conseguida && Boolean(c.booking_id) && activeBookingIds.has(c.booking_id!)
  ).length;
  const avgResponseSec = totalCount
    ? Math.round(
        scopedConversations.reduce((acc, c) => acc + c.tiempo_respuesta_seg, 0) / totalCount
      )
    : 0;
  const rated = scopedConversations.filter((c) => typeof c.valoracion === 'number');
  const avgRating = rated.length
    ? formatAdminNumber(adminLanguage, rated.reduce((acc, c) => acc + (c.valoracion || 0), 0) / rated.length, 1)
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
    { id: 'today', label: tt('ai.sum.periodToday') },
    { id: '7d', label: tt('ai.sum.period7d') },
    { id: '30d', label: tt('ai.sum.period30d') },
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
                  ? tt('ai.sum.waitingOne')
                  : tt('ai.sum.waitingMany', { count: waitingCount })}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                {tt('ai.sum.waitingDesc')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenWaitingInbox}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <span>{tt('ai.sum.attendNow')}</span>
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
            <span>{tt('ai.sum.channelFilter', { channel: getChannelLabel(selectedChannel, adminLanguage, true) })}</span>
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
      </div>

      {/* Rejilla KPI unificada (2x3 móvil / 3x2 desktop · 5 chips neutros + 1 chip violeta #8B5CF6) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 items-stretch tabular-nums">
        <AdminKPICard
          size="standard"
          icon={MessageSquare}
          label={tt('ai.sum.kpi.convs')}
          value={totalCount}
          hint={tt('ai.sum.kpi.convsHint')}
        />

        <AdminKPICard
          size="standard"
          icon={Bot}
          label={tt('ai.sum.kpi.resolvedAi')}
          value={resolvedByAiCount}
          hint={
            totalCount > 0
              ? tt('ai.sum.kpi.pctTotal', { pct: Math.round((resolvedByAiCount / totalCount) * 100) })
              : tt('ai.sum.kpi.noActivity')
          }
        />

        <AdminKPICard
          size="standard"
          icon={UserCheck}
          label={tt('ai.sum.kpi.escalated')}
          value={escalatedCount}
          hint={escalatedCount > 0 ? tt('ai.sum.kpi.needsAttn') : tt('ai.sum.kpi.allHandled')}
        />

        <AdminKPICard
          size="standard"
          icon={CalendarCheck}
          accent
          accentColor="violet"
          label={tt('ai.sum.kpi.bookingsAi')}
          value={bookingsCount}
          hint={tt('ai.sum.kpi.bookingsAiHint')}
        />

        <AdminKPICard
          size="standard"
          icon={Clock}
          label={tt('ai.sum.kpi.avgResp')}
          value={totalCount > 0 ? `${avgResponseSec} s` : '—'}
          hint={tt('ai.sum.kpi.avgRespHint')}
        />

        <AdminKPICard
          size="standard"
          icon={Star}
          label={tt('ai.sum.kpi.rating')}
          value={avgRating === '—' ? '—' : `${avgRating} / 5`}
          hint={tt('ai.sum.kpi.ratingsHint', { count: rated.length })}
        />
      </div>

      {/* Lectura de datos reales del club sin contenedor envolvente (filas con líneas divisorias) */}
      <section className="space-y-2.5 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.sum.liveTitle')}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              {tt('ai.sum.liveDesc')}
            </p>
          </div>
          <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-300 shrink-0 whitespace-nowrap">
            {tt('ai.today')} {'·'} {liveContext.venueLabel}
          </span>
        </div>

        <dl className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-y border-[#E5E7EB] dark:border-[#1A314D] tabular-nums">
          {[
            {
              label: tt('ai.sum.liveOcc'),
              detail: tt('ai.sum.liveOccDetail', { used: liveContext.occupiedCourtsCount, total: liveContext.courtsCount }),
              value: `${liveContext.occupancyPercent}%`,
            },
            {
              label: tt('ai.sum.liveCourts'),
              detail: tt('ai.sum.liveCourtsDetail'),
              value: String(liveContext.courtsCount),
            },
            {
              label: tt('ai.sum.liveBookings'),
              detail: tt('ai.sum.liveBookingsDetail', {
                paid: fmtCurrency(liveContext.paidTodaySum),
                count: liveContext.paidFullCount,
                paidWord: liveContext.paidFullCount === 1 ? tt('ai.sum.paidOne') : tt('ai.sum.paidMany'),
                total: liveContext.todayBookingsCount,
              }),
              value: fmtCurrency(liveContext.todayBookingsAmount),
            },
            {
              label: tt('ai.sum.livePending'),
              detail:
                liveContext.pendingTodaySum > 0
                  ? tt('ai.sum.livePendingSome', { count: liveContext.pendingTodayCount })
                  : tt('ai.sum.livePendingZero'),
              value: fmtCurrency(liveContext.pendingTodaySum),
            },
            {
              label: tt('ai.sum.liveMatches'),
              detail: tt('ai.sum.liveMatchesDetail'),
              value: String(liveContext.openMatchesCount),
            },
            {
              label: tt('ai.sum.liveSchool'),
              detail: tt('ai.sum.liveSchoolDetail'),
              value: String(liveContext.academyGroupsCount),
            },
            {
              label: tt('ai.sum.liveTournaments'),
              detail: tt('ai.sum.liveTournamentsDetail'),
              value: String(liveContext.tournamentsCount),
            },
            {
              label: tt('ai.sum.liveProducts'),
              detail: tt('ai.sum.liveProductsDetail'),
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
              {tt('ai.sum.byChannelTitle')}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              {tt('ai.sum.byChannelDesc')}
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            {tt('ai.sum.multichannel')}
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
                          {getChannelLabel(canal, adminLanguage)}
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
                        {tt('ai.sum.openInbox')}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenChannelInInbox(canal)}
                    className="hidden sm:inline-block text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:underline shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    {tt('ai.sum.openInbox')}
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
