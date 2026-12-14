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
import { AdminHorizontalScroll, AdminTaskSheet } from './AdminUI';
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
    openMatches,
    customers,
    setAdminTab,
    setSelectedCustomerId,
    openBookingDetail,
    openNewBookingSheet,
    openNewMatchSheet,
    openMatchDetail,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
  } = useApp();

  const [showAllQuickActions, setShowAllQuickActions] = useState(false);
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);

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
    ? 'Todo el club'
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

  const todayOpenMatches = React.useMemo(() => {
    return openMatches
      .filter((m) => {
        if (m.players.length >= 4) return false;
        const mDate = m.startTime.includes('T')
          ? m.startTime.split('T')[0]
          : m.startTime.slice(0, 10);
        if (mDate !== todayIso) return false;
        if (!isConsolidatedView) {
          const court = courts.find((c) => c.id === m.courtId);
          const vId = m.venueId || court?.venueId || 'venue-san-mateo';
          if (vId !== selectedVenueId) return false;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [openMatches, courts, isConsolidatedView, selectedVenueId, todayIso]);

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
    <div className="max-w-7xl mx-auto pb-10 space-y-8 sm:space-y-9 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          1. CABECERA PRINCIPAL: SALUDO + SEDE IZQ + ACCIÓN +48 DERECHA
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
            onClick={() => setIsCreateSheetOpen(true)}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Crear"
            aria-label="Crear"
          >
            <Plus className="w-5 h-5 stroke-2" />
          </button>
        }
      />

      {/* ======================================================================
          2. ACCIONES RÁPIDAS (AIRE Y PROPORCIONES EQUILIBRADAS)
          ====================================================================== */}
      <section className="space-y-5">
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

        {/* Botones Principales 48px */}
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() =>
              openNewBookingSheet(
                {
                  date: todayIso,
                  venueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
                },
                { syncAgendaDate: false }
              )
            }
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#a3dd1c] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-2 text-[#0B1A2D] shrink-0" />
            <span>Nueva reserva</span>
          </button>

          <button
            type="button"
            onClick={() =>
              openNewMatchSheet({
                defaultDate: todayIso,
                defaultVenueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
              })
            }
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-2 text-[#B7F229] shrink-0" />
            <span>Nueva partida</span>
          </button>
        </div>

        {/* 4 Accesos Circulares 56px con icono 24px */}
        <div className="grid grid-cols-4 gap-3.5 text-center pt-1.5">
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
          <div className="grid grid-cols-4 gap-3.5 text-center mt-3 pt-4 border-t border-slate-200/80 dark:border-[#1A314D] animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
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
          3. RENDIMIENTO EN VIVO (JERARQUÍA PROPORCIONAL POR IMPORTANCIA, NO CLONES)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Rendimiento en vivo
          </h2>
          <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap shrink-0">
            Hoy · {activeVenueLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Bloque principal protagonista: Ocupación actual */}
          <button
            type="button"
            onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
            className="col-span-2 lg:col-span-6 rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-left text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:bg-[#132A45] transition cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                  Ocupación actual
                </span>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-[34px] sm:text-[38px] leading-none font-extrabold tabular-nums text-white">
                    {occupancyPercentage}%
                  </span>
                  <span className="text-[13px] font-semibold text-slate-300 tabular-nums">
                    {occupiedCourtsCount}/{totalCourtsCount} pistas activas
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0B1A2D]" />
                <span>En vivo</span>
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#B7F229] transition-all duration-300 motion-reduce:transition-none"
                  style={{ width: `${Math.max(0, Math.min(100, occupancyPercentage))}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[12px] text-slate-300">
                <span>Cuadrante operativo en tiempo real</span>
                <span className="font-bold text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                  <span>Ver pistas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </button>

          {/* Bloque secundario: Facturación hoy */}
          <button
            type="button"
            onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
            className="col-span-1 lg:col-span-3 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Facturación hoy
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10.5px] font-bold tabular-nums shrink-0">
                {todayActiveBookings.length} res.
              </span>
            </div>
            <div>
              <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                {formatEuro(totalTodayBookingsAmount)}
              </div>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                Cobrado {formatEuro(paidTodaySum)}
              </p>
            </div>
          </button>

          {/* Bloque compacto de estado/alerta: Pendiente de cobro */}
          <button
            type="button"
            onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
            className={`col-span-1 lg:col-span-3 rounded-[20px] bg-white dark:bg-[#0E2239] border p-5 sm:p-6 text-left transition cursor-pointer flex flex-col justify-between gap-3.5 ${
              pendingTodaySum > 0
                ? 'border-rose-300 dark:border-rose-500/45 hover:border-rose-400'
                : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[#244369]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Pendiente cobro
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold tabular-nums shrink-0 ${
                  pendingTodaySum > 0
                    ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                }`}
              >
                {pendingTodayCount > 0 ? `${pendingTodayCount}` : 'Al día'}
              </span>
            </div>
            <div>
              <div
                className={`text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums ${
                  pendingTodaySum > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#0B1A2D] dark:text-white'
                }`}
              >
                {formatEuro(pendingTodaySum)}
              </div>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                {pendingTodaySum > 0 ? 'Liquidar en TPV o enlace' : 'Sin cobros pendientes hoy'}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* ======================================================================
          4. PARTIDAS ABIERTAS HOY (PEEK DEGRADADO SIN BARRA VISIBLE, SOLO SI HAY)
          ====================================================================== */}
      {todayOpenMatches.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight break-words">
                Partidas abiertas hoy
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 text-[#8B5CF6] dark:text-[#C4B5FD] text-[11px] font-extrabold tabular-nums shrink-0">
                {todayOpenMatches.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigateAdmin('matches', '/gestion/partidas')}
              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity whitespace-nowrap shrink-0"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <AdminHorizontalScroll
            bleedOnMobile
            fadeSurface="page"
            trackClassName="flex gap-4 pb-1"
          >
            {todayOpenMatches.map((m) => {
              const openSlots = Math.max(0, 4 - m.players.length);
              const timeHm = m.startTime.includes('T')
                ? m.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || '19:30'
                : m.startTime.slice(0, 5);
              const courtNameShort = cleanCourtDisplayName(m.courtName);
              const playersLabel =
                m.players.length > 0
                  ? m.players.map((p) => p.name.split(' ')[0]).join(', ')
                  : 'Sin jugadores aún';

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => openMatchDetail(m.id)}
                  className="w-[78vw] min-w-[264px] max-w-[296px] snap-start shrink-0 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/50 p-4 sm:p-5 text-left transition cursor-pointer space-y-3.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums break-words">
                        {timeHm} h · {courtNameShort}
                      </div>
                      <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                        Nivel {m.minLevel.toFixed(1)}–{m.maxLevel.toFixed(1)} · {m.gender === 'female' ? 'Fem.' : m.gender === 'male' ? 'Masc.' : 'Mixta'}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-extrabold tabular-nums shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
                      <span>{openSlots} {openSlots === 1 ? 'hueco' : 'huecos'}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      {m.players.map((p, idx) => (
                        <span
                          key={`${m.id}-p-${idx}`}
                          className="w-7 h-7 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-white border-2 border-white dark:border-[#0E2239] text-[10px] font-extrabold flex items-center justify-center"
                        >
                          {p.name.slice(0, 2).toUpperCase()}
                        </span>
                      ))}
                      {Array.from({ length: openSlots }).map((_, slotIdx) => (
                        <span
                          key={`${m.id}-free-${slotIdx}`}
                          className="w-7 h-7 rounded-full border border-dashed border-[#8B5CF6]/70 bg-[#8B5CF6]/8 text-[#8B5CF6] text-[11px] font-semibold flex items-center justify-center"
                        >
                          ·
                        </span>
                      ))}
                    </div>

                    <div className="min-w-0 text-right">
                      <div className="text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 truncate">
                        {playersLabel}
                      </div>
                      <div className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {m.players.length}/4 jugadores
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </AdminHorizontalScroll>
        </section>
      )}

      {/* ======================================================================
          5. PRÓXIMAS RESERVAS DE HOY (FILA UNIFICADA <BookingListItem />)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight break-words">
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
          <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-8 border border-dashed border-[#E5E7EB] dark:border-[#1A314D] text-center space-y-3">
            <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-[16px] font-bold text-[#0B1A2D] dark:text-white">
                No hay reservas registradas en esta sede
              </h3>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                Crea una reserva directa o cambia a Todo el club para revisar la red completa.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openNewBookingSheet(
                  {
                    date: todayIso,
                    venueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
                  },
                  { syncAgendaDate: false }
                )
              }
              className="min-h-[48px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-[13.5px] shadow-2xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-2" />
              <span>Crear reserva</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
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

      {/* Sheet corta de creación desde +48 de cabecera */}
      <AdminTaskSheet
        isOpen={isCreateSheetOpen}
        onClose={() => setIsCreateSheetOpen(false)}
        title="Crear"
        subtitle="Elige qué quieres registrar ahora"
      >
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setIsCreateSheetOpen(false);
              openNewBookingSheet(
                {
                  date: todayIso,
                  venueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
                },
                { syncAgendaDate: false }
              );
            }}
            className="w-full min-h-[56px] p-4 rounded-2xl bg-[#B7F229]/20 hover:bg-[#B7F229]/30 border border-[#B7F229]/60 flex items-center justify-between gap-3 text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">Nueva reserva</div>
                <div className="text-xs text-[#64748B] dark:text-slate-300">Asignar pista, fecha y jugadores</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsCreateSheetOpen(false);
              openNewMatchSheet({
                defaultDate: todayIso,
                defaultVenueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
              });
            }}
            className="w-full min-h-[56px] p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">Nueva partida abierta</div>
                <div className="text-xs text-[#64748B] dark:text-slate-300">Abrir convocatoria nivelada para socios</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>
        </div>
      </AdminTaskSheet>
    </div>
  );
};

export default ClubDashboard;
