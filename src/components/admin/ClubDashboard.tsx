import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  Users,
  ArrowRight,
  Trophy,
  Award,
  GraduationCap,
  Settings,
  CreditCard,
  Shield,
  Plus,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import { BookingListItem, BookingListItemData } from './BookingListItem';
import { formatDateDdMmYyyy, formatEuro, getTodayIso } from '../../lib/format';
import {
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';

export const ClubDashboard: React.FC = () => {
  const {
    currentTenant,
    currentUser,
    courts,
    bookings,
    customers,
    setAdminTab,
    setSelectedCustomerId,
    openBookingDetail,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
  } = useApp();

  const [showAllQuickActions, setShowAllQuickActions] = useState(false);

  const nonConsolidatedVenues = venues.filter((v) => v.id !== 'all');
  const todayIso = getTodayIso();

  const venueCourts = isConsolidatedView
    ? courts
    : courts.filter((c) => (c.venueId || 'venue-san-mateo') === selectedVenueId);

  const totalCourtsCount =
    venueCourts.length ||
    (isConsolidatedView
      ? nonConsolidatedVenues.reduce((acc, v) => acc + v.courtsCount, 0)
      : selectedVenue.courtsCount) ||
    24;

  const occupiedCourtsCount = Math.min(
    totalCourtsCount,
    isConsolidatedView
      ? nonConsolidatedVenues.reduce((acc, v) => acc + v.occupiedCourtsNow, 0)
      : selectedVenue.occupiedCourtsNow || 0
  );
  const occupancyPercentage =
    totalCourtsCount > 0 ? Math.round((occupiedCourtsCount / totalCourtsCount) * 100) : 0;

  const activeVenueLabel = isConsolidatedView
    ? `Todas las sedes · ${nonConsolidatedVenues.length}`
    : cleanVenueShortName(selectedVenue.shortName || selectedVenue.name, selectedVenueId);

  const todayActiveBookings = React.useMemo(() => {
    return bookings.filter((b) => {
      if (b.status === 'canceled') return false;
      const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
      if (bDate !== todayIso) return false;
      if (!isConsolidatedView) {
        const court = courts.find((c) => c.id === b.courtId);
        const vId = b.venueId || court?.venueId || 'venue-san-mateo';
        if (vId !== selectedVenueId) return false;
      }
      return true;
    });
  }, [bookings, courts, isConsolidatedView, selectedVenueId, todayIso]);

  const { paidTodaySum, pendingTodaySum, pendingTodayCount } = React.useMemo(() => {
    let paid = 0;
    let pending = 0;
    let pendingCount = 0;
    for (const b of todayActiveBookings) {
      const payment = resolvePaymentStatus(b);
      paid += payment.paidAmount;
      pending += payment.pendingAmount;
      if (payment.pendingAmount > 0) pendingCount += 1;
    }
    return {
      paidTodaySum: Math.round(paid * 100) / 100,
      pendingTodaySum: Math.round(pending * 100) / 100,
      pendingTodayCount: pendingCount,
    };
  }, [todayActiveBookings]);

  const totalTodayBookingsAmount = Math.round((paidTodaySum + pendingTodaySum) * 100) / 100;

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Mateo';

  const { displayedBookings, isShowingNextScheduled } = React.useMemo(() => {
    const nowHm = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;

    const venueActiveBookings = bookings
      .filter((b) => {
        if (b.status === 'canceled') return false;
        if (!isConsolidatedView) {
          const court = courts.find((c) => c.id === b.courtId);
          const vId = b.venueId || court?.venueId || 'venue-san-mateo';
          if (vId !== selectedVenueId) return false;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const todayFiltered = venueActiveBookings.filter((b) => {
      const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
      return bDate === todayIso;
    });

    const upcomingToday = todayFiltered.filter((b) => {
      const endHm =
        b.endTime?.split('T')[1]?.slice(0, 5) ||
        b.startTime.split('T')[1]?.slice(0, 5) ||
        '23:59';
      return endHm >= nowHm;
    });

    const futureScheduled = venueActiveBookings.filter((b) => {
      const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
      return bDate > todayIso;
    });

    let chosen = upcomingToday.slice(0, 3);
    let usingFutureFallback = false;

    if (chosen.length === 0 && todayFiltered.length > 0) {
      chosen = todayFiltered.slice(0, 3);
    } else if (chosen.length === 0 && futureScheduled.length > 0) {
      chosen = futureScheduled.slice(0, 3);
      usingFutureFallback = true;
    }

    const mapped: BookingListItemData[] = chosen.map((b) => {
      const court = courts.find((c) => c.id === b.courtId);
      const resolvedVenueId = b.venueId || court?.venueId || 'venue-san-mateo';
      const venueObj = venues.find((v) => v.id === resolvedVenueId);
      const customer = customers.find(
        (c) => c.id === b.creatorId || c.name.toLowerCase() === b.creatorName.toLowerCase()
      );
      const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
      const startHm = b.startTime.split('T')[1]?.slice(0, 5) || '18:00';
      const endHm = b.endTime?.split('T')[1]?.slice(0, 5) || '19:30';
      const bookingState = resolveBookingStatus(b);

      return {
        id: b.id,
        venueId: resolvedVenueId,
        venueName: b.venueName || venueObj?.name,
        venueShortName: cleanVenueShortName(b.venueShortName || venueObj?.shortName, resolvedVenueId),
        courtId: b.courtId,
        courtName: cleanCourtDisplayName(b.courtName || court?.name),
        courtType: court?.courtType || 'Indoor Cristal Pro',
        sport: bDate !== todayIso ? formatDateDdMmYyyy(bDate) : '',
        timeSlot: `${startHm}–${endHm}`,
        startTime: b.startTime,
        endTime: b.endTime,
        creatorName: b.creatorName,
        creatorPhone: customer?.phone || '+34 611 22 33 44',
        creatorMemberNum: customer?.isMember ? `Socio #${customer.memberNum}` : 'Cliente',
        category: b.category || (b.isSplitPayment ? 'match' : 'private'),
        mode: b.mode || 'friendly',
        gender: b.gender || 'mixed',
        title:
          b.title ||
          (b.category === 'academy'
            ? 'Clase de Escuela'
            : b.isSplitPayment
              ? 'Pádel Abierto'
              : 'Reserva Privada'),
        status: bookingState.label,
        bookingStatusCode: b.status,
        paymentStatus: b.paymentStatus,
        totalPrice: b.totalPrice,
        lightsStatus: court?.isLightOn ? 'on' : 'auto',
        notes: b.notes,
        participants: b.participants?.map((p) => {
          const pCustomer = customers.find((c) => c.name.toLowerCase() === p.name.toLowerCase());
          return {
            name: p.name,
            level: p.level ?? pCustomer?.level ?? 4.0,
            paid: p.paid,
            amount: p.amount,
          };
        }),
      };
    });

    return { displayedBookings: mapped, isShowingNextScheduled: usingFutureFallback };
  }, [bookings, courts, customers, venues, selectedVenueId, isConsolidatedView, todayIso]);

  const navigateAdmin = (tab: Parameters<typeof setAdminTab>[0], subPath: string) => {
    setAdminTab(tab);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subPath, currentTenant.slug));
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-8 space-y-6 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          1. CABECERA SALUDO (26px) + ACCESO DIRECTO A AJUSTES (SIN +)
          ====================================================================== */}
      <AdminSectionHeader
        title={`Hola, ${firstName}`}
        compactTitle="Inicio"
        eyebrow={currentTenant?.name}
        variant="principal"
        allowAllVenues={true}
        rightSlot={
          <button
            type="button"
            onClick={() => navigateAdmin('settings', '/gestion/ajustes')}
            className="w-11 h-11 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center justify-center shrink-0 transition cursor-pointer active:scale-95"
            title="Ajustes del club"
            aria-label="Ajustes del club"
          >
            <Settings className="w-5 h-5" />
          </button>
        }
      />

      {/* ======================================================================
          2. ACCIONES RÁPIDAS (BOTONES 56px + CÍRCULOS 56px / ICONO 24px)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Acciones rápidas
          </h2>
          <button
            type="button"
            onClick={() => setShowAllQuickActions(!showAllQuickActions)}
            className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors duration-200 motion-reduce:transition-none whitespace-nowrap shrink-0"
          >
            <span>{showAllQuickActions ? 'Ver menos' : 'Ver más'}</span>
            <ArrowRight
              className={`w-3.5 h-3.5 transition-transform duration-200 motion-reduce:transition-none ${
                showAllQuickActions ? 'rotate-90' : ''
              }`}
            />
          </button>
        </div>

        {/* Botones Principales 56px */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigateAdmin('new_booking', '/gestion/reservas/nueva')}
            className="w-full min-h-[56px] flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-extrabold text-[14px] shadow-2xs border border-[#a3dd1c] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4.5 h-4.5 stroke-[2.5] text-[#0B1A2D] shrink-0" />
            <span>Nueva reserva</span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('new_match', '/gestion/partidas/nueva')}
            className="w-full min-h-[56px] flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4.5 h-4.5 stroke-[2.5] text-[#B7F229] shrink-0" />
            <span>Nueva partida</span>
          </button>
        </div>

        {/* 4 Accesos Circulares 56px con icono 24px */}
        <div className="grid grid-cols-4 gap-3 text-center pt-1">
          <button
            type="button"
            onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Calendar className="w-6 h-6" />
            </div>
            <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Reservas
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('matches', '/gestion/partidas')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Trophy className="w-6 h-6" />
            </div>
            <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Partidas
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('tournaments', '/gestion/torneos')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Award className="w-6 h-6" />
            </div>
            <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Torneos
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('academy', '/gestion/escuela')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Escuela
            </span>
          </button>
        </div>

        {/* Módulos Adicionales si se pulsa "Ver más" */}
        {showAllQuickActions && (
          <div className="grid grid-cols-4 gap-3 text-center mt-3 pt-4 border-t border-slate-200/80 dark:border-[#1A314D] animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
            <button
              type="button"
              onClick={() => navigateAdmin('pos_cafe', '/gestion/tpv')}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <CreditCard className="w-6 h-6" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                TPV
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCustomerId(null);
                navigateAdmin('customers', '/gestion/socios');
              }}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Clientes
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('teams', '/gestion/equipos')}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <Shield className="w-6 h-6" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Equipos
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('courts_management', '/gestion/pistas')}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <Settings className="w-6 h-6" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Pistas
              </span>
            </button>
          </div>
        )}
      </section>

      {/* ======================================================================
          3. RENDIMIENTO EN VIVO (TIRA COMPACTA 3 COLUMNAS, SIN PASTEL, TABULAR)
          ====================================================================== */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Rendimiento en vivo
          </h2>
          <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap shrink-0 truncate max-w-[175px]">
            Hoy · {activeVenueLabel}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
            className="min-h-[82px] bg-white dark:bg-[#0E2239] rounded-[20px] p-3 border border-slate-200/80 dark:border-[#1A314D] text-left flex flex-col justify-between transition hover:border-[#0B1A2D]/30 dark:hover:border-white/25 cursor-pointer"
          >
            <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
              Ocupación
            </span>
            <div>
              <div className="text-[19px] sm:text-[21px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                {occupancyPercentage}%
              </div>
              <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums truncate mt-0.5">
                {occupiedCourtsCount}/{totalCourtsCount} pistas
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
            className="min-h-[82px] bg-white dark:bg-[#0E2239] rounded-[20px] p-3 border border-slate-200/80 dark:border-[#1A314D] text-left flex flex-col justify-between transition hover:border-[#0B1A2D]/30 dark:hover:border-white/25 cursor-pointer"
          >
            <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
              Hoy
            </span>
            <div>
              <div className="text-[19px] sm:text-[21px] leading-tight font-extrabold text-[#0B1A2D] dark:text-white tabular-nums truncate">
                {formatEuro(totalTodayBookingsAmount)}
              </div>
              <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums truncate mt-0.5">
                {todayActiveBookings.length}{' '}
                {todayActiveBookings.length === 1 ? 'reserva' : 'reservas'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
            className="min-h-[82px] bg-white dark:bg-[#0E2239] rounded-[20px] p-3 border border-slate-200/80 dark:border-[#1A314D] text-left flex flex-col justify-between transition hover:border-[#8B5CF6]/45 cursor-pointer"
          >
            <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
              Pendiente
            </span>
            <div>
              <div className="text-[19px] sm:text-[21px] leading-tight font-extrabold text-[#8B5CF6] tabular-nums truncate">
                {formatEuro(pendingTodaySum)}
              </div>
              <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums truncate mt-0.5">
                {pendingTodayCount} {pendingTodayCount === 1 ? 'cobro' : 'cobros'}
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* ======================================================================
          4. PRÓXIMAS RESERVAS DE HOY (FILA UNIFICADA <BookingListItem />)
          ====================================================================== */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight truncate">
              Próximas reservas
            </h2>
            {isShowingNextScheduled && (
              <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5">
                Mostrando próximas franjas programadas
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
            className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity whitespace-nowrap shrink-0"
          >
            <span>Todas</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {displayedBookings.length === 0 ? (
          <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-8 border border-dashed border-slate-200 dark:border-[#1A314D] text-center space-y-3">
            <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-[16px] font-bold text-[#0B1A2D] dark:text-white">
                No hay reservas registradas en esta sede
              </h3>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                Crea una reserva directa o cambia a todas las sedes para revisar la red completa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateAdmin('new_booking', '/gestion/reservas/nueva')}
              className="min-h-[48px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-[13.5px] shadow-2xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Crear reserva</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {displayedBookings.map((item) => (
              <BookingListItem
                key={item.id}
                booking={item}
                variant="compact"
                showDate={Boolean(item.sport)}
                onClick={() => openBookingDetail(item.id, 'dashboard')}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ClubDashboard;
