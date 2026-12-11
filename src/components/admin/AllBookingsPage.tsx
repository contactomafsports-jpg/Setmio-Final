import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking } from '../../types/database';
import { BookingListItem, BookingListItemData } from './BookingListItem';
import { ReservationDrawer, ReservationDrawerData } from './ReservationDrawer';
import {
  Calendar,
  Search,
  ArrowLeft,
  Plus,
  ChevronDown,
  CreditCard,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import { formatDateDdMmYyyy, formatEuro, getTodayIso } from '../../lib/format';

interface AllBookingsPageProps {
  onBackToQuadrant?: () => void;
  onOpenNewBookingModal?: () => void;
  isModal?: boolean;
}

export const AllBookingsPage: React.FC<AllBookingsPageProps> = ({
  onBackToQuadrant,
}) => {
  const {
    bookings,
    courts,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
    setAdminTab,
    navigateToPlayerProfile,
    t,
  } = useApp();

  // Scroll to top on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, []);

  // Today's local calendar date in YYYY-MM-DD format
  const todayStr = useMemo(() => getTodayIso(), []);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [courtFilter, setCourtFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>(todayStr);

  // Drawer
  const [selectedDrawerBooking, setSelectedDrawerBooking] = useState<ReservationDrawerData | null>(null);

  // Dynamic Courts Filter: Filter courts belonging to the selected venue
  const availableCourts = useMemo(() => {
    if (isConsolidatedView || selectedVenueId === 'all') {
      return courts;
    }
    return courts.filter(
      (c) => c.venueId === selectedVenueId || (!c.venueId && selectedVenueId === 'venue-san-mateo')
    );
  }, [courts, selectedVenueId, isConsolidatedView]);

  // Reset court filter if selected court doesn't belong to the active venue
  useEffect(() => {
    if (courtFilter !== 'all' && !availableCourts.some((c) => c.id === courtFilter)) {
      setCourtFilter('all');
    }
  }, [selectedVenueId, availableCourts, courtFilter]);

  // Navigation handlers
  const handleGoToAgenda = () => {
    setAdminTab('agenda');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/gestion/reservas');
    }
    if (onBackToQuadrant) {
      onBackToQuadrant();
    }
  };

  const handleOpenNewBooking = () => {
    setAdminTab('new_booking');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/gestion/reservas/nueva');
    }
  };

  // Convert Booking to Drawer & ListItem data
  const mapBookingToItemData = (b: Booking): BookingListItemData => {
    const timeSlot = `${b.startTime.split('T')[1]?.slice(0, 5) || ''} - ${b.endTime?.split('T')[1]?.slice(0, 5) || ''}`;
    let statusText: string = b.status === 'canceled' ? 'Cancelada' : 'Confirmada';
    if (b.paymentStatus === 'pending' || b.paymentStatus === 'partially_paid') {
      statusText = 'Pendiente TPV';
    } else if (b.paymentStatus === 'paid') {
      statusText = 'Pagado';
    }

    return {
      id: b.id,
      venueId: b.venueId,
      venueName: b.venueName,
      venueShortName: b.venueShortName,
      courtId: b.courtId,
      courtName: b.courtName,
      startTime: b.startTime,
      endTime: b.endTime,
      timeSlot,
      creatorName: b.creatorName,
      creatorPhone: '+34 611 22 33 44',
      creatorMemberNum: 'Socio #SM-408',
      totalPrice: b.totalPrice,
      status: statusText,
      paymentStatus: b.paymentStatus,
      accessPin: b.accessPin || '4821#',
      category: b.category || (b.isSplitPayment ? 'match' : 'private'),
      title: b.title || (b.isSplitPayment ? 'Pádel Abierto' : `Reserva ${b.courtName}`),
      sport: 'Pádel Indoor WPT',
      mode: b.mode || 'competitive',
      gender: b.gender || 'mixed',
      participants: b.participants?.map((p) => ({
        name: p.name,
        paid: p.paid,
        amount: p.amount,
        statusText: p.paid ? 'Pagado' : 'Pendiente TPV',
      })),
      notes: b.notes,
    };
  };

  const handleOpenBookingDetail = (b: Booking) => {
    const itemData = mapBookingToItemData(b);
    setSelectedDrawerBooking({
      ...itemData,
      courtType: 'Indoor Cristal Pro',
      creatorPhone: '+34 611 22 33 44',
      creatorMemberNum: 'Socio #SM-408',
      lightsStatus: 'auto',
      doorStatus: 'auto',
    });
  };

  // Filter bookings with clean search, dynamic court and date
  const filteredBookings = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return bookings
      .filter((b) => {
        // 1. Search by player name, court, PIN or title
        const matchesSearch =
          !term ||
          b.creatorName.toLowerCase().includes(term) ||
          b.courtName.toLowerCase().includes(term) ||
          (b.accessPin && b.accessPin.toLowerCase().includes(term)) ||
          (b.title && b.title.toLowerCase().includes(term));

        // 2. Filter by Venue (from top master venue selector)
        const bVenue = b.venueId || courts.find((c) => c.id === b.courtId)?.venueId || 'venue-san-mateo';
        const matchesVenue = isConsolidatedView || selectedVenueId === 'all' || bVenue === selectedVenueId;

        // 3. Filter by Court
        const matchesCourt = courtFilter === 'all' || b.courtId === courtFilter;

        // 4. Filter by Date (or show all dates when cleared)
        const matchesDate = !dateFilter || b.startTime.startsWith(dateFilter);

        return matchesSearch && matchesVenue && matchesCourt && matchesDate;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [bookings, searchTerm, isConsolidatedView, selectedVenueId, courtFilter, dateFilter, courts]);

  // KPIs strictly synchronized with the filtered list
  const totalCount = filteredBookings.length;
  const confirmedCount = filteredBookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed'
  ).length;
  const pendingCount = filteredBookings.filter(
    (b) => b.status !== 'canceled' && (b.paymentStatus === 'pending' || b.paymentStatus === 'partially_paid' || b.status === 'pending')
  ).length;
  const totalAmountSum = filteredBookings
    .filter((b) => b.status !== 'canceled')
    .reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);

  return (
    <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100 max-w-7xl mx-auto pb-32 sm:pb-20 font-sans antialiased">
      {/* ======================================================================
          1. CABECERA LIMPIA Y SIMÉTRICA CON SELECTOR DE SEDE UNIFICADO
          ====================================================================== */}
      <AdminSectionHeader
        title={t('allBookings.title', 'Todas las Reservas')}
        leftSlot={
          <button
            type="button"
            onClick={handleGoToAgenda}
            className="p-2 -ml-2 text-slate-700 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition-colors cursor-pointer active:scale-95"
            title="Volver a Reservas"
            aria-label="Volver a Reservas"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
        }
        rightSlot={
          <button
            type="button"
            onClick={handleOpenNewBooking}
            className="w-11 h-11 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Nueva reserva"
            aria-label="Nueva reserva"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      {/* ======================================================================
          3. TARJETAS ANALÍTICAS KPIS (SINCRONIZADAS CON FILTRO ACTIVO)
          ====================================================================== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4" data-purpose="bento-metrics">
        {/* KPI 1: Total Registradas */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between relative overflow-hidden min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <p className="text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
              Total Registradas
            </p>
            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-mono tabular-nums">
              {totalCount}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
            {isConsolidatedView ? 'Todas las sedes' : selectedVenue.shortName || 'Sede activa'} · {dateFilter ? formatDateDdMmYyyy(dateFilter) : 'Todas las fechas'}
          </p>
        </div>

        {/* KPI 2: Confirmadas */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-[#B7F229]/60 dark:border-[#B7F229]/40 shadow-2xs flex flex-col justify-between relative overflow-hidden min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <p className="text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
              Confirmadas
            </p>
            <span className="px-2 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide shrink-0 whitespace-nowrap">
              Activo
            </span>
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tracking-tight font-mono tabular-nums">
              {confirmedCount}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#B7F229]" />
          </div>
          <p className="text-xs sm:text-[13px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] truncate whitespace-nowrap">
            {totalCount > 0 ? `${Math.round((confirmedCount / totalCount) * 100)}% confirmadas` : 'Sin registros'}
          </p>
        </div>

        {/* KPI 3: Pendiente TPV */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between relative overflow-hidden min-w-0 transition-colors duration-200 motion-reduce:transition-none hover:border-[#8B5CF6]/50 dark:hover:border-[#8B5CF6]/60">
          <div className="flex items-center justify-between gap-1.5 min-w-0">
            <p className="text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
              Pendiente TPV
            </p>
            {pendingCount > 0 ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EDE9FE] dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD] text-[10px] sm:text-[11px] font-bold border border-[#8B5CF6]/30 whitespace-nowrap shrink-0">
                {pendingCount} pend.
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F0FCCF] dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] text-[10px] sm:text-[11px] font-bold border border-[#B7F229]/50 whitespace-nowrap shrink-0">
                Al día
              </span>
            )}
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#7C3AED] dark:text-[#C4B5FD] tracking-tight font-mono tabular-nums">
              {pendingCount}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
            Cobro mostrador / split
          </p>
        </div>

        {/* KPI 4: Facturación Total */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between relative overflow-hidden min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <p className="text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
              Facturación Total
            </p>
            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-mono tabular-nums whitespace-nowrap">
              {formatEuro(totalAmountSum)}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-300 truncate whitespace-nowrap">
            Tarifas de pista sumadas
          </p>
        </div>
      </section>

      {/* ======================================================================
          4. BARRA DE BÚSQUEDA Y FILTROS MINIMALISTAS
          ====================================================================== */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {/* Buscador minimalista */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por titular, pista o PIN..."
            className="w-full h-11 pl-10 pr-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#B7F229] transition shadow-2xs"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Selectores Dinámicos: Pista, Fecha y Acceso Rápido Todas las fechas */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <div className="relative flex-1 sm:flex-none min-w-[140px] flex items-center justify-between">
            <select
              value={courtFilter}
              onChange={(e) => setCourtFilter(e.target.value)}
              className="w-full h-11 pl-4 pr-9 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#B7F229] transition shadow-2xs cursor-pointer appearance-none"
              title="Filtrar por pista de la sede activa"
            >
              <option value="all">Todas las Pistas</option>
              {availableCourts.map((court) => (
                <option key={court.id} value={court.id}>
                  {court.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative flex-1 sm:flex-none min-w-[140px] flex items-center justify-between">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full h-11 pl-4 pr-9 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#B7F229] transition shadow-2xs cursor-pointer appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              title="Filtrar por fecha específica"
            />
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={() => setDateFilter(dateFilter === '' ? todayStr : '')}
            className={`h-11 px-3.5 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
              dateFilter === ''
                ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                : 'bg-white dark:bg-slate-900 text-[#0B1A2D] dark:text-slate-200 border-slate-200/80 dark:border-slate-800 hover:border-[#0B1A2D]/40'
            }`}
          >
            {dateFilter === '' ? 'Ver solo hoy' : 'Todas las fechas'}
          </button>
        </div>
      </div>

      {/* ======================================================================
          5. LISTADO DE RESERVAS (Renderizado directamente sobre el fondo limpio)
          ====================================================================== */}
      <div className="space-y-4 pt-1">
        <div className="flex items-center justify-between text-[13px] text-slate-600 dark:text-slate-300 px-1">
          <span className="font-semibold uppercase tracking-wider">
            {filteredBookings.length} {filteredBookings.length === 1 ? 'Reserva' : 'Reservas'} encontradas
          </span>
          <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
            {dateFilter ? `Fecha: ${formatDateDdMmYyyy(dateFilter)}` : 'Histórico completo'}
          </span>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-10 sm:p-12 text-center text-slate-500 dark:text-slate-400 text-sm rounded-2xl bg-white/60 dark:bg-[#0E2239]/60 border border-dashed border-slate-200 dark:border-[#1A314D]">
            <Calendar className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="font-bold text-base text-[#0B1A2D] dark:text-white">
              No se encontraron reservas
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-sm mx-auto">
              No hay registros que coincidan con los filtros seleccionados. Prueba a ver todas las fechas o cambiar de pista.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {dateFilter !== '' && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="px-4 py-2.5 bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] rounded-full text-xs sm:text-sm font-bold transition active:scale-95 cursor-pointer"
                >
                  Ver todas las fechas
                </button>
              )}
              {dateFilter !== todayStr && (
                <button
                  type="button"
                  onClick={() => setDateFilter(todayStr)}
                  className="px-4 py-2.5 bg-[#0B1A2D] dark:bg-white/10 text-white rounded-full text-xs sm:text-sm font-bold transition hover:opacity-90 active:scale-95 cursor-pointer"
                >
                  Volver a la fecha actual
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => {
              const itemData = mapBookingToItemData(b);
              return (
                <BookingListItem
                  key={b.id}
                  booking={itemData}
                  onClick={() => handleOpenBookingDetail(b)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Sheet Drawer de Detalle Operativo */}
      <ReservationDrawer
        isOpen={!!selectedDrawerBooking}
        reservation={selectedDrawerBooking}
        onClose={() => setSelectedDrawerBooking(null)}
        onOpenPlayerProfile={(playerName) => {
          setSelectedDrawerBooking(null);
          navigateToPlayerProfile(playerName);
        }}
      />
    </div>
  );
};

export default AllBookingsPage;
