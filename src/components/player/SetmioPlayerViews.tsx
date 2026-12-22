import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Dumbbell,
  Flame,
  Plus,
  Search,
  Sparkles,
  Trophy,
  User,
  Users,
  Bell,
  SlidersHorizontal,
  LogOut,
  MapPin,
  Clock,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react';
import {
  DerivedPlayerStats,
  PlayerMatchItem,
  PlayerTrainingItem,
  SETMIO_PLAYER_PERSONA,
  SetmioPlayerRoute,
  SetmioPlayerState,
  formatDecimalEs,
  formatLevelEs,
  formatShortDateEs,
} from './setmioPlayerStore';

export const SP_CARD =
  'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px]';

export const SP_DIVIDER_LIST =
  'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden';

export const SP_BTN_PRIMARY =
  'min-h-[44px] px-5 py-2.5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0';

export const SP_BTN_SECONDARY =
  'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] font-semibold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0';

export const SP_ICON_BTN =
  'w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0';

export const SP_CHIP_BASE =
  'min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 border transition cursor-pointer select-none tabular-nums';

export const SP_CHIP_ACTIVE =
  'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]';

export const SP_CHIP_INACTIVE =
  'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:text-[#0B1A2D] dark:hover:text-white';

export const PlayerAvatar: React.FC<{
  name: string;
  initials: string;
  avatarUrl?: string;
  sizeClass?: string;
  textClass?: string;
}> = ({
  name,
  initials,
  avatarUrl,
  sizeClass = 'w-10 h-10',
  textClass = 'text-xs',
}) => {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden shrink-0 bg-[#0B1A2D] dark:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center aspect-square`}
    >
      {avatarUrl && !failed ? (
        <img
          src={avatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover block"
        />
      ) : (
        <span className={`font-extrabold text-[#B7F229] select-none ${textClass}`}>
          {initials}
        </span>
      )}
    </div>
  );
};

export const ScrollableChipRow: React.FC<{
  children: React.ReactNode;
  ariaLabel?: string;
}> = ({ children, ariaLabel = 'Filtros' }) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScroll();
    const raf = requestAnimationFrame(updateScroll);
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateScroll);
    };
  }, [updateScroll, children]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        onScroll={updateScroll}
        role="group"
        aria-label={ariaLabel}
        className={`flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 scroll-smooth ${
          canScrollRight ? 'pr-9' : ''
        } ${canScrollLeft ? 'pl-9' : ''}`}
      >
        {children}
      </div>

      {canScrollLeft && (
        <div className="absolute left-0 top-0 bottom-1 flex items-center bg-gradient-to-r from-[#F5F7F8] via-[#F5F7F8]/95 to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95 pr-3">
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label="Ver filtros anteriores"
            className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white flex items-center justify-center shadow-xs cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {canScrollRight && (
        <div className="absolute right-0 top-0 bottom-1 flex items-center bg-gradient-to-l from-[#F5F7F8] via-[#F5F7F8]/95 to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95 pl-3">
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label="Ver más filtros"
            className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white flex items-center justify-center shadow-xs cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export const PlayerPageHeading: React.FC<{
  title: string;
  subtitle?: string;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  rightSlot?: React.ReactNode;
  stackActionsOnMobile?: boolean;
}> = ({ title, subtitle, titleRef, rightSlot, stackActionsOnMobile = false }) => (
  <div
    className={
      stackActionsOnMobile
        ? 'flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3'
        : 'flex items-start justify-between gap-3'
    }
  >
    <div className="min-w-0 flex-1 space-y-1">
      <h1
        ref={titleRef}
        className={`text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white ${
          stackActionsOnMobile ? 'whitespace-nowrap' : 'break-words'
        }`}
      >
        {title}
      </h1>
      {subtitle && (
        <p className="text-[13px] sm:text-sm font-medium text-[#64748B] dark:text-slate-300 leading-snug">
          {subtitle}
        </p>
      )}
    </div>
    {rightSlot && (
      <div
        className={`shrink-0 flex items-center gap-2 ${
          stackActionsOnMobile ? 'self-start sm:self-auto' : ''
        }`}
      >
        {rightSlot}
      </div>
    )}
  </div>
);

interface SharedViewProps {
  state: SetmioPlayerState;
  stats: DerivedPlayerStats;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onNavigate: (route: SetmioPlayerRoute) => void;
  onToggleTrainingDone: (trainingId: string) => void;
  onDuplicateMatch: (match: PlayerMatchItem) => void;
  onLogout: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onNotify: (title: string, description: string, type?: 'info' | 'success' | 'warning') => void;
}

/* ============================================================================
   1. INICIO (/app)
   ============================================================================ */

export const SetmioPlayerHomeView: React.FC<SharedViewProps> = ({
  state,
  stats,
  titleRef,
  onNavigate,
  onToggleTrainingDone,
  onDuplicateMatch,
}) => {
  const recentMatches = useMemo(
    () =>
      [...state.matches]
        .sort((a, b) => `${b.dateIso}T${b.timeHm}`.localeCompare(`${a.dateIso}T${a.timeHm}`))
        .slice(0, 3),
    [state.matches]
  );

  const weeklyProgressPct = Math.min(
    100,
    Math.round((stats.completedThisWeek / Math.max(1, state.weeklyGoalSessions)) * 100)
  );

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title={`Hola, ${SETMIO_PLAYER_PERSONA.firstName}`}
        subtitle={`Nivel ${stats.levelFormatted} · ${stats.currentStreakLabel}`}
        titleRef={titleRef}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'datos_new' })}
            className={SP_BTN_PRIMARY}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Registrar</span>
          </button>
        }
      />

      {/* Resumen principal derivado 100 % de las listas */}
      <section className={`${SP_CARD} p-5 sm:p-6`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Nivel Setmio
            </div>
            <div className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
              {stats.levelFormatted}
            </div>
            <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229] tabular-nums">
              {stats.recentDeltaFormatted} en últimos {stats.matchesPlayed}
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Partidos
            </div>
            <div className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
              {stats.matchesPlayed}
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
              {stats.wins} ganados · {stats.losses} perdidos
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              % Victorias
            </div>
            <div className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
              {stats.winRatePct}%
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
              {stats.currentStreakLabel}
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Asistencia
            </div>
            <div className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
              {stats.attendancePct}%
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
              {stats.trainingsCompleted} de {stats.trainingsCompleted + stats.trainingsMissed} sesiones
            </div>
          </div>
        </div>

        {/* Objetivo semanal */}
        <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                Objetivo semanal de entreno
              </span>
              <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {stats.completedThisWeek} / {state.weeklyGoalSessions}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E5E7EB] dark:bg-[#071220] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#7C3AED] dark:bg-[#B7F229] transition-[transform] duration-300 origin-left"
                style={{ transform: `scaleX(${weeklyProgressPct / 100})` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'reservar' })}
            className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <span>Buscar pista libre</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Próximo entrenamiento + Último análisis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {stats.upcomingTraining && (
          <section className={`${SP_CARD} p-5 flex flex-col justify-between gap-4`}>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229]">
                Próximo entrenamiento
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    kind: 'training_detail',
                    id: stats.upcomingTraining!.id,
                    from: 'inicio',
                  })
                }
                className="text-left group cursor-pointer w-full"
              >
                <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug group-hover:text-[#7C3AED] dark:group-hover:text-[#B7F229] transition-colors">
                  {stats.upcomingTraining.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-300">
                  {formatShortDateEs(stats.upcomingTraining.dateIso)} · {stats.upcomingTraining.timeHm} · {stats.upcomingTraining.clubName}
                </p>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => onToggleTrainingDone(stats.upcomingTraining!.id)}
                className="min-h-[38px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <Circle className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#B7F229]" />
                <span>Marcar hecha</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    kind: 'training_detail',
                    id: stats.upcomingTraining!.id,
                    from: 'inicio',
                  })
                }
                className="text-xs font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Ver detalle</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}

        {state.insights[0] && (
          <section className={`${SP_CARD} p-5 flex flex-col justify-between gap-4`}>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Análisis destacado · {state.insights[0].category}
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    kind: 'insight_detail',
                    id: state.insights[0].id,
                    from: 'inicio',
                  })
                }
                className="text-left group cursor-pointer w-full"
              >
                <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug group-hover:text-[#7C3AED] dark:group-hover:text-[#B7F229] transition-colors">
                  {state.insights[0].title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {state.insights[0].summary}
                </p>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <span className="text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {state.insights[0].metricLabel}: {state.insights[0].metricValue}
              </span>

              <button
                type="button"
                onClick={() => onNavigate({ kind: 'analisis' })}
                className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Abrir análisis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Últimos partidos */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Últimos partidos
          </h2>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'datos' })}
            className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Ver todos</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className={SP_DIVIDER_LIST}>
          {recentMatches.map((match) => (
            <div
              key={match.id}
              onClick={() => onNavigate({ kind: 'match_detail', id: match.id, from: 'inicio' })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate({ kind: 'match_detail', id: match.id, from: 'inicio' });
                }
              }}
              className="p-4 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                  <span
                    className={`font-bold ${
                      match.result === 'win'
                        ? 'text-[#7C3AED] dark:text-[#B7F229]'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {match.result === 'win' ? 'Victoria' : 'Derrota'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDateEs(match.dateIso)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-semibold text-[#0B1A2D] dark:text-slate-200">
                    {match.score}
                  </span>
                </div>
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                  Con {match.partnerName} vs {match.opponents}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {match.clubName} · {match.format}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateMatch(match);
                  }}
                  title="Duplicar partido"
                  className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB] dark:hover:bg-[#132A45] text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Repetir</span>
                </button>
                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   2. DATOS (/app/datos)
   ============================================================================ */

export const SetmioPlayerDataView: React.FC<SharedViewProps> = ({
  state,
  stats,
  titleRef,
  onNavigate,
  onDuplicateMatch,
}) => {
  const [filter, setFilter] = useState<'all' | 'win' | 'loss' | 'Torneo'>('all');

  const filteredMatches = useMemo(() => {
    const sorted = [...state.matches].sort((a, b) =>
      `${b.dateIso}T${b.timeHm}`.localeCompare(`${a.dateIso}T${a.timeHm}`)
    );
    if (filter === 'win') return sorted.filter((m) => m.result === 'win');
    if (filter === 'loss') return sorted.filter((m) => m.result === 'loss');
    if (filter === 'Torneo') return sorted.filter((m) => m.format === 'Torneo');
    return sorted;
  }, [state.matches, filter]);

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title="Datos"
        subtitle={`${stats.matchesPlayed} partidos registrados · ${formatDecimalEs(stats.hoursOnCourt)} h en pista`}
        titleRef={titleRef}
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'datos_search' })}
              aria-label="Buscar partidos"
              title="Buscar partidos"
              className={SP_ICON_BTN}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'datos_new' })}
              className={SP_BTN_PRIMARY}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Nuevo</span>
            </button>
          </>
        }
      />

      {/* KPIs tabulares derivados */}
      <section className={`${SP_CARD} p-5 grid grid-cols-2 lg:grid-cols-4 gap-5`}>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Nivel actual</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.levelFormatted}
          </div>
          <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229] tabular-nums">
            {stats.recentDeltaFormatted}
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Balance</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.wins}G · {stats.losses}P
          </div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
            {stats.winRatePct}% victorias
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Media winners</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {formatDecimalEs(stats.avgWinners)}
          </div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
            {formatDecimalEs(stats.avgErrors)} errores / partido
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Punto de oro</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.goldenPointPct}%
          </div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
            {stats.currentStreakLabel}
          </div>
        </div>
      </section>

      {/* Evolución mensual simple con barras limpias */}
      <section className={`${SP_CARD} p-5 space-y-4`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            Evolución de nivel
          </h2>
          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
            Base {formatLevelEs(SETMIO_PLAYER_PERSONA.baseLevel)} → {stats.levelFormatted}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.monthlyEvolution.map((m) => (
            <div
              key={m.month}
              className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1"
            >
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{m.month}</div>
              <div className="text-xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                {formatLevelEs(m.level)}
              </div>
              <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
                {m.wins}G · {m.losses}P
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Filtros interactivos con indicador de desplazamiento */}
      <ScrollableChipRow ariaLabel="Filtrar partidos">
        {(
          [
            { id: 'all', label: `Todos (${stats.matchesPlayed})` },
            { id: 'win', label: `Victorias (${stats.wins})` },
            { id: 'loss', label: `Derrotas (${stats.losses})` },
            { id: 'Torneo', label: 'Torneos' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`${SP_CHIP_BASE} ${filter === item.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
          >
            {item.label}
          </button>
        ))}
      </ScrollableChipRow>

      {/* Lista de partidos */}
      {filteredMatches.length === 0 ? (
        <div className={`${SP_CARD} p-8 text-center space-y-2`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            No hay partidos en este filtro
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Prueba otra categoría o registra un nuevo resultado.
          </p>
        </div>
      ) : (
        <div className={SP_DIVIDER_LIST}>
          {filteredMatches.map((match) => (
            <div
              key={match.id}
              onClick={() => onNavigate({ kind: 'match_detail', id: match.id, from: 'datos' })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate({ kind: 'match_detail', id: match.id, from: 'datos' });
                }
              }}
              className="p-4 sm:p-5 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  <span
                    className={`font-bold ${
                      match.result === 'win'
                        ? 'text-[#7C3AED] dark:text-[#B7F229]'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {match.result === 'win' ? 'Victoria' : 'Derrota'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDateEs(match.dateIso)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {match.levelDelta >= 0 ? '+' : ''}
                    {formatLevelEs(match.levelDelta)}
                  </span>
                </div>
                <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                  Con {match.partnerName} vs {match.opponents}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {match.clubName} · {match.courtLabel} · {match.score}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateMatch(match);
                  }}
                  className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB] dark:hover:bg-[#132A45] text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Repetir</span>
                </button>
                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   3. ENTRENAMIENTOS (/app/entrenamientos)
   ============================================================================ */

export const SetmioPlayerTrainingsView: React.FC<SharedViewProps> = ({
  state,
  stats,
  titleRef,
  onNavigate,
  onToggleTrainingDone,
}) => {
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed' | 'missed'>('all');

  const filtered = useMemo(() => {
    const compareAsc = (a: PlayerTrainingItem, b: PlayerTrainingItem) =>
      `${a.dateIso}T${a.timeHm}`.localeCompare(`${b.dateIso}T${b.timeHm}`);
    const compareDesc = (a: PlayerTrainingItem, b: PlayerTrainingItem) =>
      `${b.dateIso}T${b.timeHm}`.localeCompare(`${a.dateIso}T${a.timeHm}`);

    if (filter === 'scheduled') {
      return state.trainings.filter((t) => t.status === 'scheduled').sort(compareAsc);
    }
    if (filter === 'completed' || filter === 'missed') {
      return state.trainings.filter((t) => t.status === filter).sort(compareDesc);
    }
    // En "Todas": próximas en orden cronológico ascendente (más cercana primero),
    // seguidas del historial pasado de la más reciente a la más antigua.
    const upcoming = state.trainings.filter((t) => t.status === 'scheduled').sort(compareAsc);
    const past = state.trainings.filter((t) => t.status !== 'scheduled').sort(compareDesc);
    return [...upcoming, ...past];
  }, [state.trainings, filter]);

  const statusText = (s: PlayerTrainingItem['status']) =>
    s === 'completed' ? 'Completada' : s === 'scheduled' ? 'Programada' : 'Ausente';

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title="Entrenamientos"
        subtitle={`Asistencia ${stats.attendancePct}% · ${stats.trainingsCompleted} completadas · ${stats.trainingsScheduled} próximas`}
        titleRef={titleRef}
        stackActionsOnMobile
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'entrenamientos_search' })}
              aria-label="Buscar entrenamientos"
              title="Buscar entrenamientos"
              className={SP_ICON_BTN}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'entrenamientos_new' })}
              className={SP_BTN_PRIMARY}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Añadir</span>
            </button>
          </>
        }
      />

      {/* Resumen de asistencia */}
      <section className={`${SP_CARD} p-5 grid grid-cols-3 gap-4`}>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Asistencia</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.attendancePct}%
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Completadas</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.trainingsCompleted}
          </div>
        </div>
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Programadas</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.trainingsScheduled}
          </div>
        </div>
      </section>

      {/* Filtros con indicador de desplazamiento */}
      <ScrollableChipRow ariaLabel="Filtrar entrenamientos">
        {(
          [
            { id: 'all', label: `Todas (${stats.trainingsTotal})` },
            { id: 'scheduled', label: `Próximas (${stats.trainingsScheduled})` },
            { id: 'completed', label: `Hechas (${stats.trainingsCompleted})` },
            { id: 'missed', label: `Ausencias (${stats.trainingsMissed})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`${SP_CHIP_BASE} ${filter === item.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
          >
            {item.label}
          </button>
        ))}
      </ScrollableChipRow>

      {/* Lista de sesiones */}
      {filtered.length === 0 ? (
        <div className={`${SP_CARD} p-8 text-center space-y-2`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            No hay sesiones en este estado
          </p>
        </div>
      ) : (
        <div className={SP_DIVIDER_LIST}>
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() =>
                onNavigate({
                  kind: 'training_detail',
                  id: item.id,
                  from: 'entrenamientos',
                })
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate({
                    kind: 'training_detail',
                    id: item.id,
                    from: 'entrenamientos',
                  });
                }
              }}
              className="p-4 sm:p-5 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  <span
                    className={`font-bold ${
                      item.status === 'completed'
                        ? 'text-[#7C3AED] dark:text-[#B7F229]'
                        : item.status === 'scheduled'
                        ? 'text-[#0B1A2D] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {statusText(item.status)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.focus}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatShortDateEs(item.dateIso)}, {item.timeHm}
                  </span>
                </div>
                <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                  {item.title}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {item.coachName} · {item.clubName} · {item.durationMinutes} min
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTrainingDone(item.id);
                  }}
                  aria-label={
                    item.status === 'completed'
                      ? 'Sesión completada. Pulsar para marcar pendiente'
                      : 'Marcar sesión como completada'
                  }
                  title={
                    item.status === 'completed'
                      ? 'Marcar como pendiente'
                      : 'Marcar como completada'
                  }
                  className={`min-h-[36px] min-w-[36px] px-2.5 sm:px-3 rounded-full text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition whitespace-nowrap border ${
                    item.status === 'completed'
                      ? 'bg-[#7C3AED]/10 dark:bg-[#B7F229]/15 border-[#7C3AED]/30 dark:border-[#B7F229]/40 text-[#7C3AED] dark:text-[#B7F229]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:border-[#7C3AED] dark:hover:border-[#B7F229]'
                  }`}
                >
                  {item.status === 'completed' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400" />
                  )}
                  <span className="hidden sm:inline">
                    {item.status === 'completed' ? 'Hecha' : 'Completar'}
                  </span>
                </button>
                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   4. ANÁLISIS (/app/analisis)
   ============================================================================ */

export const SetmioPlayerAnalysisView: React.FC<SharedViewProps> = ({
  state,
  stats,
  titleRef,
  onNavigate,
  onNotify,
}) => {
  const [category, setCategory] = useState<'all' | 'Ataque' | 'Defensa' | 'Táctica'>('all');

  const filteredInsights = useMemo(() => {
    if (category === 'all') return state.insights;
    return state.insights.filter((i) => i.category === category);
  }, [state.insights, category]);

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title="Análisis"
        subtitle={`Lectura basada en tus ${stats.matchesPlayed} partidos y ${stats.trainingsCompleted} entrenamientos`}
        titleRef={titleRef}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'analisis_search' })}
            aria-label="Buscar análisis"
            title="Buscar análisis"
            className={SP_ICON_BTN}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
        }
      />

      {/* Filtros con indicador de desplazamiento */}
      <ScrollableChipRow ariaLabel="Filtrar análisis">
        {(
          [
            { id: 'all', label: 'Todo' },
            { id: 'Táctica', label: 'Táctica' },
            { id: 'Ataque', label: 'Ataque' },
            { id: 'Defensa', label: 'Defensa' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.id)}
            className={`${SP_CHIP_BASE} ${category === item.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
          >
            {item.label}
          </button>
        ))}
      </ScrollableChipRow>

      {/* Claves tácticas */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Claves del juego
        </h2>
        <div className={SP_DIVIDER_LIST}>
          {filteredInsights.map((insight) => (
            <div
              key={insight.id}
              onClick={() =>
                onNavigate({ kind: 'insight_detail', id: insight.id, from: 'analisis' })
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate({ kind: 'insight_detail', id: insight.id, from: 'analisis' });
                }
              }}
              className="p-4 sm:p-5 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  <span className="font-bold text-[#7C3AED] dark:text-[#B7F229]">
                    {insight.impactLabel}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{insight.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums font-semibold text-[#0B1A2D] dark:text-slate-200">
                    {insight.metricValue}
                  </span>
                </div>
                <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                  {insight.title}
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {insight.summary}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {insight.recommendedTrainingId && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate({
                        kind: 'training_detail',
                        id: insight.recommendedTrainingId!,
                        from: 'entrenamientos',
                      });
                    }}
                    className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB] dark:hover:bg-[#132A45] text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer transition whitespace-nowrap hidden sm:inline-flex items-center"
                  >
                    Ver plan
                  </button>
                )}
                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rendimiento por pareja derivado de los partidos visibles */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Rendimiento por pareja
        </h2>
        <div className={SP_DIVIDER_LIST}>
          {stats.partnerStats.map((ps) => {
            const partnerObj = state.partners.find((p) => p.name === ps.partnerName);
            const initials =
              partnerObj?.initials ||
              ps.partnerName
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
            return (
              <div
                key={ps.partnerName}
                onClick={() => {
                  if (ps.partnerId) {
                    onNavigate({
                      kind: 'partner_detail',
                      id: ps.partnerId,
                      from: 'analisis',
                    });
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && ps.partnerId) {
                    e.preventDefault();
                    onNavigate({
                      kind: 'partner_detail',
                      id: ps.partnerId,
                      from: 'analisis',
                    });
                  }
                }}
                className="p-4 sm:p-5 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <PlayerAvatar name={ps.partnerName} initials={initials} sizeClass="w-10 h-10" />
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {ps.partnerName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      {ps.matches} {ps.matches === 1 ? 'partido' : 'partidos'} · {ps.wins}G · {ps.winRatePct}% victorias
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNotify(
                        'Invitación enviada',
                        `Has propuesto partido a ${ps.partnerName}.`,
                        'success'
                      );
                    }}
                    className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB] dark:hover:bg-[#132A45] text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer transition whitespace-nowrap"
                  >
                    Invitar
                  </button>
                  <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   5. MÁS (/app/mas) — Página propia con URL, nunca modal ni hoja
   ============================================================================ */

export const SetmioPlayerMoreView: React.FC<SharedViewProps> = ({
  state,
  stats,
  titleRef,
  onNavigate,
  onLogout,
  isDark,
  onToggleTheme,
}) => {
  const menuSections: Array<{
    title: string;
    items: Array<{
      id: string;
      label: string;
      meta: string;
      icon: React.ComponentType<{ className?: string }>;
      route: SetmioPlayerRoute;
    }>;
  }> = [
    {
      title: 'Juego y comunidad',
      items: [
        {
          id: 'reservar',
          label: 'Reservar pista',
          meta: 'Acción secundaria · Multi-club',
          icon: Calendar,
          route: { kind: 'reservar' },
        },
        {
          id: 'mis_reservas',
          label: 'Mis reservas',
          meta: `${state.reservations.filter((r) => r.status === 'Confirmada').length} activa`,
          icon: MapPin,
          route: { kind: 'mis_reservas' },
        },
        {
          id: 'amigos',
          label: 'Amigos y parejas',
          meta: `${state.partners.length} jugadores`,
          icon: Users,
          route: { kind: 'amigos' },
        },
        {
          id: 'torneos',
          label: 'Torneos',
          meta: `${state.tournaments.length} competiciones`,
          icon: Trophy,
          route: { kind: 'torneos' },
        },
      ],
    },
    {
      title: 'Cuenta',
      items: [
        {
          id: 'perfil',
          label: 'Mi perfil',
          meta: `${SETMIO_PLAYER_PERSONA.name} · Nivel ${stats.levelFormatted}`,
          icon: User,
          route: { kind: 'perfil' },
        },
        {
          id: 'notificaciones',
          label: 'Notificaciones',
          meta: state.notificationsEnabled ? 'Activas' : 'Silenciadas',
          icon: Bell,
          route: { kind: 'notificaciones' },
        },
        {
          id: 'ajustes',
          label: 'Ajustes y preferencias',
          meta: `Objetivo ${state.weeklyGoalSessions} sesiones/sem`,
          icon: SlidersHorizontal,
          route: { kind: 'ajustes' },
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title="Más"
        subtitle="Setmio Player · Cuenta independiente multi-club"
        titleRef={titleRef}
      />

      {/* Resumen de identidad */}
      <button
        type="button"
        onClick={() => onNavigate({ kind: 'perfil' })}
        className={`${SP_CARD} w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/50 transition cursor-pointer`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <PlayerAvatar
            name={SETMIO_PLAYER_PERSONA.name}
            initials={SETMIO_PLAYER_PERSONA.initials}
            avatarUrl={SETMIO_PLAYER_PERSONA.avatarUrl}
            sizeClass="w-12 h-12"
            textClass="text-sm"
          />
          <div className="min-w-0">
            <div className="text-[15.5px] font-extrabold text-[#0B1A2D] dark:text-white truncate">
              {SETMIO_PLAYER_PERSONA.name}
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 truncate tabular-nums">
              {SETMIO_PLAYER_PERSONA.email} · Nivel {stats.levelFormatted}
            </div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
      </button>

      {menuSections.map((section) => (
        <section key={section.title} className="space-y-2.5">
          <h2 className="text-xs font-bold text-[#64748B] dark:text-slate-400 px-1">
            {section.title}
          </h2>
          <div className={SP_DIVIDER_LIST}>
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                        {item.label}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                        {item.meta}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {/* Apariencia y salida */}
      <div className={SP_DIVIDER_LIST}>
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
              {isDark ? (
                <Moon className="w-4 h-4 text-[#B7F229]" />
              ) : (
                <Sun className="w-4 h-4 text-[#0B1A2D]" />
              )}
            </div>
            <div>
              <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                Apariencia
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {isDark ? 'Modo oscuro' : 'Modo claro'}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229]">Cambiar</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full p-4 flex items-center gap-3 text-left hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
            <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-[14.5px] font-bold text-rose-600 dark:text-rose-400">
            Salir de Setmio Player
          </div>
        </button>
      </div>
    </div>
  );
};
