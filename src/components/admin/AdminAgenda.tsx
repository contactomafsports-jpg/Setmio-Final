import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, INITIAL_VENUES } from '../../context/AppContext';
import { Booking, Court, OpenMatch } from '../../types/database';
import { ReservationDrawerData } from './ReservationDrawer';
import { BookingListItem } from './BookingListItem';
import { SetmioMediaSlot } from './SetmioMediaSlot';
import {
  Calendar,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  ArrowRight,
  Check,
  X,
  Info,
  Zap,
  MapPin,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  AdminHorizontalScroll,
  AdminTaskSheet,
} from './AdminUI';
import { getTodayIso, isSameIsoDate } from '../../lib/format';
import {
  adminT,
  formatAdminCurrency,
  formatAdminMonthShort,
  formatAdminNumber,
  formatAdminPercent,
  formatAdminTime,
  formatAdminWeekdayShort,
} from '../../lib/adminI18n';
import {
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';
import {
  buildLocalEndHm,
  classifyAgendaDayBooking,
  extractBookingDateIso,
  extractBookingTimeHm,
  getAdminMemberRoleLabel,
  isOpenMatchLiveAt,
} from '../../lib/demoMetrics';

const GRID_START_HOUR = 8;
const GRID_START_MINUTE = 30;
const GRID_START_MINS = GRID_START_HOUR * 60 + GRID_START_MINUTE; // 08:30 = 510
const GRID_END_MINS = 23 * 60 + 30; // 23:30 = 1410
const GRID_TOTAL_MINS = GRID_END_MINS - GRID_START_MINS;
const SLOT_MINUTES = 30;
const SLOT_HEIGHT = 44; // px per 30-min slot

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
  if (venueId === 'venue-san-mateo')
    return { name: 'Narón', dot: 'bg-[#B7F229]', accent: 'border-l-[#0B1A2D] dark:border-l-[#B7F229]' };
  if (venueId === 'venue-coruna')
    return { name: 'A Coruña', dot: 'bg-[#8B5CF6]', accent: 'border-l-[#8B5CF6]' };
  if (venueId === 'venue-santiago')
    return { name: 'Santiago', dot: 'bg-[#0B1A2D] dark:bg-white', accent: 'border-l-[#0B1A2D] dark:border-l-white' };
  if (venueId === 'venue-vigo')
    return { name: 'Vigo', dot: 'bg-[#64748B]', accent: 'border-l-[#64748B]' };
  return { name: 'Narón', dot: 'bg-[#64748B]', accent: 'border-l-[#64748B]' };
};

const getShortSurfaceLabel = (courtType?: string, lang?: string) => {
  const raw = (courtType || 'Indoor').toLowerCase();
  if (raw.includes('outdoor')) return adminT(lang, 'agenda.surface.outdoor');
  if (raw.includes('panor')) return adminT(lang, 'agenda.surface.panoramic');
  return adminT(lang, 'agenda.surface.indoor');
};

export const AdminAgenda: React.FC = () => {
  const {
    currentTenant,
    courts,
    bookings,
    openMatches,
    customers,
    currentUser,
    getAccessibleVenues,
    isMultiVenue,
    selectedVenueId,
    isConsolidatedView,
    currentView,
    adminTab,
    setAdminTab,
    openBookingDetail,
    openMatchDetail,
    openNewBookingSheet,
    agendaDate,
    setAgendaDate,
    setAgendaScrollY,
    adminLanguage,
  } = useApp();
  const currency = currentTenant?.currency || 'EUR';
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';

  const todayIso = getTodayIso();
  const currentDate = agendaDate || todayIso;
  const setCurrentDate = setAgendaDate;
  const [isGridTransitioning, setIsGridTransitioning] = useState(false);
  const [selectedCourtInfo, setSelectedCourtInfo] = useState<Court | null>(null);
  const [agendaStatusFilter, setAgendaStatusFilter] = useState<
    'all' | 'confirmed' | 'pending' | 'completed'
  >(() => {
    try {
      const saved = sessionStorage.getItem('setmio_agenda_status_filter_v1');
      if (saved === 'all' || saved === 'confirmed' || saved === 'pending' || saved === 'completed') {
        return saved;
      }
    } catch {
      // ignore storage error
    }
    return 'all';
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('setmio_agenda_status_filter_v1', agendaStatusFilter);
    } catch {
      // ignore storage error
    }
  }, [agendaStatusFilter]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const nowMinutes = useMemo(() => {
    const now = new Date(nowMs);
    return now.getHours() * 60 + now.getMinutes();
  }, [nowMs]);

  const dateInputRef = useRef<HTMLInputElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);

  const isViewingToday = isSameIsoDate(currentDate, todayIso);
  const isPastDate = currentDate < todayIso;

  useEffect(() => {
    const updateNow = () => {
      setNowMs(Date.now());
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') updateNow();
    };
    const timer = window.setInterval(updateNow, 30_000);
    window.addEventListener('focus', updateNow);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', updateNow);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const isFirstGridEffectRef = useRef(true);
  useEffect(() => {
    if (isFirstGridEffectRef.current) {
      isFirstGridEffectRef.current = false;
      return;
    }
    setIsGridTransitioning(true);
    const id = window.setTimeout(() => setIsGridTransitioning(false), 120);
    return () => window.clearTimeout(id);
  }, [currentDate, selectedVenueId]);

  useEffect(() => {
    if (!selectedCourtInfo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCourtInfo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCourtInfo]);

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
    if (!isViewingToday) return;
    const rafId = requestAnimationFrame(() => scrollToCurrentTime('auto'));
    const timerId = window.setTimeout(() => scrollToCurrentTime('auto'), 140);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [isViewingToday, adminTab, selectedVenueId]);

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
      const capWeekday = formatAdminWeekdayShort(adminLanguage, d);
      const cleanMonth = formatAdminMonthShort(adminLanguage, d);
      if (isViewingToday) {
        return `${adminT(adminLanguage, 'agenda.today')}, ${d.getDate()} ${cleanMonth}`;
      }
      return `${capWeekday}, ${d.getDate()} ${cleanMonth}`;
    } catch {
      return currentDate;
    }
  }, [currentDate, isViewingToday, adminLanguage]);

  const formattedDayTitleLabel = useMemo(() => {
    try {
      const parts = currentDate.split('-').map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      const capWeekday = formatAdminWeekdayShort(adminLanguage, d);
      const cleanMonth = formatAdminMonthShort(adminLanguage, d);
      return `${capWeekday}, ${d.getDate()} ${cleanMonth}`;
    } catch {
      return currentDate;
    }
  }, [currentDate, adminLanguage]);

  const availableVenues = useMemo(() => {
    const accessible = getAccessibleVenues();
    return accessible && accessible.length > 0 ? accessible : INITIAL_VENUES;
  }, [getAccessibleVenues]);

  const concreteVenues = useMemo(
    () => availableVenues.filter((v) => v.id !== 'all'),
    [availableVenues]
  );

  const showAllAgendaVenues =
    Boolean(isMultiVenue) &&
    concreteVenues.length > 1 &&
    (isConsolidatedView || selectedVenueId === 'all');

  const effectiveAgendaVenueId = useMemo(() => {
    if (selectedVenueId && selectedVenueId !== 'all') return selectedVenueId;
    return concreteVenues[0]?.id || 'venue-san-mateo';
  }, [selectedVenueId, concreteVenues]);

  const shouldFilterByAgendaVenue = isReception || (concreteVenues.length > 1 && !showAllAgendaVenues);

  const displayedCourts = useMemo(() => {
    const venueOrderMap = new Map(concreteVenues.map((v, idx) => [v.id, idx]));
    const ordered = [...courts].sort((a, b) => {
      if (!shouldFilterByAgendaVenue) {
        const va = venueOrderMap.get(a.venueId || 'venue-san-mateo') ?? 99;
        const vb = venueOrderMap.get(b.venueId || 'venue-san-mateo') ?? 99;
        if (va !== vb) return va - vb;
      }
      return (a.displayOrder || 0) - (b.displayOrder || 0);
    });
    if (!shouldFilterByAgendaVenue) return ordered;
    return ordered.filter(
      (c) => c.venueId === effectiveAgendaVenueId || (!c.venueId && effectiveAgendaVenueId === 'venue-san-mateo')
    );
  }, [courts, concreteVenues, shouldFilterByAgendaVenue, effectiveAgendaVenueId]);

  const dayBookings = useMemo(() => {
    return bookings
      .filter((b) => {
        if (b.status === 'canceled') return false;
        const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
        if (bDate !== currentDate) return false;
        if (shouldFilterByAgendaVenue) {
          const court = courts.find((c) => c.id === b.courtId);
          const venue = b.venueId || court?.venueId || 'venue-san-mateo';
          if (venue !== effectiveAgendaVenueId) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          a.startTime.localeCompare(b.startTime) ||
          (a.courtName || '').localeCompare(b.courtName || '') ||
          a.id.localeCompare(b.id)
      );
  }, [bookings, currentDate, shouldFilterByAgendaVenue, effectiveAgendaVenueId, courts]);

  const bookingsByCourt = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const b of dayBookings) {
      const list = map.get(b.courtId) || [];
      list.push(b);
      map.set(b.courtId, list);
    }
    return map;
  }, [dayBookings]);

  const dayOpenMatches = useMemo(() => {
    return openMatches
      .filter((m) => {
        if (m.status === 'canceled') return false;
        const mDate = extractBookingDateIso(m.startTime);
        if (mDate !== currentDate) return false;
        if (shouldFilterByAgendaVenue) {
          const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
          const venue = m.venueId || court?.venueId || 'venue-san-mateo';
          if (venue !== effectiveAgendaVenueId) return false;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [openMatches, currentDate, shouldFilterByAgendaVenue, effectiveAgendaVenueId, courts]);

  const openMatchesByCourt = useMemo(() => {
    const map = new Map<string, OpenMatch[]>();
    for (const m of dayOpenMatches) {
      const matchedCourt =
        courts.find((c) => c.id === m.courtId) ||
        courts.find((c) => c.name === m.courtName && (!m.venueId || c.venueId === m.venueId));
      const targetCourtId = matchedCourt?.id || m.courtId;
      if (!targetCourtId) continue;
      const list = map.get(targetCourtId) || [];
      list.push(m);
      map.set(targetCourtId, list);
    }
    return map;
  }, [dayOpenMatches, courts]);

  const convertBookingToDrawer = (b: Booking): ReservationDrawerData => {
    const timeSlot = `${b.startTime.split('T')[1]?.slice(0, 5) || ''} - ${b.endTime?.split('T')[1]?.slice(0, 5) || ''}`;
    const bookingState = resolveBookingStatus(b, nowMs, adminLanguage);
    const paymentState = resolvePaymentStatus(b, adminLanguage);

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
      courtName: cleanCourtDisplayName(b.courtName || court?.name, adminLanguage),
      courtType: court?.courtType || 'Indoor Cristal Pro',
      startTime: b.startTime,
      endTime: b.endTime,
      timeSlot,
      creatorName: b.creatorName,
      creatorPhone: customer?.phone || '+34 611 22 33 44',
      creatorMemberNum: customer?.isMember
        ? `${getAdminMemberRoleLabel(b.creatorName, adminLanguage)} #${customer.memberNum}`
        : adminT(adminLanguage, 'dialog.client'),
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
          ? adminT(adminLanguage, 'dialog.category.academy')
          : b.isSplitPayment
          ? adminT(adminLanguage, 'dialog.category.match')
          : adminT(adminLanguage, 'agenda.drawer.defaultBookingTitle', {
              court: cleanCourtDisplayName(b.courtName || court?.name, adminLanguage),
            })),
      sport: adminT(adminLanguage, 'agenda.drawer.sportDefault'),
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
          paymentMethod: p.paid
            ? adminT(adminLanguage, 'agenda.drawer.paymentDone')
            : adminT(adminLanguage, 'agenda.drawer.paymentPending'),
          statusText: p.paid ? adminT(adminLanguage, 'agenda.paid') : paymentState.label,
        };
      }),
      notes: b.notes,
    };
  };

  const handleOpenBooking = (b: Booking) => {
    if (typeof window !== 'undefined') {
      setAgendaScrollY(window.scrollY || 0);
    }
    openBookingDetail(b.id, 'agenda');
  };

  const handleNewBooking = (courtId?: string, time?: string) => {
    const targetCourt = courtId ? courts.find((c) => c.id === courtId) : undefined;
    openNewBookingSheet(
      {
        courtId,
        time,
        date: isPastDate ? todayIso : currentDate,
        venueId: targetCourt?.venueId || effectiveAgendaVenueId,
      },
      { syncAgendaDate: true }
    );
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

  const formattedSlotMeta = useMemo(
    () =>
      TIME_SLOTS.map((slot) => ({
        slot,
        isFullHour: slot.endsWith(':00'),
        slotMins: parseTimeToMins(slot, 0),
        formatted: formatAdminTime(adminLanguage, slot),
      })),
    [adminLanguage]
  );

  const isSlotPast = (slotMins: number) => {
    if (isPastDate) return true;
    if (!isViewingToday) return false;
    return slotMins + SLOT_MINUTES <= nowMinutes;
  };

  const filteredDayBookings = useMemo(() => {
    if (agendaStatusFilter === 'all') return dayBookings;
    return dayBookings.filter((b) => classifyAgendaDayBooking(b, nowMs) === agendaStatusFilter);
  }, [dayBookings, agendaStatusFilter, nowMs]);

  const previewBookings = filteredDayBookings;

  const selectedCourtStats = useMemo(() => {
    if (!selectedCourtInfo) return null;
    const courtList = bookingsByCourt.get(selectedCourtInfo.id) || [];
    const bookedMinutes = courtList.reduce((acc, b) => {
      const s = Math.max(GRID_START_MINS, parseTimeToMins(b.startTime, 18 * 60));
      const e = Math.min(GRID_END_MINS, Math.max(s + 30, parseTimeToMins(b.endTime, s + 90)));
      return acc + Math.max(0, e - s);
    }, 0);
    const occupancyPct = Math.min(100, Math.round((bookedMinutes / GRID_TOTAL_MINS) * 100));
    const venueObj = availableVenues.find((v) => v.id === selectedCourtInfo.venueId);
    return {
      count: courtList.length,
      bookedHours: formatAdminNumber(
        adminLanguage,
        bookedMinutes / 60,
        bookedMinutes % 60 === 0 ? 0 : 1
      ),
      occupancyPct,
      venueLabel: cleanVenueShortName(venueObj?.shortName || venueObj?.name, selectedCourtInfo.venueId),
    };
  }, [selectedCourtInfo, bookingsByCourt, availableVenues, adminLanguage]);

  return (
    <div className="max-w-7xl mx-auto pb-10 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* 1. CABECERA ESTÁNDAR (28px) + BOTÓN PRIMARIO + (48px) */}
      <AdminSectionHeader
        title={adminT(adminLanguage, 'agenda.title')}
        allowAllVenues={!isReception}
        rightDatum={
          <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
            {adminT(adminLanguage, 'agenda.headerCount', {
              bookings: dayBookings.length,
              courts: displayedCourts.length,
            })}
          </span>
        }
        rightSlot={
          <button
            type="button"
            onClick={() => handleNewBooking()}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title={adminT(adminLanguage, 'agenda.newBooking')}
            aria-label={adminT(adminLanguage, 'agenda.newBooking')}
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      {/* 2. SELECTOR DE FECHA LIMPIO */}
      <div className="flex items-center justify-between bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-[20px] px-2 py-1.5 min-h-[56px]">
        <button
          type="button"
          onClick={() => stepDate(-1)}
          className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] active:scale-95 transition cursor-pointer shrink-0"
          title={adminT(adminLanguage, 'agenda.prevDay')}
          aria-label={adminT(adminLanguage, 'agenda.prevDay')}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex items-center justify-center gap-2 text-[14px] font-bold text-[#0B1A2D] dark:text-white cursor-pointer select-none px-3 py-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-[#132A45]/60">
            <Calendar className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            <span className="truncate whitespace-nowrap tabular-nums">{formattedDateLabel}</span>
            <input
              ref={dateInputRef}
              type="date"
              value={currentDate}
              onChange={(e) => {
                if (e.target.value) setCurrentDate(e.target.value);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              aria-label={adminT(adminLanguage, 'agenda.selectDate')}
            />
          </div>

          {!isViewingToday ? (
            <button
              type="button"
              onClick={() => {
                setCurrentDate(todayIso);
                requestAnimationFrame(() => scrollToCurrentTime('smooth'));
              }}
              className="min-h-[36px] px-3 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] text-[12px] font-bold transition cursor-pointer active:scale-95 shrink-0"
            >
              {adminT(adminLanguage, 'agenda.today')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => scrollToCurrentTime('smooth')}
              className="min-h-[36px] px-3 rounded-full text-[12px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center gap-1 transition cursor-pointer shrink-0"
              title={adminT(adminLanguage, 'agenda.goToNow')}
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{adminT(adminLanguage, 'agenda.now')}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => stepDate(1)}
          className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] active:scale-95 transition cursor-pointer shrink-0"
          title={adminT(adminLanguage, 'agenda.nextDay')}
          aria-label={adminT(adminLanguage, 'agenda.nextDay')}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* 3. CUADRANTE HORARIO UNIFORME */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            {adminT(adminLanguage, 'agenda.gridTitle')}
          </h2>
          <span className="text-[12.5px] text-[#64748B] dark:text-slate-400 font-medium tabular-nums">
            {adminT(
              adminLanguage,
              displayedCourts.length === 1 ? 'agenda.gridCourtCountOne' : 'agenda.gridCourtCountMany',
              { count: displayedCourts.length }
            )}
          </span>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
          <div
            ref={gridScrollRef}
            className="overflow-auto max-h-[540px] sm:max-h-[620px] snap-x snap-mandatory scroll-pl-[56px] sm:scroll-pl-[68px] select-none"
          >
            <div className="relative inline-flex flex-col min-w-full">
              {/* Cabecera Sticky de Pistas: 116px móvil / 136px tablet+, SIN precio, tocable -> Sheet */}
              <div className="sticky top-0 z-30 flex bg-white dark:bg-[#0E2239] border-b border-slate-200/80 dark:border-[#1A314D]">
                <div className="sticky left-0 z-40 w-[56px] sm:w-[68px] shrink-0 bg-white dark:bg-[#0E2239] border-r border-slate-100 dark:border-[#1A314D] px-1.5 py-3 flex items-center justify-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                    {adminT(adminLanguage, 'agenda.hourHeader')}
                  </span>
                </div>

                {displayedCourts.map((court) => {
                  const venueInfo = getVenueBadgeInfo(court.venueId);
                  const shortCourt = cleanCourtDisplayName(court.name, adminLanguage);
                  const surfaceShort = getShortSurfaceLabel(court.courtType, adminLanguage);

                  return (
                    <button
                      key={court.id}
                      type="button"
                      onClick={() => setSelectedCourtInfo(court)}
                      className="w-[116px] sm:w-[136px] shrink-0 snap-start px-2.5 py-2 border-r border-slate-100 dark:border-[#1A314D]/70 last:border-r-0 flex flex-col justify-center gap-0.5 text-left hover:bg-slate-50/90 dark:hover:bg-[#132A45]/60 transition cursor-pointer"
                      title={adminT(adminLanguage, 'agenda.viewCourtDetail', { court: shortCourt })}
                    >
                      <div className="flex items-center justify-between gap-1 w-full min-w-0">
                        <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {shortCourt}
                        </span>
                        <Info className="w-3 h-3 text-slate-400 shrink-0" />
                      </div>
                      {showAllAgendaVenues ? (
                        <div className="flex flex-col gap-0.5 text-[10.5px] leading-tight min-w-0 w-full">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${venueInfo.dot}`} />
                            <span className="font-bold text-[#0B1A2D] dark:text-slate-200 leading-tight break-words">
                              {venueInfo.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-medium text-[#64748B] dark:text-slate-400 leading-tight pl-2.5">
                            {surfaceShort}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-[11px] font-medium text-[#64748B] dark:text-slate-400 min-w-0 w-full">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${venueInfo.dot}`} />
                          <span className="leading-tight break-words">{surfaceShort}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Cuerpo del Grid con Filas de 30 Minutos y Bloques Continuos */}
              <div className="relative flex" style={{ height: `${GRID_TOTAL_HEIGHT}px` }}>
                {/* Columna Sticky de Horas */}
                <div className="sticky left-0 z-20 w-[56px] sm:w-[68px] shrink-0 bg-white dark:bg-[#0E2239] border-r border-slate-100 dark:border-[#1A314D] relative">
                  {TIME_SLOTS.map((slot) => {
                    const isFullHour = slot.endsWith(':00');
                    return (
                      <div
                        key={slot}
                        style={{ height: `${SLOT_HEIGHT}px` }}
                        className="border-b border-slate-100/80 dark:border-[#1A314D]/50 px-1.5 flex items-start pt-1 justify-center"
                      >
                        <span
                          className={`tabular-nums text-[11px] ${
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
                      <span className="ml-auto mr-0.5 px-1 py-0.5 rounded bg-[#8B5CF6] text-white text-[10px] font-bold tabular-nums leading-none">
                        {`${String(Math.floor(nowMinutes / 60)).padStart(2, '0')}:${String(nowMinutes % 60).padStart(2, '0')}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Columnas por Pista (116px móvil / 136px sm+) */}
                {displayedCourts.map((court) => {
                  const courtBookings = bookingsByCourt.get(court.id) || [];
                  const courtOpenMatches = openMatchesByCourt.get(court.id) || [];
                  const venueInfo = getVenueBadgeInfo(court.venueId);

                  return (
                    <div
                      key={court.id}
                      className="relative w-[116px] sm:w-[136px] shrink-0 snap-start border-r border-slate-100 dark:border-[#1A314D]/70 last:border-r-0"
                    >
                      {(() => {
                        const shortCourtLabel = cleanCourtDisplayName(court.name, adminLanguage);
                        return formattedSlotMeta.map(({ slot, isFullHour, slotMins, formatted }) => {
                          const slotDisabled = isSlotPast(slotMins);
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
                                isFullHour
                                  ? 'border-slate-200/70 dark:border-[#1A314D]/80'
                                  : 'border-slate-100/70 dark:border-[#1A314D]/40'
                              } ${
                                slotDisabled
                                  ? 'bg-slate-50/75 dark:bg-[#071220]/70 cursor-not-allowed opacity-55'
                                  : 'cursor-pointer group hover:bg-slate-50 dark:hover:bg-[#132A45]/40'
                              }`}
                              aria-label={
                                slotDisabled
                                  ? adminT(adminLanguage, 'agenda.slotPastAria', {
                                      court: shortCourtLabel,
                                      slot: formatted,
                                    })
                                  : adminT(adminLanguage, 'agenda.slotBookAria', {
                                      court: shortCourtLabel,
                                      slot: formatted,
                                    })
                              }
                            >
                              {!slotDisabled && (
                                <span className="text-[14px] font-semibold text-slate-300 dark:text-slate-600 group-hover:text-[#0B1A2D] dark:group-hover:text-white transition-colors select-none">
                                  +
                                </span>
                              )}
                            </button>
                          );
                        });
                      })()}

                      {isGridTransitioning ? (
                        <div className="absolute inset-1.5 pointer-events-none space-y-6 p-1 motion-reduce:hidden">
                          <div className="h-24 rounded-xl bg-slate-100/80 dark:bg-[#132A45]/60" />
                          <div className="h-28 rounded-xl bg-slate-100/60 dark:bg-[#132A45]/40 mt-16" />
                        </div>
                      ) : (
                        <>
                          {courtBookings.map((booking) => {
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
                            const bookingState = resolveBookingStatus(booking, nowMs, adminLanguage);
                            const paymentState = resolvePaymentStatus(booking, adminLanguage);
                            const isFinished = bookingState.code === 'completed';
                            const isLive = bookingState.code === 'in_progress';
                            const isPaid = paymentState.code === 'paid';
                            const nameParts = booking.creatorName.trim().split(/\s+/).filter(Boolean);
                            const shortPlayer =
                              nameParts.length > 1
                                ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0]}.`
                                : nameParts[0] || '';

                            return (
                              <button
                                key={booking.id}
                                type="button"
                                onClick={() => handleOpenBooking(booking)}
                                style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                                className={`absolute left-1 right-1 z-10 rounded-xl px-2 py-1 sm:py-1.5 text-left flex flex-col justify-between border border-l-4 ${
                                  isLive
                                    ? 'border-[#8B5CF6]/45 border-l-[#8B5CF6] bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/20'
                                    : `border-slate-200/90 dark:border-[#1A314D] ${venueInfo.accent} ${
                                        isFinished
                                          ? 'bg-slate-50/95 dark:bg-[#071220]/90 opacity-80'
                                          : 'bg-white dark:bg-[#132A45] shadow-2xs hover:border-[#0B1A2D]/40 dark:hover:border-white/30'
                                      }`
                                } transition cursor-pointer overflow-hidden active:scale-[0.98]`}
                              >
                                <div className="min-w-0 space-y-0.5">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11.5px] font-bold text-[#0B1A2D] dark:text-white leading-tight truncate">
                                      {shortPlayer}
                                    </span>
                                    {isPaid ? (
                                      <span
                                        className="w-4 h-4 rounded-full bg-[#B7F229]/30 text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0"
                                        title={adminT(adminLanguage, 'agenda.paid')}
                                      >
                                        <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                                      </span>
                                    ) : (
                                      <span
                                        className="w-4 h-4 rounded-full bg-[#8B5CF6]/15 text-[#8B5CF6] dark:bg-[#8B5CF6]/25 flex items-center justify-center shrink-0"
                                        title={paymentState.label}
                                      >
                                        <Clock className="w-2.5 h-2.5" />
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10.5px] tabular-nums text-slate-500 dark:text-slate-400 leading-tight whitespace-nowrap">
                                    {formatAdminTime(adminLanguage, startHm)}–{formatAdminTime(adminLanguage, endHm)}
                                  </div>
                                  {heightPx >= 112 && booking.title && (
                                    <div className="text-[10.5px] text-slate-600 dark:text-slate-300 truncate pt-0.5">
                                      {booking.title}
                                    </div>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 pt-1 border-t border-slate-100 dark:border-[#1A314D]/70 text-[10.5px] tabular-nums leading-tight">
                                  <span className="font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap shrink-0">
                                    {formatAdminCurrency(
                                      adminLanguage,
                                      isPlayerRole
                                        ? booking.participants?.[0]?.amount ?? booking.totalPrice / 4
                                        : booking.totalPrice,
                                      currency
                                    )}
                                  </span>
                                  {(isLive || isFinished) && (
                                    <span
                                      className={`text-[10px] font-bold whitespace-nowrap leading-tight ${
                                        isLive ? 'text-[#8B5CF6]' : 'text-slate-500 dark:text-slate-400'
                                      }`}
                                    >
                                      {bookingState.label}
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}

                          {courtOpenMatches.map((match) => {
                            const startHm = extractBookingTimeHm(match.startTime) || '18:00';
                            const endHm = buildLocalEndHm(startHm, match.durationMinutes || 90);
                            const startM = Math.max(GRID_START_MINS, parseTimeToMins(startHm, 18 * 60));
                            const rawEndM = parseTimeToMins(endHm, startM + (match.durationMinutes || 90));
                            const endM = Math.min(GRID_END_MINS, Math.max(startM + 30, rawEndM));
                            const topPx = ((startM - GRID_START_MINS) / SLOT_MINUTES) * SLOT_HEIGHT + 2;
                            const heightPx = Math.max(
                              SLOT_HEIGHT - 4,
                              ((endM - startM) / SLOT_MINUTES) * SLOT_HEIGHT - 4
                            );
                            const isLiveMatch = isOpenMatchLiveAt(match);
                            const matchEndDt = new Date(`${currentDate}T${endHm}:00`);
                            const isFinishedMatch = match.status === 'completed' || matchEndDt.getTime() < Date.now();
                            const freeSpots = Math.max(0, 4 - match.players.length);

                            return (
                              <button
                                key={`grid-match-${match.id}`}
                                type="button"
                                onClick={() => {
                                  if (typeof window !== 'undefined') {
                                    setAgendaScrollY(window.scrollY || 0);
                                  }
                                  openMatchDetail(match.id, 'agenda');
                                }}
                                style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                                className={`absolute left-1 right-1 z-10 rounded-xl px-2 py-1 sm:py-1.5 text-left flex flex-col justify-between border border-l-4 ${
                                  isLiveMatch
                                    ? 'border-[#8B5CF6]/45 border-l-[#8B5CF6] bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/20'
                                    : isFinishedMatch
                                    ? 'border-slate-200/90 dark:border-[#1A314D] border-l-[#64748B] bg-slate-50/95 dark:bg-[#071220]/90 opacity-80'
                                    : 'border-[#B7F229]/60 dark:border-[#B7F229]/35 border-l-[#B7F229] bg-[#B7F229]/12 dark:bg-[#132A45] shadow-2xs hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60'
                                } transition cursor-pointer overflow-hidden active:scale-[0.98]`}
                              >
                                <div className="min-w-0 space-y-0.5">
                                  <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5">
                                    <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-white leading-tight whitespace-nowrap">
                                      {adminT(adminLanguage, 'agenda.matchLabel', { count: match.players.length })}
                                    </span>
                                    <span className="text-[9.5px] font-extrabold px-1.5 py-0.2 rounded bg-[#B7F229]/30 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 whitespace-nowrap">
                                      {freeSpots > 0
                                        ? adminT(adminLanguage, 'agenda.freeShort', { count: freeSpots })
                                        : adminT(adminLanguage, 'agenda.full')}
                                    </span>
                                  </div>
                                  <div className="text-[10.5px] tabular-nums text-slate-600 dark:text-slate-300 leading-tight whitespace-nowrap">
                                    {formatAdminTime(adminLanguage, startHm)}–{formatAdminTime(adminLanguage, endHm)}
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 pt-1 border-t border-slate-200/70 dark:border-[#1A314D]/70 text-[10.5px] tabular-nums leading-tight">
                                  <span className="font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap shrink-0">
                                    {adminT(adminLanguage, 'agenda.perPlayerShort', {
                                      price: formatAdminCurrency(adminLanguage, match.pricePerPlayer, currency),
                                    })}
                                  </span>
                                  {(isLiveMatch || isFinishedMatch) && (
                                    <span
                                      className={`text-[10px] font-bold whitespace-nowrap leading-tight ${
                                        isLiveMatch ? 'text-[#8B5CF6]' : 'text-slate-500 dark:text-slate-400'
                                      }`}
                                    >
                                      {isLiveMatch
                                        ? adminT(adminLanguage, 'agenda.liveMatch')
                                        : adminT(adminLanguage, 'agenda.completed')}
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </>
                      )}
                    </div>
                  );
                })}

                {/* Línea Activa de Hora Actual */}
                {showLiveLine && (
                  <div
                    className="absolute left-[56px] sm:left-[68px] right-0 z-20 pointer-events-none border-t-2 border-[#8B5CF6]"
                    style={{ top: `${liveLineTop}px` }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Leyenda compacta con paleta oficial */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[12px] text-[#64748B] dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-[#B7F229]/30 text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center justify-center">
              <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
            </span>
            <span>{adminT(adminLanguage, 'agenda.paid')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-[#8B5CF6]/15 text-[#8B5CF6] dark:bg-[#8B5CF6]/25 inline-flex items-center justify-center">
              <Clock className="w-2.5 h-2.5" />
            </span>
            <span>{adminT(adminLanguage, 'agenda.pending')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
            <span>{adminT(adminLanguage, 'agenda.inProgress')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#64748B]" />
            <span>{adminT(adminLanguage, 'agenda.completed')}</span>
          </span>
        </div>
      </section>

      {/* 4. BLOQUE "RESERVAS DEL DÍA" */}
      <section className="pt-2 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2.5 border-b border-slate-200/70 dark:border-[#1A314D] pb-3">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              {adminT(adminLanguage, 'agenda.dayBookingsTitle')}
            </h2>
            <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap tabular-nums">
              {`${formattedDayTitleLabel} · ${dayBookings.length}${
                dayOpenMatches.length > 0
                  ? adminT(adminLanguage, 'agenda.dayMatchesSuffix', { count: dayOpenMatches.length })
                  : ''
              }`}
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenAllBookings}
            className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity whitespace-nowrap shrink-0"
          >
            <span>{adminT(adminLanguage, 'agenda.viewAll')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={agendaStatusFilter}
          trackClassName="flex items-center gap-2"
        >
          {[
            { id: 'all' as const, label: adminT(adminLanguage, 'agenda.filter.all') },
            { id: 'confirmed' as const, label: adminT(adminLanguage, 'agenda.filter.confirmed') },
            { id: 'pending' as const, label: adminT(adminLanguage, 'agenda.filter.pending') },
            { id: 'completed' as const, label: adminT(adminLanguage, 'agenda.filter.completed') },
          ].map((chip) => {
            const active = agendaStatusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setAgendaStatusFilter(chip.id)}
                className={`${ADMIN_CHIP_BASE} ${active ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE}`}
              >
                {chip.label}
              </button>
            );
          })}
        </AdminHorizontalScroll>

        {isGridTransitioning ? (
          <div className="space-y-2.5">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-20 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]"
              />
            ))}
          </div>
        ) : previewBookings.length === 0 ? (
          <div className="py-10 px-6 text-center bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
            <Calendar className="w-8 h-8 mx-auto text-[#64748B] dark:text-slate-400" />
            <div className="space-y-1">
              <p className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                {adminT(adminLanguage, 'agenda.emptyTitle')}
              </p>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                {agendaStatusFilter === 'all'
                  ? adminT(adminLanguage, 'agenda.emptyAll')
                  : adminT(adminLanguage, 'agenda.emptyFiltered')}
              </p>
            </div>
            {!isPastDate && agendaStatusFilter === 'all' && (
              <button
                type="button"
                onClick={() => handleNewBooking()}
                className="min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-[13px] inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{adminT(adminLanguage, 'agenda.createBooking')}</span>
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
                showVenue={showAllAgendaVenues}
                showVenueBadge={showAllAgendaVenues}
                onClick={() => handleOpenBooking(b)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ======================================================================
          5. SHEET TAREA CORTA: FICHA DE PISTA
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedCourtInfo && selectedCourtStats)}
        onClose={() => setSelectedCourtInfo(null)}
        title={selectedCourtInfo ? cleanCourtDisplayName(selectedCourtInfo.name, adminLanguage) : adminT(adminLanguage, 'dialog.court')}
        subtitle={
          selectedCourtInfo && selectedCourtStats
            ? `${selectedCourtStats.venueLabel} · ${formatAdminCurrency(adminLanguage, selectedCourtInfo.hourlyRate, currency)}/h`
            : undefined
        }
        maxWidthClass="sm:max-w-md"
        footer={
          selectedCourtInfo && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedCourtInfo(null)}
                className="min-h-[46px] px-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-white font-bold text-sm hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                {adminT(adminLanguage, 'dialog.close')}
              </button>
              <button
                type="button"
                disabled={isPastDate}
                onClick={() => {
                  const cId = selectedCourtInfo.id;
                  setSelectedCourtInfo(null);
                  handleNewBooking(cId);
                }}
                className="min-h-[46px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 disabled:opacity-50 text-[#0B1A2D] font-extrabold text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-[0.98]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{adminT(adminLanguage, 'agenda.newBooking')}</span>
              </button>
            </div>
          )
        }
      >
        {selectedCourtInfo && selectedCourtStats && (
          <div className="space-y-4">
            <div className="relative h-36 w-full rounded-[18px] bg-[#0B1A2D] overflow-hidden">
              <SetmioMediaSlot
                src={selectedCourtInfo.photoUrl}
                alt={cleanCourtDisplayName(selectedCourtInfo.name, adminLanguage)}
                fallbackType="court"
                courtType={selectedCourtInfo.courtType}
                isPanoramic={selectedCourtInfo.isPanoramic}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/80 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
                <span className="text-xs font-semibold text-[#B7F229] inline-flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{selectedCourtStats.venueLabel}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold tabular-nums shrink-0">
                  {formatAdminCurrency(adminLanguage, selectedCourtInfo.hourlyRate, currency)}/h
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3">
                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 block">
                  {adminT(adminLanguage, 'agenda.courtSheet.surface')}
                </span>
                <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white truncate block mt-0.5">
                  {getShortSurfaceLabel(selectedCourtInfo.courtType, adminLanguage)}
                </span>
              </div>

              <div className="rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3">
                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 block">
                  {adminT(adminLanguage, 'agenda.courtSheet.occupancy')}
                </span>
                <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white tabular-nums block mt-0.5">
                  {formatAdminPercent(adminLanguage, selectedCourtStats.occupancyPct)} ·{' '}
                  {adminT(adminLanguage, 'agenda.courtSheet.bookingsShort', {
                    count: selectedCourtStats.count,
                  })}
                </span>
              </div>

              <div className="rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3">
                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 block">
                  {adminT(adminLanguage, 'agenda.courtSheet.lighting')}
                </span>
                <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1 mt-0.5">
                  <Zap className={`w-3.5 h-3.5 shrink-0 ${selectedCourtInfo.isLightOn ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-[#64748B] dark:text-slate-400'}`} />
                  <span>
                    {selectedCourtInfo.isLightOn
                      ? adminT(adminLanguage, 'agenda.courtSheet.lightOn')
                      : adminT(adminLanguage, 'agenda.courtSheet.lightAuto')}
                  </span>
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                <span>{adminT(adminLanguage, 'agenda.courtSheet.usageOn', { day: formattedDayTitleLabel })}</span>
                <span>{adminT(adminLanguage, 'agenda.courtSheet.bookedHours', { hours: selectedCourtStats.bookedHours })}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden border border-[#E5E7EB]/60 dark:border-[#1A314D]">
                <div
                  className="h-full rounded-full bg-[#B7F229] transition-all duration-300 motion-reduce:transition-none"
                  style={{ width: `${Math.max(4, selectedCourtStats.occupancyPct)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </AdminTaskSheet>
    </div>
  );
};

export default AdminAgenda;
