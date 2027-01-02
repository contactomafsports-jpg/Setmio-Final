import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThemeModeSegmented } from '../common/ThemeModeSegmented';
import { createPortal } from 'react-dom';
import { getRelativeIsoDate, getTodayIso } from '../../lib/format';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Copy,
  HelpCircle,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  Dumbbell,
  Sparkles,
  Calendar,
  MapPin,
  Users,
  Sun,
  Moon,
  Bell,
  Wallet,
  X,
} from 'lucide-react';
import {
  AVAILABLE_MULTI_CLUB_SLOTS,
  ANALYSIS_PERIOD_OPTIONS,
  AnalysisFilterState,
  DEFAULT_ANALYSIS_FILTERS,
  DerivedPlayerStats,
  PlayerAvailableSlot,
  PlayerInsightItem,
  PlayerMatchItem,
  PlayerPartnerItem,
  PlayerPrivacyPreferences,
  PlayerProfileData,
  PlayerTournamentItem,
  PlayerTrainingItem,
  SETMIO_PLAYER_PERSONA,
  SetmioPlayerRoute,
  SetmioPlayerState,
  deriveWalletSummary,
  filterMatchesForAnalysis,
  formatDecimalEs,
  formatEuroEs,
  formatLevelEs,
  formatLongDateEs,
  formatShortDateEs,
  getTrainingDrillDurationTotal,
  resolvePlayerTournamentStatus,
} from './setmioPlayerStore';
import {
  PlayerAvatar,
  SP_BTN_PRIMARY,
  SP_BTN_SECONDARY,
  SP_CARD,
  SP_CHIP_ACTIVE,
  SP_CHIP_BASE,
  SP_CHIP_INACTIVE,
  SP_DIVIDER_LIST,
} from './SetmioPlayerViews';

const SP_INPUT =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[14px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] dark:focus:ring-[#B7F229] transition-colors';

interface PlayerFormSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  summaryLeft?: React.ReactNode;
  summaryRight?: React.ReactNode;
  cancelLabel?: string;
  submitLabel: string;
  formId: string;
  disabled?: boolean;
  maxWidthClass?: string;
}

/**
 * Master form sheet matching AdminFormSheet geometry:
 * bottom-anchored portal overlay, drag handle, fixed header (eyebrow + title + X),
 * scrollable body, and fixed footer with live summary + 2-column Cancel / Submit grid.
 */
const PlayerFormSheet: React.FC<PlayerFormSheetProps> = ({
  isOpen,
  onClose,
  title,
  eyebrow,
  children,
  summaryLeft,
  summaryRight,
  cancelLabel = 'Cancelar',
  submitLabel,
  formId,
  disabled = false,
  maxWidthClass = 'sm:max-w-2xl lg:max-w-3xl',
}) => {
  const savedScrollYRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isOpen && !wasOpenRef.current) {
      savedScrollYRef.current = window.scrollY;
      wasOpenRef.current = true;
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const targetY = savedScrollYRef.current;
      savedScrollYRef.current = null;
      if (targetY !== null) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current && savedScrollYRef.current !== null && typeof window !== 'undefined') {
        const targetY = savedScrollYRef.current;
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        });
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sheetNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[105] flex items-end justify-center bg-[#071220]/70 backdrop-blur-xs p-0 sm:px-4 sm:pt-6"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} h-[94dvh] max-h-[96dvh] sm:h-auto sm:max-h-[92dvh] bg-[#F5F7F8] dark:bg-[#071220] border-t sm:border-x border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] border-b-0 shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 duration-200 motion-reduce:animate-none`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />

        <header className="px-4 sm:px-6 py-4 bg-[#F5F7F8] dark:bg-[#071220] border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 block break-words">
                {eyebrow}
              </span>
            )}
            <h2 className="text-[20px] sm:text-[22px] leading-tight font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4">
          {children}
        </div>

        <footer className="px-4 sm:px-6 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#1A314D] shrink-0 shadow-[0_-8px_24px_rgba(11,26,45,0.08)]">
          <div className="space-y-2.5">
            {(summaryLeft || summaryRight) && (
              <div className="flex items-center justify-between gap-2 text-[13px] min-w-0">
                <div className="font-medium text-[#64748B] dark:text-slate-300 truncate">
                  {summaryLeft}
                </div>
                {summaryRight && (
                  <div className="font-extrabold text-[17px] text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                    {summaryRight}
                  </div>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[48px] px-4 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-sm border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer inline-flex items-center justify-center"
              >
                {cancelLabel}
              </button>
              <button
                type="submit"
                form={formId}
                disabled={disabled}
                className="w-full min-h-[48px] px-4 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#B7F229] dark:hover:brightness-95 disabled:opacity-50 text-white dark:text-[#0B1A2D] font-extrabold text-sm shadow-xs transition cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
              >
                {submitLabel}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
};

interface DetailMenuAction {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  danger?: boolean;
  onClick: () => void;
}

/**
 * Unboxed executive detail header matching admin club's centered-media-above-title pattern.
 * Menu button "⋯ Más" ALWAYS renders visible text alongside the icon.
 */
const DetailHeaderCentered: React.FC<{
  title: string;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  imageUrl?: string;
  fallbackIcon?: React.ComponentType<{ className?: string }>;
  avatarInitials?: string;
  metaLine: string;
  secondaryMetaLine?: string;
  primaryAction?: { label: string; icon?: React.ComponentType<{ className?: string }>; onClick: () => void };
  secondaryAction?: { label: string; icon?: React.ComponentType<{ className?: string }>; onClick: () => void };
  menuItems?: DetailMenuAction[];
}> = ({
  title,
  titleRef,
  imageUrl,
  fallbackIcon: FallbackIcon = Trophy,
  avatarInitials,
  metaLine,
  secondaryMetaLine,
  primaryAction,
  secondaryAction,
  menuItems = [],
}) => {
  const [imgErr, setImgErr] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImgErr(false);
  }, [imageUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOut = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOut);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOut);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="w-full pt-1 pb-2 flex flex-col items-center text-center">
      {/* Centered media directly above title, zero outer container */}
      {avatarInitials && !imageUrl ? (
        <div className="w-24 h-24 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
          <span className="text-2xl font-extrabold text-[#B7F229] select-none">
            {avatarInitials}
          </span>
        </div>
      ) : (
        <div
          className={`overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0 ${
            avatarInitials ? 'w-24 h-24 rounded-full' : 'w-28 h-20 sm:w-36 sm:h-24 rounded-[20px]'
          }`}
        >
          {imageUrl && !imgErr ? (
            <img
              src={imageUrl}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="w-full h-full object-cover block"
            />
          ) : (
            <FallbackIcon className="w-8 h-8 text-[#B7F229]/75" />
          )}
        </div>
      )}

      <h1
        ref={titleRef}
        className="mt-4 text-[22px] sm:text-[26px] leading-[1.2] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center text-balance max-w-2xl"
      >
        {title}
      </h1>

      <p className="mt-1.5 text-[13px] sm:text-sm font-semibold text-[#0B1A2D]/85 dark:text-slate-200 leading-snug max-w-xl">
        {metaLine}
      </p>
      {secondaryMetaLine && (
        <p className="mt-0.5 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug max-w-xl">
          {secondaryMetaLine}
        </p>
      )}

      {(primaryAction || secondaryAction || menuItems.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 w-full">
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className={SP_BTN_PRIMARY}
            >
              {primaryAction.icon && <primaryAction.icon className="w-4 h-4 shrink-0" />}
              <span>{primaryAction.label}</span>
            </button>
          )}
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className={SP_BTN_SECONDARY}
            >
              {secondaryAction.icon && <secondaryAction.icon className="w-4 h-4 shrink-0" />}
              <span>{secondaryAction.label}</span>
            </button>
          )}
          {menuItems.length > 0 && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className={SP_BTN_SECONDARY}
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" />
                <span>Más</span>
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-52 rounded-[18px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-50 text-left"
                >
                  {menuItems.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          item.onClick();
                        }}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-[12px] text-xs font-bold flex items-center gap-2.5 transition cursor-pointer ${
                          item.danger
                            ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                            : 'text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                        }`}
                      >
                        {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0" />}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};

/* ============================================================================
   DETAIL VIEWS (NO OUTER CONTAINER AROUND HEADER)
   ============================================================================ */

export const MatchDetailView: React.FC<{
  match: PlayerMatchItem;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onDuplicate: (m: PlayerMatchItem) => void;
  onDelete: (id: string) => void;
  onShare: (text: string) => void;
}> = ({ match, titleRef, onDuplicate, onDelete, onShare }) => {
  const gpPct =
    match.goldenPointsTotal > 0
      ? Math.round((match.goldenPointsWon / match.goldenPointsTotal) * 100)
      : 0;

  return (
    <div className="space-y-6 pb-10">
      <DetailHeaderCentered
        title={`Con ${match.partnerName} vs ${match.opponents}`}
        titleRef={titleRef}
        imageUrl={match.imageUrl}
        fallbackIcon={Trophy}
        metaLine={`${match.result === 'win' ? 'Victoria' : 'Derrota'} · ${match.score} · ${match.levelDelta >= 0 ? '+' : ''}${formatLevelEs(match.levelDelta)}`}
        secondaryMetaLine={`${formatLongDateEs(match.dateIso)} · ${match.timeHm} · ${match.clubName}`}
        primaryAction={{
          label: 'Repetir partido',
          icon: RotateCcw,
          onClick: () => onDuplicate(match),
        }}
        menuItems={[
          {
            id: 'share',
            label: 'Copiar resumen',
            icon: Copy,
            onClick: () =>
              onShare(
                `${match.result === 'win' ? 'Victoria' : 'Derrota'} ${match.score} · Con ${match.partnerName} vs ${match.opponents} (${match.clubName})`
              ),
          },
          {
            id: 'delete',
            label: 'Eliminar partido',
            icon: Trash2,
            danger: true,
            onClick: () => onDelete(match.id),
          },
        ]}
      />

      <section className={`${SP_CARD} p-5 grid grid-cols-2 sm:grid-cols-4 gap-4`}>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Winners</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {match.winners}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Errores</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {match.unforcedErrors}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Punto de oro</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {gpPct}%
          </div>
          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
            {match.goldenPointsWon} / {match.goldenPointsTotal}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Duración</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {match.durationMinutes} min
          </div>
        </div>
      </section>

      <section className={SP_DIVIDER_LIST}>
        <div className="p-4 flex items-center justify-between gap-3 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Club</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white text-right">
            {match.clubName}
          </span>
        </div>
        <div className="p-4 flex items-center justify-between gap-3 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Pista</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white text-right">
            {match.courtLabel} · {match.surface}
          </span>
        </div>
        <div className="p-4 flex items-center justify-between gap-3 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Modalidad</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white text-right">
            {match.format}
          </span>
        </div>
      </section>

      {match.notes && (
        <section className={`${SP_CARD} p-5 space-y-1.5`}>
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">Notas</h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            {match.notes}
          </p>
        </section>
      )}
    </div>
  );
};

export const TrainingDetailView: React.FC<{
  training: PlayerTrainingItem;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onToggleAttendance: (id: string) => void;
  onSetStatus: (id: string, status: PlayerTrainingItem['status']) => void;
  onToggleDrill: (trainingId: string, drillId: string) => void;
  onDelete: (id: string) => void;
  onShare: (text: string) => void;
}> = ({
  training,
  titleRef,
  onToggleAttendance,
  onSetStatus,
  onToggleDrill,
  onDelete,
  onShare,
}) => {
  const doneCount = training.drills.filter((d) => d.done).length;
  const drillMinutesTotal = getTrainingDrillDurationTotal(training);
  const statusLabel =
    training.status === 'completed'
      ? 'Completada'
      : training.status === 'scheduled'
      ? 'Programada'
      : 'Ausente';
  const attendanceLabel =
    training.status === 'completed'
      ? 'Asistió'
      : training.status === 'missed'
      ? 'Ausente'
      : training.attendanceConfirmed
      ? 'Asistencia confirmada'
      : 'Pendiente de confirmar';

  const coachNoteText = training.coachNote || training.notes;
  const partners = Array.isArray(training.partners) ? training.partners : [];

  const primaryAction =
    training.status === 'scheduled' && !training.attendanceConfirmed
      ? {
          label: 'Confirmar asistencia',
          icon: Check,
          onClick: () => onToggleAttendance(training.id),
        }
      : training.status === 'scheduled'
      ? {
          label: 'Completar sesión',
          icon: Check,
          onClick: () => onSetStatus(training.id, 'completed'),
        }
      : {
          label: 'Marcar programada',
          icon: RotateCcw,
          onClick: () => onSetStatus(training.id, 'scheduled'),
        };

  const menuItems: DetailMenuAction[] = [];
  if (training.status === 'scheduled' && training.attendanceConfirmed) {
    menuItems.push({
      id: 'cancel-attendance',
      label: 'Retirar confirmación',
      icon: RotateCcw,
      onClick: () => onToggleAttendance(training.id),
    });
  }
  if (training.status !== 'completed') {
    menuItems.push({
      id: 'mark-completed',
      label: 'Marcar completada',
      icon: Check,
      onClick: () => onSetStatus(training.id, 'completed'),
    });
  }
  if (training.status !== 'missed') {
    menuItems.push({
      id: 'mark-missed',
      label: 'Marcar ausente',
      icon: X,
      onClick: () => onSetStatus(training.id, 'missed'),
    });
  }
  menuItems.push(
    {
      id: 'copy',
      label: 'Copiar ficha',
      icon: Copy,
      onClick: () =>
        onShare(
          `${training.title} · ${training.clubName} (${formatShortDateEs(
            training.dateIso
          )} ${training.timeHm}, ${training.durationMinutes} min)`
        ),
    },
    {
      id: 'delete',
      label: 'Eliminar sesión',
      icon: Trash2,
      danger: true,
      onClick: () => onDelete(training.id),
    }
  );

  return (
    <div className="space-y-6 pb-10">
      <DetailHeaderCentered
        title={training.title}
        titleRef={titleRef}
        imageUrl={training.imageUrl}
        fallbackIcon={Dumbbell}
        metaLine={`${statusLabel} · ${training.focus} · ${training.durationMinutes} min`}
        secondaryMetaLine={`${formatLongDateEs(training.dateIso)} · ${training.timeHm} · ${training.clubName}`}
        primaryAction={primaryAction}
        menuItems={menuItems}
      />

      {/* Resumen de sesión */}
      <section className={SP_DIVIDER_LIST}>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Estado</span>
          <span
            className={`font-bold ${
              training.status === 'completed'
                ? 'text-[#7C3AED] dark:text-[#B7F229]'
                : 'text-[#0B1A2D] dark:text-white'
            }`}
          >
            {statusLabel}
          </span>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Asistencia</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white text-right">
            {attendanceLabel}
          </span>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Entrenador</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white text-right">
            {training.coachName}
          </span>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Lugar</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white text-right break-words">
            {training.clubName} · {training.courtLabel}
          </span>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Intensidad</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white">{training.intensity}</span>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Duración total</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
            {training.durationMinutes} min
          </span>
        </div>
      </section>

      {/* Objetivo de la sesión */}
      {training.objective && (
        <section className={`${SP_CARD} p-5 space-y-1.5`}>
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Objetivo de la sesión
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed break-words">
            {training.objective}
          </p>
        </section>
      )}

      {/* Compañeros de sesión */}
      {partners.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
              Compañeros de sesión
            </h2>
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
              {partners.length} {partners.length === 1 ? 'jugador' : 'jugadores'}
            </span>
          </div>
          <div className={SP_DIVIDER_LIST}>
            {partners.map((partnerName) => {
              const initials = partnerName
                .split(/\s+/)
                .filter(Boolean)
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              return (
                <div key={partnerName} className="p-4 flex items-center gap-3">
                  <PlayerAvatar name={partnerName} initials={initials} sizeClass="w-9 h-9" />
                  <span className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {partnerName}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Ejercicios con suma exacta de duración */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            Ejercicios de la sesión
          </h2>
          <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
            {doneCount}/{training.drills.length} completados
          </span>
        </div>
        <div className={SP_DIVIDER_LIST}>
          {training.drills.map((drill) => (
            <button
              key={drill.id}
              type="button"
              onClick={() => onToggleDrill(training.id, drill.id)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span
                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition ${
                    drill.done
                      ? 'bg-[#7C3AED] border-[#7C3AED] dark:bg-[#B7F229] dark:border-[#B7F229] text-white dark:text-[#0B1A2D]'
                      : 'border-[#CBD5E1] dark:border-[#334155]'
                  }`}
                >
                  {drill.done && <Check className="w-3.5 h-3.5" />}
                </span>
                <span
                  className={`text-sm font-medium break-words ${
                    drill.done
                      ? 'line-through text-[#64748B] dark:text-slate-400'
                      : 'text-[#0B1A2D] dark:text-white'
                  }`}
                >
                  {drill.label}
                </span>
              </div>
              {Number.isFinite(drill.durationMinutes) && (
                <span className="text-xs font-bold text-[#64748B] dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                  {drill.durationMinutes} min
                </span>
              )}
            </button>
          ))}
          <div className="px-4 py-3 flex items-center justify-between gap-2 text-xs bg-[#F5F7F8]/60 dark:bg-[#071220]/50">
            <span className="font-semibold text-[#64748B] dark:text-slate-400">
              Suma de ejercicios
            </span>
            <span className="font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {drillMinutesTotal} min / {training.durationMinutes} min
            </span>
          </div>
        </div>
      </section>

      {/* Nota del entrenador */}
      {coachNoteText && (
        <section className={`${SP_CARD} p-5 space-y-1.5`}>
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Nota del entrenador
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed break-words">
            {coachNoteText}
          </p>
        </section>
      )}
    </div>
  );
};

export const InsightDetailView: React.FC<{
  insight: PlayerInsightItem;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onOpenTraining: (id: string) => void;
  onShare: (text: string) => void;
}> = ({ insight, titleRef, onOpenTraining, onShare }) => (
  <div className="space-y-6 pb-10">
    <DetailHeaderCentered
      title={insight.title}
      titleRef={titleRef}
      imageUrl={insight.imageUrl}
      fallbackIcon={Sparkles}
      metaLine={`${insight.impactLabel} · ${insight.category}`}
      secondaryMetaLine={`${insight.metricLabel}: ${insight.metricValue}`}
      primaryAction={
        insight.recommendedTrainingId
          ? {
              label: 'Abrir entreno',
              icon: Dumbbell,
              onClick: () => onOpenTraining(insight.recommendedTrainingId!),
            }
          : undefined
      }
      menuItems={[
        {
          id: 'copy',
          label: 'Copiar insight',
          icon: Copy,
          onClick: () => onShare(`${insight.title} — ${insight.summary}`),
        },
      ]}
    />

    <section className={`${SP_CARD} p-5 space-y-2`}>
      <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">Lectura completa</h2>
      <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
        {insight.detail}
      </p>
    </section>

    <section className="space-y-2.5">
      <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
        Pasos recomendados
      </h2>
      <div className={SP_DIVIDER_LIST}>
        {insight.actionItems.map((step, i) => (
          <div key={i} className="p-4 flex items-start gap-3 text-sm text-[#0B1A2D] dark:text-slate-100">
            <span className="w-6 h-6 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums text-[#7C3AED] dark:text-[#B7F229]">
              {i + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </div>
        ))}
      </div>
    </section>
  </div>
);

export const PartnerDetailView: React.FC<{
  partner: PlayerPartnerItem;
  matchesTogether: PlayerMatchItem[];
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onInvite: () => void;
  onOpenMatch: (id: string) => void;
}> = ({ partner, matchesTogether, titleRef, onInvite, onOpenMatch }) => {
  const wins = matchesTogether.filter((m) => m.result === 'win').length;
  const pct = matchesTogether.length > 0 ? Math.round((wins / matchesTogether.length) * 100) : 0;

  return (
    <div className="space-y-6 pb-10">
      <DetailHeaderCentered
        title={partner.name}
        titleRef={titleRef}
        avatarInitials={partner.initials}
        metaLine={`Nivel ${formatLevelEs(partner.level)} · ${partner.preferredSide} · ${partner.status}`}
        secondaryMetaLine={`${partner.usualClub} · ${partner.city}`}
        primaryAction={{
          label: 'Proponer partido',
          icon: Calendar,
          onClick: onInvite,
        }}
        menuItems={[
          {
            id: 'invite-copy',
            label: 'Copiar contacto',
            icon: Copy,
            onClick: onInvite,
          },
        ]}
      />

      <section className={`${SP_CARD} p-5 grid grid-cols-3 gap-3 sm:gap-4`}>
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Partidos</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {matchesTogether.length}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Victorias</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {wins}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Efectividad</div>
          <div className="text-2xl font-extrabold text-[#7C3AED] dark:text-[#B7F229] tabular-nums mt-0.5">
            {pct}%
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
          Historial juntos
        </h2>
        {matchesTogether.length === 0 ? (
          <div className={`${SP_CARD} p-6 text-center text-xs text-[#64748B] dark:text-slate-400`}>
            Aún no hay partidos registrados con {partner.name}.
          </div>
        ) : (
          <div className={SP_DIVIDER_LIST}>
            {matchesTogether.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onOpenMatch(m.id)}
                className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    <span
                      className={`font-bold ${
                        m.result === 'win'
                          ? 'text-[#7C3AED] dark:text-[#B7F229]'
                          : 'text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {m.result === 'win' ? 'Victoria' : 'Derrota'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDateEs(m.dateIso)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                      {m.score}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                    vs {m.opponents}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {m.clubName} · {m.format}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export const TournamentDetailView: React.FC<{
  tournament: PlayerTournamentItem;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onToggleEnroll: (id: string) => void;
}> = ({ tournament, titleRef, onToggleEnroll }) => {
  const effectiveStatus = resolvePlayerTournamentStatus(tournament);
  return (
  <div className="space-y-6 pb-10">
    <DetailHeaderCentered
      title={tournament.title}
      titleRef={titleRef}
      imageUrl={tournament.imageUrl}
      fallbackIcon={Trophy}
      metaLine={`${effectiveStatus} · ${tournament.category}`}
      secondaryMetaLine={`${tournament.dateLabel} · ${tournament.clubName}`}
      primaryAction={
        effectiveStatus !== 'Finalizado'
          ? {
              label: effectiveStatus === 'Inscrito' ? 'Cancelar inscripción' : 'Inscribirme',
              icon: Check,
              onClick: () => onToggleEnroll(tournament.id),
            }
          : undefined
      }
    />

    <section className={SP_DIVIDER_LIST}>
      <div className="p-4 flex items-center justify-between text-sm">
        <span className="text-[#64748B] dark:text-slate-400">Pareja</span>
        <span className="font-bold text-[#0B1A2D] dark:text-white">{tournament.partnerName}</span>
      </div>
      <div className="p-4 flex items-center justify-between text-sm">
        <span className="text-[#64748B] dark:text-slate-400">Formato</span>
        <span className="font-bold text-[#0B1A2D] dark:text-white">{tournament.format}</span>
      </div>
      <div className="p-4 flex items-center justify-between text-sm">
        <span className="text-[#64748B] dark:text-slate-400">Inscripción</span>
        <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
          {formatDecimalEs(tournament.entryFee, 2)} €
        </span>
      </div>
    </section>

    <section className={`${SP_CARD} p-5 space-y-1.5`}>
      <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">Información</h2>
      <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
        {tournament.notes}
      </p>
    </section>
  </div>
  );
};

/* ============================================================================
   SEARCH FORM PAGES (opened by the search icon button on lists)
   ============================================================================ */

export const DatosSearchFormPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onNavigate: (r: SetmioPlayerRoute) => void;
}> = ({ state, titleRef, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [resultFilter, setResultFilter] = useState<'all' | 'win' | 'loss'>('all');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.matches.filter((m) => {
      if (resultFilter !== 'all' && m.result !== resultFilter) return false;
      if (!q) return true;
      return `${m.partnerName} ${m.opponents} ${m.clubName} ${m.score} ${m.format}`
        .toLowerCase()
        .includes(q);
    });
  }, [state.matches, query, resultFilter]);

  return (
    <div className="space-y-5 pb-10">
      <h1
        ref={titleRef}
        className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
      >
        Buscar partidos
      </h1>

      <form
        onSubmit={(e) => e.preventDefault()}
        className={`${SP_CARD} p-4 sm:p-5 space-y-4`}
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pareja, rival, club o marcador..."
            className={`${SP_INPUT} pl-10`}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'win', label: 'Victorias' },
              { id: 'loss', label: 'Derrotas' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setResultFilter(f.id)}
              className={`${SP_CHIP_BASE} ${resultFilter === f.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </form>

      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums px-1">
        {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
      </div>

      {results.length === 0 ? (
        <div className={`${SP_CARD} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
          Sin coincidencias para «{query}».
        </div>
      ) : (
        <div className={SP_DIVIDER_LIST}>
          {results.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onNavigate({ kind: 'match_detail', id: m.id, from: 'datos' })}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  {m.result === 'win' ? 'Victoria' : 'Derrota'} · {formatShortDateEs(m.dateIso)} · {m.score}
                </div>
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                  Con {m.partnerName} vs {m.opponents}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                  {m.clubName}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const TrainingsSearchFormPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onNavigate: (r: SetmioPlayerRoute) => void;
}> = ({ state, titleRef, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<'all' | PlayerTrainingItem['focus']>('all');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.trainings.filter((t) => {
      if (focus !== 'all' && t.focus !== focus) return false;
      if (!q) return true;
      return `${t.title} ${t.coachName} ${t.clubName} ${t.focus}`.toLowerCase().includes(q);
    });
  }, [state.trainings, query, focus]);

  return (
    <div className="space-y-5 pb-10">
      <h1
        ref={titleRef}
        className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
      >
        Buscar entrenamientos
      </h1>

      <form onSubmit={(e) => e.preventDefault()} className={`${SP_CARD} p-4 sm:p-5 space-y-4`}>
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sesión, entrenador o club..."
            className={`${SP_INPUT} pl-10`}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {(['all', 'Técnica', 'Táctica', 'Físico', 'Remate'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFocus(f)}
              className={`${SP_CHIP_BASE} ${focus === f ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
            >
              {f === 'all' ? 'Todos' : f}
            </button>
          ))}
        </div>
      </form>

      <div className={SP_DIVIDER_LIST}>
        {results.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              onNavigate({ kind: 'training_detail', id: item.id, from: 'entrenamientos' })
            }
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {item.focus} · {formatShortDateEs(item.dateIso)}, {item.timeHm}
              </div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                {item.title}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                {item.coachName} · {item.clubName}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};

export const AnalysisFiltersFormPage: React.FC<{
  state: SetmioPlayerState;
  filters: AnalysisFilterState;
  titleRef?: React.RefObject<HTMLHeadingElement | null>;
  onApply: (next: AnalysisFilterState) => void;
  onCancel: () => void;
}> = ({ state, filters, onApply, onCancel }) => {
  const [draft, setDraft] = useState<AnalysisFilterState>(filters);

  const partnerOptions = useMemo(() => {
    const names = Array.from(new Set(state.matches.map((m) => m.partnerName))).sort((a, b) =>
      a.localeCompare(b, 'es')
    );
    return names;
  }, [state.matches]);

  const previewMatches = useMemo(
    () => filterMatchesForAnalysis(state.matches, draft),
    [state.matches, draft]
  );

  const hasChanges =
    draft.period !== 'all' ||
    draft.result !== 'all' ||
    draft.surface !== 'all' ||
    draft.format !== 'all' ||
    draft.partner !== 'all';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(draft);
  };

  return (
    <PlayerFormSheet
      isOpen
      onClose={onCancel}
      eyebrow="Análisis"
      title="Periodo y filtros"
      formId="sp-analysis-filters-form"
      submitLabel="Aplicar filtros"
      summaryLeft={hasChanges ? 'Filtros activos' : 'Todos los partidos'}
      summaryRight={`${previewMatches.length} ${previewMatches.length === 1 ? 'partido' : 'partidos'}`}
    >
      <form id="sp-analysis-filters-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${SP_CARD} p-4 sm:p-5 space-y-5`}>
        {/* Periodo */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Periodo
          </label>
          <div className="flex flex-wrap gap-2">
            {ANALYSIS_PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, period: opt.id }))}
                className={`${SP_CHIP_BASE} ${
                  draft.period === opt.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Resultado */}
        <div className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Resultado
          </label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'win', label: 'Victorias' },
                { id: 'loss', label: 'Derrotas' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, result: opt.id }))}
                className={`${SP_CHIP_BASE} ${
                  draft.result === opt.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Superficie */}
        <div className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Superficie
          </label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'Indoor Cristal', label: 'Indoor Cristal' },
                { id: 'Outdoor Panorámica', label: 'Outdoor Panorámica' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, surface: opt.id }))}
                className={`${SP_CHIP_BASE} ${
                  draft.surface === opt.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Modalidad */}
        <div className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Modalidad
          </label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'Competitivo', label: 'Competitivo' },
                { id: 'Amistoso', label: 'Amistoso' },
                { id: 'Torneo', label: 'Torneo' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, format: opt.id }))}
                className={`${SP_CHIP_BASE} ${
                  draft.format === opt.id ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pareja */}
        {partnerOptions.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Pareja
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, partner: 'all' }))}
                className={`${SP_CHIP_BASE} ${
                  draft.partner === 'all' ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                Todas
              </button>
              {partnerOptions.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, partner: name }))}
                  className={`${SP_CHIP_BASE} ${
                    draft.partner === name ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

        <div className="flex items-center justify-between gap-2 px-1">
          <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
            {previewMatches.length}{' '}
            {previewMatches.length === 1 ? 'partido coincide' : 'partidos coinciden'} con esta selección.
          </p>
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_ANALYSIS_FILTERS)}
            disabled={!hasChanges}
            className={`${SP_BTN_SECONDARY} min-h-[38px] text-xs disabled:opacity-45 disabled:cursor-not-allowed`}
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Restablecer</span>
          </button>
        </div>
      </form>
    </PlayerFormSheet>
  );
};

export const AnalysisSearchFormPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onNavigate: (r: SetmioPlayerRoute) => void;
}> = ({ state, titleRef, onNavigate }) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.insights.filter((i) =>
      !q ? true : `${i.title} ${i.category} ${i.summary}`.toLowerCase().includes(q)
    );
  }, [state.insights, query]);

  return (
    <div className="space-y-5 pb-10">
      <h1
        ref={titleRef}
        className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
      >
        Buscar en análisis
      </h1>

      <form onSubmit={(e) => e.preventDefault()} className={`${SP_CARD} p-4 sm:p-5`}>
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Fortaleza, táctica, pareja..."
            className={`${SP_INPUT} pl-10`}
          />
        </div>
      </form>

      <div className={SP_DIVIDER_LIST}>
        {results.map((ins) => (
          <button
            key={ins.id}
            type="button"
            onClick={() => onNavigate({ kind: 'insight_detail', id: ins.id, from: 'analisis' })}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {ins.impactLabel} · {ins.category}
              </div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                {ins.title}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   CREATE FORM PAGES
   ============================================================================ */

export const NewMatchFormPage: React.FC<{
  titleRef?: React.RefObject<HTMLHeadingElement | null>;
  onSave: (match: Omit<PlayerMatchItem, 'id'>) => void;
  onCancel: () => void;
}> = ({ onSave, onCancel }) => {
  const [partnerName, setPartnerName] = useState('Diego Soto');
  const [opponents, setOpponents] = useState('');
  const [clubName, setClubName] = useState('Club Norte Indoor');
  const [score, setScore] = useState('6-4, 6-3');
  const [result, setResult] = useState<'win' | 'loss'>('win');
  const [format, setFormat] = useState<PlayerMatchItem['format']>('Competitivo');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      dateIso: getTodayIso(),
      timeHm: '19:30',
      clubName: clubName.trim() || 'Club Norte Indoor',
      courtLabel: 'Pista 1',
      surface: 'Indoor Cristal',
      format,
      partnerName: partnerName.trim() || 'Diego Soto',
      opponents: opponents.trim() || 'Rivales locales',
      score: score.trim() || '6-4, 6-3',
      result,
      levelDelta: result === 'win' ? 0.03 : -0.02,
      durationMinutes: 90,
      unforcedErrors: result === 'win' ? 8 : 13,
      winners: result === 'win' ? 14 : 10,
      goldenPointsWon: result === 'win' ? 4 : 2,
      goldenPointsTotal: 6,
      imageUrl: '/media/player-court.jpg',
      notes: notes.trim() || undefined,
    });
  };

  return (
    <PlayerFormSheet
      isOpen
      onClose={onCancel}
      eyebrow="Datos · Nuevo partido"
      title="Registrar partido"
      formId="sp-new-match-form"
      submitLabel="Guardar partido"
      summaryLeft={`${result === 'win' ? 'Victoria' : 'Derrota'} · ${format}`}
      summaryRight={result === 'win' ? '+0,03' : '−0,02'}
    >
      <form id="sp-new-match-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${SP_CARD} p-4 sm:p-5 space-y-4`}>
        <div className="grid grid-cols-2 gap-2">
          {(['win', 'loss'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setResult(r)}
              className={`min-h-[44px] rounded-full border text-sm font-bold transition cursor-pointer ${
                result === r
                  ? SP_CHIP_ACTIVE
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              {r === 'win' ? 'Victoria' : 'Derrota'}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Pareja
          </label>
          <input
            type="text"
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            className={SP_INPUT}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Rivales
          </label>
          <input
            type="text"
            value={opponents}
            onChange={(e) => setOpponents(e.target.value)}
            placeholder="Ej. M. López / R. Díaz"
            className={SP_INPUT}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Marcador
            </label>
            <input
              type="text"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className={SP_INPUT}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Club
            </label>
            <input
              type="text"
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              className={SP_INPUT}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Modalidad
          </label>
          <div className="flex items-center gap-2 overflow-x-auto">
            {(['Competitivo', 'Amistoso', 'Torneo'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`${SP_CHIP_BASE} ${format === f ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Notas (opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Sensaciones, golpes clave..."
            className={`${SP_INPUT} min-h-[88px] resize-none`}
          />
        </div>
        </section>
      </form>
    </PlayerFormSheet>
  );
};

export const NewTrainingFormPage: React.FC<{
  titleRef?: React.RefObject<HTMLHeadingElement | null>;
  onSave: (training: Omit<PlayerTrainingItem, 'id'>) => void;
  onCancel: () => void;
}> = ({ onSave, onCancel }) => {
  const [title, setTitle] = useState('');
  const [focus, setFocus] = useState<PlayerTrainingItem['focus']>('Táctica');
  const [coachName, setCoachName] = useState('Laura Domínguez');
  const [clubName, setClubName] = useState('Club Norte Indoor');
  const [dateIso, setDateIso] = useState(() => getRelativeIsoDate(2));
  const [timeHm, setTimeHm] = useState('18:30');
  const [objective, setObjective] = useState('');
  const [partnersText, setPartnersText] = useState('Diego Soto');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const partners = partnersText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSave({
      title: title.trim() || `Sesión de ${focus.toLowerCase()}`,
      focus,
      coachName: coachName.trim() || 'Laura Domínguez',
      clubName: clubName.trim() || 'Club Norte Indoor',
      courtLabel: 'Pista 2',
      dateIso,
      timeHm,
      durationMinutes: 60,
      status: 'scheduled',
      attendanceConfirmed: false,
      intensity: 'Media',
      objective:
        objective.trim() ||
        `Trabajar ${focus.toLowerCase()} aplicada a situaciones reales de punto.`,
      partners,
      coachNote: 'Mantener consistencia técnica y recuperar posición al centro tras cada golpe.',
      imageUrl: '/media/cap-coach-session.jpg',
      drills: [
        { id: `d-${Date.now()}-1`, label: 'Calentamiento y movilidad', durationMinutes: 10, done: false },
        { id: `d-${Date.now()}-2`, label: `Bloque principal de ${focus.toLowerCase()}`, durationMinutes: 35, done: false },
        { id: `d-${Date.now()}-3`, label: 'Puntos condicionados', durationMinutes: 15, done: false },
      ],
    });
  };

  return (
    <PlayerFormSheet
      isOpen
      onClose={onCancel}
      eyebrow="Entrenamientos · Nueva sesión"
      title="Nuevo entrenamiento"
      formId="sp-new-training-form"
      submitLabel="Programar sesión"
      summaryLeft={`${focus} · 60 min`}
      summaryRight={timeHm}
    >
      <form id="sp-new-training-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${SP_CARD} p-4 sm:p-5 space-y-4`}>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Título de la sesión
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Globo defensivo y transición"
            className={SP_INPUT}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Enfoque
          </label>
          <div className="flex items-center gap-2 overflow-x-auto">
            {(['Técnica', 'Táctica', 'Físico', 'Remate'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFocus(f)}
                className={`${SP_CHIP_BASE} ${focus === f ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Fecha
            </label>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              className={SP_INPUT}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Hora
            </label>
            <input
              type="time"
              value={timeHm}
              onChange={(e) => setTimeHm(e.target.value)}
              className={SP_INPUT}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Entrenador
            </label>
            <input
              type="text"
              value={coachName}
              onChange={(e) => setCoachName(e.target.value)}
              className={SP_INPUT}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Club
            </label>
            <input
              type="text"
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              className={SP_INPUT}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Objetivo (opcional)
          </label>
          <input
            type="text"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="Ej. Ganar altura y profundidad en el globo defensivo"
            className={SP_INPUT}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
            Compañeros (separados por comas)
          </label>
          <input
            type="text"
            value={partnersText}
            onChange={(e) => setPartnersText(e.target.value)}
            placeholder="Ej. Diego Soto, Elena Permuy"
            className={SP_INPUT}
          />
        </div>
        </section>
      </form>
    </PlayerFormSheet>
  );
};

/* ============================================================================
   SECONDARY PAGES UNDER "MÁS"
   ============================================================================ */

export const ReserveCourtSecondaryPage: React.FC<{
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onReserve: (slot: PlayerAvailableSlot) => void;
  onBack?: () => void;
}> = ({ titleRef, onReserve, onBack }) => (
  <div className="space-y-5 pb-10">
    <div className="space-y-1.5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Más</span>
        </button>
      )}
      <h1
        ref={titleRef}
        className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
      >
        Reservar pista
      </h1>
      <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
        Pistas libres en los clubes donde juegas. El pago se realiza en el club al llegar.
      </p>
    </div>

    <div className={SP_DIVIDER_LIST}>
      {AVAILABLE_MULTI_CLUB_SLOTS.map((slot) => (
        <div
          key={slot.id}
          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="min-w-0 space-y-1">
            <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
              {slot.clubName}
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {slot.courtLabel} · {slot.surface} · {slot.city}
            </div>
            <div className="text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
              {formatShortDateEs(slot.dateIso)}, {slot.timeHm} · {slot.durationMinutes} min · {formatDecimalEs(slot.priceTotal, 2)} €
            </div>
          </div>
          <button
            type="button"
            onClick={() => onReserve(slot)}
            className={`${SP_BTN_SECONDARY} self-start sm:self-auto`}
          >
            Reservar
          </button>
        </div>
      ))}
    </div>
  </div>
);

export const MyReservationsPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onCancelReservation: (id: string) => void;
  onGoReserve: () => void;
}> = ({ state, titleRef, onCancelReservation, onGoReserve }) => (
  <div className="space-y-5 pb-10">
    <div className="flex items-center justify-between gap-3">
      <h1
        ref={titleRef}
        className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
      >
        Mis reservas
      </h1>
      <button type="button" onClick={onGoReserve} className={SP_BTN_SECONDARY}>
        Buscar pista
      </button>
    </div>

    {state.reservations.length === 0 ? (
      <div className={`${SP_CARD} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
        No tienes reservas registradas.
      </div>
    ) : (
      <div className={SP_DIVIDER_LIST}>
        {state.reservations.map((r) => (
          <div key={r.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                {r.status} · {formatShortDateEs(r.dateIso)}, {r.timeHm} · PIN {r.accessPin}
              </div>
              <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                {r.clubName} · {r.courtLabel}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                {r.city} · {r.durationMinutes} min · {formatDecimalEs(r.priceTotal, 2)} €
              </div>
            </div>
            {r.status === 'Confirmada' && (
              <button
                type="button"
                onClick={() => onCancelReservation(r.id)}
                className="min-h-[38px] px-3.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer transition self-start sm:self-auto"
              >
                Cancelar
              </button>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
);

export const FriendsPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onNavigate: (r: SetmioPlayerRoute) => void;
  onAddPartner: (name: string, level: number, side: PlayerPartnerItem['preferredSide']) => void;
  onInvite: (name: string) => void;
}> = ({ state, titleRef, onNavigate, onAddPartner, onInvite }) => {
  const [name, setName] = useState('');
  const [side, setSide] = useState<PlayerPartnerItem['preferredSide']>('Drive');
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <h1
          ref={titleRef}
          className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
        >
          Amigos y parejas
        </h1>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className={SP_BTN_PRIMARY}
        >
          <Plus className="w-4 h-4" />
          <span>Añadir</span>
        </button>
      </div>

      <PlayerFormSheet
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        eyebrow="Amigos y parejas"
        title="Añadir jugador"
        formId="sp-add-partner-form"
        submitLabel="Guardar jugador"
        summaryLeft={`Posición · ${side}`}
        summaryRight="Nivel 3,80"
        maxWidthClass="sm:max-w-lg"
      >
        <form
          id="sp-add-partner-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onAddPartner(name.trim(), 3.8, side);
            setName('');
            setShowAdd(false);
          }}
          className={`${SP_CARD} p-4 sm:p-5 space-y-4`}
        >
          <div className="space-y-1.5">
            <label
              htmlFor="sp-add-partner-name"
              className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200"
            >
              Nombre y apellido
            </label>
            <input
              id="sp-add-partner-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Claudia Navarro"
              className={SP_INPUT}
              required
            />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
              Posición habitual
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(['Drive', 'Revés', 'Ambas'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  className={`${SP_CHIP_BASE} ${side === s ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </form>
      </PlayerFormSheet>

      <div className={SP_DIVIDER_LIST}>
        {state.partners.map((p) => (
          <div
            key={p.id}
            onClick={() => onNavigate({ kind: 'partner_detail', id: p.id, from: 'amigos' })}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate({ kind: 'partner_detail', id: p.id, from: 'amigos' });
              }
            }}
            className="p-4 flex items-center justify-between gap-3 hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <PlayerAvatar name={p.name} initials={p.initials} />
              <div className="min-w-0">
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                  {p.name}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  Nivel {formatLevelEs(p.level)} · {p.preferredSide} · {p.status}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInvite(p.name);
                }}
                className="min-h-[36px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer transition"
              >
                Invitar
              </button>
              <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TournamentsPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onNavigate: (r: SetmioPlayerRoute) => void;
}> = ({ state, titleRef, onNavigate }) => (
  <div className="space-y-5 pb-10">
    <h1
      ref={titleRef}
      className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
    >
      Torneos
    </h1>
    <div className={SP_DIVIDER_LIST}>
      {state.tournaments.map((tor) => (
        <button
          key={tor.id}
          type="button"
          onClick={() => onNavigate({ kind: 'torneo_detail', id: tor.id })}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
        >
          <div className="min-w-0 space-y-1">
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              <span
                className={`font-bold ${
                  resolvePlayerTournamentStatus(tor) === 'Inscrito'
                    ? 'text-[#7C3AED] dark:text-[#B7F229]'
                    : 'text-[#64748B] dark:text-slate-300'
                }`}
              >
                {resolvePlayerTournamentStatus(tor)}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{tor.dateLabel}</span>
            </div>
            <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white break-words">
              {tor.title}
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
              {tor.clubName} · {tor.category}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
        </button>
      ))}
    </div>
  </div>
);

export const PlayerProfilePage: React.FC<{
  profile: PlayerProfileData;
  stats: DerivedPlayerStats;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onEdit?: () => void;
}> = ({ profile, stats, titleRef, onEdit }) => {
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || SETMIO_PLAYER_PERSONA.initials;

  return (
    <div className="space-y-6 pb-10">
      <DetailHeaderCentered
        title={profile.name}
        titleRef={titleRef}
        imageUrl={SETMIO_PLAYER_PERSONA.avatarUrl}
        avatarInitials={initials}
        metaLine={`${SETMIO_PLAYER_PERSONA.roleLabel} · Nivel ${stats.levelFormatted}`}
        secondaryMetaLine={`${profile.city} · En Setmio desde ${profile.memberSince}`}
        primaryAction={
          onEdit
            ? { label: 'Editar ficha', onClick: onEdit }
            : undefined
        }
      />

      <section className={`${SP_CARD} p-5 grid grid-cols-3 gap-4`}>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Partidos</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {stats.matchesPlayed}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Victorias</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {stats.winRatePct}%
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">Asistencia</div>
          <div className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
            {stats.attendancePct}%
          </div>
        </div>
      </section>

      <section className={SP_DIVIDER_LIST}>
        <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Correo</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white break-all">{profile.email}</span>
        </div>
        <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Teléfono</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
            {profile.phone}
          </span>
        </div>
        <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Posición</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white">
            {profile.preferredSide} · {profile.dominantHand}
          </span>
        </div>
        <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm">
          <span className="text-[#64748B] dark:text-slate-400">Pala</span>
          <span className="font-bold text-[#0B1A2D] dark:text-white">{profile.racket}</span>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   EDIT FORMS OPENED FROM DATOS (/app/datos/editar & /app/datos/privacidad)
   ============================================================================ */

export const EditPlayerProfileFormPage: React.FC<{
  profile: PlayerProfileData;
  titleRef?: React.RefObject<HTMLHeadingElement | null>;
  onSave: (next: PlayerProfileData) => void;
  onCancel: () => void;
}> = ({ profile, onSave, onCancel }) => {
  const [name, setName] = useState(profile.name);
  const [dominantHand, setDominantHand] = useState<PlayerProfileData['dominantHand']>(
    profile.dominantHand
  );
  const [preferredSide, setPreferredSide] = useState<PlayerProfileData['preferredSide']>(
    profile.preferredSide
  );
  const [racket, setRacket] = useState(profile.racket);
  const [clubs, setClubs] = useState<string[]>(profile.clubs);
  const [newClub, setNewClub] = useState('');
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(profile.city);

  const handleAddClub = () => {
    const trimmed = newClub.trim();
    if (!trimmed) return;
    if (!clubs.includes(trimmed)) {
      setClubs((prev) => [...prev, trimmed]);
    }
    setNewClub('');
  };

  const handleRemoveClub = (clubName: string) => {
    setClubs((prev) => prev.filter((c) => c !== clubName));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...profile,
      name: name.trim() || profile.name,
      dominantHand,
      preferredSide,
      racket: racket.trim() || profile.racket,
      clubs,
      email: email.trim() || profile.email,
      phone: phone.trim() || profile.phone,
      city: city.trim() || profile.city,
    });
  };

  return (
    <PlayerFormSheet
      isOpen
      onClose={onCancel}
      eyebrow="Datos · Carnet Setmio Player"
      title="Editar ficha del jugador"
      formId="sp-edit-profile-form"
      submitLabel="Guardar cambios"
      summaryLeft={`${preferredSide} · ${dominantHand}`}
      summaryRight={`${clubs.length} ${clubs.length === 1 ? 'club' : 'clubes'}`}
    >
      <form id="sp-edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 px-1">
          Los cambios se aplican en Datos, Inicio y tu carnet Setmio Player.
        </p>

        <section className={`${SP_CARD} p-4 sm:p-5 space-y-4`}>
        <div className="space-y-1.5">
          <label
            htmlFor="sp-edit-name"
            className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block"
          >
            Nombre completo
          </label>
          <input
            id="sp-edit-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={SP_INPUT}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
              Mano dominante
            </span>
            <div className="flex flex-wrap gap-2">
              {(['Diestro', 'Zurdo'] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setDominantHand(h)}
                  className={`${SP_CHIP_BASE} ${
                    dominantHand === h ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
              Posición preferida
            </span>
            <div className="flex flex-wrap gap-2">
              {(['Revés', 'Drive', 'Ambas'] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setPreferredSide(side)}
                  className={`${SP_CHIP_BASE} ${
                    preferredSide === side ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                  }`}
                >
                  {side}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sp-edit-racket"
            className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block"
          >
            Pala habitual
          </label>
          <input
            id="sp-edit-racket"
            type="text"
            value={racket}
            onChange={(e) => setRacket(e.target.value)}
            placeholder="Marca y modelo"
            className={SP_INPUT}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="sp-edit-club"
            className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block"
          >
            Clubes donde juega
          </label>
          {clubs.length > 0 && (
            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] rounded-[14px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8]/60 dark:bg-[#071220] overflow-hidden">
              {clubs.map((club) => (
                <div
                  key={club}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm"
                >
                  <span className="font-semibold text-[#0B1A2D] dark:text-white break-words min-w-0">
                    {club}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveClub(club)}
                    aria-label={`Quitar ${club}`}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              id="sp-edit-club"
              type="text"
              value={newClub}
              onChange={(e) => setNewClub(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddClub();
                }
              }}
              placeholder="Añadir otro club"
              className={SP_INPUT}
            />
            <button
              type="button"
              onClick={handleAddClub}
              className={SP_BTN_SECONDARY}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Añadir</span>
            </button>
          </div>
        </div>
      </section>

      <section className={`${SP_CARD} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Datos de contacto
        </h2>

        <div className="space-y-1.5">
          <label
            htmlFor="sp-edit-email"
            className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block"
          >
            Correo electrónico
          </label>
          <input
            id="sp-edit-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={SP_INPUT}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="sp-edit-phone"
              className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block"
            >
              Teléfono
            </label>
            <input
              id="sp-edit-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={SP_INPUT}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sp-edit-city"
              className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block"
            >
              Ciudad
            </label>
            <input
              id="sp-edit-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={SP_INPUT}
            />
          </div>
        </div>
        </section>
      </form>
    </PlayerFormSheet>
  );
};

export const EditPlayerPrivacyFormPage: React.FC<{
  privacy: PlayerPrivacyPreferences;
  weeklyGoalSessions: number;
  titleRef?: React.RefObject<HTMLHeadingElement | null>;
  onSave: (nextPrivacy: PlayerPrivacyPreferences, nextWeeklyGoal: number) => void;
  onCancel: () => void;
}> = ({ privacy, weeklyGoalSessions, onSave, onCancel }) => {
  const [draft, setDraft] = useState<PlayerPrivacyPreferences>(privacy);
  const [goal, setGoal] = useState<number>(weeklyGoalSessions);

  const toggleField = (
    key:
      | 'showLevel'
      | 'showClubs'
      | 'showMatchHistory'
      | 'notifyMatches'
      | 'notifyTrainings'
      | 'notifyWeeklySummary'
  ) => {
    setDraft((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft, goal);
  };

  const renderToggleRow = (
    label: string,
    description: string,
    checked: boolean,
    onToggle: () => void
  ) => (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={checked}
      className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
    >
      <div className="min-w-0">
        <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">{label}</div>
        <div className="text-xs text-[#64748B] dark:text-slate-400">{description}</div>
      </div>
      <span
        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
          checked ? 'bg-[#7C3AED] dark:bg-[#B7F229]' : 'bg-[#CBD5E1] dark:bg-[#1A314D]'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-white dark:bg-[#0B1A2D] shadow-xs transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );

  return (
    <PlayerFormSheet
      isOpen
      onClose={onCancel}
      eyebrow="Datos · Ajustes de cuenta"
      title="Privacidad y preferencias"
      formId="sp-edit-privacy-form"
      submitLabel="Guardar preferencias"
      summaryLeft={`Perfil ${draft.profileVisibility.toLowerCase()}`}
      summaryRight={`${goal} ses./sem`}
    >
      <form id="sp-edit-privacy-form" onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 px-1">
          Elige qué ven otros jugadores, qué avisos recibes y cómo prefieres jugar.
        </p>

        {/* Qué se ve de tu perfil */}
        <section className={`${SP_CARD} overflow-hidden`}>
        <div className="p-5 border-b border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Qué se ve de tu perfil
          </h2>
          <div className="flex flex-wrap gap-2">
            {(['Público', 'Solo amigos', 'Privado'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, profileVisibility: opt }))}
                className={`${SP_CHIP_BASE} ${
                  draft.profileVisibility === opt ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          {renderToggleRow(
            'Mostrar nivel Setmio',
            'Visible en tu carnet y al proponer partidos',
            draft.showLevel,
            () => toggleField('showLevel')
          )}
          {renderToggleRow(
            'Mostrar clubes donde juego',
            'Ayuda a encontrar pareja cerca de ti',
            draft.showClubs,
            () => toggleField('showClubs')
          )}
          {renderToggleRow(
            'Mostrar historial de partidos',
            'Resultados y compañeros habituales',
            draft.showMatchHistory,
            () => toggleField('showMatchHistory')
          )}
        </div>
      </section>

      {/* Notificaciones */}
      <section className={SP_DIVIDER_LIST}>
        <div className="px-5 pt-4 pb-2">
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Notificaciones
          </h2>
        </div>
        {renderToggleRow(
          'Partidos e invitaciones',
          'Avisos cuando alguien te propone jugar o confirma resultado',
          draft.notifyMatches,
          () => toggleField('notifyMatches')
        )}
        {renderToggleRow(
          'Recordatorios de entrenamientos',
          'Aviso previo a cada sesión programada',
          draft.notifyTrainings,
          () => toggleField('notifyTrainings')
        )}
        {renderToggleRow(
          'Resumen semanal',
          'Balance de partidos, nivel y progreso de la semana',
          draft.notifyWeeklySummary,
          () => toggleField('notifyWeeklySummary')
        )}
      </section>

      {/* Preferencias de juego */}
      <section className={`${SP_CARD} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Preferencias de juego
        </h2>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
            Franja horaria preferida
          </span>
          <div className="flex flex-wrap gap-2">
            {(['Mañanas', 'Mediodía', 'Tardes', 'Noches'] as const).map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, preferredSchedule: slot }))}
                className={`${SP_CHIP_BASE} ${
                  draft.preferredSchedule === slot ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
            Superficie habitual
          </span>
          <div className="flex flex-wrap gap-2">
            {(['Indoor', 'Outdoor', 'Indistinto'] as const).map((surf) => (
              <button
                key={surf}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, preferredSurface: surf }))}
                className={`${SP_CHIP_BASE} ${
                  draft.preferredSurface === surf ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {surf}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
            Formato habitual
          </span>
          <div className="flex flex-wrap gap-2">
            {(['Competitivo', 'Amistoso', 'Torneo'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, preferredFormat: fmt }))}
                className={`${SP_CHIP_BASE} ${
                  draft.preferredFormat === fmt ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
            Objetivo semanal de sesiones
          </span>
          <div className="flex flex-wrap gap-2">
            {[2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setGoal(n)}
                className={`${SP_CHIP_BASE} ${goal === n ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
              >
                {n} / semana
              </button>
            ))}
          </div>
        </div>
        </section>
      </form>
    </PlayerFormSheet>
  );
};

export const PlayerSettingsPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  isDark: boolean;
  onToggleTheme: () => void;
  onChangeWeeklyGoal: (n: number) => void;
  onToggleNotifications: () => void;
  onResetDemo: () => void;
}> = ({
  state,
  titleRef,
  isDark,
  onToggleTheme,
  onChangeWeeklyGoal,
  onToggleNotifications,
  onResetDemo,
}) => (
  <div className="space-y-6 pb-10">
    <h1
      ref={titleRef}
      className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
    >
      Ajustes y preferencias
    </h1>

    <section className={SP_DIVIDER_LIST}>
      <div className="p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Objetivo semanal de entreno
          </div>
          <div className="text-xs text-[#64748B] dark:text-slate-400">
            Sesiones por semana en Inicio
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {[2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChangeWeeklyGoal(n)}
              className={`w-9 h-9 rounded-full text-xs font-bold border transition cursor-pointer tabular-nums ${
                state.weeklyGoalSessions === n
                  ? SP_CHIP_ACTIVE
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleNotifications}
        className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <Bell className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229]" />
          <div>
            <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              Recordatorios en la app
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {state.notificationsEnabled ? 'Activados' : 'Desactivados'}
            </div>
          </div>
        </div>
        <span className="text-xs font-bold text-[#7C3AED] dark:text-[#B7F229]">
          {state.notificationsEnabled ? 'Sí' : 'No'}
        </span>
      </button>

      <div className="w-full p-4 space-y-3">
        <div className="flex items-center gap-3">
          {isDark ? (
            <Moon className="w-4 h-4 text-[#B7F229]" />
          ) : (
            <Sun className="w-4 h-4 text-[#0B1A2D]" />
          )}
          <div>
            <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              Apariencia
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {isDark ? 'Modo oscuro activo' : 'Modo claro activo'}
            </div>
          </div>
        </div>
        <ThemeModeSegmented variant="player" ariaLabel="Apariencia" />
      </div>
    </section>

    <div className="pt-2">
      <button type="button" onClick={onResetDemo} className={SP_BTN_SECONDARY}>
        <RotateCcw className="w-4 h-4" />
        <span>Restablecer datos iniciales</span>
      </button>
    </div>
  </div>
);

export const WalletPage: React.FC<{
  state: SetmioPlayerState;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onAddFunds: (amountEur: number) => void;
  onBack: () => void;
}> = ({ state, titleRef, onAddFunds, onBack }) => {
  const summary = useMemo(
    () => deriveWalletSummary(state.walletTransactions),
    [state.walletTransactions]
  );
  const [showTopUp, setShowTopUp] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<number>(25);
  const [customInput, setCustomInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const parsedCustom = customInput.trim()
    ? Number(customInput.trim().replace(',', '.'))
    : NaN;
  const amountToAdd = Number.isFinite(parsedCustom) ? parsedCustom : selectedPreset;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(amountToAdd) || amountToAdd < 5 || amountToAdd > 500) {
      setErrorMsg('Introduce un importe entre 5,00 € y 500,00 €.');
      return;
    }
    setErrorMsg('');
    onAddFunds(Math.round(amountToAdd * 100) / 100);
    setCustomInput('');
    setShowTopUp(false);
  };

  const categoryLabel = (category: 'recarga' | 'reserva' | 'torneo' | 'devolucion') => {
    switch (category) {
      case 'recarga':
        return 'Recarga';
      case 'reserva':
        return 'Pista';
      case 'torneo':
        return 'Torneo';
      case 'devolucion':
        return 'Devolución';
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Más</span>
        </button>
        <h1
          ref={titleRef}
          className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
        >
          Monedero
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
          Saldo calculado directamente desde tus movimientos registrados.
        </p>
      </div>

      {/* Resumen de saldo */}
      <section className={`${SP_CARD} p-5 space-y-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B] dark:text-slate-400">
              <Wallet className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229] shrink-0" />
              <span>Saldo disponible</span>
            </div>
            <div className="text-[34px] leading-tight font-extrabold tracking-tight text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuroEs(summary.balance)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setShowTopUp(true);
            }}
            className={SP_BTN_PRIMARY}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Recargar saldo</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <div className="space-y-0.5">
            <div className="text-xs text-[#64748B] dark:text-slate-400">Entradas</div>
            <div className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuroEs(summary.totalIn, true)}
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-xs text-[#64748B] dark:text-slate-400">Salidas</div>
            <div className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuroEs(-summary.totalOut)}
            </div>
          </div>
        </div>
      </section>

      {/* Formulario de recarga */}
      <PlayerFormSheet
        isOpen={showTopUp}
        onClose={() => {
          setShowTopUp(false);
          setErrorMsg('');
        }}
        eyebrow="Monedero"
        title="Añadir saldo"
        formId="sp-wallet-topup-form"
        submitLabel="Confirmar recarga"
        summaryLeft="Importe a añadir"
        summaryRight={
          Number.isFinite(amountToAdd) && amountToAdd > 0
            ? formatEuroEs(amountToAdd, true)
            : '—'
        }
        maxWidthClass="sm:max-w-lg"
      >
        <form id="sp-wallet-topup-form" onSubmit={handleSubmit} className={`${SP_CARD} p-4 sm:p-5 space-y-4`}>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            El importe se suma de inmediato a tu historial de movimientos.
          </p>

          <div className="flex flex-wrap gap-2">
            {[10, 25, 50].map((preset) => {
              const active = !customInput.trim() && selectedPreset === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setCustomInput('');
                    setSelectedPreset(preset);
                    setErrorMsg('');
                  }}
                  className={`${SP_CHIP_BASE} ${active ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
                >
                  {formatEuroEs(preset)}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wallet-custom-amount"
              className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200"
            >
              Otro importe (€)
            </label>
            <input
              id="wallet-custom-amount"
              type="text"
              inputMode="decimal"
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Ej.: 15,00"
              className={SP_INPUT}
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{errorMsg}</p>
          )}
        </form>
      </PlayerFormSheet>

      {/* Movimientos */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            Movimientos
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {summary.sortedTransactions.length}{' '}
            {summary.sortedTransactions.length === 1 ? 'apunte' : 'apuntes'}
          </span>
        </div>

        <div className={SP_DIVIDER_LIST}>
          {summary.sortedTransactions.map((tx) => {
            const isCredit = tx.amount >= 0;
            return (
              <div
                key={tx.id}
                className="p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0 mt-0.5">
                    {isCredit ? (
                      <ArrowDownLeft className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229]" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-[#64748B] dark:text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                      {tx.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      <span>{formatShortDateEs(tx.dateIso)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{categoryLabel(tx.category)}</span>
                      {tx.clubName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="break-words">{tx.clubName}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className={`text-[14.5px] font-extrabold tabular-nums whitespace-nowrap shrink-0 pt-0.5 ${
                    isCredit
                      ? 'text-[#7C3AED] dark:text-[#B7F229]'
                      : 'text-[#0B1A2D] dark:text-white'
                  }`}
                >
                  {formatEuroEs(tx.amount, true)}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-[#64748B] dark:text-slate-400 px-1 leading-relaxed">
          Las reservas de pista solicitadas desde Setmio Player se abonan directamente en recepción del club al llegar.
        </p>
      </section>
    </div>
  );
};

const PLAYER_FAQS: Array<{ id: string; question: string; answer: string }> = [
  {
    id: 'faq-nivel',
    question: '¿Cómo se calcula mi nivel Setmio?',
    answer:
      'Parte de tu nivel base y se actualiza tras cada partido registrado según el resultado y la dificultad de la pareja rival. Siempre verás la variación exacta en Datos y Análisis.',
  },
  {
    id: 'faq-reservas',
    question: '¿Cómo funciona el pago y el PIN al reservar pista?',
    answer:
      'Cuando confirmas un hueco en Reservar pista recibes un PIN de acceso y tu reserva aparece en Mis reservas. El pago de la pista se realiza en el club al llegar.',
  },
  {
    id: 'faq-entreno',
    question: '¿Qué ocurre cuando confirmo asistencia a un entrenamiento?',
    answer:
      'Tu plaza queda confirmada y el resumen de asistencia se actualiza al instante. Puedes retirarla o cambiar el estado de la sesión desde su detalle.',
  },
  {
    id: 'faq-monedero',
    question: '¿Cómo se obtiene el saldo de mi monedero?',
    answer:
      'El saldo disponible es siempre la suma exacta de tus entradas (recargas y devoluciones) menos tus salidas (partes de pista e inscripciones a torneos).',
  },
  {
    id: 'faq-privacidad',
    question: '¿Puedo elegir qué datos ven otros jugadores?',
    answer:
      'Sí. Entra en Datos y abre Editar privacidad y preferencias para ajustar la visibilidad del perfil, nivel, clubes e historial de partidos.',
  },
];

const HELP_TOPICS = ['Nivel', 'Reservas', 'Entrenamientos', 'Monedero', 'Cuenta'] as const;

export const HelpPage: React.FC<{
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onNotify: (title: string, description: string, variant?: 'success' | 'info' | 'warning') => void;
}> = ({ titleRef, onBack, onNotify }) => {
  const [openFaqId, setOpenFaqId] = useState<string>(PLAYER_FAQS[0].id);
  const [showContactSheet, setShowContactSheet] = useState(false);
  const [topic, setTopic] = useState<(typeof HELP_TOPICS)[number]>('Nivel');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSent(true);
    setMessage('');
    setShowContactSheet(false);
    onNotify('Consulta enviada', `Tema: ${topic}. Te responderemos por correo.`, 'success');
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Más</span>
        </button>
        <h1
          ref={titleRef}
          className="text-[24px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
        >
          Ayuda
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
          Respuestas rápidas y soporte directo para tu cuenta.
        </p>
      </div>

      {/* Preguntas frecuentes */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <HelpCircle className="w-4 h-4 text-[#7C3AED] dark:text-[#B7F229] shrink-0" />
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            Preguntas frecuentes
          </h2>
        </div>

        <div className={SP_DIVIDER_LIST}>
          {PLAYER_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                >
                  <span className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Acción de contacto con soporte en hoja formulario */}
      <section className={`${SP_CARD} p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4`}>
        <div className="space-y-1 min-w-0">
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            Escribir a soporte
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Cuéntanos qué necesitas revisar en tu cuenta de jugador.
          </p>
          {sent && (
            <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229] pt-1">
              Hemos registrado tu consulta. Te contestaremos en tu correo habitual.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowContactSheet(true)}
          className={SP_BTN_PRIMARY}
        >
          <span>Escribir consulta</span>
        </button>
      </section>

      <PlayerFormSheet
        isOpen={showContactSheet}
        onClose={() => setShowContactSheet(false)}
        eyebrow="Ayuda · Soporte"
        title="Escribir a soporte"
        formId="sp-help-support-form"
        submitLabel="Enviar consulta"
        summaryLeft={`Tema · ${topic}`}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="sp-help-support-form" onSubmit={handleSubmit} className={`${SP_CARD} p-4 sm:p-5 space-y-4`}>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Cuéntanos qué necesitas revisar en tu cuenta de jugador.
          </p>

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200">Tema</div>
            <div className="flex flex-wrap gap-2">
              {HELP_TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  className={`${SP_CHIP_BASE} ${topic === item ? SP_CHIP_ACTIVE : SP_CHIP_INACTIVE}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="player-help-message"
              className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-200"
            >
              Mensaje
            </label>
            <textarea
              id="player-help-message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (sent) setSent(false);
              }}
              placeholder="Describe brevemente tu duda o el partido, sesión o movimiento que quieres revisar."
              className={`${SP_INPUT} min-h-[108px] resize-y`}
              required
            />
          </div>
        </form>
      </PlayerFormSheet>
    </div>
  );
};
