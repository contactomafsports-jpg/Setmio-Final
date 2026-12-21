import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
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
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Booking, Court, OpenMatch, Product, Tenant } from '../../types/database';
import type { ClubVenue } from '../../context/AppContext';
import {
  formatDateDdMmYyyy,
  formatDateTimeDdMmYyyy24h,
  formatEuro,
  formatLevelEs,
  formatTime24h,
} from '../../lib/format';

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

export const WHITE_LABEL_SCHOOL_GROUP: SchoolGroupItem = {
  id: 'perfeccionamiento-1',
  badge: 'Grupo activo',
  title: 'Perfeccionamiento · Nivel 3.5 – 4.5',
  level: '3.5 – 4.5',
  coach: 'Laura Senra',
  schedule: 'Martes y jueves · 19:30 – 20:30',
  court: 'Pista 2 · Indoor',
  attended: 14,
  totalSessions: 16,
  nextClassWhen: 'Mañana a las 19:30',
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
    dateLabel: 'Jueves anterior · 19:30',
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
    dateLabel: 'Martes anterior · 19:30',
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
    dateLabel: 'Hace 9 días · 19:30',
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
  'min-h-[44px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:brightness-95 text-[var(--club-accent-ink)] border border-[var(--club-accent)] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';
const secondaryPillClass =
  'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';
const dangerPillClass =
  'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-rose-50 dark:hover:bg-rose-950/35 text-rose-600 dark:text-rose-400 border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';
const emphasisTextClass =
  'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
const sectionCardClass =
  'rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden';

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

const WEEKDAYS_SHORT_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const toLocalIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const formatCourtType = (type?: Court['courtType']) => {
  if (type === 'outdoor') return 'Exterior';
  if (type === 'covered') return 'Cubierta';
  return 'Indoor';
};

/* --------------------------------------------------------------------------
   1. BOOKING DETAIL PAGE (replaces modal sheet)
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
      <div className="space-y-6 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Reserva no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <CalendarCheck className="w-8 h-8" />
            </div>
          }
          metaLine={<span>Es posible que esta reserva haya sido cancelada o ya no esté disponible.</span>}
          actions={
            <button type="button" onClick={onBack} className={primaryPillClass}>
              <span>Volver a mis reservas</span>
            </button>
          }
        />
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
    <div className="space-y-6 animate-in fade-in duration-150">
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
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{venueLabel}</span>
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
            <button
              type="button"
              onClick={() => onBookAgain(booking.courtId)}
              className={primaryPillClass}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Reservar otra vez</span>
            </button>
            {booking.status !== 'canceled' && (
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                className={secondaryPillClass}
              >
                {showPin ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
                <span>{showPin ? hidePinLabel : showPinLabel} PIN</span>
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

      {/* Left-aligned content */}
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
    </div>
  );
};

/* --------------------------------------------------------------------------
   2. COURT DETAIL PAGE (with booking directly from the detail page)
   -------------------------------------------------------------------------- */
export interface CourtDetailViewProps {
  court: Court | null;
  venue?: ClubVenue;
  tenant: Tenant;
  bookings: Booking[];
  showVenueSelector: boolean;
  currentUserId: string;
  currentUserName: string;
  onBack: () => void;
  onCreateBooking: (data: Omit<Booking, 'id' | 'tenantId' | 'createdAt' | 'accessPin'>) => Booking;
  onOpenBookingDetail: (bookingId: string) => void;
}

export const CourtDetailView: React.FC<CourtDetailViewProps> = ({
  court,
  venue,
  tenant,
  bookings,
  showVenueSelector,
  currentUserId,
  currentUserName,
  onBack,
  onCreateBooking,
  onOpenBookingDetail,
}) => {
  const bookingSectionRef = useRef<HTMLElement | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => toLocalIso(new Date()));
  const [duration, setDuration] = useState<60 | 90>(90);
  const [selectedSlot, setSelectedSlot] = useState('18:30');
  const [isSplitPayment, setIsSplitPayment] = useState(true);

  const dateOptions = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 10 }, (_, idx) => {
      const d = new Date(base);
      d.setDate(base.getDate() + idx);
      return {
        iso: toLocalIso(d),
        weekday: idx === 0 ? 'Hoy' : WEEKDAYS_SHORT_ES[(d.getDay() + 6) % 7],
        day: d.getDate(),
        month: MONTHS_SHORT_ES[d.getMonth()],
      };
    });
  }, []);

  if (!court) {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Pista no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <Calendar className="w-8 h-8" />
            </div>
          }
          actions={
            <button type="button" onClick={onBack} className={primaryPillClass}>
              <span>Volver a pistas</span>
            </button>
          }
        />
      </div>
    );
  }

  const venueLabel = venue?.shortName || venue?.name || tenant.shortName || tenant.name;
  const multiplier = duration === 90 ? 1.5 : 1;
  const totalPrice = court.hourlyRate * multiplier;
  const perPlayerPrice = totalPrice / 4;
  const timeSlots = ['09:00', '10:30', '12:00', '13:30', '15:30', '17:00', '18:30', '20:00', '21:30'];

  const isSlotTaken = (slot: string) =>
    bookings.some(
      (b) =>
        b.courtId === court.id &&
        b.status !== 'canceled' &&
        b.startTime.slice(0, 10) === selectedDate &&
        b.startTime.includes(slot)
    );

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const startISO = `${selectedDate}T${selectedSlot}:00`;
    const [h, m] = selectedSlot.split(':').map(Number);
    const totalMins = h * 60 + m + duration;
    const endH = Math.floor(totalMins / 60) % 24;
    const endM = totalMins % 60;
    const endISO = `${selectedDate}T${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:00`;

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
      paymentStatus: isSplitPayment ? 'partially_paid' : 'paid',
      isSplitPayment,
      participants: isSplitPayment
        ? [
            { name: currentUserName, paid: true, amount: perPlayerPrice },
            { name: 'Jugador 2 (Invitado)', paid: false, amount: perPlayerPrice },
            { name: 'Jugador 3 (Invitado)', paid: false, amount: perPlayerPrice },
            { name: 'Jugador 4 (Invitado)', paid: false, amount: perPlayerPrice },
          ]
        : [{ name: `${currentUserName} (Pago completo)`, paid: true, amount: totalPrice }],
    });
    onOpenBookingDetail(created.id);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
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
              {formatEuro((court.hourlyRate * 1.5) / 4)}{'\u00A0/\u00A0jug. (90 min)'}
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
        actions={
          <>
            <button
              type="button"
              onClick={() =>
                bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className={primaryPillClass}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Reservar esta pista</span>
            </button>
            <button type="button" onClick={onBack} className={secondaryPillClass}>
              <span>Ver todas las pistas</span>
            </button>
          </>
        }
      />

      {/* Left-aligned specs + embedded booking form */}
      <div className="space-y-5 text-left">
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
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Iluminación</span>
            <span className="font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5">
              <Lightbulb className={`w-3.5 h-3.5 ${emphasisTextClass}`} />
              <span>{court.hasLights ? 'LED automática 5 min antes' : 'Luz natural'}</span>
            </span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-[#64748B] dark:text-slate-400 font-medium">Tarifa 60 min / 90 min</span>
            <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(court.hourlyRate)} / {formatEuro(court.hourlyRate * 1.5)}
            </span>
          </div>
        </section>

        <section
          ref={bookingSectionRef}
          className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}
        >
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            Reservar {court.name}
          </h2>

          <form onSubmit={handleConfirm} className="space-y-4">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Día
              </span>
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
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Duración
              </span>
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
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Hora · <span className="font-mono tabular-nums">{formatDateDdMmYyyy(selectedDate)}</span>
              </span>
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
                      className={`min-h-[40px] rounded-full text-xs font-mono tabular-nums font-bold border transition ${
                        taken
                          ? 'bg-slate-100 dark:bg-[#071220]/60 text-slate-400 dark:text-slate-600 line-through border-[#E5E7EB] dark:border-[#1A314D] cursor-not-allowed'
                          : active
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white cursor-pointer'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                  Pagar solo mi parte ({formatEuro(perPlayerPrice)})
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  Total pista: {formatEuro(totalPrice)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSplitPayment((p) => !p)}
                aria-pressed={isSplitPayment}
                aria-label="Alternar pago dividido"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  isSplitPayment ? 'bg-[#0B1A2D] dark:bg-white' : 'bg-slate-300 dark:bg-[#1A314D]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    isSplitPayment
                      ? 'translate-x-6 bg-white dark:bg-[#0B1A2D]'
                      : 'translate-x-1 bg-white'
                  }`}
                />
              </button>
            </div>

            <button
              type="submit"
              disabled={isSlotTaken(selectedSlot)}
              className="w-full min-h-[46px] rounded-full bg-[var(--club-brand-dark)] dark:bg-white text-white dark:text-[#0B1A2D] font-bold text-[13.5px] inline-flex items-center justify-center gap-2 transition hover:opacity-90 disabled:opacity-40 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                Confirmar reserva · {formatEuro(isSplitPayment ? perPlayerPrice : totalPrice)}
              </span>
            </button>

            <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${emphasisTextClass}`} />
              <span>Recibirás al momento tu código para entrar a la pista.</span>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

/* --------------------------------------------------------------------------
   3. MATCH DETAIL PAGE (replaces modal sheet)
   -------------------------------------------------------------------------- */
export interface MatchDetailViewProps {
  match: OpenMatch | null;
  court?: Court;
  venue?: ClubVenue;
  tenant: Tenant;
  showVenueSelector: boolean;
  currentUserName: string;
  currentUserLevel: number;
  onBack: () => void;
  onJoinMatch: (match: OpenMatch, position: 'drive' | 'reves' | 'both', payNow: boolean) => void;
  onPayShare: (match: OpenMatch) => void;
  onLeaveMatch: (matchId: string) => void;
  onCopyLink: (matchId: string) => void;
  onJoinWaitingList: (match: OpenMatch) => void;
}

export const MatchDetailView: React.FC<MatchDetailViewProps> = ({
  match,
  court,
  venue,
  tenant,
  showVenueSelector,
  currentUserName,
  onBack,
  onJoinMatch,
  onPayShare,
  onLeaveMatch,
  onCopyLink,
  onJoinWaitingList,
}) => {
  const [joinPosition, setJoinPosition] = useState<'drive' | 'reves' | 'both'>('both');
  const [joinPayNow, setJoinPayNow] = useState(true);

  if (!match) {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Partida no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <Users className="w-8 h-8" />
            </div>
          }
          actions={
            <button type="button" onClick={onBack} className={primaryPillClass}>
              <span>Volver a partidas</span>
            </button>
          }
        />
      </div>
    );
  }

  const clean = (s?: string) => (s || '').split(' (')[0].trim().toLocaleLowerCase();
  const userInMatch = match.players.find((p) => clean(p.name) === clean(currentUserName));
  const isPendingMyPayment = Boolean(userInMatch && !userInMatch.paid);
  const isFull = match.players.length >= 4;
  const openSpots = Math.max(0, 4 - match.players.length);
  const pricePerPlayer = court?.hourlyRate
    ? (court.hourlyRate * ((match.durationMinutes || 90) / 60)) / 4
    : match.pricePerPlayer;
  const venueLabel = showVenueSelector
    ? venue?.shortName || venue?.name || match.venueShortName || match.venueName || tenant.name
    : tenant.name;

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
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
              {isFull
                ? 'Completa'
                : `${openSpots} ${openSpots === 1 ? 'plaza libre' : 'plazas libres'}`}
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span>{venueLabel}</span>
          </>
        }
        metaLine={
          <>
            <span className="font-mono tabular-nums">
              {formatDateDdMmYyyy(match.startTime)} · {formatTime24h(match.startTime, true)} ({match.durationMinutes} min)
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(pricePerPlayer)}{'\u00A0/\u00A0jug.'}
            </span>
          </>
        }
        actions={
          <>
            {userInMatch ? (
              <>
                {isPendingMyPayment ? (
                  <button
                    type="button"
                    onClick={() => onPayShare(match)}
                    className={primaryPillClass}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span className="tabular-nums">Pagar mi parte ({formatEuro(pricePerPlayer)})</span>
                  </button>
                ) : (
                  <span className="min-h-[44px] px-5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-extrabold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5">
                    <CheckCircle2 className={`w-4 h-4 ${emphasisTextClass}`} />
                    <span>Plaza confirmada</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onLeaveMatch(match.id)}
                  className={dangerPillClass}
                >
                  <span>Salir de la partida</span>
                </button>
              </>
            ) : isFull ? (
              <button
                type="button"
                onClick={() => onJoinWaitingList(match)}
                className={primaryPillClass}
              >
                <span>Lista de espera</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onJoinMatch(match, joinPosition, joinPayNow)}
                className={primaryPillClass}
              >
                <Check className="w-4 h-4 shrink-0" />
                <span className="tabular-nums">Apuntarme ({formatEuro(pricePerPlayer)})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onCopyLink(match.id)}
              className={secondaryPillClass}
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Compartir</span>
            </button>
          </>
        }
      />

      {/* Left-aligned content */}
      <div className="space-y-5 text-left">
        {!userInMatch && !isFull && (
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
              Opciones de inscripción
            </h2>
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
                    className={`min-h-[40px] rounded-full text-xs font-bold border transition cursor-pointer ${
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
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs">
                <div className="font-bold text-[#0B1A2D] dark:text-white">Pagar ahora mi parte</div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                  Si lo desactivas, podrás abonarlo antes del partido en la app o recepción.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setJoinPayNow((prev) => !prev)}
                aria-pressed={joinPayNow}
                aria-label="Alternar pagar ahora"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  joinPayNow ? 'bg-[#0B1A2D] dark:bg-white' : 'bg-slate-300 dark:bg-[#1A314D]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    joinPayNow ? 'translate-x-6 bg-white dark:bg-[#0B1A2D]' : 'translate-x-1 bg-white'
                  }`}
                />
              </button>
            </div>
          </section>
        )}

        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
              Jugadores ({match.players.length}/4)
            </h2>
            <span className="text-xs text-[#64748B] dark:text-slate-400">
              {match.gender === 'male' ? 'Masculina' : match.gender === 'female' ? 'Femenina' : 'Mixta'} · {match.mode === 'competitive' ? 'Competitiva' : 'Amistosa'}
            </span>
          </div>
          <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
            {match.players.map((p, idx) => (
              <div key={idx} className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs flex items-center justify-center shrink-0">
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                      {p.name} {clean(p.name) === clean(currentUserName) ? '(Tú)' : ''}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambos lados'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200">
                    {formatLevelEs(p.level)}
                  </span>
                  <span className={`font-bold ${p.paid ? emphasisTextClass : 'text-amber-600 dark:text-amber-400'}`}>
                    {p.paid ? 'Pagado' : 'Pendiente'}
                  </span>
                </div>
              </div>
            ))}
            {Array.from({ length: openSpots }).map((_, i) => (
              <div key={`open-${i}`} className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs text-[#64748B] dark:text-slate-400">
                <span>Plaza libre</span>
                <span className="tabular-nums whitespace-nowrap">{formatEuro(pricePerPlayer)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 flex items-start gap-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
          <Lock className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass}`} />
          <p>
            Tu código para entrar a la pista se activa 10 minutos antes del partido. Las luces se encienden automáticamente.
          </p>
        </section>
      </div>
    </div>
  );
};

/* --------------------------------------------------------------------------
   4. SCHOOL GROUP DETAIL PAGE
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
    <div className="space-y-6 animate-in fade-in duration-150">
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
        actions={
          <button type="button" onClick={onConfirmAttendance} className={primaryPillClass}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Confirmar asistencia</span>
          </button>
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
    </div>
  );
};

/* --------------------------------------------------------------------------
   5. SCHOOL SESSION DETAIL PAGE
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
      <div className="space-y-6 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Sesión no encontrada"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <GraduationCap className="w-8 h-8" />
            </div>
          }
          actions={
            <button type="button" onClick={onBack} className={primaryPillClass}>
              <span>Volver a escuela</span>
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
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
        actions={
          <button type="button" onClick={onOpenGroup} className={primaryPillClass}>
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>Ver mi grupo</span>
          </button>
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
    </div>
  );
};

/* --------------------------------------------------------------------------
   6. SHOP PRODUCT DETAIL PAGE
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
      <div className="space-y-6 animate-in fade-in duration-150">
        <PlayerDetailHeader
          onBack={onBack}
          title="Producto no encontrado"
          visual={
            <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-300">
              <ShoppingBag className="w-8 h-8" />
            </div>
          }
          actions={
            <button type="button" onClick={onBack} className={primaryPillClass}>
              <span>Volver a la tienda</span>
            </button>
          }
        />
      </div>
    );
  }

  const memberPrice = Number((product.price * 0.85).toFixed(2));

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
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
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span className={emphasisTextClass}>{memberPriceBadge}</span>
          </>
        }
        metaLine={
          <>
            <span className="line-through tabular-nums whitespace-nowrap">{formatEuro(product.price)}</span>
            <span className="font-extrabold text-[18px] tabular-nums text-[#0B1A2D] dark:text-white whitespace-nowrap">
              {formatEuro(memberPrice)}
            </span>
          </>
        }
        actions={
          <>
            <div className="inline-flex items-center rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Reducir cantidad"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-mono font-bold text-sm tabular-nums text-[#0B1A2D] dark:text-white">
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
              onClick={() => onAddToCart(product, qty, memberPrice)}
              className={primaryPillClass}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                {addLabel} · {formatEuro(memberPrice * qty)}
              </span>
            </button>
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
    </div>
  );
};
