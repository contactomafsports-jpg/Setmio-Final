import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  Users,
  ArrowRight,
  Trophy,
  GraduationCap,
  Settings,
  Clock,
  Zap,
  Building2,
  CreditCard,
  Shield,
  Plus,
} from 'lucide-react';
import { ReservationDrawer, ReservationDrawerData } from './ReservationDrawer';
import { AdminSectionHeader } from './AdminSectionHeader';
import { formatDateDdMmYyyy, formatEuro, formatRatioQuantity, getTodayIso } from '../../lib/format';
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
    navigateToPlayerProfile,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
  } = useApp();

  const [selectedReservation, setSelectedReservation] = useState<ReservationDrawerData | null>(null);
  const [showAllQuickActions, setShowAllQuickActions] = useState(false);

  const nonConsolidatedVenues = venues.filter((v) => v.id !== 'all');
  const todayIso = getTodayIso();

  // Dynamic court & financial metrics: "Todas las sedes" sums all venues strictly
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
  const occupancyPercentage = totalCourtsCount > 0 ? Math.round((occupiedCourtsCount / totalCourtsCount) * 100) : 0;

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

  // User Greeting
  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Mateo';

  // Derive Próximas Reservas de Hoy directly from coherent context bookings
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
      const endHm = b.endTime?.split('T')[1]?.slice(0, 5) || b.startTime.split('T')[1]?.slice(0, 5) || '23:59';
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

    const mapped: ReservationDrawerData[] = chosen.map((b) => {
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
      const paymentState = resolvePaymentStatus(b);

      return {
        id: b.id,
        venueId: resolvedVenueId,
        venueName: b.venueName || venueObj?.name,
        venueShortName: b.venueShortName || venueObj?.shortName,
        courtId: b.courtId,
        courtName: cleanCourtDisplayName(b.courtName || court?.name),
        courtType: court?.courtType || 'Indoor Cristal Pro',
        sport: bDate !== todayIso ? `${formatDateDdMmYyyy(bDate)} · Pádel Indoor` : 'Pádel Indoor WPT',
        timeSlot: `${startHm} - ${endHm}`,
        startTime: b.startTime,
        endTime: b.endTime,
        creatorName: b.creatorName,
        creatorPhone: customer?.phone || '+34 611 22 33 44',
        creatorMemberNum: customer?.isMember ? `Socio #${customer.memberNum}` : 'Cliente',
        category: b.category || (b.isSplitPayment ? 'match' : 'private'),
        mode: b.mode || 'friendly',
        gender: b.gender || 'mixed',
        title: b.title || (b.category === 'academy' ? 'Clase de Escuela' : b.isSplitPayment ? 'Pádel Abierto' : 'Reserva Privada'),
        accessPin: b.accessPin || court?.accessPin || '4821#',
        status: bookingState.label,
        paymentStatus: b.paymentStatus,
        totalPrice: b.totalPrice,
        lightsStatus: court?.isLightOn ? 'on' : 'auto',
        matchScore: b.matchScore,
        notes: b.notes,
        participants: b.participants?.map((p) => {
          const pCustomer = customers.find((c) => c.name.toLowerCase() === p.name.toLowerCase());
          return {
            name: p.name,
            level: p.level ?? pCustomer?.level ?? 4.0,
            paid: p.paid,
            amount: p.amount,
            paymentMethod: p.paid ? 'Online / Monedero' : 'Pendiente de cobro',
            statusText: p.paid ? 'Pagado' : paymentState.label,
          };
        }),
      };
    });

    return { displayedBookings: mapped, isShowingNextScheduled: usingFutureFallback };
  }, [bookings, courts, customers, venues, selectedVenueId, isConsolidatedView, todayIso]);

  const calculateDurationMinutes = (startStr?: string, endStr?: string, slotStr?: string): number => {
    let s = startStr || '';
    let e = endStr || '';
    if ((!s || !e) && slotStr && slotStr.includes('-')) {
      const parts = slotStr.split('-').map((p) => p.trim());
      s = parts[0];
      e = parts[1];
    }
    if (!s || !e) return 90;
    const parseToMins = (val: string) => {
      const timePart = val.includes('T') ? val.split('T')[1].slice(0, 5) : val.slice(0, 5);
      const [h, m] = timePart.split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    const startM = parseToMins(s);
    let endM = parseToMins(e);
    if (endM < startM) endM += 24 * 60;
    const diff = endM - startM;
    return diff > 0 ? diff : 90;
  };

  const cleanVenueName = (name?: string) => {
    if (!name) return 'Narón';
    let clean = name.replace(/\s*\((?:Central|Centro)\)/gi, '').replace(/\bCentral\b/gi, '').trim();
    clean = clean.replace(/^Sede\s+/i, '').replace(/·.*$/, '').trim();
    if (!clean || clean.toLowerCase() === 'san mateo') return 'Narón';
    return clean;
  };

  const navigateAdmin = (tab: Parameters<typeof setAdminTab>[0], subPath: string) => {
    setAdminTab(tab);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subPath, currentTenant.slug));
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-8 space-y-6 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          1. CABECERA UNIFICADA + BOTÓN DE CREACIÓN PRIMARIA (+)
          ====================================================================== */}
      <AdminSectionHeader
        title={`Hola, ${firstName}`}
        rightSlot={
          <button
            type="button"
            onClick={() => navigateAdmin('new_booking', '/gestion/reservas/nueva')}
            className="w-11 h-11 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Nueva reserva"
            aria-label="Nueva reserva"
          >
            <Plus className="w-[22px] h-[22px] stroke-[2.5]" />
          </button>
        }
      />

      {/* ======================================================================
          2. ACCIONES RÁPIDAS (JERARQUÍA CLARA, ICONOS NEUTROS)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Acciones Rápidas
          </h2>
          <button
            type="button"
            onClick={() => setShowAllQuickActions(!showAllQuickActions)}
            className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors duration-200 motion-reduce:transition-none whitespace-nowrap shrink-0"
          >
            <span>{showAllQuickActions ? 'Ver principales' : 'Ver todas'}</span>
            <ArrowRight className={`w-3.5 h-3.5 transition-transform duration-200 motion-reduce:transition-none ${showAllQuickActions ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Botones Principales: Lima #B7F229 estrictamente en acción primaria "Nueva reserva" */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigateAdmin('new_booking', '/gestion/reservas/nueva')}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-98 text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#a3dd1c] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5] text-[#0B1A2D] shrink-0" />
            <span>Nueva reserva</span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('new_match', '/gestion/partidas/nueva')}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#132A45] dark:hover:bg-[#1B385B] active:scale-98 text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5] text-white shrink-0" />
            <span>Nueva partida</span>
          </button>
        </div>

        {/* 4 Accesos Circulares Principales con icono neutro */}
        <div className="grid grid-cols-4 gap-3 text-center pt-1">
          <button
            type="button"
            onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Reservas
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('matches', '/gestion/partidas')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <span className="material-symbols-outlined text-[22px] sm:text-[24px] select-none leading-none">
                sports_tennis
              </span>
            </div>
            <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Partidas
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('tournaments', '/gestion/torneos')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Torneos
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('academy', '/gestion/escuela')}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
              Escuela
            </span>
          </button>
        </div>

        {/* Módulos Adicionales si se pulsa "Ver todas" */}
        {showAllQuickActions && (
          <div className="grid grid-cols-4 gap-3 text-center mt-3 pt-4 border-t border-slate-200/80 dark:border-slate-800 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
            <button
              type="button"
              onClick={() => navigateAdmin('pos_cafe', '/gestion/tpv')}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                TPV Club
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
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <Users className="w-5 h-5" />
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
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Equipos
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('settings', '/gestion/ajustes')}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                <Settings className="w-5 h-5" />
              </div>
              <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Ajustes
              </span>
            </button>
          </div>
        )}
      </section>

      {/* ======================================================================
          3. RENDIMIENTO EN VIVO (PERIODO + SEDE + COBRADO VS PENDIENTE COHERENTE)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Rendimiento en Vivo
          </h2>
          <span className="text-[12.5px] sm:text-[13px] font-medium text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0">
            Hoy, {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} · {activeVenueLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Tarjeta 1: Ocupación en tiempo real */}
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-5 sm:p-6 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] space-y-4">
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 block">
                  Ocupación en tiempo real · {activeVenueLabel}
                </span>
                <div className="flex flex-wrap items-baseline gap-2 mt-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-mono tabular-nums">
                    {occupancyPercentage}%
                  </span>
                  <span className="text-[12.5px] font-bold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    {formatRatioQuantity(occupiedCourtsCount, totalCourtsCount, 'pista', 'pistas')}
                  </span>
                </div>
              </div>

              <span className="text-[12px] font-bold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>Ahora</span>
              </span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
              <div
                className="bg-[#0B1A2D] dark:bg-sky-400 h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                style={{ width: `${Math.min(100, Math.max(5, occupancyPercentage))}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12.5px] sm:text-[13px] font-medium text-[#64748B] dark:text-slate-300 pt-1">
              <span>{todayActiveBookings.length} reservas hoy</span>
              <span>Turno pico: 18:30 – 22:30</span>
            </div>
          </div>

          {/* Tarjeta 2: Cobros de hoy (coherente con reservas) */}
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-5 sm:p-6 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300">
                Reservas de hoy · {activeVenueLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
                {todayActiveBookings.length} {todayActiveBookings.length === 1 ? 'reserva' : 'reservas'}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1">
              <div>
                <div className="text-3xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-mono tabular-nums whitespace-nowrap">
                  {formatEuro(totalTodayBookingsAmount)}
                </div>
                <span className="text-[12px] text-[#64748B] dark:text-slate-400">
                  Importe total reservado hoy
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
                className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 hover:underline cursor-pointer shrink-0 whitespace-nowrap"
              >
                Ver desglose →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-4 pt-3.5 border-t border-slate-200/70 dark:border-[#1A314D]">
              <div className="flex items-center justify-between gap-1.5 min-w-0">
                <span className="text-[12.5px] text-emerald-700 dark:text-emerald-300 font-semibold whitespace-nowrap">
                  Cobrado
                </span>
                <span className="text-[13px] sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatEuro(paidTodaySum)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1.5 pl-3 border-l border-slate-200/70 dark:border-[#1A314D] min-w-0">
                <span className="text-[12.5px] text-amber-700 dark:text-amber-300 font-semibold whitespace-nowrap">
                  Pendiente ({pendingTodayCount})
                </span>
                <span className="text-[13px] sm:text-sm font-bold text-amber-700 dark:text-amber-300 font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatEuro(pendingTodaySum)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================
          4. PRÓXIMAS RESERVAS DE HOY (SIN PIN, PISTA COMPLETA, ESTADO UNIFICADO)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="text-[19px] sm:text-[20px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Próximas Reservas de Hoy
            </h2>
            {isShowingNextScheduled && (
              <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
                Sin franjas pendientes hoy · Mostrando las próximas reservas programadas
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigateAdmin('all_bookings', '/gestion/reservas/todas')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] hover:border-[#0B1A2D] dark:hover:border-white/40 text-[13px] font-bold text-[#0B1A2D] dark:text-white transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-95 whitespace-nowrap shrink-0 shadow-2xs"
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>Todas las reservas</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {displayedBookings.length === 0 ? (
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-8 border border-dashed border-slate-200 dark:border-[#1A314D] text-center space-y-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-[13px] shadow-2xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Crear reserva</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {displayedBookings.map((item) => {
              const sourceBooking = bookings.find((b) => b.id === item.id);
              const bookingStatus = resolveBookingStatus(
                sourceBooking || { status: 'confirmed', startTime: item.startTime, endTime: item.endTime }
              );
              const paymentStatus = resolvePaymentStatus(
                sourceBooking || {
                  status: 'confirmed',
                  paymentStatus: item.paymentStatus || 'pending',
                  totalPrice: Number(item.totalPrice || 0),
                  participants: [],
                }
              );

              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedReservation(item)}
                  className="bg-white dark:bg-[#0E2239] rounded-2xl p-5 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] space-y-3.5 cursor-pointer transition duration-200 motion-reduce:transition-none hover:border-[#0B1A2D]/40 dark:hover:border-white/30 group min-w-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    {/* Pastilla de Horario con Acento Violeta Corporativo (#8B5CF6) */}
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDE9FE] dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#6D28D9] dark:text-[#C4B5FD] text-[12px] font-bold tracking-tight whitespace-nowrap shrink-0">
                      <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                      <span>{item.timeSlot}</span>
                      <span className="opacity-85 font-semibold">· {calculateDurationMinutes(item.startTime, item.endTime, item.timeSlot)} min</span>
                    </span>
                    <span className="text-[12px] font-semibold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap">
                      {item.courtName}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3 min-w-0">
                    <div className="min-w-0 flex-1 space-y-1">
                      {isConsolidatedView && (item.venueShortName || item.venueName) && (
                        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#64748B] dark:text-slate-300 tracking-tight">
                          <Building2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{cleanVenueShortName(item.venueShortName || item.venueName, item.venueId)}</span>
                        </div>
                      )}
                      <h4 className="text-[16px] font-bold text-[#0B1A2D] dark:text-white truncate">
                        {item.creatorName}
                      </h4>
                      <p className="text-[13px] text-[#64748B] dark:text-slate-300 leading-snug">
                        {item.title} · {item.sport}
                      </p>
                    </div>
                    <span className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-white font-mono tabular-nums shrink-0 whitespace-nowrap">
                      {typeof item.totalPrice === 'number'
                        ? formatEuro(item.totalPrice)
                        : item.totalPrice}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 gap-2 min-w-0">
                    <span className={`inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-1 rounded-full border whitespace-nowrap shrink-0 ${bookingStatus.badgeClass}`}>
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${bookingStatus.dotClass}`} />
                      <span>{bookingStatus.label}</span>
                    </span>

                    <span className={`inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-1 rounded-full border whitespace-nowrap shrink-0 ${paymentStatus.badgeClass}`}>
                      <span>{paymentStatus.label}</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ======================================================================
          DRAWER / MODAL OPERATIVO COMPLETO (Bottom Sheet táctil)
          ====================================================================== */}
      <ReservationDrawer
        isOpen={!!selectedReservation}
        reservation={selectedReservation}
        onClose={() => setSelectedReservation(null)}
        onOpenPlayerProfile={(playerName) => {
          setSelectedReservation(null);
          navigateToPlayerProfile(playerName, 'dashboard');
        }}
      />
    </div>
  );
};

export default ClubDashboard;
