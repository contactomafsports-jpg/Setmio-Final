import React, { useMemo, useState } from 'react';
import {
  formatTournamentDateRangeEs,
  getTournamentFeeScopeText,
  slugifyPlayerName,
} from './WhiteLabelTournamentDetail';
import {
  ArrowLeft,
  Award,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  GraduationCap,
  Lightbulb,
  Lock,
  MapPin,
  Minus,
  Plus,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import type { Booking, Court, CustomerItem, OpenMatch, Product, Tenant, Tournament } from '../../types/database';
import type { ClubVenue } from '../../context/AppContext';
import { PlayerAvatar } from '../admin/modalShared';
import {
  formatDateDdMmYyyy,
  formatDateTimeDdMmYyyy24h,
  formatEuro,
  formatLevelEs,
  formatTime24h,
} from '../../lib/format';
import { computeCourtPricing, getProductPublicPrice } from '../../lib/clubCoherence';

export type PaymentMethodChoice = 'card' | 'wallet' | 'club';

/**
 * Single pricing criterion shared across Admin, Inicio, Partidas list, and Match Detail.
 * Mirrors AdminOpenMatchCard.tsx and AdminMatches.tsx exactly.
 */
export function getMatchPrices(match: OpenMatch): {
  memberPrice: number;
  nonMemberPrice: number;
} {
  const nonMemberPrice = Number.isFinite(match.pricePerPlayer) ? match.pricePerPlayer : 0;
  const memberPrice =
    typeof match.memberPricePerPlayer === 'number' && match.memberPricePerPlayer > 0
      ? match.memberPricePerPlayer
      : Math.max(0, Number((nonMemberPrice - 1.5).toFixed(2)));
  return { memberPrice, nonMemberPrice };
}

export interface SchoolSessionItem {
  id: string;
  title: string;
  dateLabel: string;
  duration: string;
  coach: string;
  court: string;
  status: string;
  focus: string;
  drills: string[];
  coachNote: string;
}

export interface SchoolGroupItem {
  id: string;
  badge: string;
  title: string;
  level: string;
  coach: string;
  schedule: string;
  court: string;
  attended: number;
  totalSessions: number;
  nextClassWhen: string;
  nextClassTopic: string;
  monthlyFee: number;
  spotsUsed: number;
  spotsTotal: number;
  description: string;
}

export interface ClubTeamItem {
  id: string;
  name: string;
  category: string;
  role: string;
  nextMatch: string;
  status: string;
  coach: string;
  captain: string;
  venueLabel: string;
  record: string;
  description: string;
  roster: { name: string; position: string; level: number; role?: string }[];
}

export const WHITE_LABEL_SCHOOL_GROUP: SchoolGroupItem = {
  id: 'perfeccionamiento-1',
  badge: 'Grupo activo',
  title: 'Perfeccionamiento · Nivel 3,50 – 4,50',
  level: '3,50 – 4,50',
  coach: 'Laura Senra',
  schedule: 'Martes y jueves · 19:30 – 20:30 h',
  court: 'Pista 2 · Indoor',
  attended: 14,
  totalSessions: 16,
  nextClassWhen: 'Mañana a las 19:30 h',
  nextClassTopic: 'Salida de pared y bloqueo en red.',
  monthlyFee: 65,
  spotsUsed: 4,
  spotsTotal: 4,
  description:
    'Grupo reducido orientado a consolidar consistencia desde el fondo, transiciones controladas a la red y toma de decisiones tácticas en partido.',
};

export const WHITE_LABEL_SCHOOL_SESSIONS: SchoolSessionItem[] = [
  {
    id: 'ses-1',
    title: 'Revés y control desde el fondo',
    dateLabel: 'Jueves anterior · 19:30 h',
    duration: '60 min',
    coach: 'Laura Senra',
    court: 'Pista 2 · Indoor',
    status: 'Completada',
    focus: 'Profundidad y altura del revés liftado y cortado bajo presión.',
    drills: [
      'Calentamiento cruzado de revés (10 min)',
      'Secuencia globo defensivo + defensa de pared (20 min)',
      'Situación real 2v2 con punto válido solo tras fondo (25 min)',
    ],
    coachNote:
      'Buena lectura de bola tras cristal. Conviene adelantar el punto de impacto en los revés altos.',
  },
  {
    id: 'ses-2',
    title: 'Volea y transición a red',
    dateLabel: 'Martes anterior · 19:30 h',
    duration: '60 min',
    coach: 'Laura Senra',
    court: 'Pista 2 · Indoor',
    status: 'Completada',
    focus: 'Subida escalonada en pareja y primera volea bloqueada al medio.',
    drills: [
      'Juego corto de reflejos en red (12 min)',
      'Bajada de pared y subida en bloque (20 min)',
      'Puntos de ataque defendiendo la posición en red (25 min)',
    ],
    coachNote:
      'Mayor firmeza en la volea de derecha. Recuerda frenar antes del golpe para no desestabilizar el tren inferior.',
  },
  {
    id: 'ses-3',
    title: 'Salida de pared y globo',
    dateLabel: 'Hace 9 días · 19:30 h',
    duration: '60 min',
    coach: 'Laura Senra',
    court: 'Pista 2 · Indoor',
    status: 'Completada',
    focus: 'Recuperar la red mediante globo alto tras rebote en cristal de fondo.',
    drills: [
      'Ajuste de pies ante doble pared (15 min)',
      'Globo profundo cruzado desde zona de defensa (20 min)',
      'Partidillo condicionado con punto extra por globo ganador (20 min)',
    ],
    coachNote:
      'Excelente precisión en el globo paralelo. Mantén la terminación hacia arriba para ganar altura sin acelerar en exceso.',
  },
];

const primaryPillClass =
  'min-h-[44px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:brightness-95 text-[var(--club-accent-ink)] border border-[var(--club-accent)] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed';
const secondaryPillClass =
  'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';
const dangerPillClass =
  'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-rose-50 dark:hover:bg-rose-950/35 text-rose-600 dark:text-rose-400 border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';
const emphasisTextClass =
  'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
const sectionCardClass =
  'rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden';
const inputFieldClass =
  'w-full min-h-[44px] px-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[var(--club-primary)] dark:focus:ring-[var(--club-accent)]';

/* --------------------------------------------------------------------------
   SHARED MASTER DETAIL & MASTER FORM CHROME
   -------------------------------------------------------------------------- */
interface PlayerDetailHeaderProps {
  onBack: () => void;
  backLabel?: string;
  title: string;
  visual: React.ReactNode;
  eyebrowLine?: React.ReactNode;
  metaLine?: React.ReactNode;
  actions?: React.ReactNode;
}

const PlayerDetailHeader: React.FC<PlayerDetailHeaderProps> = ({
  onBack,
  backLabel = 'Volver',
  title,
  visual,
  eyebrowLine,
  metaLine,
  actions,
}) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-2 transition active:scale-95 cursor-pointer"
        aria-label={backLabel}
      >
        <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
        <span>{backLabel}</span>
      </button>
    </div>

    <header className="w-full pt-1 pb-1 flex flex-col items-center text-center">
      {visual}
      <h1 className="mt-3.5 text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center break-words max-w-2xl">
        {title}
      </h1>
      {(eyebrowLine || metaLine) && (
        <div className="mt-1.5 space-y-1 max-w-xl mx-auto px-1">
          {eyebrowLine && (
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
              {eyebrowLine}
            </div>
          )}
          {metaLine && (
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
              {metaLine}
            </div>
          )}
        </div>
      )}
      {actions && (
        <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2 w-full">
          {actions}
        </div>
      )}
    </header>
  </div>
);

interface PlayerDetailBottomBarProps {
  children: React.ReactNode;
}

/** Master detail bottom action bar — intentionally NO top border line */
const PlayerDetailBottomBar: React.FC<PlayerDetailBottomBarProps> = ({ children }) => (
  <div className="fixed bottom-0 inset-x-0 z-40 bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md px-4 pt-2.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(11,26,45,0.08)] dark:shadow-[0_-10px_28px_rgba(3,9,20,0.45)]">
    <div className="max-w-3xl mx-auto flex items-center justify-center gap-2.5">
      {children}
    </div>
  </div>
);

interface PlayerFormHeaderProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  onBack: () => void;
  backLabel?: string;
}

const PlayerFormHeader: React.FC<PlayerFormHeaderProps> = ({
  title,
  eyebrow,
  subtitle,
  onBack,
  backLabel = 'Volver',
}) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-2 transition active:scale-95 cursor-pointer"
        aria-label={backLabel}
      >
        <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
        <span>{backLabel}</span>
      </button>
    </div>
    <header className="space-y-1">
      {eyebrow && (
        <div className={`text-xs font-bold ${emphasisTextClass}`}>{eyebrow}</div>
      )}
      <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-[13px] text-[#64748B] dark:text-slate-400 leading-snug">
          {subtitle}
        </p>
      )}
    </header>
  </div>
);

interface PlayerFormFooterProps {
  summaryLeft?: React.ReactNode;
  summaryRight?: React.ReactNode;
  onCancel: () => void;
  cancelLabel?: string;
  submitLabel: string;
  formId?: string;
  onSubmitClick?: () => void;
  disabled?: boolean;
}

const PlayerFormFooter: React.FC<PlayerFormFooterProps> = ({
  summaryLeft,
  summaryRight,
  onCancel,
  cancelLabel = 'Cancelar',
  submitLabel,
  formId,
  onSubmitClick,
  disabled,
}) => (
  <footer className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] dark:shadow-[0_-10px_28px_rgba(3,9,20,0.45)]">
    <div className="max-w-3xl mx-auto space-y-2.5">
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
          onClick={onCancel}
          className="w-full min-h-[46px] px-4 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-sm border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer inline-flex items-center justify-center"
        >
          {cancelLabel}
        </button>
        <button
          type={formId ? 'submit' : 'button'}
          form={formId}
          onClick={onSubmitClick}
          disabled={disabled}
          className="w-full min-h-[46px] px-4 rounded-full bg-[var(--club-accent)] hover:brightness-95 disabled:opacity-45 text-[var(--club-accent-ink)] font-extrabold text-sm shadow-xs transition cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  </footer>
);

const WEEKDAYS_SHORT_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const toLocalIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const buildDateOptions = (days = 10, startOffset = 0) => {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  return Array.from({ length: days }, (_, idx) => {
    const d = new Date(base);
    d.setDate(base.getDate() + idx + startOffset);
    const offset = idx + startOffset;
    return {
      iso: toLocalIso(d),
      weekday:
        offset === 0
          ? 'Hoy'
          : offset === 1
          ? 'Mañ.'
          : WEEKDAYS_SHORT_ES[(d.getDay() + 6) % 7],
      day: d.getDate(),
      month: MONTHS_SHORT_ES[d.getMonth()],
    };
  });
};

const formatCourtType = (type?: Court['courtType']) => {
  if (type === 'outdoor') return 'Exterior';
  if (type === 'covered') return 'Cubierta';
  return 'Indoor';
};

const PAYMENT_METHOD_OPTIONS: {
  id: PaymentMethodChoice;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'card', label: 'Tarjeta o Bizum', desc: 'Pago seguro al instante', icon: CreditCard },
  { id: 'wallet', label: 'Monedero del club', desc: 'Descontar de tu saldo', icon: Wallet },
  { id: 'club', label: 'Pagar en el club', desc: 'Abonas antes de entrar a pista', icon: Store },
];

const ELO_SCALE = [1.5, 2.0, 2.5, 3.0, 3.25, 3.5, 3.75, 4.0, 4.25, 4.5, 4.75, 5.0, 5.5, 6.0];

/* --------------------------------------------------------------------------
   1. BOOKING DETAIL PAGE (Master Detail)
   -------------------------------------------------------------------------- */
export interface BookingDetailViewProps {
  booking: Booking | null;
  court?: Court;
  venue?: ClubVenue;
  tenant: Tenant;
  showVenueSelector: boolean;
  onBack: () => void;
  onCancelBooking: (id: string) => void;
  onBookAgain: (courtId: string) => void;
  pinLabel: string;
  showPinLabel: string;
  hidePinLabel: string;
  perPlayerLabel: string;
  lightsNote: string;
  cancelBookingLabel?: string;
}

export const BookingDetailView: React.FC<BookingDetailViewProps> = ({
  booking,
  court,
  venue,
  tenant,
  showVenueSelector,
  onBack,
  onCancelBooking,
  onBookAgain,
  pinLabel,
  showPinLabel,
  hidePinLabel,
  perPlayerLabel,
  lightsNote,
  cancelBookingLabel = 'Cancelar reserva',
}) => {
  const [showPin, setShowPin] = useState(false);

  if (!booking) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Reserva no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <CalendarCheck className="w-8 h-8" />
            </div>
          }
          metaLine={<span>Es posible que esta reserva haya sido cancelada o ya no esté disponible.</span>}
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a mis reservas</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  const startMs = new Date(booking.startTime).getTime();
  const endMs = booking.endTime ? new Date(booking.endTime).getTime() : NaN;
  const durationMinutes =
    !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs
      ? Math.round((endMs - startMs) / 60000)
      : 90;
  const totalPrice =
    typeof booking.totalPrice === 'number' && booking.totalPrice > 0
      ? booking.totalPrice
      : (court?.hourlyRate || 24) * (durationMinutes / 60);
  const perPlayer = totalPrice / 4;
  const venueLabel = showVenueSelector
    ? venue?.shortName || venue?.name || booking.venueShortName || booking.venueName || tenant.name
    : tenant.name;
  const statusLabel =
    booking.status === 'canceled'
      ? 'Cancelada'
      : booking.status === 'pending'
      ? 'Pendiente'
      : 'Confirmada';

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={booking.courtName}
        visual={
          court?.photoUrl ? (
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[24px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0E2239] shadow-xs">
              <img
                src={court.photoUrl}
                alt={booking.courtName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center shadow-xs">
              <CalendarCheck className="w-9 h-9" />
            </div>
          )
        }
        eyebrowLine={
          <>
            <span className={booking.status === 'canceled' ? 'text-rose-600 dark:text-rose-400' : emphasisTextClass}>
              {statusLabel}
            </span>
            {showVenueSelector && (
              <>
                <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                <span>{venueLabel}</span>
              </>
            )}
          </>
        }
        metaLine={
          <>
            <span className="tabular-nums">{formatDateTimeDdMmYyyy24h(booking.startTime)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{durationMinutes} min</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap">{formatEuro(perPlayer)}{'\u00A0/\u00A0jug.'}</span>
          </>
        }
        actions={
          <>
            {booking.status !== 'canceled' && (
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className={secondaryPillClass}
              >
                {showPin ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
                <span>{showPin ? hidePinLabel : showPinLabel} código</span>
              </button>
            )}
            {booking.status !== 'canceled' && (
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(booking.id);
                  onBack();
                }}
                className={dangerPillClass}
              >
                <span>{cancelBookingLabel}</span>
              </button>
            )}
          </>
        }
      />

      <div className="space-y-4 text-left">
        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">{pinLabel}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-extrabold text-[15px] tracking-wider tabular-nums text-[#0B1A2D] dark:text-white">
                {showPin ? booking.accessPin || '4829#' : '••••'}
              </span>
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className="min-h-[30px] px-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                {showPin ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{showPin ? hidePinLabel : showPinLabel}</span>
              </button>
            </div>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Pista</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">
              {booking.courtName} · {formatCourtType(court?.courtType)}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Precio total pista</span>
            <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(totalPrice)}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Tu parte ({perPlayerLabel})</span>
            <span className={`font-extrabold tabular-nums whitespace-nowrap ${emphasisTextClass}`}>
              {formatEuro(perPlayer)}
            </span>
          </div>
        </section>

        {booking.participants && booking.participants.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white px-0.5">
              Participantes ({booking.participants.length})
            </h2>
            <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
              {booking.participants.map((p, idx) => (
                <div key={idx} className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#0B1A2D] dark:text-white">{p.name}</span>
                  <span
                    className={`font-bold tabular-nums ${
                      p.paid ? emphasisTextClass : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {p.paid ? 'Pagado' : 'Pendiente'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 flex items-start gap-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
          <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
          <p>
            {lightsNote} Cancelación gratuita hasta {tenant.settings.cancellationWindowHours} h antes del inicio.
          </p>
        </section>
      </div>

      <PlayerDetailBottomBar>
        <button
          type="button"
          onClick={() => onBookAgain(booking.courtId)}
          className={`flex-1 max-w-md ${primaryPillClass}`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span>Reservar otra vez</span>
        </button>
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   2. COURT DETAIL PAGE (Master Detail — booking button opens Master Form)
   -------------------------------------------------------------------------- */
export interface CourtDetailViewProps {
  court: Court | null;
  venue?: ClubVenue;
  tenant: Tenant;
  showVenueSelector: boolean;
  onBack: () => void;
  onOpenBookingForm: (courtId: string) => void;
}

export const CourtDetailView: React.FC<CourtDetailViewProps> = ({
  court,
  venue,
  tenant,
  showVenueSelector,
  onBack,
  onOpenBookingForm,
}) => {
  if (!court) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Pista no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <Calendar className="w-8 h-8" />
            </div>
          }
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a pistas</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  const venueLabel = venue?.shortName || venue?.name || tenant.shortName || tenant.name;

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={court.name}
        visual={
          court.photoUrl ? (
            <div className="w-full max-w-md aspect-[16/9] rounded-[24px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0E2239] shadow-xs">
              <img
                src={court.photoUrl}
                alt={court.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-[24px] bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center">
              <Calendar className="w-10 h-10" />
            </div>
          )
        }
        eyebrowLine={
          <>
            <span>{formatCourtType(court.courtType)}</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{court.surface}</span>
            {showVenueSelector && (
              <>
                <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{venueLabel}</span>
                </span>
              </>
            )}
          </>
        }
        metaLine={
          <>
            <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(computeCourtPricing(court, 90).pricePerPlayer)}{'\u00A0/\u00A0jug. (90 min)'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{court.isPanoramic ? 'Cristal panorámico' : 'Cristal estándar'}</span>
            {court.hasLights && (
              <>
                <span aria-hidden="true">·</span>
                <span>Iluminación LED</span>
              </>
            )}
          </>
        }
      />

      <div className="space-y-4 text-left">
        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Tipo</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{formatCourtType(court.courtType)}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Superficie</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{court.surface}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Cerramiento</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">
              {court.isPanoramic ? 'Cristal panorámico' : 'Cristal estándar'}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Iluminación</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5">
              <Lightbulb className={`w-3.5 h-3.5 ${emphasisTextClass}`} />
              <span>{court.hasLights ? 'LED automática 5 min antes' : 'Luz natural'}</span>
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Tarifa 60 min (pista completa)</span>
            <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(computeCourtPricing(court, 60).totalPrice)}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Tarifa 90 min (pista completa)</span>
            <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(computeCourtPricing(court, 90).totalPrice)}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Por jugador (90 min)</span>
            <span className={`font-extrabold tabular-nums whitespace-nowrap ${emphasisTextClass}`}>
              {formatEuro(computeCourtPricing(court, 90).pricePerPlayer)}
            </span>
          </div>
        </section>

        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 flex items-start gap-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
          <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
          <p>
            Al confirmar la reserva recibirás tu código para entrar a la pista. Cancelación gratuita hasta {tenant.settings.cancellationWindowHours} h antes.
          </p>
        </section>
      </div>

      <PlayerDetailBottomBar>
        <button
          type="button"
          onClick={() => onOpenBookingForm(court.id)}
          className={`flex-1 max-w-md ${primaryPillClass}`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span>Reservar esta pista</span>
        </button>
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   3. MATCH DETAIL PAGE (Master Detail — member rate + position & payment before join)
   -------------------------------------------------------------------------- */
export interface MatchDetailViewProps {
  match: OpenMatch | null;
  court?: Court;
  venue?: ClubVenue;
  tenant: Tenant;
  showVenueSelector: boolean;
  currentUserName: string;
  currentUserLevel: number;
  isMember: boolean;
  customers?: CustomerItem[];
  onBack: () => void;
  onJoinMatch: (
    match: OpenMatch,
    position: 'drive' | 'reves' | 'both',
    payNow: boolean,
    paymentMethod: PaymentMethodChoice,
    appliedPrice: number
  ) => void;
  onPayShare: (match: OpenMatch, appliedPrice: number) => void;
  onLeaveMatch: (matchId: string) => void;
  onCopyLink: (matchId: string) => void;
  onJoinWaitingList: (match: OpenMatch) => void;
  onOpenPlayer?: (playerSlug: string, playerName: string, playerLevel?: number) => void;
}

export const MatchDetailView: React.FC<MatchDetailViewProps> = ({
  match,
  court,
  venue,
  tenant,
  showVenueSelector,
  currentUserName,
  isMember,
  customers = [],
  onBack,
  onJoinMatch,
  onPayShare,
  onLeaveMatch,
  onCopyLink,
  onJoinWaitingList,
  onOpenPlayer,
}) => {
  const [joinPosition, setJoinPosition] = useState<'drive' | 'reves' | 'both'>('both');
  const [selectedTariff, setSelectedTariff] = useState<'member' | 'standard'>(
    isMember ? 'member' : 'standard'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodChoice>('card');

  if (!match) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Partida no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <Users className="w-8 h-8" />
            </div>
          }
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a partidas</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  const clean = (s?: string) => (s || '').split(' (')[0].trim().toLocaleLowerCase();
  const userInMatch = match.players.find((p) => clean(p.name) === clean(currentUserName));
  const isPendingMyPayment = Boolean(userInMatch && !userInMatch.paid);
  const isFull = match.players.length >= 4 || match.status === 'full';
  const startMs = new Date(match.startTime).getTime();
  const isPast = !Number.isNaN(startMs) && startMs <= Date.now();
  const openSpots = Math.max(0, 4 - match.players.length);

  const { memberPrice: memberPricePerPlayer, nonMemberPrice: regularPricePerPlayer } =
    getMatchPrices(match);
  const effectiveTariff = selectedTariff;
  const appliedPrice =
    effectiveTariff === 'member' ? memberPricePerPlayer : regularPricePerPlayer;
  const payNow = paymentMethod !== 'club';

  const venueLabel = showVenueSelector
    ? venue?.shortName || venue?.name || match.venueShortName || match.venueName || tenant.name
    : tenant.name;

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={match.courtName}
        visual={
          court?.photoUrl ? (
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[24px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0E2239] shadow-xs">
              <img
                src={court.photoUrl}
                alt={match.courtName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center">
              <Users className="w-9 h-9" />
            </div>
          )
        }
        eyebrowLine={
          <>
            <span className={emphasisTextClass}>
              Nivel {formatLevelEs(match.minLevel)}–{formatLevelEs(match.maxLevel)}
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>
              {isPast
                ? 'Finalizada'
                : isFull
                ? 'Completa'
                : `${openSpots} ${openSpots === 1 ? 'plaza libre' : 'plazas libres'}`}
            </span>
            {showVenueSelector && (
              <>
                <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                <span>{venueLabel}</span>
              </>
            )}
          </>
        }
        metaLine={
          <>
            <span className="tabular-nums">
              {formatDateDdMmYyyy(match.startTime)} · {formatTime24h(match.startTime, true)} ({match.durationMinutes || 90} min)
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              Socio: {formatEuro(memberPricePerPlayer)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold tabular-nums text-[#64748B] dark:text-slate-300 whitespace-nowrap">
              No socio: {formatEuro(regularPricePerPlayer)}
            </span>
          </>
        }
        actions={
          <>
            {userInMatch && !isPendingMyPayment && (
              <span className="min-h-[44px] px-5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-extrabold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5">
                <CheckCircle2 className={`w-4 h-4 ${emphasisTextClass}`} />
                <span>Plaza confirmada</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => onCopyLink(match.id)}
              className={secondaryPillClass}
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Compartir</span>
            </button>
            {userInMatch && !isPast && (
              <button
                type="button"
                onClick={() => onLeaveMatch(match.id)}
                className={dangerPillClass}
              >
                <span>Salir de la partida</span>
              </button>
            )}
          </>
        }
      />

      <div className="space-y-5 text-left">
        {/* Players roster first so user sees who's in before picking position */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
              Jugadores ({match.players.length}/4)
            </h2>
            <span className="text-xs text-[#64748B] dark:text-slate-400">
              {match.gender === 'male' ? 'Masculina' : match.gender === 'female' ? 'Femenina' : 'Mixta'} · {match.mode === 'competitive' ? 'Competitiva' : 'Amistosa'}
            </span>
          </div>
          <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden`}>
            {match.players.map((p, idx) => {
              const posCode = p.position === 'drive' ? 'D' : p.position === 'reves' ? 'R' : 'A';
              const posLabel =
                p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambos lados';
              const isSelfRow = clean(p.name) === clean(currentUserName);
              const content = (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <PlayerAvatar
                        name={p.name}
                        customers={customers}
                        size="md"
                        className="!w-10 !h-10 !rounded-full !border-[#E5E7EB] dark:!border-[#1A314D]"
                      />
                      <span
                        title={posLabel}
                        className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0B1A2D] dark:bg-[#071220] text-white text-[9px] font-bold flex items-center justify-center border border-white dark:border-[#0E2239]"
                      >
                        {posCode}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[13px] text-[#0B1A2D] dark:text-white leading-snug break-words">
                        {p.name} {isSelfRow ? '(Tú)' : ''}
                      </div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                        {posLabel}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                        {formatLevelEs(p.level)}
                      </div>
                      <div
                        className={`text-[10.5px] font-bold ${
                          p.paid ? emphasisTextClass : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {p.paid ? 'Pagado' : 'Pendiente'}
                      </div>
                    </div>
                    {onOpenPlayer && (
                      <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[var(--club-emphasis-light)] dark:group-hover:text-[var(--club-emphasis-dark)] shrink-0 transition" />
                    )}
                  </div>
                </>
              );

              if (onOpenPlayer) {
                return (
                  <button
                    key={p.id || idx}
                    type="button"
                    onClick={() => onOpenPlayer(slugifyPlayerName(p.name), p.name, p.level)}
                    className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer group"
                  >
                    {content}
                  </button>
                );
              }
              return (
                <div
                  key={p.id || idx}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs"
                >
                  {content}
                </div>
              );
            })}
            {Array.from({ length: openSpots }).map((_, i) => (
              <div key={`open-${i}`} className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs text-[#64748B] dark:text-slate-400">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full border border-dashed border-[#64748B]/50 dark:border-[#64748B]/60 flex items-center justify-center bg-[#F5F7F8] dark:bg-[#071220] shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[1.75]" />
                  </span>
                  <span className="font-semibold">Plaza libre</span>
                </div>
                <span className="tabular-nums whitespace-nowrap font-bold text-[#0B1A2D] dark:text-slate-200">
                  {formatEuro(appliedPrice)}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Join options BEFORE the join CTA (tariff -> position -> payment) */}
        {!userInMatch && !isFull && !isPast && (
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-5`}>
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                Elige tu plaza antes de unirte
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Selecciona tu lado en pista, tu tarifa y cómo quieres abonar tu parte.
              </p>
            </div>

            {/* 1. Tarifa (socio preseleccionada si es socio) */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Tarifa aplicada
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTariff('member')}
                  className={`min-h-[56px] px-3.5 py-2 rounded-2xl border text-left transition cursor-pointer ${
                    effectiveTariff === 'member'
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <div className="text-[11px] font-bold opacity-80">
                    {isMember ? 'Socio (tu tarifa)' : 'Tarifa socio'}
                  </div>
                  <div className="text-[15px] font-extrabold tabular-nums">
                    {formatEuro(memberPricePerPlayer)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTariff('standard')}
                  className={`min-h-[56px] px-3.5 py-2 rounded-2xl border text-left transition cursor-pointer ${
                    effectiveTariff === 'standard'
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <div className="text-[11px] font-bold opacity-80">General</div>
                  <div className="text-[15px] font-extrabold tabular-nums">
                    {formatEuro(regularPricePerPlayer)}
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Posición */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Tu posición en pista
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'drive' as const, label: 'Drive' },
                  { id: 'reves' as const, label: 'Revés' },
                  { id: 'both' as const, label: 'Indiferente' },
                ].map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setJoinPosition(pos.id)}
                    className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                      joinPosition === pos.id
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Forma de pago */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Forma de pago
              </span>
              <div className="space-y-2">
                {PAYMENT_METHOD_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-tight">{opt.label}</div>
                          <div className="text-[11px] opacity-75 leading-tight mt-0.5">{opt.desc}</div>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[var(--club-accent)] border-[var(--club-accent)] text-[var(--club-accent-ink)]'
                            : 'border-[#CBD5E1] dark:border-[#334155]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 flex items-start gap-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
          <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
          <p>
            Tu código para entrar a la pista se activa 10 minutos antes del partido. Las luces se encienden automáticamente.
          </p>
        </section>
      </div>

      {/* Bottom Action Bar — NO top border line */}
      <PlayerDetailBottomBar>
        {userInMatch ? (
          isPendingMyPayment ? (
            <button
              type="button"
              onClick={() => onPayShare(match, appliedPrice)}
              className={`flex-1 max-w-md ${primaryPillClass}`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">Pagar mi parte · {formatEuro(appliedPrice)}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onCopyLink(match.id)}
              className={`flex-1 max-w-md ${secondaryPillClass}`}
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Invitar a un amigo</span>
            </button>
          )
        ) : isPast ? (
          <button type="button" onClick={onBack} className={`flex-1 max-w-md ${secondaryPillClass}`}>
            <span>Volver a partidas abiertas</span>
          </button>
        ) : isFull ? (
          <button
            type="button"
            onClick={() => onJoinWaitingList(match)}
            className={`flex-1 max-w-md ${primaryPillClass}`}
          >
            <span>Apuntarme a lista de espera</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onJoinMatch(match, joinPosition, payNow, paymentMethod, appliedPrice)}
            className={`flex-1 max-w-md ${primaryPillClass}`}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">
              {payNow ? 'Unirme y pagar' : 'Unirme a la partida'} · {formatEuro(appliedPrice)}
            </span>
          </button>
        )}
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   4. SCHOOL GROUP DETAIL PAGE (Master Detail)
   -------------------------------------------------------------------------- */
export interface SchoolGroupDetailViewProps {
  group: SchoolGroupItem;
  sessions: SchoolSessionItem[];
  onBack: () => void;
  onConfirmAttendance: () => void;
  onOpenSession: (sessionId: string) => void;
}

export const SchoolGroupDetailView: React.FC<SchoolGroupDetailViewProps> = ({
  group,
  sessions,
  onBack,
  onConfirmAttendance,
  onOpenSession,
}) => {
  const pct = Math.min(100, Math.round((group.attended / group.totalSessions) * 100));

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={group.title}
        visual={
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center shadow-xs">
            <GraduationCap className="w-9 h-9" />
          </div>
        }
        eyebrowLine={
          <>
            <span className={emphasisTextClass}>{group.badge}</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{group.coach}</span>
          </>
        }
        metaLine={
          <>
            <span>{group.schedule}</span>
            <span aria-hidden="true">·</span>
            <span>{group.court}</span>
          </>
        }
      />

      <div className="space-y-5 text-left">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#64748B] dark:text-slate-400">Asistencia del trimestre</span>
            <span className={`font-mono font-extrabold tabular-nums ${emphasisTextClass}`}>
              {group.attended} / {group.totalSessions} sesiones ({pct}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--club-primary)] dark:bg-white"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-1">
            {group.description}
          </p>
        </section>

        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Próxima clase</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{group.nextClassWhen}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Temática</span>
            <span className="font-semibold text-[#0B1A2D] dark:text-white text-right">{group.nextClassTopic}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Plazas</span>
            <span className="font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-white">
              {group.spotsUsed} / {group.spotsTotal} alumnos
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Cuota mensual</span>
            <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(group.monthlyFee)}{'\u00A0/\u00A0mes'}
            </span>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white px-0.5">
            Últimas sesiones del grupo
          </h2>
          <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
            {sessions.map((ses) => (
              <button
                key={ses.id}
                type="button"
                onClick={() => onOpenSession(ses.id)}
                className="w-full p-4 flex items-center justify-between gap-3 text-left text-xs hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white truncate">
                    {ses.title}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                    {ses.dateLabel} · {ses.duration}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`font-semibold ${emphasisTextClass}`}>{ses.status}</span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      <PlayerDetailBottomBar>
        <button
          type="button"
          onClick={onConfirmAttendance}
          className={`flex-1 max-w-md ${primaryPillClass}`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Confirmar asistencia</span>
        </button>
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   5. SCHOOL SESSION DETAIL PAGE (Master Detail)
   -------------------------------------------------------------------------- */
export interface SchoolSessionDetailViewProps {
  session: SchoolSessionItem | null;
  groupTitle: string;
  onBack: () => void;
  onOpenGroup: () => void;
}

export const SchoolSessionDetailView: React.FC<SchoolSessionDetailViewProps> = ({
  session,
  groupTitle,
  onBack,
  onOpenGroup,
}) => {
  if (!session) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Sesión no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <GraduationCap className="w-8 h-8" />
            </div>
          }
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a escuela</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={session.title}
        visual={
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center shadow-xs">
            <Clock className="w-9 h-9" />
          </div>
        }
        eyebrowLine={
          <>
            <span className={emphasisTextClass}>{session.status}</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{session.coach}</span>
          </>
        }
        metaLine={
          <>
            <span>{session.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{session.duration}</span>
            <span aria-hidden="true">·</span>
            <span>{session.court}</span>
          </>
        }
      />

      <div className="space-y-4 text-left">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-1.5`}>
          <h2 className="text-[14px] font-bold text-[#0B1A2D] dark:text-white">
            Objetivo de la sesión
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            {session.focus}
          </p>
        </section>

        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3 text-[14px] font-bold text-[#0B1A2D] dark:text-white">
            Ejercicios trabajados
          </div>
          {session.drills.map((drill, idx) => (
            <div key={idx} className="px-4 sm:px-5 py-3 flex items-start gap-2.5 text-xs text-[#0B1A2D] dark:text-slate-200">
              <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
              <span>{drill}</span>
            </div>
          ))}
        </section>

        <section className={`${sectionCardClass} p-4 sm:p-5 flex items-start gap-3 text-xs leading-relaxed`}>
          <Sparkles className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
          <div className="space-y-1">
            <div className="font-bold text-[#0B1A2D] dark:text-white">Nota de {session.coach}</div>
            <p className="text-[#64748B] dark:text-slate-300">{session.coachNote}</p>
            <div className="text-[11px] text-[#64748B] dark:text-slate-400 pt-1">
              Grupo: {groupTitle}
            </div>
          </div>
        </section>
      </div>

      <PlayerDetailBottomBar>
        <button
          type="button"
          onClick={onOpenGroup}
          className={`flex-1 max-w-md ${primaryPillClass}`}
        >
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span>Ver mi grupo</span>
        </button>
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   6. SHOP PRODUCT DETAIL PAGE (Master Detail)
   -------------------------------------------------------------------------- */
export interface ProductDetailViewProps {
  product: Product | null;
  categoryLabel: string;
  descriptionText: string;
  memberPriceBadge: string;
  addLabel: string;
  clubName: string;
  onBack: () => void;
  onAddToCart: (product: Product, qty: number, unitPrice: number) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  categoryLabel,
  descriptionText,
  memberPriceBadge,
  addLabel,
  clubName,
  onBack,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Producto no encontrado"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <ShoppingBag className="w-8 h-8" />
            </div>
          }
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a la tienda</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  const publicPrice = getProductPublicPrice(product);

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={product.name}
        visual={
          <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-[24px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220] flex items-center justify-center shadow-xs">
            {imgFailed ? (
              <ShoppingBag className="w-12 h-12 text-[#64748B] opacity-60" />
            ) : (
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        }
        eyebrowLine={
          <>
            <span>{product.brand}</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{categoryLabel}</span>
          </>
        }
        metaLine={
          <>
            {product.compareAtPrice && product.compareAtPrice > publicPrice && (
              <span className="line-through tabular-nums whitespace-nowrap">
                {formatEuro(product.compareAtPrice)}
              </span>
            )}
            <span className="font-extrabold text-[18px] tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(publicPrice)}
            </span>
          </>
        }
      />

      <div className="space-y-4 text-left">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-2`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Descripción</h2>
          <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
            {descriptionText}
          </p>
        </section>

        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Marca</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{product.brand}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Categoría</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{categoryLabel}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Recogida en club</span>
            <span className={`font-bold ${emphasisTextClass}`}>Gratis en {clubName}</span>
          </div>
        </section>
      </div>

      <PlayerDetailBottomBar>
        <div className="inline-flex items-center rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Reducir cantidad"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-7 text-center font-mono font-bold text-sm tabular-nums text-[#0B1A2D] dark:text-white">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            aria-label="Aumentar cantidad"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onAddToCart(product, qty, publicPrice)}
          className={`flex-1 max-w-sm ${primaryPillClass}`}
        >
          <ShoppingBag className="w-4 h-4 shrink-0" />
          <span className="tabular-nums">
            {addLabel} · {formatEuro(publicPrice * qty)}
          </span>
        </button>
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   7. TOURNAMENT DETAIL PAGE (Master Detail)
   -------------------------------------------------------------------------- */
export interface TournamentDetailViewProps {
  tournament: Tournament | null;
  isEnrolled: boolean;
  onBack: () => void;
  onOpenRegister: (tournamentId: string) => void;
  onShare: (tournament: Tournament) => void;
}

export const TournamentDetailView: React.FC<TournamentDetailViewProps> = ({
  tournament,
  isEnrolled,
  onBack,
  onOpenRegister,
  onShare,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!tournament) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Competición no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <Trophy className="w-8 h-8" />
            </div>
          }
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a competiciones</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  const statusText = isEnrolled
    ? 'Pareja confirmada'
    : tournament.status === 'in_progress'
    ? 'En juego'
    : tournament.status === 'completed'
    ? 'Finalizada'
    : 'Inscripción abierta';
  const canRegister =
    !isEnrolled && (tournament.status === 'registration_open' || tournament.status === 'upcoming');

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={tournament.title}
        visual={
          tournament.bannerUrl && !imgFailed ? (
            <div className="w-full max-w-md aspect-[16/9] rounded-[24px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0E2239] shadow-xs">
              <img
                src={tournament.bannerUrl}
                alt={tournament.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center shadow-xs">
              <Trophy className="w-9 h-9" />
            </div>
          )
        }
        eyebrowLine={
          <>
            <span className={emphasisTextClass}>{statusText}</span>
            {tournament.rankingCategory && (
              <>
                <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                <span>{tournament.rankingCategory}</span>
              </>
            )}
          </>
        }
        metaLine={
          <>
            <span className="tabular-nums">{tournament.dates}</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums whitespace-nowrap">
              {formatEuro(tournament.entryFee)}{'\u00A0/\u00A0jug.'}
            </span>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => onShare(tournament)}
            className={secondaryPillClass}
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>Compartir</span>
          </button>
        }
      />

      <div className="space-y-4 text-left">
        {tournament.description && (
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-1.5`}>
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Sobre la competición</h2>
            <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
              {tournament.description}
            </p>
          </section>
        )}

        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Fechas</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white text-right tabular-nums">
              {tournament.dates}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Cierre de inscripción</span>
            <span className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
              {tournament.registrationDeadline}
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Cuota de inscripción</span>
            <span className={`font-extrabold tabular-nums whitespace-nowrap ${emphasisTextClass}`}>
              {formatEuro(tournament.entryFee)}{'\u00A0/\u00A0jug.'}
            </span>
          </div>
          {tournament.officialBall && (
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-[#64748B] dark:text-slate-400 font-medium">Bola oficial</span>
              <span className="font-bold text-[#0B1A2D] dark:text-white">{tournament.officialBall}</span>
            </div>
          )}
          {tournament.prizes && (
            <div className="px-4 sm:px-5 py-3.5 flex items-start justify-between gap-3 text-xs">
              <span className="text-[#64748B] dark:text-slate-400 font-medium shrink-0">Premios</span>
              <span className="font-semibold text-[#0B1A2D] dark:text-white text-right">
                {tournament.prizes}
              </span>
            </div>
          )}
        </section>

        {tournament.categories.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white px-0.5">
              Categorías ({tournament.categories.length})
            </h2>
            <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
              {tournament.categories.map((cat, idx) => (
                <div key={idx} className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {cat.name}
                    </div>
                    {cat.divisionLabel && (
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
                        {cat.divisionLabel}
                      </div>
                    )}
                  </div>
                  <span className="font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200 shrink-0">
                    {cat.teamsCount} / {cat.maxTeams} parejas
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {tournament.welcomePack && (
          <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 flex items-start gap-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            <Award className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
            <p>
              <strong className="text-[#0B1A2D] dark:text-white">Welcome pack:</strong> {tournament.welcomePack}
            </p>
          </section>
        )}
      </div>

      <PlayerDetailBottomBar>
        {canRegister ? (
          <button
            type="button"
            onClick={() => onOpenRegister(tournament.id)}
            className={`flex-1 max-w-md ${primaryPillClass}`}
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">Inscribirme · {formatEuro(tournament.entryFee)}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onShare(tournament)}
            className={`flex-1 max-w-md ${secondaryPillClass}`}
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>{isEnrolled ? 'Compartir mi inscripción' : 'Compartir competición'}</span>
          </button>
        )}
      </PlayerDetailBottomBar>
    </div>
  );
};

/* --------------------------------------------------------------------------
   8. TEAM DETAIL PAGE (Master Detail)
   -------------------------------------------------------------------------- */
export interface TeamDetailViewProps {
  team: ClubTeamItem | null;
  confirmed: boolean;
  showVenueSelector?: boolean;
  onBack: () => void;
  onToggleConfirm: (team: ClubTeamItem) => void;
  onShare: (team: ClubTeamItem) => void;
}

export const TeamDetailView: React.FC<TeamDetailViewProps> = ({
  team,
  confirmed,
  showVenueSelector = false,
  onBack,
  onToggleConfirm,
  onShare,
}) => {
  if (!team) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Equipo no encontrado"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <Shield className="w-8 h-8" />
            </div>
          }
        />
        <PlayerDetailBottomBar>
          <button type="button" onClick={onBack} className={`flex-1 max-w-sm ${primaryPillClass}`}>
            <span>Volver a equipos</span>
          </button>
        </PlayerDetailBottomBar>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-150">
      <PlayerDetailHeader
        onBack={onBack}
        title={team.name}
        visual={
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--club-brand-dark)] border border-[var(--club-brand-border)] text-[var(--club-emphasis-dark)] flex items-center justify-center shadow-xs">
            <Shield className="w-9 h-9" />
          </div>
        }
        eyebrowLine={
          <>
            <span className={emphasisTextClass}>{confirmed ? 'Asistencia confirmada' : team.status}</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{team.role}</span>
          </>
        }
        metaLine={
          <>
            <span>{team.category}</span>
            {showVenueSelector && (
              <>
                <span aria-hidden="true">·</span>
                <span>{team.venueLabel}</span>
              </>
            )}
          </>
        }
        actions={
          <button type="button" onClick={() => onShare(team)} className={secondaryPillClass}>
            <Share2 className="w-4 h-4 shrink-0" />
            <span>Compartir</span>
          </button>
        }
      />

      <div className="space-y-4 text-left">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-1.5`}>
          <div className={`text-[11px] font-bold ${emphasisTextClass}`}>Próxima jornada</div>
          <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            {team.nextMatch}
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-1">
            {team.description}
          </p>
        </section>

        <section className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Entrenador</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{team.coach}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Capitán</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white">{team.captain}</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Balance de temporada</span>
            <span className="font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-white">
              {team.record}
            </span>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white px-0.5">
            Plantilla ({team.roster.length})
          </h2>
          <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
            {team.roster.map((player, idx) => (
              <div key={idx} className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs flex items-center justify-center shrink-0">
                    {player.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                      {player.name}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {player.position}{player.role ? ` · ${player.role}` : ''}
                    </div>
                  </div>
                </div>
                <span className="font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200 shrink-0">
                  {formatLevelEs(player.level)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <PlayerDetailBottomBar>
        <button
          type="button"
          onClick={() => onToggleConfirm(team)}
          className={`flex-1 max-w-md ${confirmed ? secondaryPillClass : primaryPillClass}`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{confirmed ? 'Asistencia confirmada' : 'Confirmar asistencia'}</span>
        </button>
      </PlayerDetailBottomBar>
    </div>
  );
};

/* ==========================================================================
   MASTER ADMIN FORM VIEWS (Header + Grouped Section Cards + Fixed Footer)
   ========================================================================== */

/* FORM 1: NEW COURT BOOKING */
export interface CourtBookingFormViewProps {
  court: Court | null;
  venue?: ClubVenue;
  tenant: Tenant;
  bookings: Booking[];
  currentUserId: string;
  currentUserName: string;
  onBack: () => void;
  onCreateBooking: (data: Omit<Booking, 'id' | 'tenantId' | 'createdAt' | 'accessPin'>) => Booking;
  onCreated: (bookingId: string) => void;
}

export const CourtBookingFormView: React.FC<CourtBookingFormViewProps> = ({
  court,
  venue,
  tenant,
  bookings,
  currentUserId,
  currentUserName,
  onBack,
  onCreateBooking,
  onCreated,
}) => {
  const dateOptions = useMemo(() => buildDateOptions(10, 0), []);
  const [selectedDate, setSelectedDate] = useState(dateOptions[0].iso);
  const [duration, setDuration] = useState<60 | 90>(90);
  const [selectedSlot, setSelectedSlot] = useState('18:30');
  const [isSplitPayment, setIsSplitPayment] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodChoice>('card');

  if (!court) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerFormHeader title="Pista no encontrada" onBack={onBack} />
        <PlayerFormFooter onCancel={onBack} submitLabel="Volver" onSubmitClick={onBack} />
      </div>
    );
  }

  const courtPricing = computeCourtPricing(court, duration);
  const totalPrice = courtPricing.totalPrice;
  const perPlayerPrice = courtPricing.pricePerPlayer;
  const amountToPay = isSplitPayment ? perPlayerPrice : totalPrice;
  const timeSlots = ['09:00', '10:30', '12:00', '13:30', '15:30', '17:00', '18:30', '20:00', '21:30'];

  const isSlotTaken = (slot: string) =>
    bookings.some(
      (b) =>
        b.courtId === court.id &&
        b.status !== 'canceled' &&
        b.startTime.slice(0, 10) === selectedDate &&
        b.startTime.includes(slot)
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSlotTaken(selectedSlot)) return;
    const startISO = `${selectedDate}T${selectedSlot}:00`;
    const [h, m] = selectedSlot.split(':').map(Number);
    const totalMins = h * 60 + m + duration;
    const endH = Math.floor(totalMins / 60) % 24;
    const endM = totalMins % 60;
    const endISO = `${selectedDate}T${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:00`;
    const payNow = paymentMethod !== 'club';

    const created = onCreateBooking({
      venueId: court.venueId,
      venueName: venue?.name || tenant.name,
      venueShortName: venue?.shortName || tenant.shortName,
      courtId: court.id,
      courtName: court.name,
      creatorId: currentUserId,
      creatorName: currentUserName,
      startTime: startISO,
      endTime: endISO,
      status: 'confirmed',
      totalPrice,
      paymentStatus: payNow ? (isSplitPayment ? 'partially_paid' : 'paid') : 'pending',
      isSplitPayment,
      participants: isSplitPayment
        ? court.isSingle
          ? [
              { name: currentUserName, paid: payNow, amount: perPlayerPrice },
              { name: 'Jugador 2 (Invitado)', paid: false, amount: perPlayerPrice },
            ]
          : [
              { name: currentUserName, paid: payNow, amount: perPlayerPrice },
              { name: 'Jugador 2 (Invitado)', paid: false, amount: perPlayerPrice },
              { name: 'Jugador 3 (Invitado)', paid: false, amount: perPlayerPrice },
              { name: 'Jugador 4 (Invitado)', paid: false, amount: perPlayerPrice },
            ]
        : [{ name: `${currentUserName} (Pista completa)`, paid: payNow, amount: totalPrice }],
    });
    onCreated(created.id);
  };

  return (
    <div className="space-y-5 pb-36 max-w-3xl mx-auto animate-in fade-in duration-150">
      <PlayerFormHeader
        eyebrow="Nueva reserva"
        title={`Reservar ${court.name}`}
        subtitle={`${formatCourtType(court.courtType)} · ${court.surface}`}
        onBack={onBack}
      />

      <form id="wl-court-booking-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Fecha y duración</h2>
          <div className="flex items-stretch gap-2 overflow-x-auto scrollbar-none pb-0.5">
            {dateOptions.map((opt) => {
              const active = selectedDate === opt.iso;
              return (
                <button
                  key={opt.iso}
                  type="button"
                  onClick={() => setSelectedDate(opt.iso)}
                  className={`shrink-0 min-w-[56px] min-h-[60px] px-2 py-2 rounded-2xl border flex flex-col items-center justify-center transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <span className={`text-[10px] font-bold uppercase ${active ? 'opacity-80' : 'text-[#64748B] dark:text-slate-400'}`}>
                    {opt.weekday}
                  </span>
                  <span className="text-[16px] font-extrabold font-mono tabular-nums leading-tight">
                    {opt.day}
                  </span>
                  <span className={`text-[9px] uppercase ${active ? 'opacity-75' : 'text-[#64748B] dark:text-slate-500'}`}>
                    {opt.month}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {([60, 90] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDuration(mins)}
                className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                  duration === mins
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </section>

        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
            Hora · <span className="font-mono tabular-nums text-[13px] font-semibold text-[#64748B] dark:text-slate-400">{formatDateDdMmYyyy(selectedDate)}</span>
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {timeSlots.map((slot) => {
              const taken = isSlotTaken(slot);
              const active = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={taken}
                  onClick={() => setSelectedSlot(slot)}
                  className={`min-h-[42px] rounded-full text-xs font-mono tabular-nums font-bold border transition ${
                    taken
                      ? 'bg-slate-100 dark:bg-[#071220]/60 text-slate-400 dark:text-slate-600 line-through border-[#E5E7EB] dark:border-[#1A314D] cursor-not-allowed'
                      : active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white cursor-pointer'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer'
                  }`}
                >
                  {slot} h
                </button>
              );
            })}
          </div>
        </section>

        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Pago</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsSplitPayment(true)}
              className={`min-h-[54px] px-3.5 py-2 rounded-2xl border text-left transition cursor-pointer ${
                isSplitPayment
                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              <div className="text-[11px] font-bold opacity-80">Solo mi parte</div>
              <div className="text-[15px] font-extrabold tabular-nums">{formatEuro(perPlayerPrice)}</div>
            </button>
            <button
              type="button"
              onClick={() => setIsSplitPayment(false)}
              className={`min-h-[54px] px-3.5 py-2 rounded-2xl border text-left transition cursor-pointer ${
                !isSplitPayment
                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              <div className="text-[11px] font-bold opacity-80">Pista completa</div>
              <div className="text-[15px] font-extrabold tabular-nums">{formatEuro(totalPrice)}</div>
            </button>
          </div>
          <div className="space-y-2">
            {PAYMENT_METHOD_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`w-full min-h-[50px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-xs font-bold">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{opt.label}</span>
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[var(--club-accent)] border-[var(--club-accent)] text-[var(--club-accent-ink)]'
                        : 'border-[#CBD5E1] dark:border-[#334155]'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </form>

      <PlayerFormFooter
        formId="wl-court-booking-form"
        summaryLeft={`${court.name} · ${selectedSlot} (${duration} min)`}
        summaryRight={formatEuro(amountToPay)}
        onCancel={onBack}
        submitLabel="Confirmar reserva"
        disabled={isSlotTaken(selectedSlot)}
      />
    </div>
  );
};

/* FORM 2: NEW OPEN MATCH */
export interface NewMatchFormViewProps {
  courts: Court[];
  venues: ClubVenue[];
  showVenueSelector: boolean;
  isMember: boolean;
  currentUserLevel: number;
  onBack: () => void;
  onCreate: (data: {
    court: Court;
    date: string;
    time: string;
    durationMinutes: 60 | 90 | 120;
    minLevel: number;
    maxLevel: number;
    position: 'drive' | 'reves' | 'both';
    gender: 'male' | 'female' | 'mixed';
    mode: 'competitive' | 'friendly';
    pricePerPlayer: number;
    memberPricePerPlayer: number;
    paymentMethod: PaymentMethodChoice;
  }) => void;
}

export const NewMatchFormView: React.FC<NewMatchFormViewProps> = ({
  courts,
  venues,
  showVenueSelector,
  isMember,
  currentUserLevel,
  onBack,
  onCreate,
}) => {
  const dateOptions = useMemo(() => buildDateOptions(10, 0), []);
  const [courtId, setCourtId] = useState(courts[0]?.id || '');
  const [date, setDate] = useState(dateOptions[0].iso);
  const [time, setTime] = useState('19:30');
  const [durationMinutes, setDurationMinutes] = useState<60 | 90 | 120>(90);
  const [minLevel, setMinLevel] = useState(Math.max(1.5, Math.round((currentUserLevel - 0.5) * 4) / 4));
  const [maxLevel, setMaxLevel] = useState(Math.min(6.0, Math.round((currentUserLevel + 0.5) * 4) / 4));
  const [position, setPosition] = useState<'drive' | 'reves' | 'both'>('both');
  const [gender, setGender] = useState<'male' | 'female' | 'mixed'>('mixed');
  const [mode, setMode] = useState<'competitive' | 'friendly'>('competitive');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodChoice>('card');

  const selectedCourt = courts.find((c) => c.id === courtId) || courts[0];
  const hourlyRate = selectedCourt?.hourlyRate && selectedCourt.hourlyRate > 0 ? selectedCourt.hourlyRate : 24;
  const matchPricing = computeCourtPricing(
    { hourlyRate, isSingle: Boolean(selectedCourt?.isSingle) },
    durationMinutes
  );
  const courtTotal = matchPricing.totalPrice;
  const exactPerPlayer = courtTotal / matchPricing.divider;
  const standardPrice = matchPricing.pricePerPlayer;
  const memberDiscount = Math.min(1.5, standardPrice);
  const memberPrice = Number(Math.max(0, standardPrice - memberDiscount).toFixed(2));
  const hasRoundingDiff = Math.abs(exactPerPlayer - standardPrice) > 0.0001;
  const myPrice = isMember ? memberPrice : standardPrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourt) return;
    onCreate({
      court: selectedCourt,
      date,
      time,
      durationMinutes,
      minLevel: Math.min(minLevel, maxLevel),
      maxLevel: Math.max(minLevel, maxLevel),
      position,
      gender,
      mode,
      pricePerPlayer: standardPrice,
      memberPricePerPlayer: memberPrice,
      paymentMethod,
    });
  };

  return (
    <div className="space-y-5 pb-36 max-w-3xl mx-auto animate-in fade-in duration-150">
      <PlayerFormHeader
        eyebrow="Partida abierta"
        title="Publicar nueva partida"
        subtitle="Reserva la pista para 4 jugadores; cada uno paga su parte."
        onBack={onBack}
      />

      <form id="wl-new-match-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Pista y horario</h2>
          <label className="block space-y-1.5 text-xs">
            <span className="font-semibold text-[#64748B] dark:text-slate-400">Pista</span>
            <select
              value={courtId}
              onChange={(e) => setCourtId(e.target.value)}
              className={inputFieldClass}
            >
              {courts.map((c) => {
                const v = c.venueId ? venues.find((vn) => vn.id === c.venueId) : undefined;
                const label = showVenueSelector && v ? `${c.name} · ${v.shortName || v.name}` : c.name;
                return (
                  <option key={c.id} value={c.id}>
                    {label} ({c.surface})
                  </option>
                );
              })}
            </select>
          </label>
          <div className="flex items-stretch gap-2 overflow-x-auto scrollbar-none pb-0.5">
            {dateOptions.map((opt) => {
              const active = date === opt.iso;
              return (
                <button
                  key={opt.iso}
                  type="button"
                  onClick={() => setDate(opt.iso)}
                  className={`shrink-0 min-w-[56px] min-h-[58px] px-2 py-1.5 rounded-2xl border flex flex-col items-center justify-center transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <span className={`text-[10px] font-bold uppercase ${active ? 'opacity-80' : 'text-[#64748B] dark:text-slate-400'}`}>
                    {opt.weekday}
                  </span>
                  <span className="text-[15px] font-extrabold font-mono tabular-nums leading-tight">
                    {opt.day}
                  </span>
                  <span className={`text-[9px] uppercase ${active ? 'opacity-75' : 'text-[#64748B] dark:text-slate-500'}`}>
                    {opt.month}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1.5 text-xs">
              <span className="font-semibold text-[#64748B] dark:text-slate-400">Hora de inicio</span>
              <select value={time} onChange={(e) => setTime(e.target.value)} className={inputFieldClass}>
                {['09:00', '10:30', '12:00', '13:30', '15:30', '17:00', '18:30', '19:30', '20:00', '21:30'].map((t) => (
                  <option key={t} value={t}>{t} h</option>
                ))}
              </select>
            </label>

            <div className="space-y-1.5 text-xs">
              <span className="block font-semibold text-[#64748B] dark:text-slate-400">Duración</span>
              <div className="grid grid-cols-3 gap-1.5">
                {([60, 90, 120] as const).map((dur) => {
                  const active = durationMinutes === dur;
                  return (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDurationMinutes(dur)}
                      className={`min-h-[44px] rounded-full text-xs font-bold tabular-nums transition cursor-pointer inline-flex items-center justify-center gap-1 border ${
                        active
                          ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[var(--club-accent)] dark:border-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{dur}&apos;</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Nivel, formato y categoría</h2>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5F7F8] dark:bg-[#071220] rounded-full border border-[#E5E7EB] dark:border-[#1A314D]">
            {([
              { id: 'competitive' as const, label: 'Competitiva' },
              { id: 'friendly' as const, label: 'Amistosa' },
            ]).map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`min-h-[40px] rounded-full text-xs font-bold transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-[#0B1A2D] text-white dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] shadow-2xs'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="block space-y-1.5">
              <span className="font-semibold text-[#64748B] dark:text-slate-400">Nivel mínimo</span>
              <select
                value={minLevel}
                onChange={(e) => setMinLevel(parseFloat(e.target.value))}
                className={inputFieldClass}
              >
                {ELO_SCALE.map((l) => (
                  <option key={l} value={l}>{formatLevelEs(l)}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="font-semibold text-[#64748B] dark:text-slate-400">Nivel máximo</span>
              <select
                value={maxLevel}
                onChange={(e) => setMaxLevel(parseFloat(e.target.value))}
                className={inputFieldClass}
              >
                {ELO_SCALE.map((l) => (
                  <option key={l} value={l}>{formatLevelEs(l)}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="space-y-1.5 text-xs">
            <span className="block font-semibold text-[#64748B] dark:text-slate-400">Tu posición</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'drive' as const, label: 'Drive' },
                { id: 'reves' as const, label: 'Revés' },
                { id: 'both' as const, label: 'Indiferente' },
              ].map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setPosition(pos.id)}
                  className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                    position === pos.id
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            <span className="block font-semibold text-[#64748B] dark:text-slate-400">Categoría</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'mixed' as const, label: 'Mixta' },
                { id: 'male' as const, label: 'Masculina' },
                { id: 'female' as const, label: 'Femenina' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGender(g.id)}
                  className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                    gender === g.id
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Explicit price breakdown so no cents are ever unexplained */}
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Desglose de precio por jugador</h2>
            <span className={`text-xs font-bold ${emphasisTextClass}`}>
              {isMember ? 'Tarifa socio' : 'Tarifa no socio'}
            </span>
          </div>
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">
                Pista ({formatEuro(hourlyRate)}/h × {durationMinutes} min)
              </span>
              <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                {formatEuro(courtTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">
                Tarifa no socio ({formatEuro(courtTotal)} ÷ 4 jugadores)
              </span>
              <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                {formatEuro(standardPrice)}
              </span>
            </div>
            {hasRoundingDiff && (
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-snug">
                Importe redondeado al céntimo más cercano desde {exactPerPlayer.toFixed(4).replace('.', ',')} €.
              </p>
            )}
            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-300 font-semibold">
                Tarifa socio (−{formatEuro(memberDiscount)} sobre no socio)
              </span>
              <span className={`font-extrabold tabular-nums ${emphasisTextClass}`}>
                {formatEuro(memberPrice)}
              </span>
            </div>
          </div>

          <h3 className="text-xs font-bold text-[#64748B] dark:text-slate-400 pt-1">Tu forma de pago</h3>
          <div className="space-y-2">
            {PAYMENT_METHOD_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`w-full min-h-[50px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-xs font-bold">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{opt.label}</span>
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[var(--club-accent)] border-[var(--club-accent)] text-[var(--club-accent-ink)]'
                        : 'border-[#CBD5E1] dark:border-[#334155]'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </form>

      <PlayerFormFooter
        formId="wl-new-match-form"
        summaryLeft={selectedCourt ? `${selectedCourt.name} · ${durationMinutes} min · ${time} h` : 'Tu parte'}
        summaryRight={formatEuro(myPrice)}
        onCancel={onBack}
        submitLabel="Publicar partida"
        disabled={!selectedCourt}
      />
    </div>
  );
};

/* FORM 3: NEW FRIEND */
export interface NewFriendFormViewProps {
  onBack: () => void;
  onSave: (data: { name: string; level: number; position: 'Drive' | 'Revés' | 'Ambas' }) => void;
}

export const NewFriendFormView: React.FC<NewFriendFormViewProps> = ({ onBack, onSave }) => {
  const [name, setName] = useState('');
  const [level, setLevel] = useState('3.75');
  const [position, setPosition] = useState<'Drive' | 'Revés' | 'Ambas'>('Drive');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), level: parseFloat(level) || 3.75, position });
  };

  return (
    <div className="space-y-5 pb-36 max-w-3xl mx-auto animate-in fade-in duration-150">
      <PlayerFormHeader
        eyebrow="Compañeros"
        title="Añadir compañero"
        subtitle="Guarda a tus habituales para invitarlos rápido a partidas y reservas."
        onBack={onBack}
      />

      <form id="wl-new-friend-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Datos del jugador</h2>
          <label className="block space-y-1.5 text-xs">
            <span className="font-semibold text-[#64748B] dark:text-slate-400">Nombre y apellidos</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Mario Gómez"
              className={inputFieldClass}
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="block space-y-1.5">
              <span className="font-semibold text-[#64748B] dark:text-slate-400">Nivel aproximado</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className={inputFieldClass}
              >
                {ELO_SCALE.map((l) => (
                  <option key={l} value={l.toFixed(2)}>{formatLevelEs(l)}</option>
                ))}
              </select>
            </label>
            <div className="space-y-1.5">
              <span className="block font-semibold text-[#64748B] dark:text-slate-400">Lado habitual</span>
              <div className="grid grid-cols-3 gap-2">
                {(['Drive', 'Revés', 'Ambas'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setPosition(pos)}
                    className={`min-h-[44px] rounded-full text-xs font-bold border transition cursor-pointer ${
                      position === pos
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </form>

      <PlayerFormFooter
        formId="wl-new-friend-form"
        onCancel={onBack}
        submitLabel="Guardar compañero"
        disabled={!name.trim()}
      />
    </div>
  );
};

/* FORM 4: TOURNAMENT REGISTRATION */
export interface TournamentRegisterFormViewProps {
  tournament: Tournament | null;
  onBack: () => void;
  onSubmit: (data: {
    tournament: Tournament;
    categoryName: string;
    partnerName: string;
    paymentMethod: PaymentMethodChoice;
  }) => void;
}

export const TournamentRegisterFormView: React.FC<TournamentRegisterFormViewProps> = ({
  tournament,
  onBack,
  onSubmit,
}) => {
  const [categoryName, setCategoryName] = useState(tournament?.categories[0]?.name || 'Categoría única');
  const [partnerName, setPartnerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodChoice>('card');

  if (!tournament) {
    return (
      <div className="space-y-6 pb-28 animate-in fade-in duration-150">
        <PlayerFormHeader title="Competición no encontrada" onBack={onBack} />
        <PlayerFormFooter onCancel={onBack} submitLabel="Volver" onSubmitClick={onBack} />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim()) return;
    onSubmit({
      tournament,
      categoryName,
      partnerName: partnerName.trim(),
      paymentMethod,
    });
  };

  return (
    <div className="space-y-5 pb-36 max-w-3xl mx-auto animate-in fade-in duration-150">
      <PlayerFormHeader
        eyebrow="Inscripción"
        title={tournament.title}
        subtitle={`${formatTournamentDateRangeEs(tournament.dates)} · ${formatEuro(tournament.entryFee)} ${getTournamentFeeScopeText(tournament.entryFeeScope)}`}
        onBack={onBack}
      />

      <form id="wl-tournament-register-form" onSubmit={handleSubmit} className="space-y-4">
        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Datos de pareja</h2>
          <label className="block space-y-1.5 text-xs">
            <span className="font-semibold text-[#64748B] dark:text-slate-400">Categoría</span>
            <select
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className={inputFieldClass}
            >
              {(tournament.categories.length > 0
                ? tournament.categories
                : [{ name: 'Categoría única', teamsCount: 0, maxTeams: 16 }]
              ).map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.teamsCount}/{c.maxTeams} parejas)
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="font-semibold text-[#64748B] dark:text-slate-400">Nombre de tu pareja</span>
            <input
              type="text"
              required
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Ej. Mateo Varela"
              className={inputFieldClass}
            />
          </label>
        </section>

        <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">Forma de pago</h2>
          <div className="space-y-2">
            {PAYMENT_METHOD_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`w-full min-h-[50px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-xs font-bold">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{opt.label}</span>
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[var(--club-accent)] border-[var(--club-accent)] text-[var(--club-accent-ink)]'
                        : 'border-[#CBD5E1] dark:border-[#334155]'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </form>

      <PlayerFormFooter
        formId="wl-tournament-register-form"
        summaryLeft="Tu cuota de inscripción"
        summaryRight={formatEuro(tournament.entryFee)}
        onCancel={onBack}
        submitLabel="Confirmar inscripción"
        disabled={!partnerName.trim()}
      />
    </div>
  );
};
