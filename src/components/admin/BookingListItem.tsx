import React from 'react';
import { Building2, Clock, Calendar, Check, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Booking } from '../../types/database';
import { formatDateDdMmYyyy, formatEuro } from '../../lib/format';
import {
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';

export interface BookingListItemData {
  id: string;
  venueId?: string;
  venueName?: string;
  venueShortName?: string;
  timeSlot?: string;
  startTime: string;
  endTime?: string;
  courtName: string;
  courtType?: string;
  courtId?: string;
  creatorName: string;
  creatorPhone?: string;
  creatorMemberNum?: string;
  category?: 'match' | 'academy' | 'private' | 'tournament' | 'maintenance';
  title?: string;
  sport?: string;
  mode?: 'friendly' | 'competitive';
  gender?: 'male' | 'female' | 'mixed';
  totalPrice?: number | string;
  status?: string;
  bookingStatusCode?: Booking['status'];
  paymentStatus?: Booking['paymentStatus'];
  accessPin?: string;
  lightsStatus?: 'on' | 'off' | 'auto';
  doorStatus?: 'open' | 'locked' | 'auto';
  participants?: Array<{
    name: string;
    paid: boolean;
    amount?: number;
    avatar?: string;
    level?: number;
    position?: string;
    statusText?: string;
  }>;
  notes?: string;
}

interface BookingListItemProps {
  booking: BookingListItemData;
  onClick?: () => void;
  className?: string;
  isPlayerView?: boolean;
  variant?: 'compact' | 'detailed';
  showDate?: boolean;
  showVenue?: boolean;
  showVenueBadge?: boolean;
}

export const BookingListItem: React.FC<BookingListItemProps> = ({
  booking,
  onClick,
  className = '',
  isPlayerView = false,
  variant = 'compact',
  showDate = false,
  showVenue = false,
  showVenueBadge = false,
}) => {
  const { currentUser, currentView, isConsolidatedView } = useApp();

  const isPlayer =
    isPlayerView ||
    currentView === 'player' ||
    currentUser.role === 'PLAYER' ||
    currentUser.role === 'PROFESSIONAL_PLAYER';

  const formatTimeSlot = () => {
    if (booking.timeSlot) return booking.timeSlot.replace(/\s*-\s*/, '–');
    if (booking.startTime) {
      const start = booking.startTime.includes('T')
        ? booking.startTime.split('T')[1].slice(0, 5)
        : booking.startTime.slice(0, 5);
      const end = booking.endTime
        ? booking.endTime.includes('T')
          ? booking.endTime.split('T')[1].slice(0, 5)
          : booking.endTime.slice(0, 5)
        : '';
      return end ? `${start}–${end}` : start;
    }
    return '18:00–19:30';
  };

  const calculateDurationMins = () => {
    let s = booking.startTime || '';
    let e = booking.endTime || '';
    if ((!s || !e) && booking.timeSlot) {
      const parts = booking.timeSlot.split(/[–-]/).map((p) => p.trim());
      if (parts.length >= 2) {
        s = parts[0];
        e = parts[1];
      }
    }
    if (!s || !e) return 90;
    const parseToMins = (val: string) => {
      const hm = val.includes('T') ? val.split('T')[1].slice(0, 5) : val.slice(0, 5);
      const [h, m] = hm.split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    const startM = parseToMins(s);
    let endM = parseToMins(e);
    if (endM < startM) endM += 24 * 60;
    const diff = endM - startM;
    return diff > 0 ? diff : 90;
  };

  const getNumericPrice = () => {
    if (typeof booking.totalPrice === 'number') return booking.totalPrice;
    if (typeof booking.totalPrice === 'string') {
      const clean = parseFloat(booking.totalPrice.replace(/[^\d.-]/g, ''));
      if (!isNaN(clean)) return clean;
    }
    return 0;
  };

  const numericTotal = getNumericPrice();
  const displayPrice = isPlayer ? formatEuro(numericTotal / 4) : formatEuro(numericTotal);

  const dateIso = booking.startTime
    ? booking.startTime.includes('T')
      ? booking.startTime.split('T')[0]
      : booking.startTime.slice(0, 10)
    : '';

  const courtLabel = cleanCourtDisplayName(booking.courtName);
  const venueLabel = cleanVenueShortName(
    booking.venueShortName || booking.venueName,
    booking.venueId
  );

  const rawLowerStatus = String(booking.status || '').toLowerCase();
  const inferredBookingStatus: Booking['status'] =
    booking.bookingStatusCode ||
    (rawLowerStatus.includes('cancel')
      ? 'canceled'
      : rawLowerStatus.includes('no present') || rawLowerStatus === 'no_show'
      ? 'no_show'
      : rawLowerStatus.includes('finaliz') || rawLowerStatus === 'completed'
      ? 'completed'
      : 'confirmed');

  const bookingStatus = resolveBookingStatus({
    status: inferredBookingStatus,
    startTime: booking.startTime,
    endTime: booking.endTime || booking.startTime,
  });

  const paymentStatus = resolvePaymentStatus({
    status: inferredBookingStatus,
    paymentStatus: booking.paymentStatus || 'pending',
    totalPrice: numericTotal,
    participants: booking.participants || [],
  });

  const timeText = formatTimeSlot();
  const durationMins = calculateDurationMins();
  const typeText =
    booking.title ||
    (booking.category === 'academy'
      ? 'Clase de Escuela'
      : booking.category === 'tournament'
      ? 'Torneo Oficial'
      : booking.category === 'private'
      ? 'Reserva Directa'
      : 'Pádel Abierto');

  const displayVenue = isConsolidatedView || showVenue;
  const showExplicitVenuePill = Boolean(showVenueBadge && displayVenue);
  const sublineLocation = displayVenue && !showExplicitVenuePill ? `${courtLabel} · ${venueLabel}` : courtLabel;

  const showOperationalStatusBadge =
    bookingStatus.code === 'in_progress' ||
    bookingStatus.code === 'completed' ||
    bookingStatus.code === 'canceled' ||
    bookingStatus.code === 'no_show';

  const isPendingPayment =
    bookingStatus.code !== 'canceled' &&
    (paymentStatus.code === 'pending' || paymentStatus.code === 'partially_paid');

  const displayedPlayers =
    booking.category === 'maintenance'
      ? []
      : booking.participants && booking.participants.length > 0
      ? booking.participants
      : booking.creatorName &&
        !booking.creatorName.startsWith('BLOQUEO:') &&
        !booking.creatorName.startsWith('CLUB:')
      ? [
          {
            name: booking.creatorName,
            paid: paymentStatus.code === 'paid',
          },
        ]
      : [];

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`w-full min-w-0 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs cursor-pointer transition hover:border-[#0B1A2D]/35 dark:hover:border-white/30 group text-left active:scale-[0.99] ${
        variant === 'compact' ? 'px-4 py-3.5 sm:px-5 sm:py-4' : 'px-4 py-4 sm:px-5 sm:py-4'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="min-w-0 flex-1 space-y-1.5">
          {/* Línea 1: Hora + duración (tabular sin monospace) + fecha opcional */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[12px] font-bold tracking-tight shrink-0 whitespace-nowrap tabular-nums">
              <Clock className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>{`${timeText} · ${durationMins} min`}</span>
            </span>

            {showDate && dateIso && (
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#64748B] dark:text-slate-300 shrink-0 whitespace-nowrap tabular-nums">
                <Calendar className="w-3 h-3 shrink-0" />
                <span>{formatDateDdMmYyyy(dateIso)}</span>
              </span>
            )}

            {showExplicitVenuePill && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                <Building2 className="w-3 h-3 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>{venueLabel}</span>
              </span>
            )}
          </div>

          {/* Línea 2: Cliente */}
          <h4 className="text-[15.5px] sm:text-[16px] font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
            {booking.creatorName}
          </h4>

          {/* Línea 3: Pista · Sede */}
          <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-300 truncate leading-snug">
            {variant === 'detailed' && typeText
              ? `${sublineLocation} · ${typeText}`
              : sublineLocation}
          </p>
        </div>

        {/* Columna derecha: Precio + Estados semánticos limpios */}
        <div className="flex flex-col items-end justify-between gap-2 shrink-0">
          <span className="text-[15px] sm:text-[16px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums whitespace-nowrap">
            {displayPrice}
          </span>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {showOperationalStatusBadge && (
              <span
                className={`inline-flex items-center gap-1 text-[11.5px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${bookingStatus.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${bookingStatus.dotClass}`} />
                <span>{bookingStatus.label}</span>
              </span>
            )}

            {bookingStatus.code !== 'canceled' && (
              paymentStatus.code === 'paid' ? (
                <span
                  className={`inline-flex items-center gap-1 text-[11.5px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${paymentStatus.badgeClass}`}
                >
                  <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} />
                  <span>Pagado</span>
                </span>
              ) : isPendingPayment ? (
                <span
                  className={`inline-flex items-center gap-1 text-[11.5px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap tabular-nums ${paymentStatus.badgeClass}`}
                >
                  <Clock className="w-3 h-3 text-amber-600 dark:text-amber-300 shrink-0" />
                  <span>
                    {paymentStatus.pendingAmount > 0
                      ? `Pendiente · ${formatEuro(paymentStatus.pendingAmount)}`
                      : 'Pendiente'}
                  </span>
                </span>
              ) : (
                <span
                  className={`inline-flex items-center text-[11.5px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${paymentStatus.badgeClass}`}
                >
                  {paymentStatus.label}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {displayedPlayers.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1A314D] space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>
                {displayedPlayers.length === 1
                  ? '1 jugador'
                  : `${displayedPlayers.length} jugadores`}
                {booking.category === 'match' && displayedPlayers.length < 4
                  ? ` (${displayedPlayers.length}/4)`
                  : ''}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {displayedPlayers.map((p, idx) => (
              <span
                key={`${p.name}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 max-w-full"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    p.paid ? 'bg-[#65A30D] dark:bg-[#B7F229]' : 'bg-amber-500'
                  }`}
                />
                <span className="truncate max-w-[135px]">{p.name}</span>
                {typeof p.level === 'number' && !Number.isNaN(p.level) && (
                  <span className="text-[10.5px] font-bold tabular-nums text-[#64748B] dark:text-slate-400 shrink-0">
                    {p.level.toFixed(2)}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

export default BookingListItem;
