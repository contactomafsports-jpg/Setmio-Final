import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ThemeModeSegmented } from '../common/ThemeModeSegmented';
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
  Pencil,
  ShieldCheck,
  Wallet,
  HelpCircle,
} from 'lucide-react';
import {
  AnalysisFilterState,
  DEFAULT_ANALYSIS_FILTERS,
  DerivedPlayerStats,
  PlayerMatchItem,
  PlayerTrainingItem,
  SETMIO_PLAYER_PERSONA,
  SetmioPlayerRoute,
  SetmioPlayerState,
  resolvePlayerTrainingStatus,
  deriveAnalysisData,
  deriveTrainingSummary,
  deriveWalletSummary,
  filterMatchesForAnalysis,
  formatDecimalEs,
  formatEuroEs,
  formatLevelEs,
  formatShortDateEs,
  getAnalysisPeriodLabel,
} from './setmioPlayerStore';
import { LevelEvolutionChart, PlayerQrCard } from './SetmioPlayerDataWidgets';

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
  'bg-[#7C3AED]/12 text-[#7C3AED] border-[#7C3AED]/45 dark:bg-[#B7F229]/15 dark:text-[#B7F229] dark:border-[#B7F229]/55';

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
  onToggleTrainingAttendance: (trainingId: string) => void;
  onDuplicateMatch: (match: PlayerMatchItem) => void;
  analysisFilters: AnalysisFilterState;
  onUpdateAnalysisFilters: (next: AnalysisFilterState) => void;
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
  onToggleTrainingAttendance,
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

  const firstName =
    state.profile.name.trim().split(/\s+/)[0] || SETMIO_PLAYER_PERSONA.firstName;

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title={`Hola, ${firstName}`}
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
          <article className={`${SP_CARD} p-5 flex flex-col justify-between gap-4`}>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-semibold text-[#7C3AED] dark:text-[#B7F229]">
                  Próximo entrenamiento
                </span>
                <span aria-hidden="true" className="text-[#64748B] dark:text-slate-400">·</span>
                <span className="font-medium text-[#64748B] dark:text-slate-300">
                  {stats.upcomingTraining.attendanceConfirmed
                    ? 'Asistencia confirmada'
                    : 'Pendiente de confirmar'}
                </span>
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
                <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words group-hover:text-[#7C3AED] dark:group-hover:text-[#B7F229] transition-colors">
                  {stats.upcomingTraining.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-300">
                  {formatShortDateEs(stats.upcomingTraining.dateIso)} · {stats.upcomingTraining.timeHm} · {stats.upcomingTraining.clubName}
                </p>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => onToggleTrainingAttendance(stats.upcomingTraining!.id)}
                className={`min-h-[40px] px-3.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
                  stats.upcomingTraining.attendanceConfirmed
                    ? 'bg-[#7C3AED]/10 dark:bg-[#B7F229]/15 border-[#7C3AED]/30 dark:border-[#B7F229]/40 text-[#7C3AED] dark:text-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white'
                }`}
              >
                {stats.upcomingTraining.attendanceConfirmed ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#B7F229] shrink-0" />
                )}
                <span>
                  {stats.upcomingTraining.attendanceConfirmed
                    ? 'Asistencia confirmada'
                    : 'Confirmar asistencia'}
                </span>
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
                className="min-h-[40px] px-2 text-xs font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Ver detalle</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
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
  isDark,
  onNotify,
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

  const initials =
    state.profile.name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || SETMIO_PLAYER_PERSONA.initials;

  const visibleProfileItems = [
    state.privacy.showLevel && 'Nivel',
    state.privacy.showClubs && 'Clubes',
    state.privacy.showMatchHistory && 'Historial',
  ].filter(Boolean) as string[];

  const activeNotifications = [
    state.privacy.notifyMatches && 'Partidos',
    state.privacy.notifyTrainings && 'Entrenos',
    state.privacy.notifyWeeklySummary && 'Resumen semanal',
  ].filter(Boolean) as string[];

  const handleCopyMemberCode = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    onNotify('ID copiado', `Código ${code} listo para compartir.`, 'success');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Cabecera: exactamente UNA acción primaria (Editar) también en oscuro */}
      <PlayerPageHeading
        title="Datos"
        subtitle={`Ficha completa · Nivel ${stats.levelFormatted}`}
        titleRef={titleRef}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'datos_edit' })}
            className={SP_BTN_PRIMARY}
          >
            <Pencil className="w-4 h-4 shrink-0" />
            <span>Editar</span>
          </button>
        }
      />

      {/* 1. Ficha del jugador en lectura (misma persona y foto que saludo, avatar y demo) */}
      <section className={SP_CARD}>
        <div className="p-5 sm:p-6 flex items-center gap-4 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <PlayerAvatar
            name={state.profile.name}
            initials={initials}
            avatarUrl={SETMIO_PLAYER_PERSONA.avatarUrl}
            sizeClass="w-16 h-16 sm:w-[72px] sm:h-[72px]"
            textClass="text-lg"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#0B1A2D] dark:text-white leading-tight break-words">
              {state.profile.name}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#64748B] dark:text-slate-300 leading-snug tabular-nums">
              Nivel {stats.levelFormatted} · {state.profile.dominantHand} · {state.profile.preferredSide}
            </p>
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              {state.profile.city} · En Setmio desde {state.profile.memberSince}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Pala actual
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right break-words">
              {state.profile.racket}
            </span>
          </div>

          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Clubes donde juega
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right leading-relaxed break-words">
              {state.profile.clubs.length > 0
                ? state.profile.clubs.join(' · ')
                : 'Sin clubes asignados'}
            </span>
          </div>

          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Correo
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right break-all">
              {state.profile.email}
            </span>
          </div>

          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Teléfono
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right tabular-nums">
              {state.profile.phone}
            </span>
          </div>
        </div>
      </section>

      {/* 2. KPIs derivados de la misma fuente que Inicio y Análisis (sin ELO) */}
      <section className={`${SP_CARD} p-5 grid grid-cols-2 lg:grid-cols-4 gap-5`}>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Nivel Setmio</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.levelFormatted}
          </div>
          <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229] tabular-nums">
            {stats.recentDeltaFormatted} en últimos {stats.matchesPlayed}
          </div>
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Partidos</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.matchesPlayed}
          </div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
            {stats.wins} ganados · {stats.losses} perdidos
          </div>
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">% Victorias</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.winRatePct}%
          </div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
            {stats.currentStreakLabel}
          </div>
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Punto de oro</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {stats.goldenPointPct}%
          </div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
            {formatDecimalEs(stats.hoursOnCourt)} h en pista
          </div>
        </div>
      </section>

      {/* 3. Evolución de nivel por fechas con valor en cada punto (sin ELO) */}
      <section className={`${SP_CARD} p-5`}>
        <LevelEvolutionChart
          points={stats.levelEvolutionPoints}
          baseLevel={SETMIO_PLAYER_PERSONA.baseLevel}
          currentLevelFormatted={stats.levelFormatted}
          isDark={isDark}
        />
      </section>

      {/* 4. Compañeros habituales (detalle con URL propia /app/datos/companeros/:id, sin truncados) */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Compañeros habituales
          </h2>
          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
            {stats.partnerStats.length} {stats.partnerStats.length === 1 ? 'pareja' : 'parejas'}
          </span>
        </div>
        <div className={SP_DIVIDER_LIST}>
          {stats.partnerStats.map((ps) => {
            const partnerObj = state.partners.find((p) => p.name === ps.partnerName);
            const partnerInitials =
              partnerObj?.initials ||
              ps.partnerName
                .split(/\s+/)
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
                      from: 'datos',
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
                      from: 'datos',
                    });
                  }
                }}
                className="p-4 sm:p-5 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <PlayerAvatar
                    name={ps.partnerName}
                    initials={partnerInitials}
                    sizeClass="w-11 h-11"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                      {ps.partnerName}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-300 tabular-nums">
                      <span>
                        {ps.matches} {ps.matches === 1 ? 'partido' : 'partidos'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {ps.wins} {ps.wins === 1 ? 'victoria' : 'victorias'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#7C3AED] dark:text-[#B7F229]">
                        {ps.winRatePct}% efectividad
                      </span>
                    </div>
                    {partnerObj && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400">
                        <span>Nivel {formatLevelEs(partnerObj.level)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{partnerObj.preferredSide}</span>
                        <span aria-hidden="true">·</span>
                        <span>{partnerObj.status}</span>
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 mt-1" />
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Carnet de jugador con QR real escaneable */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Carnet de jugador
        </h2>
        <PlayerQrCard
          profile={state.profile}
          levelFormatted={stats.levelFormatted}
          currentLevel={stats.currentLevel}
          onCopyId={handleCopyMemberCode}
        />
      </section>

      {/* 6. Privacidad y preferencias en lectura con botón Editar */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229] shrink-0" />
            <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight leading-tight">
              Privacidad y preferencias
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'datos_privacy_edit' })}
            className={SP_BTN_SECONDARY}
          >
            <Pencil className="w-3.5 h-3.5 shrink-0" />
            <span>Editar</span>
          </button>
        </div>

        <div className={SP_DIVIDER_LIST}>
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Visibilidad del perfil
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right">
              {state.privacy.profileVisibility}
            </span>
          </div>
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Qué se ve de tu perfil
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right break-words">
              {visibleProfileItems.length > 0
                ? visibleProfileItems.join(' · ')
                : 'Solo nombre y foto'}
            </span>
          </div>
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Notificaciones activas
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right break-words">
              {activeNotifications.length > 0
                ? activeNotifications.join(' · ')
                : 'Ninguna activa'}
            </span>
          </div>
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
            <span className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 shrink-0">
              Preferencias de juego
            </span>
            <span className="font-bold text-[#0B1A2D] dark:text-white sm:text-right break-words tabular-nums">
              {state.privacy.preferredSchedule} · {state.privacy.preferredSurface} · {state.privacy.preferredFormat} · {state.weeklyGoalSessions} ses./sem
            </span>
          </div>
        </div>
      </section>

      {/* 7. Historial de partidos (mismos registros que alimentan todas las métricas) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Partidos registrados
          </h2>
          <div className="flex items-center gap-2 shrink-0">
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
              className={SP_BTN_SECONDARY}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Registrar</span>
            </button>
          </div>
        </div>

        {/* Filtros interactivos con salto de línea para que ningún chip se corte en móvil */}
        <div role="group" aria-label="Filtrar partidos" className="flex flex-wrap gap-2">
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
        </div>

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
      </section>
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
  onToggleTrainingAttendance,
}) => {
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed' | 'missed'>('all');

  const allSummary = useMemo(() => deriveTrainingSummary(state.trainings), [state.trainings]);

  const { upcomingList, historyList, visibleList } = useMemo(() => {
    const compareAsc = (a: PlayerTrainingItem, b: PlayerTrainingItem) =>
      `${a.dateIso}T${a.timeHm}`.localeCompare(`${b.dateIso}T${b.timeHm}`);
    const compareDesc = (a: PlayerTrainingItem, b: PlayerTrainingItem) =>
      `${b.dateIso}T${b.timeHm}`.localeCompare(`${a.dateIso}T${a.timeHm}`);

    const nowMs = Date.now();
    const withStatus = state.trainings.map((t) => ({
      ...t,
      status: resolvePlayerTrainingStatus(t, nowMs),
    }));
    const upcoming = withStatus.filter((t) => t.status === 'scheduled').sort(compareAsc);
    const history = withStatus.filter((t) => t.status !== 'scheduled').sort(compareDesc);

    if (filter === 'scheduled') {
      return { upcomingList: upcoming, historyList: [] as PlayerTrainingItem[], visibleList: upcoming };
    }
    if (filter === 'completed' || filter === 'missed') {
      const subset = withStatus.filter((t) => t.status === filter).sort(compareDesc);
      return { upcomingList: [] as PlayerTrainingItem[], historyList: subset, visibleList: subset };
    }
    return { upcomingList: upcoming, historyList: history, visibleList: [...upcoming, ...history] };
  }, [state.trainings, filter]);

  const visibleSummary = useMemo(() => deriveTrainingSummary(visibleList), [visibleList]);

  const nextSession =
    (filter === 'all' || filter === 'scheduled') ? stats.upcomingTraining : null;

  const statusText = (s: PlayerTrainingItem['status']) =>
    s === 'completed' ? 'Completada' : s === 'scheduled' ? 'Programada' : 'Ausente';

  const statusClass = (s: PlayerTrainingItem['status']) =>
    s === 'completed'
      ? 'text-[#7C3AED] dark:text-[#B7F229]'
      : s === 'scheduled'
      ? 'text-[#0B1A2D] dark:text-white'
      : 'text-[#64748B] dark:text-slate-400';

  const renderSessionCard = (item: PlayerTrainingItem) => {
    const doneDrills = item.drills.filter((d) => d.done).length;
    const totalDrills = item.drills.length;
    const attendanceLabel =
      item.status === 'completed'
        ? 'Asistió'
        : item.status === 'missed'
        ? 'Ausente'
        : item.attendanceConfirmed
        ? 'Asistencia confirmada'
        : 'Pendiente de confirmar';

    return (
      <article key={item.id} className="bg-white dark:bg-[#0E2239]">
        {/* Zona principal de navegación a detalle (sin botones anidados) */}
        <button
          type="button"
          onClick={() =>
            onNavigate({
              kind: 'training_detail',
              id: item.id,
              from: 'entrenamientos',
            })
          }
          className="w-full p-4 sm:p-5 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-start justify-between gap-3"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              <span className={`font-bold ${statusClass(item.status)}`}>
                {statusText(item.status)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.focus}</span>
              <span aria-hidden="true">·</span>
              <span>
                {formatShortDateEs(item.dateIso)}, {item.timeHm}
              </span>
            </div>

            <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
              {item.title}
            </div>

            {item.objective && (
              <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed break-words">
                {item.objective}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              <span>{item.coachName}</span>
              <span aria-hidden="true">·</span>
              <span>{item.clubName}</span>
              <span aria-hidden="true">·</span>
              <span>{item.durationMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span>
                {doneDrills}/{totalDrills} ejercicios
              </span>
            </div>
          </div>

          <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 mt-1" />
        </button>

        {/* Barra de asistencia separada de la tarjeta-botón para evitar pulsación accidental */}
        {item.status === 'scheduled' ? (
          <div className="px-4 sm:px-5 py-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-2 bg-[#F5F7F8]/40 dark:bg-[#071220]/40">
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-300">
              {attendanceLabel}
            </span>
            <button
              type="button"
              onClick={() => onToggleTrainingAttendance(item.id)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap border ${
                item.attendanceConfirmed
                  ? 'bg-[#7C3AED]/10 dark:bg-[#B7F229]/15 border-[#7C3AED]/30 dark:border-[#B7F229]/40 text-[#7C3AED] dark:text-[#B7F229]'
                  : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:border-[#7C3AED] dark:hover:border-[#B7F229]'
              }`}
            >
              {item.attendanceConfirmed ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#B7F229] shrink-0" />
              )}
              <span>
                {item.attendanceConfirmed ? 'Asistencia confirmada' : 'Confirmar asistencia'}
              </span>
            </button>
          </div>
        ) : (
          <div className="px-4 sm:px-5 py-2.5 border-t border-[#E5E7EB]/70 dark:border-[#1A314D]/70 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
            <span>Asistencia: {attendanceLabel}</span>
            <span className="tabular-nums">
              {item.partners && item.partners.length > 0
                ? `Con ${item.partners.join(', ')}`
                : item.courtLabel}
            </span>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <PlayerPageHeading
        title="Entrenamientos"
        subtitle={`Asistencia ${allSummary.attendancePct}% · ${allSummary.completed} completadas · ${allSummary.scheduled} programadas`}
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

      {/* Resumen derivado estrictamente de las sesiones visibles */}
      <section className={`${SP_CARD} p-5 grid grid-cols-2 sm:grid-cols-4 gap-4`}>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Asistencia</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {visibleSummary.closed > 0 ? `${visibleSummary.attendancePct}%` : '—'}
          </div>
          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums break-words">
            {visibleSummary.closed > 0
              ? `${visibleSummary.completed} de ${visibleSummary.closed} cerradas`
              : `${visibleSummary.confirmed} de ${visibleSummary.scheduled} confirmadas`}
          </div>
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Completadas</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {visibleSummary.completed}
          </div>
          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
            {visibleSummary.missed} {visibleSummary.missed === 1 ? 'ausente' : 'ausentes'}
          </div>
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Programadas</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {visibleSummary.scheduled}
          </div>
          <div className="text-[11.5px] font-medium text-[#7C3AED] dark:text-[#B7F229] tabular-nums">
            {visibleSummary.confirmed} confirmadas
          </div>
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Progreso técnico</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
            {visibleSummary.technicalProgressPct}%
          </div>
          <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
            {visibleSummary.completedDrills}/{visibleSummary.totalDrills} ejercicios
          </div>
        </div>
      </section>

      {/* Próxima sesión destacada con botón de asistencia separado de la navegación */}
      {nextSession && (
        <article className={`${SP_CARD} p-5 space-y-4`}>
          <button
            type="button"
            onClick={() =>
              onNavigate({
                kind: 'training_detail',
                id: nextSession.id,
                from: 'entrenamientos',
              })
            }
            className="w-full text-left group cursor-pointer space-y-2"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-bold text-[#7C3AED] dark:text-[#B7F229]">Próxima sesión</span>
              <span aria-hidden="true" className="text-[#64748B] dark:text-slate-400">·</span>
              <span className="font-semibold text-[#0B1A2D] dark:text-white">
                {formatShortDateEs(nextSession.dateIso)}, {nextSession.timeHm}
              </span>
              <span aria-hidden="true" className="text-[#64748B] dark:text-slate-400">·</span>
              <span className="text-[#64748B] dark:text-slate-300 tabular-nums">
                {nextSession.durationMinutes} min
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words group-hover:text-[#7C3AED] dark:group-hover:text-[#B7F229] transition-colors">
                {nextSession.title}
              </h2>
              <ChevronRight className="w-5 h-5 text-[#64748B] dark:text-slate-400 shrink-0 mt-1" />
            </div>

            {nextSession.objective && (
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed break-words">
                {nextSession.objective}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400">
              <span>{nextSession.coachName}</span>
              <span aria-hidden="true">·</span>
              <span>{nextSession.clubName}</span>
              <span aria-hidden="true">·</span>
              <span>{nextSession.courtLabel}</span>
              {nextSession.partners && nextSession.partners.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Con {nextSession.partners.join(', ')}</span>
                </>
              )}
            </div>
          </button>

          <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-300">
              Estado:{' '}
              <span className="text-[#0B1A2D] dark:text-white">
                Programada ·{' '}
                {nextSession.attendanceConfirmed
                  ? 'Asistencia confirmada'
                  : 'Pendiente de confirmar'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => onToggleTrainingAttendance(nextSession.id)}
              className={
                nextSession.attendanceConfirmed
                  ? 'min-h-[42px] px-4 rounded-full bg-[#7C3AED]/10 dark:bg-[#B7F229]/15 border border-[#7C3AED]/30 dark:border-[#B7F229]/40 text-[#7C3AED] dark:text-[#B7F229] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap'
                  : SP_BTN_SECONDARY
              }
            >
              {nextSession.attendanceConfirmed ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229] shrink-0" />
              )}
              <span>
                {nextSession.attendanceConfirmed
                  ? 'Asistencia confirmada'
                  : 'Confirmar asistencia'}
              </span>
            </button>
          </div>
        </article>
      )}

      {/* Filtros con salto de línea para que ningún chip se corte en móvil */}
      <div role="group" aria-label="Filtrar entrenamientos" className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `Todas (${allSummary.total})` },
            { id: 'scheduled', label: `Programadas (${allSummary.scheduled})` },
            { id: 'completed', label: `Completadas (${allSummary.completed})` },
            { id: 'missed', label: `Ausentes (${allSummary.missed})` },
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
      </div>

      {/* Progreso técnico derivado exclusivamente de las sesiones visibles */}
      {visibleSummary.focusBreakdown.length > 0 && (
        <section className={`${SP_CARD} p-5 space-y-3.5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
              Progreso técnico por área
            </h2>
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
              {visibleSummary.completedDrills}/{visibleSummary.totalDrills} ejercicios ·{' '}
              {visibleSummary.technicalProgressPct}%
            </span>
          </div>
          <div className="space-y-3">
            {visibleSummary.focusBreakdown.map((area) => (
              <div key={area.focus} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#0B1A2D] dark:text-white">
                    {area.focus}{' '}
                    <span className="font-medium text-[#64748B] dark:text-slate-400">
                      · {area.sessions} {area.sessions === 1 ? 'sesión' : 'sesiones'}
                    </span>
                  </span>
                  <span className="font-semibold text-[#64748B] dark:text-slate-300 tabular-nums">
                    {area.completedDrills}/{area.totalDrills} · {area.pct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#E5E7EB] dark:bg-[#071220] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#7C3AED] dark:bg-[#B7F229] transition-[transform] duration-300 origin-left"
                    style={{ transform: `scaleX(${area.pct / 100})` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Listas separadas con orden cronológico claro */}
      {visibleList.length === 0 ? (
        <div className={`${SP_CARD} p-8 text-center space-y-2`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            No hay sesiones en este estado
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Prueba otro filtro o programa una nueva sesión.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {upcomingList.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Sesiones programadas
                </h2>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                  Orden cronológico
                </span>
              </div>
              <div className={SP_DIVIDER_LIST}>{upcomingList.map(renderSessionCard)}</div>
            </section>
          )}

          {historyList.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Historial por fecha
                </h2>
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                  Más recientes primero
                </span>
              </div>
              <div className={SP_DIVIDER_LIST}>{historyList.map(renderSessionCard)}</div>
            </section>
          )}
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
  titleRef,
  isDark,
  analysisFilters,
  onUpdateAnalysisFilters,
  onNavigate,
  onNotify,
}) => {
  const visibleMatches = useMemo(
    () => filterMatchesForAnalysis(state.matches, analysisFilters),
    [state.matches, analysisFilters]
  );

  const periodLabel = getAnalysisPeriodLabel(analysisFilters.period);
  const isFiltered =
    analysisFilters.period !== 'all' ||
    analysisFilters.result !== 'all' ||
    analysisFilters.surface !== 'all' ||
    analysisFilters.format !== 'all' ||
    analysisFilters.partner !== 'all';

  const analysis = useMemo(
    () =>
      deriveAnalysisData(
        state.matches,
        visibleMatches,
        state.partners,
        analysisFilters.period === 'all' ? 'Base' : 'Inicio'
      ),
    [state.matches, visibleMatches, state.partners, analysisFilters.period]
  );

  const activeFilterTags = useMemo(() => {
    const tags: Array<{ key: string; label: string }> = [
      { key: 'period', label: periodLabel },
    ];
    if (analysisFilters.result !== 'all') {
      tags.push({
        key: 'result',
        label: analysisFilters.result === 'win' ? 'Victorias' : 'Derrotas',
      });
    }
    if (analysisFilters.surface !== 'all') {
      tags.push({ key: 'surface', label: analysisFilters.surface });
    }
    if (analysisFilters.format !== 'all') {
      tags.push({ key: 'format', label: analysisFilters.format });
    }
    if (analysisFilters.partner !== 'all') {
      tags.push({ key: 'partner', label: `Con ${analysisFilters.partner}` });
    }
    return tags;
  }, [analysisFilters, periodLabel]);

  const hasNonPeriodFilter =
    analysisFilters.result !== 'all' ||
    analysisFilters.surface !== 'all' ||
    analysisFilters.format !== 'all' ||
    analysisFilters.partner !== 'all';

  return (
    <div className="space-y-6 pb-10">
      <PlayerPageHeading
        title="Análisis"
        subtitle={`${periodLabel} · ${analysis.matchesPlayed} ${
          analysis.matchesPlayed === 1 ? 'partido' : 'partidos'
        }`}
        titleRef={titleRef}
        stackActionsOnMobile
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'analisis_filters' })}
            className={SP_BTN_PRIMARY}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>Periodo y filtros</span>
          </button>
        }
      />

      {/* Resumen de periodo y filtros activos */}
      <div className="flex flex-wrap items-center gap-2">
        {activeFilterTags.map((tag) => (
          <span
            key={tag.key}
            className="min-h-[32px] px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center"
          >
            {tag.label}
          </span>
        ))}
        {isFiltered && (
          <button
            type="button"
            onClick={() => onUpdateAnalysisFilters(DEFAULT_ANALYSIS_FILTERS)}
            className="min-h-[32px] px-2.5 text-xs font-bold text-[#7C3AED] dark:text-[#B7F229] hover:underline cursor-pointer"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {analysis.matchesPlayed === 0 ? (
        <section className={`${SP_CARD} p-8 text-center space-y-3`}>
          <p className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
            Sin partidos en este periodo o filtro
          </p>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            Ajusta el periodo o limpia los filtros para volver a ver las métricas.
          </p>
          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={() => onUpdateAnalysisFilters(DEFAULT_ANALYSIS_FILTERS)}
              className={SP_BTN_SECONDARY}
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Ver todo el historial</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 1. KPIs recalculados exclusivamente desde la lista visible */}
          <section className={`${SP_CARD} p-5 grid grid-cols-2 lg:grid-cols-4 gap-5`}>
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                {hasNonPeriodFilter
                  ? 'Variación filtrada'
                  : analysisFilters.period === 'all'
                  ? 'Nivel Setmio'
                  : 'Nivel en el periodo'}
              </div>
              <div className="text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
                {hasNonPeriodFilter ? analysis.deltaFormatted : analysis.levelFormatted}
              </div>
              <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229] tabular-nums">
                {hasNonPeriodFilter
                  ? `${analysis.matchesPlayed} ${
                      analysis.matchesPlayed === 1 ? 'partido filtrado' : 'partidos filtrados'
                    }`
                  : `${analysis.deltaFormatted} en este periodo`}
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Partidos
              </div>
              <div className="text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
                {analysis.matchesPlayed}
              </div>
              <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
                {analysis.wins} ganados · {analysis.losses} perdidos
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                % Victorias
              </div>
              <div className="text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
                {analysis.winRatePct}%
              </div>
              <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 break-words">
                {analysis.currentStreakLabel}
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Punto de oro
              </div>
              <div className="text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums leading-none">
                {analysis.gpTotal > 0 ? `${analysis.goldenPointPct}%` : '—'}
              </div>
              <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
                {analysis.gpWon}/{analysis.gpTotal} · {formatDecimalEs(analysis.avgWinners)}W /{' '}
                {formatDecimalEs(analysis.avgErrors)}E
              </div>
            </div>
          </section>

          {/* 2. Evolución de nivel con valor exacto en cada punto y fecha legible */}
          <section className={`${SP_CARD} p-5`}>
            <LevelEvolutionChart
              points={analysis.levelEvolutionPoints}
              baseLevel={analysis.startLevel}
              currentLevelFormatted={analysis.levelFormatted}
              isDark={isDark}
              title="Evolución de nivel en el periodo"
              baseLabel={analysisFilters.period === 'all' ? 'Base' : 'Inicio periodo'}
              showCalculationNote={false}
            />
          </section>

          {/* 3. Recomendaciones breves derivadas solo de los datos visibles */}
          {analysis.recommendations.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Lectura de tus datos
              </h2>
              <div className={SP_DIVIDER_LIST}>
                {analysis.recommendations.map((rec) => (
                  <div key={rec.id} className="p-4 sm:p-5 space-y-1">
                    <div className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229]">
                      {rec.label}
                    </div>
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                      {rec.title}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed break-words">
                      {rec.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Parejas derivadas de los partidos visibles */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Parejas
              </h2>
              <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                {analysis.partnerStats.length}{' '}
                {analysis.partnerStats.length === 1 ? 'pareja' : 'parejas'}
              </span>
            </div>
            <div className={SP_DIVIDER_LIST}>
              {analysis.partnerStats.map((ps) => {
                const partnerObj = state.partners.find((p) => p.name === ps.partnerName);
                const initials =
                  partnerObj?.initials ||
                  ps.partnerName
                    .split(/\s+/)
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();
                return (
                  <article
                    key={ps.partnerName}
                    className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (ps.partnerId) {
                          onNavigate({
                            kind: 'partner_detail',
                            id: ps.partnerId,
                            from: 'analisis',
                          });
                        }
                      }}
                      className={`flex items-start gap-3 min-w-0 flex-1 text-left ${
                        ps.partnerId ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <PlayerAvatar name={ps.partnerName} initials={initials} sizeClass="w-10 h-10" />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                          {ps.partnerName}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-300 tabular-nums break-words">
                          {ps.matches} {ps.matches === 1 ? 'partido' : 'partidos'} · {ps.wins}{' '}
                          {ps.wins === 1 ? 'victoria' : 'victorias'} · {ps.losses}{' '}
                          {ps.losses === 1 ? 'derrota' : 'derrotas'} ·{' '}
                          <span className="font-bold text-[#7C3AED] dark:text-[#B7F229]">
                            {ps.winRatePct}%
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onNotify(
                          'Invitación enviada',
                          `Has propuesto partido a ${ps.partnerName}.`,
                          'success'
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB] dark:hover:bg-[#132A45] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer transition whitespace-nowrap shrink-0"
                    >
                      Invitar
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 5. Rivales derivados de los partidos visibles */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Rivales
              </h2>
              <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                {analysis.rivalStats.length}{' '}
                {analysis.rivalStats.length === 1 ? 'pareja rival' : 'parejas rivales'}
              </span>
            </div>
            <div className={SP_DIVIDER_LIST}>
              {analysis.rivalStats.map((rv) => (
                <div
                  key={rv.opponents}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                      {rv.opponents}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-300 tabular-nums break-words">
                      {rv.matches} {rv.matches === 1 ? 'partido' : 'partidos'} · {rv.wins}{' '}
                      {rv.wins === 1 ? 'victoria' : 'victorias'} · {rv.losses}{' '}
                      {rv.losses === 1 ? 'derrota' : 'derrotas'}
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-[#7C3AED] dark:text-[#B7F229] tabular-nums shrink-0">
                    {rv.winRatePct}%
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Superficie (solo si hay datos en los partidos visibles) */}
          {analysis.surfaceStats.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Superficie
              </h2>
              <div className={SP_DIVIDER_LIST}>
                {analysis.surfaceStats.map((s) => (
                  <div
                    key={s.surface}
                    className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                        {s.surface}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-300 tabular-nums break-words">
                        {s.matches} {s.matches === 1 ? 'partido' : 'partidos'} · {s.wins}{' '}
                        {s.wins === 1 ? 'victoria' : 'victorias'} · {formatDecimalEs(s.avgErrors)}{' '}
                        errores/partido
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-[#7C3AED] dark:text-[#B7F229] tabular-nums shrink-0">
                      {s.winRatePct}%
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Torneos (solo si existen partidos de torneo en la selección visible) */}
          {analysis.tournamentMatches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                  Torneos
                </h2>
                <span className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229] tabular-nums">
                  {analysis.tournamentWins}/{analysis.tournamentMatches.length} ({analysis.tournamentWinRatePct}%)
                </span>
              </div>
              <div className={SP_DIVIDER_LIST}>
                {analysis.tournamentMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onNavigate({ kind: 'match_detail', id: m.id, from: 'analisis' })
                    }
                    className="w-full p-4 sm:p-5 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        <span
                          className={`font-bold ${
                            m.result === 'win'
                              ? 'text-[#7C3AED] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {m.result === 'win' ? 'Victoria' : 'Derrota'}
                        </span>{' '}
                        · {formatShortDateEs(m.dateIso)} · {m.score}
                      </div>
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                        Con {m.partnerName} vs {m.opponents}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {m.clubName} · {m.surface}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 8. Lista de partidos del periodo (cada uno abre detalle con vuelta a Análisis) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                Partidos del periodo
              </h2>
              <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                {analysis.matchesPlayed}{' '}
                {analysis.matchesPlayed === 1 ? 'partido' : 'partidos'}
              </span>
            </div>
            <div className={SP_DIVIDER_LIST}>
              {analysis.matches.map((match) => (
                <button
                  key={match.id}
                  type="button"
                  onClick={() =>
                    onNavigate({ kind: 'match_detail', id: match.id, from: 'analisis' })
                  }
                  className="w-full p-4 sm:p-5 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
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
                      <span>
                        {match.levelDelta >= 0 ? '+' : ''}
                        {formatLevelEs(match.levelDelta)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{match.format}</span>
                    </div>
                    <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                      Con {match.partnerName} vs {match.opponents}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                      {match.clubName} · {match.surface} · {match.score}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 mt-1" />
                </button>
              ))}
            </div>
          </section>
        </>
      )}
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
  const walletSummary = useMemo(
    () => deriveWalletSummary(state.walletTransactions),
    [state.walletTransactions]
  );
  const activeReservationsCount = state.reservations.filter(
    (r) => r.status === 'Confirmada'
  ).length;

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
          meta: 'Pistas libres en tus clubes',
          icon: Calendar,
          route: { kind: 'reservar' },
        },
        {
          id: 'mis_reservas',
          label: 'Mis reservas',
          meta: `${activeReservationsCount} ${activeReservationsCount === 1 ? 'activa' : 'activas'}`,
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
          meta: `${state.profile.name} · Nivel ${stats.levelFormatted}`,
          icon: User,
          route: { kind: 'perfil' },
        },
        {
          id: 'monedero',
          label: 'Monedero',
          meta: `Saldo ${formatEuroEs(walletSummary.balance)}`,
          icon: Wallet,
          route: { kind: 'monedero' },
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
        {
          id: 'ayuda',
          label: 'Ayuda',
          meta: 'Preguntas frecuentes y contacto',
          icon: HelpCircle,
          route: { kind: 'ayuda' },
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PlayerPageHeading
        title="Más"
        subtitle="Tu cuenta, reservas, monedero y preferencias"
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
            name={state.profile.name}
            initials={
              state.profile.name
                .split(/\s+/)
                .filter(Boolean)
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase() || SETMIO_PLAYER_PERSONA.initials
            }
            avatarUrl={SETMIO_PLAYER_PERSONA.avatarUrl}
            sizeClass="w-12 h-12"
            textClass="text-sm"
          />
          <div className="min-w-0">
            <div className="text-[15.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
              {state.profile.name}
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 break-words tabular-nums">
              {state.profile.email} · Nivel {stats.levelFormatted}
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
                      <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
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
        <div className="w-full p-4 space-y-3">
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
                {isDark ? 'Modo oscuro activo' : 'Modo claro activo'}
              </div>
            </div>
          </div>
          <ThemeModeSegmented variant="player" ariaLabel="Apariencia" />
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full p-4 flex items-center gap-3 text-left hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
            <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-[14.5px] font-bold text-rose-600 dark:text-rose-400">
            Cerrar sesión
          </div>
        </button>
      </div>
    </div>
  );
};
