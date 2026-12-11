import React, { useState, useMemo, useEffect } from 'react';
import { useApp, INITIAL_VENUES } from '../../context/AppContext';
import { Booking } from '../../types/database';
import { BookingListItem, BookingListItemData } from './BookingListItem';
import {
  Calendar,
  Search,
  ArrowLeft,
  Plus,
  ChevronDown,
  CreditCard,
  CheckCircle2,
  Clock,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { formatDateDdMmYyyy, formatEuro, getTodayIso } from '../../lib/format';
import {
  BOOKING_STATUS_FILTER_OPTIONS,
  PAYMENT_STATUS_FILTER_OPTIONS,
  UnifiedBookingStatusCode,
  UnifiedPaymentStatusCode,
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';

interface AllBookingsPageProps {
  onBackToQuadrant?: () => void;
  onOpenNewBookingModal?: () => void;
  isModal?: boolean;
}

type DatePreset = 'today' | 'tomorrow' | 'week' | 'all' | 'custom';

const addDaysIso = (baseIso: string, deltaDays: number): string => {
  const parts = baseIso.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const AllBookingsPage: React.FC<AllBookingsPageProps> = ({
  onBackToQuadrant,
}) => {
  const {
    bookings,
    courts,
    venues,
    currentTenant,
    selectedVenueId,
    setSelectedVenueId,
    isConsolidatedView,
    setAdminTab,
    setShouldRestoreAgendaScroll,
    setNewBookingDraft,
    openBookingDetail,
    agendaDate,
  } = useApp();

  // Scroll to top on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, []);

  const todayStr = useMemo(() => getTodayIso(), []);
  const tomorrowStr = useMemo(() => addDaysIso(todayStr, 1), [todayStr]);
  const weekEndStr = useMemo(() => addDaysIso(todayStr, 6), [todayStr]);

  // Filter & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [courtFilter, setCourtFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UnifiedBookingStatusCode>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | UnifiedPaymentStatusCode>('all');
  const [datePreset, setDatePreset] = useState<DatePreset>(() =>
    agendaDate && agendaDate !== todayStr ? 'custom' : 'today'
  );
  const [customDate, setCustomDate] = useState<string>(agendaDate || todayStr);

  // Filters bottom-sheet state
  const [isFiltersSheetOpen, setIsFiltersSheetOpen] = useState(false);
  const [draftVenueId, setDraftVenueId] = useState<string>(selectedVenueId);
  const [draftCourtFilter, setDraftCourtFilter] = useState<string>('all');
  const [draftStatusFilter, setDraftStatusFilter] = useState<'all' | UnifiedBookingStatusCode>('all');
  const [draftPaymentFilter, setDraftPaymentFilter] = useState<'all' | UnifiedPaymentStatusCode>('all');
  const [draftDatePreset, setDraftDatePreset] = useState<DatePreset>(datePreset);
  const [draftCustomDate, setDraftCustomDate] = useState<string>(customDate);

  const availableVenues = useMemo(
    () => (venues && venues.length > 1 ? venues : INITIAL_VENUES).filter((v) => v.id !== 'all'),
    [venues]
  );

  // Dynamic Courts Filter synced with active venue inside bottom-sheet
  const draftAvailableCourts = useMemo(() => {
    const ordered = [...courts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (draftVenueId === 'all') return ordered;
    return ordered.filter(
      (c) => c.venueId === draftVenueId || (!c.venueId && draftVenueId === 'venue-san-mateo')
    );
  }, [courts, draftVenueId]);

  const availableCourts = useMemo(() => {
    const ordered = [...courts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (isConsolidatedView || selectedVenueId === 'all') {
      return ordered;
    }
    return ordered.filter(
      (c) => c.venueId === selectedVenueId || (!c.venueId && selectedVenueId === 'venue-san-mateo')
    );
  }, [courts, selectedVenueId, isConsolidatedView]);

  // Reset court filter if selected court doesn't belong to active venue
  useEffect(() => {
    if (courtFilter !== 'all' && !availableCourts.some((c) => c.id === courtFilter)) {
      setCourtFilter('all');
    }
  }, [selectedVenueId, availableCourts, courtFilter]);

  useEffect(() => {
    if (draftCourtFilter !== 'all' && !draftAvailableCourts.some((c) => c.id === draftCourtFilter)) {
      setDraftCourtFilter('all');
    }
  }, [draftVenueId, draftAvailableCourts, draftCourtFilter]);

  useEffect(() => {
    if (!isFiltersSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFiltersSheetOpen(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEscape);
    };
  }, [isFiltersSheetOpen]);

  const openFiltersSheet = () => {
    setDraftVenueId(selectedVenueId);
    setDraftCourtFilter(courtFilter);
    setDraftStatusFilter(statusFilter);
    setDraftPaymentFilter(paymentFilter);
    setDraftDatePreset(datePreset);
    setDraftCustomDate(customDate);
    setIsFiltersSheetOpen(true);
  };

  const handleApplySheetFilters = () => {
    setSelectedVenueId(draftVenueId);
    setCourtFilter(draftCourtFilter);
    setStatusFilter(draftStatusFilter);
    setPaymentFilter(draftPaymentFilter);
    setDatePreset(draftDatePreset);
    setCustomDate(draftCustomDate);
    setIsFiltersSheetOpen(false);
  };

  const handleClearSheetFilters = () => {
    setDraftVenueId('all');
    setDraftCourtFilter('all');
    setDraftStatusFilter('all');
    setDraftPaymentFilter('all');
    setDraftDatePreset('all');
    setDraftCustomDate(todayStr);
  };

  const handleGoToAgenda = () => {
    setShouldRestoreAgendaScroll(true);
    setAdminTab('agenda');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath('/gestion/reservas', currentTenant.slug));
    }
    onBackToQuadrant?.();
  };

  const handleOpenNewBooking = () => {
    setNewBookingDraft({
      date:
        datePreset === 'tomorrow'
          ? tomorrowStr
          : datePreset === 'custom' && customDate
          ? customDate
          : todayStr,
      venueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
      courtId: courtFilter !== 'all' ? courtFilter : undefined,
    });
    setAdminTab('new_booking');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath('/gestion/reservas/nueva', currentTenant.slug)
      );
    }
  };

  const mapBookingToItemData = (b: Booking): BookingListItemData => {
    const startHm = b.startTime?.split('T')[1]?.slice(0, 5) || '';
    const endHm = b.endTime?.split('T')[1]?.slice(0, 5) || '';
    const timeSlot = endHm ? `${startHm}–${endHm}` : startHm;
    const court = courts.find((c) => c.id === b.courtId);
    const resolvedVenueId = b.venueId || court?.venueId || 'venue-san-mateo';
    const bStatus = resolveBookingStatus(b);
    const pStatus = resolvePaymentStatus(b);

    return {
      id: b.id,
      venueId: resolvedVenueId,
      venueName: b.venueName,
      venueShortName: cleanVenueShortName(b.venueShortName || b.venueName, resolvedVenueId),
      courtId: b.courtId,
      courtName: b.courtName || court?.name || 'Pista',
      startTime: b.startTime,
      endTime: b.endTime,
      timeSlot,
      creatorName: b.creatorName,
      creatorPhone: '+34 611 22 33 44',
      creatorMemberNum: 'Socio #SM-408',
      totalPrice: b.totalPrice,
      status: bStatus.label,
      bookingStatusCode: b.status,
      paymentStatus: pStatus.code,
      category: b.category || (b.isSplitPayment ? 'match' : 'private'),
      title:
        b.title ||
        (b.isSplitPayment
          ? 'Pádel Abierto'
          : `Reserva ${cleanCourtDisplayName(b.courtName || court?.name)}`),
      sport: 'Pádel Indoor WPT',
      mode: b.mode || 'competitive',
      gender: b.gender || 'mixed',
      participants: b.participants?.map((p) => ({
        name: p.name,
        paid: p.paid,
        amount: p.amount,
        statusText: p.paid ? 'Pagado' : 'Pendiente de cobro',
      })),
      notes: b.notes,
    };
  };

  // Filtered bookings (NO accessPin matching!)
  const filteredBookings = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return bookings
      .filter((b) => {
        const bCourtName = cleanCourtDisplayName(b.courtName).toLowerCase();
        const matchesSearch =
          !term ||
          b.creatorName.toLowerCase().includes(term) ||
          bCourtName.includes(term) ||
          b.courtName.toLowerCase().includes(term) ||
          (b.title && b.title.toLowerCase().includes(term)) ||
          (b.notes && b.notes.toLowerCase().includes(term));

        const bVenue = b.venueId || courts.find((c) => c.id === b.courtId)?.venueId || 'venue-san-mateo';
        const matchesVenue = isConsolidatedView || selectedVenueId === 'all' || bVenue === selectedVenueId;

        const matchesCourt = courtFilter === 'all' || b.courtId === courtFilter;

        const bDate = b.startTime?.slice(0, 10) || '';
        let matchesDate = true;
        if (datePreset === 'today') {
          matchesDate = bDate === todayStr;
        } else if (datePreset === 'tomorrow') {
          matchesDate = bDate === tomorrowStr;
        } else if (datePreset === 'week') {
          matchesDate = bDate >= todayStr && bDate <= weekEndStr;
        } else if (datePreset === 'custom' && customDate) {
          matchesDate = bDate === customDate;
        }

        const bStatus = resolveBookingStatus(b);
        const matchesStatus = statusFilter === 'all' || bStatus.code === statusFilter;

        const pStatus = resolvePaymentStatus(b);
        const matchesPayment = paymentFilter === 'all' || pStatus.code === paymentFilter;

        return matchesSearch && matchesVenue && matchesCourt && matchesDate && matchesStatus && matchesPayment;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [
    bookings,
    searchTerm,
    isConsolidatedView,
    selectedVenueId,
    courtFilter,
    datePreset,
    customDate,
    todayStr,
    tomorrowStr,
    weekEndStr,
    statusFilter,
    paymentFilter,
    courts,
  ]);

  // Coherent KPIs synchronized strictly with filteredBookings
  const metrics = useMemo(() => {
    let activeCount = 0;
    let collectedSum = 0;
    let pendingSum = 0;
    let paidCount = 0;
    let partialCount = 0;
    let pendingCount = 0;

    filteredBookings.forEach((b) => {
      const bStatus = resolveBookingStatus(b);
      if (bStatus.code === 'confirmed' || bStatus.code === 'in_progress') {
        activeCount += 1;
      }
      if (bStatus.code === 'canceled') return;

      const pStatus = resolvePaymentStatus(b);
      collectedSum += pStatus.paidAmount;
      pendingSum += pStatus.pendingAmount;

      if (pStatus.code === 'paid') paidCount += 1;
      else if (pStatus.code === 'partially_paid') {
        partialCount += 1;
        if (pStatus.pendingAmount > 0) pendingCount += 1;
      } else if (pStatus.code === 'pending' && pStatus.pendingAmount > 0) {
        pendingCount += 1;
      }
    });

    return {
      totalCount: filteredBookings.length,
      activeCount,
      collectedSum,
      pendingSum,
      paidCount,
      partialCount,
      pendingCount,
    };
  }, [filteredBookings]);

  const activeVenuesCount = availableVenues.length;
  const activeVenueObj = availableVenues.find((v) => v.id === selectedVenueId);
  const venueScopeLabel =
    isConsolidatedView || selectedVenueId === 'all'
      ? `Todas las sedes · ${activeVenuesCount}`
      : cleanVenueShortName(activeVenueObj?.shortName || activeVenueObj?.name, selectedVenueId);

  const periodLabel =
    datePreset === 'today'
      ? 'Hoy'
      : datePreset === 'tomorrow'
      ? 'Mañana'
      : datePreset === 'week'
      ? 'Próx. 7 días'
      : datePreset === 'all'
      ? 'Todas las fechas'
      : customDate
      ? formatDateDdMmYyyy(customDate)
      : 'Todas las fechas';

  const sheetFiltersActiveCount =
    (selectedVenueId !== 'all' ? 1 : 0) +
    (courtFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (paymentFilter !== 'all' ? 1 : 0) +
    (datePreset === 'custom' ? 1 : 0);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    sheetFiltersActiveCount > 0 ||
    datePreset !== 'all';

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedVenueId('all');
    setCourtFilter('all');
    setStatusFilter('all');
    setPaymentFilter('all');
    setDatePreset('all');
  };

  return (
    <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100 max-w-7xl mx-auto pb-16 font-sans antialiased">
      {/* ======================================================================
          1. CABECERA SECUNDARIA (Atrás 44 + H1 30px sin truncar + CTA + 44, sin tema)
          ====================================================================== */}
      <header className="flex items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={handleGoToAgenda}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
            title="Volver a Reservas"
            aria-label="Volver a Reservas"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>

          <div className="min-w-0 flex-1">
            <span className="text-[12.5px] sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 block truncate">
              {currentTenant?.name || 'Centro de Pádel San Mateo'}
            </span>
            <h1 className="text-[30px] leading-[36px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Todas las reservas
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenNewBooking}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-xs transition cursor-pointer active:scale-95"
          title="Nueva reserva"
          aria-label="Nueva reserva"
        >
          <Plus className="w-[22px] h-[22px] stroke-[2.5]" />
        </button>
      </header>

      {/* ======================================================================
          2. KPIS COHERENTES (Compactos y sin textos pegados)
          ====================================================================== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" data-purpose="bento-metrics">
        {/* KPI 1: Total */}
        <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 leading-snug">
              Total reservas
            </p>
            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#071220] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <span className="text-[28px] leading-[32px] font-extrabold text-[#0B1A2D] dark:text-white font-mono tabular-nums">
            {metrics.totalCount}
          </span>
          <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {`${venueScopeLabel} · ${periodLabel}`}
          </p>
        </div>

        {/* KPI 2: Activas / Confirmadas */}
        <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 leading-snug">
              Activas ahora
            </p>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <span className="text-[28px] leading-[32px] font-extrabold text-[#0B1A2D] dark:text-white font-mono tabular-nums">
            {metrics.activeCount}
          </span>
          <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {metrics.totalCount > 0
              ? `${Math.round((metrics.activeCount / metrics.totalCount) * 100)}% confirmadas o en curso`
              : 'Sin reservas en este filtro'}
          </p>
        </div>

        {/* KPI 3: Cobrado */}
        <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 leading-snug">
              Cobrado
            </p>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <span className="text-[26px] sm:text-[28px] leading-[32px] font-extrabold text-emerald-700 dark:text-emerald-300 font-mono tabular-nums">
            {formatEuro(metrics.collectedSum)}
          </span>
          <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {`${metrics.paidCount} pagadas · ${metrics.partialCount} parciales`}
          </p>
        </div>

        {/* KPI 4: Pendiente de cobro */}
        <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 leading-snug">
              Pendiente de cobro
            </p>
            <span className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <span className="text-[26px] sm:text-[28px] leading-[32px] font-extrabold text-amber-700 dark:text-amber-300 font-mono tabular-nums">
            {formatEuro(metrics.pendingSum)}
          </span>
          <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {metrics.pendingCount > 0
              ? `${metrics.pendingCount} ${metrics.pendingCount === 1 ? 'reserva por cobrar' : 'reservas por cobrar'}`
              : 'Todo cobrado'}
          </p>
        </div>
      </section>

      {/* ======================================================================
          3. BARRA STICKY COMPACTA (Solo Buscador + Presets Fecha + Botón Filtros)
          ====================================================================== */}
      <section
        aria-label="Buscador y filtros rápidos de reservas"
        className="sticky top-2 z-20 bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-[#1A314D] p-3 sm:p-3.5 shadow-sm space-y-2.5"
      >
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por titular, pista o concepto..."
            className="w-full min-h-[48px] pl-10 pr-10 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-[15px] text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5 scrollbar-none">
          <div className="flex items-center gap-1.5 shrink-0">
            {[
              { id: 'today' as const, label: 'Hoy' },
              { id: 'tomorrow' as const, label: 'Mañana' },
              { id: 'week' as const, label: 'Esta semana' },
              { id: 'all' as const, label: 'Todas' },
            ].map((preset) => {
              const active = datePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setDatePreset(preset.id);
                    if (preset.id === 'today') setCustomDate(todayStr);
                    else if (preset.id === 'tomorrow') setCustomDate(tomorrowStr);
                  }}
                  className={`min-h-[40px] px-3.5 rounded-full text-[13px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-white dark:text-[#0B1A2D] dark:border-white'
                      : 'bg-slate-50 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-slate-200/80 dark:border-[#1A314D] hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openFiltersSheet}
            className={`min-h-[40px] px-3.5 rounded-full text-[13px] font-bold border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition ${
              sheetFiltersActiveCount > 0
                ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]'
                : 'bg-slate-50 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-slate-200/80 dark:border-[#1A314D] hover:border-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>
              {sheetFiltersActiveCount > 0 ? `Filtros (${sheetFiltersActiveCount})` : 'Filtros'}
            </span>
          </button>
        </div>
      </section>

      {/* ======================================================================
          4. LISTADO DE RESERVAS (Tarjetas detalladas que navegan a Detalle)
          ====================================================================== */}
      <section className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#64748B] dark:text-slate-300 px-1">
          <span className="font-bold text-[#0B1A2D] dark:text-white">
            {`${filteredBookings.length} ${
              filteredBookings.length === 1 ? 'reserva encontrada' : 'reservas encontradas'
            }`}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {`${venueScopeLabel} · ${periodLabel}`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-8 sm:p-12 text-center rounded-2xl bg-white dark:bg-[#0E2239] border border-dashed border-slate-200 dark:border-[#1A314D] space-y-3">
            <Calendar className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
            <h3 className="font-bold text-[17px] text-[#0B1A2D] dark:text-white">
              No hay reservas con estos filtros
            </h3>
            <p className="text-[14px] text-[#64748B] dark:text-slate-300 max-w-md mx-auto">
              Ajusta la sede, fecha o estado seleccionado, o limpia los filtros activos para ver todo el listado.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-[44px] px-5 py-2.5 bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] rounded-full text-[13.5px] font-bold transition hover:opacity-90 active:scale-95 cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((b) => {
              const itemData = mapBookingToItemData(b);
              return (
                <BookingListItem
                  key={b.id}
                  booking={itemData}
                  variant="detailed"
                  showDate={true}
                  showVenue={true}
                  onClick={() => openBookingDetail(b.id, 'all_bookings')}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* ======================================================================
          BOTTOM-SHEET DE FILTROS AVANZADOS (Título 22-24px + X 44x44)
          ====================================================================== */}
      {isFiltersSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-bookings-filters-title"
          onClick={() => setIsFiltersSheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0B1A2D] border-t sm:border border-slate-200 dark:border-[#1A314D] shadow-2xl overflow-hidden flex flex-col max-h-[85dvh] animate-in slide-in-from-bottom-4 duration-150"
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3 shrink-0">
              <h2
                id="all-bookings-filters-title"
                className="text-[22px] sm:text-[24px] leading-[28px] font-bold text-[#0B1A2D] dark:text-white tracking-tight"
              >
                Filtros
              </h2>
              <button
                type="button"
                onClick={() => setIsFiltersSheetOpen(false)}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100 dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label="Cerrar filtros"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
              {activeVenuesCount > 1 && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="sheet-filter-venue"
                    className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
                  >
                    Sede
                  </label>
                  <div className="relative">
                    <select
                      id="sheet-filter-venue"
                      value={draftVenueId}
                      onChange={(e) => setDraftVenueId(e.target.value)}
                      className="w-full min-h-[48px] pl-3.5 pr-10 bg-slate-50 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-xl text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                    >
                      <option value="all">{`Todas las sedes · ${activeVenuesCount}`}</option>
                      {availableVenues.map((v) => (
                        <option key={v.id} value={v.id}>
                          {cleanVenueShortName(v.shortName || v.name, v.id)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="sheet-filter-court"
                  className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
                >
                  Pista
                </label>
                <div className="relative">
                  <select
                    id="sheet-filter-court"
                    value={draftCourtFilter}
                    onChange={(e) => setDraftCourtFilter(e.target.value)}
                    className="w-full min-h-[48px] pl-3.5 pr-10 bg-slate-50 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-xl text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                  >
                    <option value="all">Todas las pistas</option>
                    {draftAvailableCourts.map((court) => {
                      const venueName = cleanVenueShortName(undefined, court.venueId);
                      const courtShort = cleanCourtDisplayName(court.name);
                      return (
                        <option key={court.id} value={court.id}>
                          {draftVenueId === 'all' ? `${venueName} · ${courtShort}` : courtShort}
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="sheet-filter-status"
                    className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
                  >
                    Estado reserva
                  </label>
                  <div className="relative">
                    <select
                      id="sheet-filter-status"
                      value={draftStatusFilter}
                      onChange={(e) => setDraftStatusFilter(e.target.value as 'all' | UnifiedBookingStatusCode)}
                      className="w-full min-h-[48px] pl-3.5 pr-10 bg-slate-50 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-xl text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                    >
                      {BOOKING_STATUS_FILTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="sheet-filter-payment"
                    className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
                  >
                    Estado pago
                  </label>
                  <div className="relative">
                    <select
                      id="sheet-filter-payment"
                      value={draftPaymentFilter}
                      onChange={(e) => setDraftPaymentFilter(e.target.value as 'all' | UnifiedPaymentStatusCode)}
                      className="w-full min-h-[48px] pl-3.5 pr-10 bg-slate-50 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-xl text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer appearance-none"
                    >
                      {PAYMENT_STATUS_FILTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="sheet-filter-date"
                  className="block text-[13px] font-semibold text-[#64748B] dark:text-slate-300"
                >
                  Fecha específica
                </label>
                <input
                  id="sheet-filter-date"
                  type="date"
                  value={
                    draftDatePreset === 'custom'
                      ? draftCustomDate
                      : draftDatePreset === 'tomorrow'
                      ? tomorrowStr
                      : draftDatePreset === 'today'
                      ? todayStr
                      : ''
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setDraftDatePreset('all');
                    } else {
                      setDraftCustomDate(val);
                      setDraftDatePreset('custom');
                    }
                  }}
                  className="w-full min-h-[48px] px-3.5 bg-slate-50 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-xl text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] cursor-pointer"
                />
              </div>
            </div>

            <div className="px-5 pt-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-[#1A314D] bg-white dark:bg-[#0B1A2D] flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleClearSheetFilters}
                className="flex-1 min-h-[48px] px-4 rounded-full bg-slate-100 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[14px] hover:bg-slate-200 dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={handleApplySheetFilters}
                className="flex-[1.5] min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-[14px] shadow-xs transition cursor-pointer active:scale-95"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllBookingsPage;
