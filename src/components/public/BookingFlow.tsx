import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking } from '../../types/database';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatDateDdMmYyyy, formatEuro, formatTime24h } from '../../lib/format';
import { computeCourtPricing } from '../../lib/clubCoherence';
import { usePublicSelectedVenue } from '../../lib/publicVenue';

const WEEKDAYS_SHORT_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const toIsoDateLocal = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseIsoDateLocal = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};

interface PlayerDatePickerProps {
  value: string;
  onChange: (isoDate: string) => void;
}

const PlayerDatePicker: React.FC<PlayerDatePickerProps> = ({ value, onChange }) => {
  const [showCalendar, setShowCalendar] = useState(false);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const todayIso = useMemo(() => toIsoDateLocal(new Date()), []);
  const selectedDateObj = useMemo(() => parseIsoDateLocal(value), [value]);

  const [viewYear, setViewYear] = useState(() => selectedDateObj.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => selectedDateObj.getMonth());

  useEffect(() => {
    setViewYear(selectedDateObj.getFullYear());
    setViewMonth(selectedDateObj.getMonth());
  }, [selectedDateObj]);

  const upcomingDays = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(base);
      d.setDate(base.getDate() + idx);
      const iso = toIsoDateLocal(d);
      const weekdayIdx = (d.getDay() + 6) % 7;
      return {
        iso,
        weekday: idx === 0 ? 'Hoy' : WEEKDAYS_SHORT_ES[weekdayIdx],
        day: d.getDate(),
        monthShort: MONTHS_SHORT_ES[d.getMonth()],
        showMonth: idx === 0 || d.getDate() === 1,
      };
    });
  }, []);

  const updateScrollHints = () => {
    const el = stripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollHints();
    const el = stripRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollHints, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollHints);
      ro.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', updateScrollHints);
      ro?.disconnect();
    };
  }, []);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; disabled: boolean } | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIsoDateLocal(new Date(viewYear, viewMonth, day));
      cells.push({ iso, day, disabled: iso < todayIso });
    }
    return cells;
  }, [viewYear, viewMonth, todayIso]);

  const handlePrevMonth = () => {
    const now = new Date();
    const minYear = now.getFullYear();
    const minMonth = now.getMonth();
    if (viewYear < minYear || (viewYear === minYear && viewMonth <= minMonth)) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isCurrentOrEarlierMonth = (() => {
    const now = new Date();
    return viewYear < now.getFullYear() || (viewYear === now.getFullYear() && viewMonth <= now.getMonth());
  })();

  const formattedSelected = `${selectedDateObj.getDate()} ${MONTHS_SHORT_ES[selectedDateObj.getMonth()]}`;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Día · <span className="text-[#0B1A2D] dark:text-white font-bold tabular-nums">{formattedSelected}</span>
        </span>
        <button
          type="button"
          onClick={() => setShowCalendar((prev) => !prev)}
          className={`min-h-[32px] px-3 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
            showCalendar
              ? 'bg-[var(--club-brand-dark)] text-white border-[var(--club-brand-dark)] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] hover:bg-slate-200/70 dark:hover:bg-[#132A45]'
          }`}
          aria-expanded={showCalendar}
        >
          <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{showCalendar ? 'Ocultar mes' : 'Calendario'}</span>
        </button>
      </div>

      {/* Scrollable 14-day strip with edge fade gradients */}
      <div className="relative">
        <div
          ref={stripRef}
          className="flex items-stretch gap-2 overflow-x-auto scrollbar-none py-0.5 pr-2"
          role="listbox"
          aria-label="Seleccionar día"
        >
          {upcomingDays.map((item) => {
            const active = value === item.iso;
            return (
              <button
                key={item.iso}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onChange(item.iso)}
                className={`shrink-0 min-w-[56px] min-h-[64px] px-2.5 py-2 rounded-2xl border flex flex-col items-center justify-center transition cursor-pointer ${
                  active
                    ? 'bg-[var(--club-brand-dark)] text-white border-[var(--club-brand-dark)] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)]'
                }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide ${
                    active ? 'opacity-85' : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {item.weekday}
                </span>
                <span className="text-[17px] font-extrabold font-mono tabular-nums leading-tight mt-0.5">
                  {item.day}
                </span>
                {item.showMonth ? (
                  <span className={`text-[9px] font-semibold uppercase leading-none mt-0.5 ${active ? 'opacity-80' : 'text-[#64748B] dark:text-slate-500'}`}>
                    {item.monthShort}
                  </span>
                ) : (
                  <span className="h-[9px] mt-0.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {canScrollLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white dark:from-[#0E2239] to-transparent"
          />
        )}
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white dark:from-[#0E2239] to-transparent"
          />
        )}
      </div>

      {/* Expandable custom monthly calendar grid */}
      {showCalendar && (
        <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isCurrentOrEarlierMonth}
              aria-label="Mes anterior"
              className={`w-8 h-8 rounded-full flex items-center justify-center border border-[#E5E7EB] dark:border-[#1A314D] transition ${
                isCurrentOrEarlierMonth
                  ? 'opacity-35 cursor-not-allowed text-[#64748B]'
                  : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white cursor-pointer hover:bg-slate-100 dark:hover:bg-[#132A45]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {MONTHS_LONG_ES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Mes siguiente"
              className="w-8 h-8 rounded-full bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-[#132A45] transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS_SHORT_ES.map((wd) => (
              <div key={wd} className="text-[10px] font-bold text-[#64748B] dark:text-slate-500 uppercase py-1">
                {wd.slice(0, 2)}
              </div>
            ))}
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-9" />;
              const isSelected = value === cell.iso;
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.disabled}
                  onClick={() => {
                    onChange(cell.iso);
                    setShowCalendar(false);
                  }}
                  className={`h-9 rounded-full text-xs font-mono tabular-nums font-bold flex flex-col items-center justify-center transition ${
                    cell.disabled
                      ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[var(--club-brand-dark)] text-white dark:bg-white dark:text-[#0B1A2D] cursor-pointer'
                      : isToday
                      ? 'border border-[var(--club-emphasis-light)] dark:border-[var(--club-emphasis-dark)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] bg-white dark:bg-[#0E2239] cursor-pointer'
                      : 'text-[#0B1A2D] dark:text-slate-200 hover:bg-white dark:hover:bg-[#132A45] cursor-pointer'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface BookingFlowProps {
  selectedVenueIds?: string[];
  playerFriendly?: boolean;
  onSelectCourt?: (courtId: string) => void;
  preselectedCourtId?: string | null;
}

export const BookingFlow: React.FC<BookingFlowProps> = ({
  selectedVenueIds,
  playerFriendly = false,
  onSelectCourt,
  preselectedCourtId,
}) => {
  const {
    currentTenant,
    courts,
    venues,
    isMultiVenue,
    bookings,
    createBooking,
    currentUser,
    setPublicPage,
    selectedCourtsForBooking,
    newBookingDraft,
  } = useApp();

  const resolveCourtVenue = (venueId?: string) => {
    const v = venueId ? venues.find((item) => item.id === venueId) : undefined;
    return {
      shortName: v?.shortName || currentTenant.shortName || currentTenant.name,
      name: v?.name || currentTenant.name,
    };
  };

  const concreteVenues = useMemo(
    () => venues.filter((v) => v.id !== 'all' && !v.archived),
    [venues]
  );
  const showVenueUI = isMultiVenue && concreteVenues.length > 1;
  const {
    effectiveVenueId: publicVenueId,
    selectedVenueObj: publicSelectedVenue,
    primaryVenueId,
    setPublicVenueId,
  } = usePublicSelectedVenue(currentTenant.id, concreteVenues, showVenueUI && !playerFriendly);

  const hasMultiVenueFilter = Array.isArray(selectedVenueIds);
  const tenantCourts = useMemo(() => {
    const matching = courts.filter((c) => !c.tenantId || c.tenantId === currentTenant.id);
    return matching.length > 0 ? matching : courts;
  }, [courts, currentTenant.id]);

  const activeCourts = useMemo(() => {
    if (showVenueUI) {
      if (hasMultiVenueFilter) {
        if (selectedVenueIds.length === 0) {
          return tenantCourts;
        }
        return tenantCourts.filter((c) => c.venueId && selectedVenueIds.includes(c.venueId));
      }
      if (!playerFriendly && publicVenueId !== 'all') {
        return tenantCourts.filter((c) => c.venueId === publicVenueId);
      }
      return tenantCourts;
    }
    const primaryOnly = tenantCourts.filter((c) => !c.venueId || c.venueId === primaryVenueId);
    return primaryOnly.length > 0 ? primaryOnly : tenantCourts;
  }, [tenantCourts, showVenueUI, primaryVenueId, hasMultiVenueFilter, selectedVenueIds, playerFriendly, publicVenueId]);

  const [selectedDate, setSelectedDate] = useState(
    () => newBookingDraft?.date || new Date().toISOString().slice(0, 10)
  );
  const [selectedCourtId, setSelectedCourtId] = useState<string>(
    newBookingDraft?.courtId ||
      (selectedCourtsForBooking && selectedCourtsForBooking.length > 0
        ? selectedCourtsForBooking[0]
        : activeCourts[0]?.id || 'court-1')
  );

  useEffect(() => {
    if (preselectedCourtId && activeCourts.some((c) => c.id === preselectedCourtId)) {
      setSelectedCourtId(preselectedCourtId);
    }
  }, [preselectedCourtId, activeCourts]);

  useEffect(() => {
    if (activeCourts.length === 0) return;
    if (!activeCourts.some((c) => c.id === selectedCourtId)) {
      setSelectedCourtId(activeCourts[0].id);
    }
  }, [activeCourts, selectedCourtId]);

  const [selectedSlot, setSelectedSlot] = useState<string>(
    () => newBookingDraft?.time || '18:30'
  );
  const [duration, setDuration] = useState<60 | 90>(
    () => newBookingDraft?.duration || 90
  );
  const [isSplitPayment, setIsSplitPayment] = useState<boolean>(true);
  const [player2, setPlayer2] = useState('');
  const [player3, setPlayer3] = useState('');
  const [player4, setPlayer4] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedCourt = activeCourts.find((c) => c.id === selectedCourtId) || activeCourts[0];
  const selectedCourtVenue = resolveCourtVenue(selectedCourt?.venueId);

  const timeSlots = [
    '09:00', '10:30', '12:00', '13:30', '15:30', '17:00', '18:30', '20:00', '21:30'
  ];

  // Calculate pricing
  const selectedPricing = selectedCourt
    ? computeCourtPricing(selectedCourt, duration)
    : { hourlyRate: 28, divider: 4, durationMinutes: duration, totalPrice: 42.0, pricePerPlayer: 10.5, pricePerHourPerPlayer: 7.0 };
  const totalPrice = selectedPricing.totalPrice;
  const pricePerPlayer = selectedPricing.pricePerPlayer;

  // Check if slot is taken on this date for this court
  const isSlotTaken = (slotTime: string) => {
    if (!selectedCourt) return false;
    return bookings.some(
      (b) =>
        b.courtId === selectedCourt.id &&
        b.status !== 'canceled' &&
        b.startTime.slice(0, 10) === selectedDate &&
        b.startTime.includes(slotTime)
    );
  };

  const handleConfirmReservation = (e: React.FormEvent) => {
    e.preventDefault();

    const startISO = `${selectedDate}T${selectedSlot}:00`;
    const endMinutes = duration === 90 ? 90 : 60;
    const endHour = parseInt(selectedSlot.split(':')[0]) + Math.floor(endMinutes / 60);
    const endMin = (parseInt(selectedSlot.split(':')[1]) + (endMinutes % 60)) % 60;
    const endISO = `${selectedDate}T${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}:00`;

    const participants = isSplitPayment
      ? selectedCourt?.isSingle
        ? [
            { name: currentUser.name || 'Tú (Titular)', paid: true, amount: pricePerPlayer },
            { name: player2 || 'Jugador 2 (Invitado)', paid: false, amount: pricePerPlayer },
          ]
        : [
            { name: currentUser.name || 'Tú (Titular)', paid: true, amount: pricePerPlayer },
            { name: player2 || 'Jugador 2 (Invitado)', paid: false, amount: pricePerPlayer },
            { name: player3 || 'Jugador 3 (Invitado)', paid: false, amount: pricePerPlayer },
            { name: player4 || 'Jugador 4 (Invitado)', paid: false, amount: pricePerPlayer },
          ]
      : [{ name: `${currentUser.name || 'Titular'} (Pago Completo)`, paid: true, amount: totalPrice }];

    if (!selectedCourt) return;
    const courtVenue = resolveCourtVenue(selectedCourt.venueId);
    const newBooking = createBooking({
      venueId: selectedCourt.venueId,
      venueName: courtVenue.name,
      venueShortName: courtVenue.shortName,
      courtId: selectedCourt.id,
      courtName: selectedCourt.name,
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      startTime: startISO,
      endTime: endISO,
      status: 'confirmed',
      totalPrice,
      paymentStatus: isSplitPayment ? 'partially_paid' : 'paid',
      isSplitPayment,
      participants,
    });

    setConfirmedBooking(newBooking);
  };

  return (
    <div
      className={
        playerFriendly
          ? 'text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200 pb-4'
          : 'min-h-[calc(100dvh-4rem)] max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 pb-24 text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200'
      }
    >
      {confirmedBooking ? (
        <div
          className={`max-w-xl mx-auto bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-center space-y-5 animate-in zoom-in-95 duration-200 ${
            playerFriendly ? 'rounded-[20px] p-5 sm:p-7' : 'rounded-2xl p-8 sm:p-10 space-y-6 border-slate-200/80'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-[var(--club-accent)] text-[var(--club-accent-ink)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
              Reserva Confirmada con Éxito
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {playerFriendly
                ? `Tu pista ya está reservada en ${currentTenant.shortName || currentTenant.name}.`
                : `Tu pista ha quedado bloqueada en el sistema de ${currentTenant.name}.`}
            </p>
          </div>

          {/* Ticket Summary (clean divider rows, no double boxed container nesting) */}
          <div className="border-t border-b border-slate-200/80 dark:border-[#1A314D] divide-y divide-slate-200/70 dark:divide-[#1A314D] text-left text-xs">
            {showVenueUI && (
              <div className="flex justify-between py-3">
                <span className="text-slate-500 dark:text-slate-400">Sede</span>
                <span className="text-[#0B1A2D] dark:text-white font-semibold">
                  {confirmedBooking.venueShortName || resolveCourtVenue(confirmedBooking.venueId).shortName}
                </span>
              </div>
            )}
            <div className="flex justify-between py-3">
              <span className="text-slate-500 dark:text-slate-400">Pista</span>
              <span className="text-[#0B1A2D] dark:text-white font-semibold">{confirmedBooking.courtName}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-500 dark:text-slate-400">Fecha y horario</span>
              <span className="text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-mono tabular-nums font-bold">
                {formatDateDdMmYyyy(confirmedBooking.startTime)} · {formatTime24h(confirmedBooking.startTime, true)} ({duration} min)
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-500 dark:text-slate-400">
                {playerFriendly ? 'Código de entrada' : 'PIN acceso a pista'}
              </span>
              <span className="text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-mono tabular-nums font-bold text-sm tracking-widest">
                {confirmedBooking.accessPin}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-500 dark:text-slate-400">
                {playerFriendly ? 'Forma de pago' : 'Modalidad de cobro'}
              </span>
              <span className={`text-[#0B1A2D] dark:text-slate-200 tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>
                {confirmedBooking.isSplitPayment
                  ? (playerFriendly
                      ? `Cada uno paga su parte (4 x ${formatEuro(pricePerPlayer)})`
                      : `Dividido (4 x ${formatEuro(pricePerPlayer)})`)
                  : (playerFriendly
                      ? `Pista completa (${formatEuro(totalPrice)})`
                      : `Pago único (${formatEuro(totalPrice)})`)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#071220] text-slate-600 dark:text-slate-300 text-xs text-left flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
            <span>
              Las luces de la pista se encenderán automáticamente 5 minutos antes de tu hora.
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="w-full sm:flex-1 min-h-[44px] py-2.5 px-4 rounded-full bg-white dark:bg-[#071220] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-semibold text-xs border border-slate-200/80 dark:border-[#1A314D] transition cursor-pointer"
            >
              Hacer Otra Reserva
            </button>
            <button
              type="button"
              onClick={() => {
                setPublicPage('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:flex-1 min-h-[44px] py-2.5 px-4 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs transition cursor-pointer"
            >
              Volver al Inicio
            </button>
          </div>
        </div>
      ) : (
        <div className={playerFriendly ? 'space-y-5' : 'space-y-10'}>
          <div className={playerFriendly ? 'space-y-1' : 'max-w-2xl space-y-2'}>
            {!playerFriendly && (
              <div className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Sistema de Reservas Online · {showVenueUI && publicSelectedVenue ? publicSelectedVenue.shortName : currentTenant.shortName}
              </div>
            )}
            <h1
              className={
                playerFriendly
                  ? 'text-[24px] sm:text-[28px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight leading-tight'
                  : 'text-3xl sm:text-4xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight'
              }
            >
              {playerFriendly
                ? 'Reservar pista'
                : showVenueUI && publicSelectedVenue
                ? `Reserva tu Pista en ${publicSelectedVenue.shortName}`
                : `Reserva tu Pista en ${currentTenant.shortName}`}
            </h1>
            <p className={playerFriendly ? 'text-[13px] text-[#64748B] dark:text-slate-400' : 'text-sm text-slate-600 dark:text-slate-400 leading-relaxed'}>
              {playerFriendly
                ? 'Confirmación al momento y opción de pagar solo tu parte o la pista completa.'
                : 'Confirmación inmediata, código PIN de acceso y pago flexible individual o dividido.'}
            </p>
          </div>

          <form onSubmit={handleConfirmReservation} className={`grid grid-cols-1 lg:grid-cols-12 items-start ${playerFriendly ? 'gap-4 lg:gap-6' : 'gap-8'}`}>
            {/* Step 1, 2, 3 & 4 */}
            <div className={`lg:col-span-8 ${playerFriendly ? 'space-y-4' : 'space-y-6'}`}>
              {/* Date & Duration pickers */}
              <div className={`bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] ${playerFriendly ? 'p-4 sm:p-5 rounded-[20px] space-y-4' : 'p-6 rounded-2xl border-slate-200/80 space-y-5'}`}>
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                  <span>{playerFriendly ? '1. Fecha y duración' : '1. Selecciona Fecha y Duración'}</span>
                </h3>

                {playerFriendly ? (
                  <div className="space-y-4">
                    <PlayerDatePicker value={selectedDate} onChange={setSelectedDate} />

                    <div>
                      <span className="block text-xs text-[#64748B] dark:text-slate-400 mb-2 font-semibold">
                        Duración
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDuration(60)}
                          className={`min-h-[42px] py-2 px-3 text-xs font-bold rounded-full border transition cursor-pointer ${
                            duration === 60
                              ? 'bg-[var(--club-brand-dark)] dark:bg-white text-white dark:text-[#0B1A2D] border-[var(--club-brand-dark)] dark:border-white'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:bg-slate-200/70 dark:hover:bg-[#132A45]'
                          }`}
                        >
                          60 min
                        </button>
                        <button
                          type="button"
                          onClick={() => setDuration(90)}
                          className={`min-h-[42px] py-2 px-3 text-xs font-bold rounded-full border transition cursor-pointer ${
                            duration === 90
                              ? 'bg-[var(--club-brand-dark)] dark:bg-white text-white dark:text-[#0B1A2D] border-[var(--club-brand-dark)] dark:border-white'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:bg-slate-200/70 dark:hover:bg-[#132A45]'
                          }`}
                        >
                          90 min
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-semibold">
                        Día
                      </label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full min-h-[42px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3.5 py-2 text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] font-mono tabular-nums font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-semibold">
                        Duración
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDuration(60)}
                          className={`min-h-[42px] py-2 px-3 text-xs font-semibold rounded-full border transition cursor-pointer ${
                            duration === 60
                              ? 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)] border-[var(--club-primary)] dark:border-[var(--club-accent)]'
                              : 'bg-slate-50 dark:bg-[#071220] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45]'
                          }`}
                        >
                          60 Minutos
                        </button>
                        <button
                          type="button"
                          onClick={() => setDuration(90)}
                          className={`min-h-[42px] py-2 px-3 text-xs font-semibold rounded-full border transition cursor-pointer ${
                            duration === 90
                              ? 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)] border-[var(--club-primary)] dark:border-[var(--club-accent)]'
                              : 'bg-slate-50 dark:bg-[#071220] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45]'
                          }`}
                        >
                          90 Minutos
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Court Selector */}
              <div className={`bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] ${playerFriendly ? 'p-4 sm:p-5 rounded-[20px] space-y-3.5' : 'p-6 rounded-2xl border-slate-200/80 space-y-5'}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span>{playerFriendly ? '2. Elige pista' : '2. Elige Pista'}</span>
                  </h3>
                  <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                    {activeCourts.length} {activeCourts.length === 1 ? 'pista' : 'pistas'}
                  </span>
                </div>

                {showVenueUI && !playerFriendly && !hasMultiVenueFilter && (
                  <div
                    role="group"
                    aria-label="Filtrar pistas por sede"
                    className="flex flex-wrap items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setPublicVenueId('all')}
                      aria-pressed={publicVenueId === 'all'}
                      className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                        publicVenueId === 'all'
                          ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-transparent'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      Todas las sedes ({tenantCourts.length})
                    </button>
                    {concreteVenues.map((venue) => {
                      const count = tenantCourts.filter((c) => c.venueId === venue.id).length;
                      const active = publicVenueId === venue.id;
                      return (
                        <button
                          key={venue.id}
                          type="button"
                          onClick={() => setPublicVenueId(venue.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                            active
                              ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-transparent font-bold'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                          }`}
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {venue.shortName} ({count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeCourts.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                    {showVenueUI
                      ? 'No hay pistas disponibles en las sedes seleccionadas.'
                      : 'No hay pistas disponibles ahora mismo.'}
                  </p>
                ) : (
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${playerFriendly ? 'gap-2.5' : 'gap-3'}`}>
                    {activeCourts.map((court) => {
                      const isSelected = selectedCourt?.id === court.id;
                      const venueLabel = resolveCourtVenue(court.venueId).shortName;
                      const compactVenueLabel = venueLabel.replace(/^sede\s+/i, '').trim() || venueLabel;
                      return (
                        <button
                          key={court.id}
                          type="button"
                          onClick={() => {
                            if (onSelectCourt) {
                              onSelectCourt(court.id);
                              return;
                            }
                            setSelectedCourtId(court.id);
                          }}
                          className={`text-left border transition flex items-center justify-between gap-3 cursor-pointer ${
                            playerFriendly ? 'min-h-[60px] px-3.5 py-3 rounded-[16px]' : 'min-h-[68px] p-4 rounded-2xl'
                          } ${
                            isSelected
                              ? playerFriendly
                                ? 'bg-[var(--club-brand-dark)] dark:bg-[#132A45] border-[var(--club-brand-dark)] dark:border-white/60 text-white'
                                : 'bg-[var(--club-brand-dark)] dark:bg-[#132A45] border-[var(--club-brand-dark)] dark:border-[var(--club-accent)] text-white'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-700 dark:text-slate-300 hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className={`text-[13px] font-bold leading-snug ${playerFriendly ? '' : 'truncate'} ${isSelected ? 'text-white' : 'text-[#0B1A2D] dark:text-white'}`}>
                              {court.name}
                            </div>
                            {playerFriendly ? (
                              <div className={`text-[11px] mt-0.5 leading-snug ${isSelected ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'}`}>
                                <span>{court.surface}</span>
                                {showVenueUI && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="whitespace-nowrap">{compactVenueLabel}</span>
                                  </>
                                )}
                              </div>
                            ) : (
                              <>
                                <div className={`text-[11px] mt-0.5 truncate ${isSelected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                                  {court.surface}
                                </div>
                                {showVenueUI && (
                                  <div className={`text-[11px] mt-1 inline-flex items-center gap-1 font-medium ${isSelected ? 'text-[var(--club-emphasis-dark)]' : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'}`}>
                                    <MapPin className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{venueLabel}</span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            {(() => {
                              const courtPricing = computeCourtPricing(court, duration);
                              return (
                                <>
                                  <div className={`text-[13.5px] tabular-nums font-extrabold whitespace-nowrap ${playerFriendly ? '' : 'font-mono'} ${isSelected ? 'text-[var(--club-emphasis-dark)]' : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'}`}>
                                    {formatEuro(playerFriendly ? courtPricing.pricePerPlayer : courtPricing.totalPrice)}
                                  </div>
                                  <div className={`text-[10.5px] tabular-nums whitespace-nowrap ${playerFriendly ? '' : 'font-mono'} ${isSelected ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'}`}>
                                    {playerFriendly ? '/\u00A0jug.' : `${duration} min`}
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Time Slots Grid */}
              <div className={`bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] ${playerFriendly ? 'p-4 sm:p-5 rounded-[20px] space-y-3.5' : 'p-6 rounded-2xl border-slate-200/80 space-y-5'}`}>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span>
                      {playerFriendly ? '3. Elige hora' : '3. Horario Disponible'}{' '}
                      (<span className="font-mono tabular-nums">{formatDateDdMmYyyy(selectedDate)}</span>)
                    </span>
                  </h3>
                  {selectedCourt && (
                    <p className="text-xs text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>{selectedCourt.name}</span>
                      {showVenueUI && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-medium">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>{selectedCourtVenue.shortName}</span>
                          </span>
                        </>
                      )}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {timeSlots.map((slot) => {
                    const taken = isSlotTaken(slot);
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[42px] py-2.5 px-2 rounded-full text-xs font-mono tabular-nums font-bold text-center transition ${
                          taken
                            ? 'bg-slate-100 dark:bg-[#071220]/60 text-slate-400 dark:text-slate-600 line-through cursor-not-allowed border border-[#E5E7EB] dark:border-[#1A314D]'
                            : isSelected
                            ? playerFriendly
                              ? 'bg-[var(--club-brand-dark)] dark:bg-white text-white dark:text-[#0B1A2D] border border-[var(--club-brand-dark)] dark:border-white cursor-pointer'
                              : 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] font-bold border border-[var(--club-accent)] cursor-pointer'
                            : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] cursor-pointer'
                        }`}
                      >
                        {playerFriendly ? `${slot} h` : slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Split Payment & Participants */}
              <div className={`bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] ${playerFriendly ? 'p-4 sm:p-5 rounded-[20px] space-y-4' : 'p-6 rounded-2xl border-slate-200/80 space-y-5'}`}>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span>{playerFriendly ? '4. Pago y compañeros' : '4. Modalidad de Pago y Compañeros'}</span>
                  </h3>

                  <div className="flex items-center gap-2.5 text-xs shrink-0">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">
                      {playerFriendly ? 'Pagar solo mi parte' : 'Pago dividido'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSplitPayment(!isSplitPayment)}
                      aria-label={playerFriendly ? 'Activar o desactivar pagar solo mi parte' : 'Alternar pago dividido'}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        isSplitPayment
                          ? playerFriendly
                            ? 'bg-[var(--club-primary)] dark:bg-white'
                            : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)]'
                          : 'bg-slate-300 dark:bg-[#1A314D]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                          isSplitPayment
                            ? playerFriendly
                              ? 'translate-x-6 bg-white dark:bg-[#0B1A2D]'
                              : 'translate-x-6 bg-[var(--club-accent)] dark:bg-[var(--club-accent-ink)]'
                            : 'translate-x-1 bg-white'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {isSplitPayment ? (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {playerFriendly ? (
                        <>
                          Pagas ahora tu parte (<strong className={`text-[#0B1A2D] dark:text-white tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>{formatEuro(pricePerPlayer)}</strong>) y enviaremos un enlace de pago a tus compañeros.
                        </>
                      ) : (
                        <>
                          Pagarás ahora tu parte (<strong className={`text-[#0B1A2D] dark:text-white tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>{formatEuro(pricePerPlayer)}</strong>) y el sistema enviará un enlace de pago al resto de los jugadores.
                        </>
                      )}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1.5 font-semibold">Jugador 2</label>
                        <input
                          type="text"
                          value={player2}
                          onChange={(e) => setPlayer2(e.target.value)}
                          placeholder="diego.soto@email.es"
                          className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1.5 font-semibold">Jugador 3</label>
                        <input
                          type="text"
                          value={player3}
                          onChange={(e) => setPlayer3(e.target.value)}
                          placeholder="marcos.rey@email.es"
                          className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1.5 font-semibold">Jugador 4</label>
                        <input
                          type="text"
                          value={player4}
                          onChange={(e) => setPlayer4(e.target.value)}
                          placeholder="ivan.gomez@email.es"
                          className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] font-medium"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Pagas la pista completa ahora (<strong className={`text-[#0B1A2D] dark:text-white tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>{formatEuro(totalPrice)}</strong>).
                  </p>
                )}
              </div>
            </div>

            {/* Right Summary Sidebar */}
            <div className="lg:col-span-4">
              <div className={`sticky top-28 bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] ${playerFriendly ? 'rounded-[20px] p-4 sm:p-5 space-y-4' : 'rounded-2xl border-slate-200/80 p-6 space-y-5'}`}>
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white border-b border-[#E5E7EB] dark:border-[#1A314D] pb-3">
                  Resumen de Reserva
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Club</span>
                    <span className="font-semibold text-[#0B1A2D] dark:text-white text-right">{currentTenant.shortName}</span>
                  </div>
                  {showVenueUI && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Sede</span>
                      <span className="font-semibold text-[#0B1A2D] dark:text-white text-right">{selectedCourtVenue.shortName}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Pista</span>
                    <span className="font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] text-right">{selectedCourt?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Fecha</span>
                    <span className="text-[#0B1A2D] dark:text-white font-mono tabular-nums">{formatDateDdMmYyyy(selectedDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Hora</span>
                    <span className="text-[#0B1A2D] dark:text-white font-mono tabular-nums">{selectedSlot} h ({duration} min)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">
                      {playerFriendly ? 'Forma de pago' : 'Modo de pago'}
                    </span>
                    <span className="text-[#0B1A2D] dark:text-slate-200">
                      {isSplitPayment
                        ? (playerFriendly ? 'Entre 4 jugadores' : 'Dividido (4 partes)')
                        : (playerFriendly ? 'Pista completa' : 'Pago total')}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] flex justify-between items-baseline">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">A pagar hoy</div>
                    <div className={`text-[11px] text-slate-400 tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>
                      {isSplitPayment ? `Total pista: ${formatEuro(totalPrice)}` : 'Pista completa'}
                    </div>
                  </div>
                  <div className={`text-2xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums whitespace-nowrap ${playerFriendly ? '' : 'font-mono'}`}>
                    {formatEuro(isSplitPayment ? pricePerPlayer : totalPrice)}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3 px-4 rounded-full bg-[var(--club-accent)] border border-[var(--club-accent)] hover:brightness-95 font-bold text-[var(--club-accent-ink)] text-[14px] flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Confirmar y Reservar Pista</span>
                </button>

                <div className="text-[11px] text-center text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>
                    {playerFriendly
                      ? 'Recibirás al momento tu código para entrar a la pista.'
                      : 'Confirmación inmediata con código PIN de acceso.'}
                  </span>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
