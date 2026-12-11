import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, INITIAL_VENUES } from '../../context/AppContext';
import { Booking } from '../../types/database';
import { ReservationDrawer, ReservationDrawerData } from './ReservationDrawer';
import { BookingListItem } from './BookingListItem';
import {
  Calendar,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import { formatEuro, getTodayIso, isSameIsoDate } from '../../lib/format';
import {
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';

const GRID_START_HOUR = 8;
const GRID_START_MINUTE = 30;
const GRID_START_MINS = GRID_START_HOUR * 60 + GRID_START_MINUTE; // 08:30 = 510
const GRID_END_MINS = 23 * 60 + 30; // 23:30 = 1410
const SLOT_MINUTES = 30;
const SLOT_HEIGHT = 44; // px per 30-min slot (88px/h, 132px/90min)

const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let m = GRID_START_MINS; m < GRID_END_MINS; m += SLOT_MINUTES) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
  }
  return slots;
})();

const GRID_TOTAL_HEIGHT = TIME_SLOTS.length * SLOT_HEIGHT;

const parseTimeToMins = (isoOrHm?: string, fallbackMins = 18 * 60): number => {
  if (!isoOrHm) return fallbackMins;
  const hm = isoOrHm.includes('T') ? isoOrHm.split('T')[1].slice(0, 5) : isoOrHm.slice(0, 5);
  const [h, m] = hm.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return fallbackMins;
  return h * 60 + m;
};

const getVenueBadgeInfo = (venueId?: string) => {
  if (venueId === 'venue-san-mateo') return { name: 'Narón', dot: 'bg-emerald-500', accent: 'border-l-[#0B1A2D] dark:border-l-sky-400' };
  if (venueId === 'venue-coruna') return { name: 'A Coruña', dot: 'bg-sky-500', accent: 'border-l-sky-500' };
  if (venueId === 'venue-santiago') return { name: 'Santiago', dot: 'bg-amber-500', accent: 'border-l-amber-500' };
  if (venueId === 'venue-vigo') return { name: 'Vigo', dot: 'bg-teal-500', accent: 'border-l-teal-500' };
  return { name: 'Narón', dot: 'bg-slate-400', accent: 'border-l-slate-400' };
};

export const AdminAgenda: React.FC = () => {
  const {
    currentTenant,
    courts,
    bookings,
    customers,
    cancelBooking,
    currentUser,
    venues,
    selectedVenueId,
    setSelectedVenueId,
    isConsolidatedView,
    navigateToPlayerProfile,
    currentView,
    setAdminTab,
    setNewBookingDraft,
    agendaDate,
    setAgendaDate,
    setAgendaScrollY,
    t,
  } = useApp();

  const todayIso = getTodayIso();
  const currentDate = agendaDate || todayIso;
  const setCurrentDate = setAgendaDate;
  const [selectedDrawerData, setSelectedDrawerData] = useState<ReservationDrawerData | null>(null);
  const [isGridTransitioning, setIsGridTransitioning] = useState(false);
  const [nowMinutes, setNowMinutes] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  const dateInputRef = useRef<HTMLInputElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const hasAutoScrolledRef = useRef(false);

  const isViewingToday = isSameIsoDate(currentDate, todayIso);
  const isPastDate = currentDate < todayIso;

  // Live current-time clock tick (every 60s)
  useEffect(() => {
    const updateNow = () => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    };
    const timer = window.setInterval(updateNow, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Subtle non-jumping skeleton pulse on date or venue switch
  useEffect(() => {
    setIsGridTransitioning(true);
    const id = window.setTimeout(() => setIsGridTransitioning(false), 120);
    return () => window.clearTimeout(id);
  }, [currentDate, selectedVenueId]);

  const scrollToCurrentTime = (behavior: ScrollBehavior = 'auto') => {
    const container = gridScrollRef.current;
    if (!container) return;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const targetMins = Math.max(GRID_START_MINS, Math.min(GRID_END_MINS - 180, mins - 90));
    const offsetTop = ((targetMins - GRID_START_MINS) / SLOT_MINUTES) * SLOT_HEIGHT;
    container.scrollTo({ top: Math.max(0, offsetTop), behavior });
  };

  useEffect(() => {
    if (!hasAutoScrolledRef.current && isViewingToday) {
      hasAutoScrolledRef.current = true;
      requestAnimationFrame(() => scrollToCurrentTime('auto'));
    }
  }, [isViewingToday]);

  // Sync with browser URL deep links (/club/:slug/gestion/reservas/:id)
  useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window === 'undefined') return;
      const path = window.location.pathname;
      if (path.includes('/reservas/todas') || path.includes('/todas-las-reservas')) {
        setAdminTab('all_bookings');
        return;
      }
      const match = path.match(/\/(?:admin|gestion)\/reservas\/([^/]+)$/);
      if (match && match[1] && match[1] !== 'todas' && match[1] !== 'nueva') {
        const found = bookings.find((b) => b.id === match[1]);
        if (found) {
          setSelectedDrawerData(convertBookingToDrawer(found));
        }
      }
    };

    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, [bookings]);

  const stepDate = (days: number) => {
    const parts = currentDate.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dt = String(d.getDate()).padStart(2, '0');
    setCurrentDate(`${y}-${m}-${dt}`);
  };

  const formattedDateLabel = useMemo(() => {
    try {
      const parts = currentDate.split('-').map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      const weekday = d.toLocaleDateString('es-ES', { weekday: 'short' });
      const month = d.toLocaleDateString('es-ES', { month: 'short' });
      const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1).replace('.', '');
      const capMonth = month.charAt(0).toUpperCase() + month.slice(1).replace('.', '');
      if (isViewingToday) {
        return `Hoy, ${d.getDate()} ${capMonth}`;
      }
      return `${capWeekday}, ${d.getDate()} ${capMonth}`;
    } catch {
      return currentDate;
    }
  }, [currentDate, isViewingToday]);

  const formattedDayTitleLabel = useMemo(() => {
    try {
      const parts = currentDate.split('-').map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      const weekday = d.toLocaleDateString('es-ES', { weekday: 'short' });
      const month = d.toLocaleDateString('es-ES', { month: 'short' });
      const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1).replace('.', '');
      const capMonth = month.charAt(0).toUpperCase() + month.slice(1).replace('.', '');
      return `${capWeekday}, ${d.getDate()} ${capMonth}`;
    } catch {
      return currentDate;
    }
  }, [currentDate]);

  const availableVenues = useMemo(() => {
    return venues && venues.length > 1 ? venues : INITIAL_VENUES;
  }, [venues]);

  const displayedCourts = useMemo(() => {
    const ordered = [...courts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (selectedVenueId === 'all') return ordered;
    return ordered.filter(
      (c) => c.venueId === selectedVenueId || (!c.venueId && selectedVenueId === 'venue-san-mateo')
    );
  }, [courts, selectedVenueId]);

  const dayBookings = useMemo(() => {
    return bookings
      .filter((b) => {
        if (b.status === 'canceled') return false;
        const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
        if (bDate !== currentDate) return false;
        if (selectedVenueId !== 'all') {
          const court = courts.find((c) => c.id === b.courtId);
          const venue = b.venueId || court?.venueId || 'venue-san-mateo';
          if (venue !== selectedVenueId) return false;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [bookings, currentDate, selectedVenueId, courts]);

  const bookingsByCourt = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const b of dayBookings) {
      const list = map.get(b.courtId) || [];
      list.push(b);
      map.set(b.courtId, list);
    }
    return map;
  }, [dayBookings]);

  const convertBookingToDrawer = (b: Booking): ReservationDrawerData => {
    const timeSlot = `${b.startTime.split('T')[1]?.slice(0, 5) || ''} - ${b.endTime?.split('T')[1]?.slice(0, 5) || ''}`;
    const bookingState = resolveBookingStatus(b);
    const paymentState = resolvePaymentStatus(b);

    const court = courts.find((c) => c.id === b.courtId);
    const resolvedVenueId = b.venueId || court?.venueId || 'venue-san-mateo';
    const venueObj = availableVenues.find((v) => v.id === resolvedVenueId);
    const customer = customers.find(
      (c) => c.id === b.creatorId || c.name.toLowerCase() === b.creatorName.toLowerCase()
    );

    return {
      id: b.id,
      venueId: resolvedVenueId,
      venueName: b.venueName || venueObj?.name,
      venueShortName: b.venueShortName || venueObj?.shortName,
      courtId: b.courtId,
      courtName: cleanCourtDisplayName(b.courtName || court?.name),
      courtType: court?.courtType || 'Indoor Cristal Pro',
      startTime: b.startTime,
      endTime: b.endTime,
      timeSlot,
      creatorName: b.creatorName,
      creatorPhone: customer?.phone || '+34 611 22 33 44',
      creatorMemberNum: customer?.isMember ? `Socio #${customer.memberNum}` : 'Cliente',
      totalPrice: b.totalPrice,
      paymentStatus: b.paymentStatus,
      bookingStatusCode: b.status,
      status: bookingState.label,
      accessPin: b.accessPin || court?.accessPin || '4821#',
      lightsStatus: court?.isLightOn ? 'on' : 'auto',
      category: b.category || (b.isSplitPayment ? 'match' : 'private'),
      title:
        b.title ||
        (b.category === 'academy'
          ? 'Clase de Escuela'
          : b.isSplitPayment
          ? 'Pádel Abierto'
          : `Reserva ${cleanCourtDisplayName(b.courtName || court?.name)}`),
      sport: 'Pádel Indoor WPT',
      mode: b.mode || 'friendly',
      gender: b.gender || 'mixed',
      matchScore: b.matchScore,
      participants: b.participants?.map((p) => {
        const pCust = customers.find((c) => c.name.toLowerCase() === p.name.toLowerCase());
        return {
          name: p.name,
          level: p.level ?? pCust?.level ?? 4.0,
          paid: p.paid,
          amount: p.amount,
          paymentMethod: p.paid ? 'Online / Monedero' : 'Pendiente de cobro',
          statusText: p.paid ? 'Pagado' : paymentState.label,
        };
      }),
      notes: b.notes,
    };
  };

  const handleOpenBooking = (b: Booking) => {
    setSelectedDrawerData(convertBookingToDrawer(b));
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath(`/gestion/reservas/${b.id}`, currentTenant.slug)
      );
    }
  };

  const handleCloseBooking = () => {
    setSelectedDrawerData(null);
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath('/gestion/reservas', currentTenant.slug)
      );
    }
  };

  const handleNewBooking = (courtId?: string, time?: string) => {
    if (typeof window !== 'undefined') {
      setAgendaScrollY(window.scrollY || 0);
    }
    const targetCourt = courtId ? courts.find((c) => c.id === courtId) : undefined;
    if (setNewBookingDraft) {
      setNewBookingDraft({
        courtId,
        time,
        date: isPastDate ? todayIso : currentDate,
        venueId: targetCourt?.venueId || (selectedVenueId !== 'all' ? selectedVenueId : 'venue-san-mateo'),
      });
    }
    setAdminTab('new_booking');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath('/gestion/reservas/nueva', currentTenant.slug)
      );
    }
  };

  const handleOpenAllBookings = () => {
    if (typeof window !== 'undefined') {
      setAgendaScrollY(window.scrollY || 0);
      window.history.pushState(
        {},
        '',
        buildClubAdminPath('/gestion/reservas/todas', currentTenant.slug)
      );
    }
    setAdminTab('all_bookings');
  };

  const isPlayerRole =
    currentView === 'player' ||
    currentUser.role === 'PLAYER' ||
    currentUser.role === 'PROFESSIONAL_PLAYER';

  const showLiveLine = isViewingToday && nowMinutes >= GRID_START_MINS && nowMinutes <= GRID_END_MINS;
  const liveLineTop = ((nowMinutes - GRID_START_MINS) / SLOT_MINUTES) * SLOT_HEIGHT;

  const isSlotPast = (slotHm: string) => {
    if (isPastDate) return true;
    if (!isViewingToday) return false;
    const slotMins = parseTimeToMins(slotHm, 0);
    return slotMins + SLOT_MINUTES <= nowMinutes;
  };

  const previewBookings = dayBookings.slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto pb-8 space-y-6 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* 1. CABECERA ESTÁNDAR + BOTÓN PRIMARIO + */}
      <AdminSectionHeader
        title={t('agenda.title', 'Reservas')}
        rightSlot={
          <button
            type="button"
            onClick={() => handleNewBooking()}
            className="w-11 h-11 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Nueva reserva"
            aria-label="Nueva reserva"
          >
            <Plus className="w-[22px] h-[22px] stroke-[2.5]" />
          </button>
        }
      />

      {/* 2. SELECTOR DE FECHA LIMPIO */}
      <div className="flex items-center justify-between bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-2xl px-2 py-1.5 min-h-[48px]">
        <button
          type="button"
          onClick={() => stepDate(-1)}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] active:scale-95 transition cursor-pointer shrink-0"
          title="Día anterior"
          aria-label="Día anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex items-center justify-center gap-2 text-[14px] font-bold text-[#0B1A2D] dark:text-white cursor-pointer select-none px-2 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-[#132A45]/60">
            <Calendar className="w-4 h-4 text-[#8B5CF6] shrink-0" />
            <span className="truncate whitespace-nowrap">{formattedDateLabel}</span>
            <input
              ref={dateInputRef}
              type="date"
              value={currentDate}
              onChange={(e) => {
                if (e.target.value) setCurrentDate(e.target.value);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              aria-label="Seleccionar fecha"
            />
          </div>

          {!isViewingToday ? (
            <button
              type="button"
              onClick={() => {
                setCurrentDate(todayIso);
                requestAnimationFrame(() => scrollToCurrentTime('smooth'));
              }}
              className="min-h-[32px] px-2.5 rounded-lg bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[12px] font-bold transition cursor-pointer active:scale-95 shrink-0"
            >
              Hoy
            </button>
          ) : (
            <button
              type="button"
              onClick={() => scrollToCurrentTime('smooth')}
              className="min-h-[32px] px-2 rounded-lg text-[12px] font-semibold text-[#8B5CF6] dark:text-[#C4B5FD] hover:bg-[#EDE9FE]/60 dark:hover:bg-[#8B5CF6]/15 inline-flex items-center gap-1 transition cursor-pointer shrink-0"
              title="Ir a la hora actual"
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ahora</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => stepDate(1)}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] active:scale-95 transition cursor-pointer shrink-0"
          title="Día siguiente"
          aria-label="Día siguiente"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* 3. CUADRANTE HORARIO UNIFORME */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Cuadrante de Pistas
          </h2>
          <span className="text-[12.5px] text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            {displayedCourts.length} {displayedCourts.length === 1 ? 'pista' : 'pistas'} · desliza →
          </span>
        </div>

        {/* Filtro rápido por sede si está en vista consolidada ("Todas las sedes") */}
        {isConsolidatedView && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {availableVenues.map((v) => {
              const count =
                v.id === 'all'
                  ? courts.length
                  : courts.filter((c) => c.venueId === v.id).length;
              const isSelected = selectedVenueId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVenueId(v.id)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer border ${
                    isSelected
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-slate-200 dark:border-[#1A314D] hover:border-[#0B1A2D]/40'
                  }`}
                >
                  {v.id === 'all' ? `Todas · ${count}` : `${cleanVenueShortName(v.shortName, v.id)} · ${count}`}
                </button>
              );
            })}
          </div>
        )}

        <div className="bg-white dark:bg-[#0E2239] rounded-2xl border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
          <div
            ref={gridScrollRef}
            className="overflow-auto max-h-[540px] sm:max-h-[620px] snap-x snap-mandatory scroll-pl-[60px] sm:scroll-pl-[72px] select-none"
          >
            <div className="relative inline-flex flex-col min-w-full">
              {/* Cabecera Sticky de Pistas: formato único en todas las columnas */}
              <div className="sticky top-0 z-30 flex bg-white dark:bg-[#0E2239] border-b border-slate-200/80 dark:border-[#1A314D]">
                <div className="sticky left-0 z-40 w-[60px] sm:w-[72px] shrink-0 bg-white dark:bg-[#0E2239] border-r border-slate-100 dark:border-[#1A314D] px-2 py-3 flex items-center justify-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                    Hora
                  </span>
                </div>

                {displayedCourts.map((court, idx) => {
                  const venueInfo = getVenueBadgeInfo(court.venueId);
                  const shortCourt = cleanCourtDisplayName(court.name);
                  const prevCourt = idx > 0 ? displayedCourts[idx - 1] : null;
                  const startsNewVenue = Boolean(
                    isConsolidatedView && prevCourt && prevCourt.venueId !== court.venueId
                  );

                  return (
                    <div
                      key={court.id}
                      className={`w-[146px] sm:w-[172px] shrink-0 snap-start px-3 py-2.5 border-r border-slate-100 dark:border-[#1A314D]/70 last:border-r-0 flex flex-col justify-center gap-0.5 ${
                        startsNewVenue ? 'border-l-2 border-l-[#0B1A2D]/25 dark:border-l-white/25' : ''
                      }`}
                    >
                      <span
                        className="text-[13px] font-bold text-[#0B1A2D] dark:text-white leading-snug truncate"
                        title={`${shortCourt} · ${venueInfo.name}`}
                      >
                        {shortCourt}
                      </span>
                      <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 min-w-0">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${venueInfo.dot}`} />
                        <span className="truncate">{venueInfo.name}</span>
                        <span className="font-mono tabular-nums shrink-0">
                          · {formatEuro(court.hourlyRate)}/h
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cuerpo del Grid con Filas de 30 Minutos y Bloques Continuos */}
              <div className="relative flex" style={{ height: `${GRID_TOTAL_HEIGHT}px` }}>
                {/* Columna Sticky de Horas */}
                <div className="sticky left-0 z-20 w-[60px] sm:w-[72px] shrink-0 bg-white dark:bg-[#0E2239] border-r border-slate-100 dark:border-[#1A314D] relative">
                  {TIME_SLOTS.map((slot) => {
                    const isFullHour = slot.endsWith(':00');
                    return (
                      <div
                        key={slot}
                        style={{ height: `${SLOT_HEIGHT}px` }}
                        className="border-b border-slate-100/80 dark:border-[#1A314D]/50 px-1.5 flex items-start pt-1 justify-center"
                      >
                        <span
                          className={`font-mono tabular-nums text-[11px] ${
                            isFullHour
                              ? 'font-bold text-[#0B1A2D] dark:text-slate-200'
                              : 'font-medium text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {slot}
                        </span>
                      </div>
                    );
                  })}

                  {showLiveLine && (
                    <div
                      className="absolute left-0 right-0 z-30 pointer-events-none flex items-center"
                      style={{ top: `${liveLineTop}px` }}
                    >
                      <span className="ml-auto mr-0.5 px-1 py-0.5 rounded bg-[#8B5CF6] text-white text-[10px] font-mono font-bold tabular-nums leading-none">
                        {`${String(Math.floor(nowMinutes / 60)).padStart(2, '0')}:${String(nowMinutes % 60).padStart(2, '0')}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Columnas por Pista */}
                {displayedCourts.map((court, idx) => {
                  const courtBookings = bookingsByCourt.get(court.id) || [];
                  const venueInfo = getVenueBadgeInfo(court.venueId);
                  const prevCourt = idx > 0 ? displayedCourts[idx - 1] : null;
                  const startsNewVenue = Boolean(
                    isConsolidatedView && prevCourt && prevCourt.venueId !== court.venueId
                  );

                  return (
                    <div
                      key={court.id}
                      className={`relative w-[146px] sm:w-[172px] shrink-0 snap-start border-r border-slate-100 dark:border-[#1A314D]/70 last:border-r-0 ${
                        startsNewVenue ? 'border-l-2 border-l-[#0B1A2D]/25 dark:border-l-white/25' : ''
                      }`}
                    >
                      {/* Franjas vacías cada 30 min: solo "+" en futuras, bloqueadas en pasadas */}
                      {TIME_SLOTS.map((slot) => {
                        const slotDisabled = isSlotPast(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={slotDisabled}
                            onClick={() => {
                              if (!slotDisabled) handleNewBooking(court.id, slot);
                            }}
                            style={{ height: `${SLOT_HEIGHT}px` }}
                            className={`w-full flex items-center justify-center border-b transition-colors ${
                              slot.endsWith(':00')
                                ? 'border-slate-200/70 dark:border-[#1A314D]/80'
                                : 'border-slate-100/70 dark:border-[#1A314D]/40'
                            } ${
                              slotDisabled
                                ? 'bg-slate-50/75 dark:bg-[#081526]/70 cursor-not-allowed opacity-55'
                                : 'cursor-pointer group hover:bg-slate-50 dark:hover:bg-[#132A45]/40'
                            }`}
                            aria-label={
                              slotDisabled
                                ? `${cleanCourtDisplayName(court.name)} a las ${slot} (franja pasada)`
                                : `Reservar ${cleanCourtDisplayName(court.name)} a las ${slot}`
                            }
                          >
                            {!slotDisabled && (
                              <span className="text-[14px] font-semibold text-slate-300 dark:text-slate-600 group-hover:text-[#0B1A2D] dark:group-hover:text-white transition-colors select-none">
                                +
                              </span>
                            )}
                          </button>
                        );
                      })}

                      {/* Skeleton suave sin salto al cambiar día/sede */}
                      {isGridTransitioning ? (
                        <div className="absolute inset-1.5 pointer-events-none space-y-6 p-1 motion-reduce:hidden">
                          <div className="h-24 rounded-xl bg-slate-100/80 dark:bg-[#132A45]/60 animate-pulse" />
                          <div className="h-28 rounded-xl bg-slate-100/60 dark:bg-[#132A45]/40 animate-pulse mt-16" />
                        </div>
                      ) : (
                        /* 1 reserva = 1 bloque continuo sin PIN */
                        courtBookings.map((booking) => {
                          const startM = Math.max(GRID_START_MINS, parseTimeToMins(booking.startTime, 18 * 60));
                          const rawEndM = parseTimeToMins(booking.endTime, startM + 90);
                          const endM = Math.min(GRID_END_MINS, Math.max(startM + 30, rawEndM));
                          const topPx = ((startM - GRID_START_MINS) / SLOT_MINUTES) * SLOT_HEIGHT + 2;
                          const heightPx = Math.max(
                            SLOT_HEIGHT - 4,
                            ((endM - startM) / SLOT_MINUTES) * SLOT_HEIGHT - 4
                          );
                          const startHm = booking.startTime.split('T')[1]?.slice(0, 5) || '';
                          const endHm = booking.endTime?.split('T')[1]?.slice(0, 5) || '';
                          const bookingState = resolveBookingStatus(booking, Date.now());
                          const paymentState = resolvePaymentStatus(booking);
                          const isFinished = bookingState.code === 'completed';
                          const nameParts = booking.creatorName.split(' ');
                          const shortPlayer = `${nameParts[0]}${nameParts[1] ? ` ${nameParts[1][0]}.` : ''}`;

                          return (
                            <button
                              key={booking.id}
                              type="button"
                              onClick={() => handleOpenBooking(booking)}
                              style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                              className={`absolute left-1 right-1 z-10 rounded-xl px-2.5 py-2 text-left flex flex-col justify-between border border-slate-200/90 dark:border-[#1A314D] border-l-4 ${venueInfo.accent} ${
                                isFinished
                                  ? 'bg-slate-50/95 dark:bg-[#09182B]/90 opacity-85'
                                  : 'bg-white dark:bg-[#102642] shadow-2xs hover:border-[#0B1A2D]/40 dark:hover:border-white/30'
                              } transition cursor-pointer overflow-hidden active:scale-[0.98]`}
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[12px] font-bold text-[#0B1A2D] dark:text-white truncate">
                                    {shortPlayer}
                                  </span>
                                  <span
                                    className={`w-2 h-2 rounded-full shrink-0 ${paymentState.dotClass}`}
                                    title={paymentState.label}
                                  />
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                                  {startHm}–{endHm}
                                </div>
                                {heightPx >= 110 && booking.title && (
                                  <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate pt-0.5">
                                    {booking.title}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100 dark:border-[#1A314D]/70 text-[11px] font-mono tabular-nums">
                                <span className="font-bold text-[#0B1A2D] dark:text-white">
                                  {isPlayerRole
                                    ? formatEuro(booking.participants?.[0]?.amount ?? booking.totalPrice / 4)
                                    : formatEuro(booking.totalPrice)}
                                </span>
                                <span className="text-[10.5px] font-sans font-semibold text-slate-500 dark:text-slate-400 truncate">
                                  {bookingState.label}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  );
                })}

                {/* Línea Violeta de Hora Actual cuando se visualiza HOY */}
                {showLiveLine && (
                  <div
                    className="absolute left-[60px] sm:left-[72px] right-0 z-20 pointer-events-none border-t-2 border-[#8B5CF6]"
                    style={{ top: `${liveLineTop}px` }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Leyenda compacta y legible de estado de reserva y cobro */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[12px] text-[#64748B] dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Pagado</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Pendiente / Pago parcial</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-500" />
            <span>En curso</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Finalizada</span>
          </span>
        </div>
      </section>

      {/* 4. BLOQUE "RESERVAS DEL DÍA" (MÁX. 4 TARJETAS COMPACTAS + ENLACE A TODAS) */}
      <section className="pt-2 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/70 dark:border-[#1A314D] pb-2.5">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight whitespace-nowrap shrink-0">
              Reservas del Día
            </h2>
            <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400 truncate whitespace-nowrap">
              · {formattedDayTitleLabel} ({dayBookings.length})
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenAllBookings}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200 hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Todas las reservas</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {isGridTransitioning ? (
          <div className="space-y-2.5 motion-reduce:hidden">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-20 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] animate-pulse"
              />
            ))}
          </div>
        ) : dayBookings.length === 0 ? (
          <div className="py-10 px-6 text-center bg-white dark:bg-[#0E2239] rounded-2xl border border-slate-200/80 dark:border-[#1A314D] space-y-3">
            <Calendar className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500" />
            <div className="space-y-1">
              <p className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                No hay reservas para este día
              </p>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                Todas las pistas están disponibles en esta fecha y sede.
              </p>
            </div>
            {!isPastDate && (
              <button
                type="button"
                onClick={() => handleNewBooking()}
                className="min-h-[44px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-[13px] inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Crear reserva</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {previewBookings.map((b) => (
              <BookingListItem
                key={b.id}
                booking={convertBookingToDrawer(b)}
                variant="compact"
                onClick={() => handleOpenBooking(b)}
              />
            ))}

            <button
              type="button"
              onClick={handleOpenAllBookings}
              className="w-full min-h-[46px] rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] hover:border-[#0B1A2D]/40 dark:hover:border-white/30 text-[13.5px] font-bold text-[#0B1A2D] dark:text-white flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99]"
            >
              <span>Ver todas las reservas ({dayBookings.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* DRAWER OPERATIVO DE DETALLE DE RESERVA */}
      <ReservationDrawer
        isOpen={!!selectedDrawerData}
        reservation={selectedDrawerData}
        onClose={handleCloseBooking}
        onCancelReservation={(id) => {
          cancelBooking(id);
          handleCloseBooking();
        }}
        onOpenPlayerProfile={(playerName) => {
          handleCloseBooking();
          navigateToPlayerProfile(playerName, 'agenda');
        }}
      />
    </div>
  );
};

export default AdminAgenda;
