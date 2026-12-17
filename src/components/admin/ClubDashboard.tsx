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
  Layers,
  Receipt,
  ShoppingBag,
  Globe,
  Bot,
  Briefcase,
  Activity,
  Euro,
  Clock,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import { AdminHorizontalScroll, AdminKPICard } from './AdminUI';
import { AdminOpenMatchCard } from './AdminOpenMatchCard';
import { BookingListItem, BookingListItemData } from './BookingListItem';
import { formatDateDdMmYyyy, formatEuro, getTodayIso } from '../../lib/format';
import { getAdminNavConfig } from '../../lib/adminNavigation';
import {
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';
import {
  computeLiveCourtOccupancy,
  computeTodayBookingMetrics,
  getMemberRoleLabel,
} from '../../lib/demoMetrics';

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
    saveScrollSnapshot,
    consumeScrollSnapshot,
    venues,
    selectedVenueId,
    selectedVenue,
    isConsolidatedView,
    isMultiVenue,
  } = useApp();

  const [showAllQuickActions, setShowAllQuickActions] = useState(false);
  const matchesCarouselRef = React.useRef<HTMLDivElement | null>(null);
  const venueFilterKey = isConsolidatedView ? 'all' : selectedVenueId;
  const prevVenueFilterKeyRef = React.useRef(venueFilterKey);

  React.useEffect(() => {
    if (prevVenueFilterKeyRef.current !== venueFilterKey) {
      prevVenueFilterKeyRef.current = venueFilterKey;
      if (matchesCarouselRef.current) {
        matchesCarouselRef.current.scrollLeft = 0;
      }
    }
  }, [venueFilterKey]);

  React.useEffect(() => {
    const savedX = consumeScrollSnapshot('origin:dashboard_matches_x');
    if (savedX === null || savedX <= 0) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (matchesCarouselRef.current) {
          matchesCarouselRef.current.scrollLeft = savedX;
        }
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [consumeScrollSnapshot]);

  const navConfig = React.useMemo(
    () => getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues),
    [currentTenant, currentUser, isMultiVenue, venues]
  );
  const allowedTabs = React.useMemo(
    () => new Set(navConfig.allItems.map((item) => item.id)),
    [navConfig]
  );
  const canOpenSettings = allowedTabs.has('settings');
  const canOpenMatches = allowedTabs.has('matches');
  const bookingsListTab = navConfig.isAcademy ? ('agenda' as const) : ('all_bookings' as const);
  const bookingsListPath = navConfig.isAcademy ? '/gestion/reservas' : '/gestion/reservas/todas';

  const quickActionItems = React.useMemo(
    () =>
      [
        {
          tab: 'agenda' as const,
          path: '/gestion/reservas',
          icon: Calendar,
          label: navConfig.isAcademy ? 'Horarios' : 'Reservas',
        },
        { tab: 'matches' as const, path: '/gestion/partidas', icon: Trophy, label: 'Partidas' },
        { tab: 'tournaments' as const, path: '/gestion/competiciones', icon: Award, label: 'Competiciones' },
        {
          tab: 'academy' as const,
          path: '/gestion/escuela',
          icon: GraduationCap,
          label: navConfig.isAcademy ? 'Cursos' : 'Escuela',
        },
        { tab: 'pos_cafe' as const, path: '/gestion/tpv', icon: CreditCard, label: 'TPV' },
        {
          tab: 'customers' as const,
          path: '/gestion/socios',
          icon: Users,
          label: navConfig.isAcademy ? 'Alumnos' : 'Clientes',
        },
        { tab: 'invoicing' as const, path: '/gestion/facturacion', icon: Receipt, label: 'Pagos' },
        { tab: 'teams' as const, path: '/gestion/equipos', icon: Shield, label: 'Equipos' },
        { tab: 'courts_management' as const, path: '/gestion/pistas', icon: Layers, label: 'Pistas' },
        { tab: 'shop' as const, path: '/gestion/tienda', icon: ShoppingBag, label: 'Tienda' },
        { tab: 'web_editor' as const, path: '/gestion/web', icon: Globe, label: 'Mi Web' },
        { tab: 'ai_agent' as const, path: '/gestion/agente-ia', icon: Bot, label: 'Agente IA' },
        { tab: 'subscription' as const, path: '/gestion/suscripcion', icon: Briefcase, label: 'Plan Pro' },
        { tab: 'settings' as const, path: '/gestion/ajustes', icon: Settings, label: 'Ajustes' },
      ].filter((item) => allowedTabs.has(item.tab)),
    [allowedTabs, navConfig.isAcademy]
  );

  const todayIso = getTodayIso();
  const scopedVenueKey = isConsolidatedView ? 'all' : selectedVenueId;

  const {
    totalCourts: totalCourtsCount,
    occupiedCourts: occupiedCourtsCount,
    occupancyPercent: occupancyPercentage,
  } = React.useMemo(
    () =>
      computeLiveCourtOccupancy(
        courts,
        bookings,
        scopedVenueKey,
        new Date(),
        openMatches
      ),
    [courts, bookings, scopedVenueKey, openMatches]
  );

  const activeVenueLabel = isConsolidatedView
    ? 'Todas las sedes'
    : cleanVenueShortName(selectedVenue.shortName || selectedVenue.name, selectedVenueId);

  const {
    todayBookings: todayActiveBookings,
    paidFullCount,
    paidTodaySum,
    pendingTodaySum,
    totalTodayAmount: totalTodayBookingsAmount,
    pendingTodayCount,
  } = React.useMemo(
    () => computeTodayBookingMetrics(bookings, courts, scopedVenueKey, todayIso),
    [bookings, courts, scopedVenueKey, todayIso]
  );

  const incompleteOpenMatches = React.useMemo(() => {
    const now = new Date();
    const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return openMatches
      .filter((m) => {
        if (m.status === 'canceled' || m.status === 'full' || m.players.length >= 4) return false;
        const mDate = m.startTime.includes('T')
          ? m.startTime.split('T')[0]
          : m.startTime.slice(0, 10);
        if (mDate < todayIso) return false;
        if (mDate === todayIso && m.startTime.includes('T')) {
          const mHm = m.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || '23:59';
          if (mHm < nowHm) return false;
        }
        if (!isConsolidatedView) {
          const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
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
      return endHm > nowHm;
    });

    const futureScheduled = venueActiveBookings.filter((b) => {
      const bDate = b.startTime.includes('T') ? b.startTime.split('T')[0] : b.startTime.slice(0, 10);
      return bDate > todayIso;
    });

    let chosen = upcomingToday.slice(0, 3);
    let usingFutureFallback = false;

    if (chosen.length === 0 && futureScheduled.length > 0) {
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
        creatorMemberNum: customer?.isMember
          ? `${getMemberRoleLabel(b.creatorName)} #${customer.memberNum}`
          : 'Cliente',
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
          1. CABECERA PRINCIPAL: SALUDO + SEDE IZQ + CONFIGURACIÓN DERECHA
          ====================================================================== */}
      <AdminSectionHeader
        title={`Hola, ${firstName}`}
        compactTitle="Inicio"
        eyebrow={currentTenant?.name}
        variant="principal"
        allowAllVenues={!navConfig.isReception}
        rightSlot={
          canOpenSettings ? (
            <button
              type="button"
              onClick={() => navigateAdmin('settings', '/gestion/ajustes')}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center justify-center shrink-0 transition cursor-pointer active:scale-95"
              title="Configuración"
              aria-label="Configuración"
            >
              <Settings className="w-5 h-5" />
            </button>
          ) : undefined
        }
      />

      {/* ======================================================================
          2. ACCIONES RÁPIDAS (AIRE Y PROPORCIONES EQUILIBRADAS · SOLO MÓDULOS EXISTENTES)
          ====================================================================== */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Acciones rápidas
          </h2>
          {quickActionItems.length > 4 && (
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
          )}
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
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#B7F229] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-2 text-[#0B1A2D] shrink-0" />
            <span>Nueva reserva</span>
          </button>

          {canOpenMatches ? (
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
          ) : (
            <button
              type="button"
              onClick={() => navigateAdmin('academy', '/gestion/escuela')}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4 stroke-2 text-[#B7F229] shrink-0" />
              <span>Ver cursos</span>
            </button>
          )}
        </div>

        {/* 4 Accesos Circulares 56px con icono 24px */}
        <div className="grid grid-cols-4 gap-3.5 text-center pt-1.5">
          {quickActionItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => {
                  if (item.tab === 'customers') setSelectedCustomerId(null);
                  navigateAdmin(item.tab, item.path);
                }}
                className="flex flex-col items-center group cursor-pointer select-none"
              >
                <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Módulos Adicionales si se pulsa "Ver más" */}
        {showAllQuickActions && quickActionItems.length > 4 && (
          <div className="grid grid-cols-4 gap-3.5 text-center mt-3 pt-4 border-t border-slate-200/80 dark:border-[#1A314D] animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
            {quickActionItems.slice(4, 8).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => {
                    if (item.tab === 'customers') setSelectedCustomerId(null);
                    navigateAdmin(item.tab, item.path);
                  }}
                  className="flex flex-col items-center group cursor-pointer select-none"
                >
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200 motion-reduce:transition-none">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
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

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4">
          {navConfig.isReception ? (
            <>
              <AdminKPICard
                label="Actividad del turno"
                value={`${occupancyPercentage}%`}
                hint={`${occupiedCourtsCount}/${totalCourtsCount} pistas ahora · ${todayActiveBookings.length} reservas hoy`}
                icon={Activity}
                accent
                darkFeatured
                progressPercent={occupancyPercentage}
                size="standard"
                onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
                className="col-span-2 lg:col-span-6"
              />

              <AdminKPICard
                label="Cobros de hoy"
                value={formatEuro(paidTodaySum)}
                hint={`${paidFullCount} reservas cobradas`}
                icon={Euro}
                size="standard"
                onClick={() => navigateAdmin('pos_cafe', '/gestion/tpv')}
                className="col-span-1 lg:col-span-3"
              />

              <AdminKPICard
                label="Pendiente hoy"
                value={formatEuro(pendingTodaySum)}
                hint={pendingTodaySum > 0 ? `${pendingTodayCount} por cobrar hoy` : 'Al día hoy'}
                icon={Clock}
                size="standard"
                onClick={() => navigateAdmin(bookingsListTab, bookingsListPath)}
                className="col-span-1 lg:col-span-3"
              />
            </>
          ) : (
            <>
              <AdminKPICard
                label="Ocupación actual"
                value={`${occupancyPercentage}%`}
                hint={`${occupiedCourtsCount}/${totalCourtsCount} pistas en curso ahora`}
                icon={Activity}
                accent
                darkFeatured
                progressPercent={occupancyPercentage}
                size="standard"
                onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
                className="col-span-2 lg:col-span-6"
              />

              <AdminKPICard
                label="Reservas hoy"
                value={formatEuro(totalTodayBookingsAmount)}
                hint={`Cobrado ${formatEuro(paidTodaySum)} · ${paidFullCount} pagadas de ${todayActiveBookings.length}`}
                icon={Euro}
                size="standard"
                onClick={() => navigateAdmin(bookingsListTab, bookingsListPath)}
                className="col-span-1 lg:col-span-3"
              />

              <AdminKPICard
                label="Pendiente cobro"
                value={formatEuro(pendingTodaySum)}
                hint={pendingTodaySum > 0 ? `${pendingTodayCount} por liquidar` : 'Al día hoy'}
                icon={Clock}
                size="standard"
                onClick={() => navigateAdmin(bookingsListTab, bookingsListPath)}
                className="col-span-1 lg:col-span-3"
              />
            </>
          )}
        </div>
      </section>

      {/* ======================================================================
          4. PARTIDAS CON PLAZAS LIBRES (CARRUSEL HORIZONTAL COHERENTE CON PARTIDAS)
          ====================================================================== */}
      {canOpenMatches && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2.5">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight break-words min-w-0">
              Partidas con plazas libres
            </h2>

            <button
              type="button"
              onClick={() => navigateAdmin('matches', '/gestion/partidas')}
              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity whitespace-nowrap shrink-0"
            >
              <span>Ver partidas</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {incompleteOpenMatches.length === 0 ? (
            <div className="bg-white dark:bg-[#0E2239] rounded-[22px] p-6 sm:p-7 border border-dashed border-[#E5E7EB] dark:border-[#1A314D] text-center space-y-2 shadow-xs">
              <Trophy className="w-7 h-7 text-[#64748B] dark:text-slate-500 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">
                  No hay partidas futuras con plazas libres
                </h3>
                <p className="text-[13px] text-[#64748B] dark:text-slate-400">
                  {isConsolidatedView
                    ? 'No hay partidas futuras con plazas libres en este momento.'
                    : `No hay partidas futuras con plazas libres en ${activeVenueLabel}. Cambia a Todas las sedes o revisa Partidas.`}
                </p>
              </div>
            </div>
          ) : (
            <AdminHorizontalScroll
              bleedOnMobile
              fadeSurface="page"
              scrollContainerRef={matchesCarouselRef}
              trackClassName="flex items-stretch gap-4 py-2 sm:pl-0.5"
            >
              {incompleteOpenMatches.map((m) => (
                <AdminOpenMatchCard
                  key={m.id}
                  match={m}
                  courts={courts}
                  venues={venues}
                  showVenue={isConsolidatedView && Boolean(isMultiVenue)}
                  onClick={() => {
                    saveScrollSnapshot(
                      'origin:dashboard_matches_x',
                      matchesCarouselRef.current?.scrollLeft ?? 0
                    );
                    openMatchDetail(m.id, 'dashboard');
                  }}
                />
              ))}
            </AdminHorizontalScroll>
          )}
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
            <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5">
              {isShowingNextScheduled
                ? `Próximas franjas · ${activeVenueLabel}`
                : `Mostrando · ${activeVenueLabel}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateAdmin(bookingsListTab, bookingsListPath)}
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
                Crea una reserva directa o cambia a Todas las sedes para revisar la red completa.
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
              className="min-h-[48px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-[13.5px] shadow-2xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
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
    </div>
  );
};

export default ClubDashboard;
