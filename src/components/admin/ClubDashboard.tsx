import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  Users,
  ArrowRight,
  TrendingUp,
  Trophy,
  GraduationCap,
  Settings,
  CheckCircle2,
  Clock,
  KeyRound,
  AlertCircle,
  Zap,
  Building2,
  Sliders,
  X,
  CreditCard,
  Shield,
  Plus,
  Eye,
  EyeOff,
} from 'lucide-react';
import { ReservationDrawer, ReservationDrawerData } from './ReservationDrawer';
import { AdminSectionHeader } from './AdminSectionHeader';
import { formatDateDdMmYyyy, formatEuro, formatRatioQuantity, getTodayIso } from '../../lib/format';

export const ClubDashboard: React.FC = () => {
  const {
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
  const [showOperationalNotice, setShowOperationalNotice] = useState(true);
  const [showAllQuickActions, setShowAllQuickActions] = useState(false);
  const [revealedPinId, setRevealedPinId] = useState<string | null>(null);

  useEffect(() => {
    if (!revealedPinId) return;
    const timer = window.setTimeout(() => setRevealedPinId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [revealedPinId]);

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

  const totalRevenueToday = isConsolidatedView
    ? nonConsolidatedVenues.reduce((acc, v) => acc + v.revenueToday, 0)
    : selectedVenue.revenueToday;
  const onlineRevenueToday = Math.round(totalRevenueToday * 0.61 * 100) / 100;
  const tpvRevenueToday = Math.round((totalRevenueToday - onlineRevenueToday) * 100) / 100;
  const totalRevenueMonth = isConsolidatedView
    ? nonConsolidatedVenues.reduce((acc, v) => acc + v.revenueMonth, 0)
    : selectedVenue.revenueMonth;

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
      const statusLabel =
        b.paymentStatus === 'paid'
          ? 'Pagado'
          : b.paymentStatus === 'partially_paid'
          ? 'Pago parcial'
          : 'Pendiente TPV';

      return {
        id: b.id,
        venueId: resolvedVenueId,
        venueName: b.venueName || venueObj?.name,
        venueShortName: b.venueShortName || venueObj?.shortName,
        courtId: b.courtId,
        courtName: (b.courtName || court?.name || 'Pista').split('—')[0].trim(),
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
        status: statusLabel,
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
            paymentMethod: p.paid ? 'Online / Monedero' : 'Pendiente TPV',
            statusText: p.paid ? 'Pagado' : 'Pendiente TPV',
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

  return (
    <div className="max-w-7xl mx-auto pb-32 sm:pb-20 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          1. CABECERA DISCRETA + SELECTOR DE SEDE UNIFICADO
          ====================================================================== */}
      <AdminSectionHeader
        title={`Hola, ${firstName}`}
        compact
        rightSlot={
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/ajustes');
              setAdminTab('settings');
            }}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] text-slate-600 hover:text-[#0B1A2D] hover:border-[#0B1A2D]/30 dark:text-slate-300 dark:hover:text-white inline-flex items-center justify-center transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-95 shadow-2xs"
            title="Ajustes del club"
            aria-label="Ajustes del club"
          >
            <Settings className="w-5 h-5 stroke-[2]" />
          </button>
        }
      />

      {/* ======================================================================
          2. AVISO OPERATIVO COMPACTO (Sin truncamiento en 540px / móvil)
          ====================================================================== */}
      {showOperationalNotice && (
        <section>
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] flex items-start sm:items-center justify-between gap-3">
            <button
              type="button"
              className="flex items-start sm:items-center gap-3.5 cursor-pointer flex-1 select-none group min-w-0 text-left"
              onClick={() => setAdminTab('smart_courts')}
              title="Abrir configuración de domótica y cuadrante"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/20 flex items-center justify-center text-[#7C3AED] dark:text-purple-300 shrink-0 transition-transform duration-200 motion-reduce:transition-none group-hover:scale-105">
                <Sliders className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <h4 className="text-sm font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#7C3AED] transition-colors duration-200 motion-reduce:transition-none leading-snug">
                  Preferencias de cuadrante y domótica
                </h4>
                <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-snug">
                  Turno de tarde con {occupiedCourtsCount} {occupiedCourtsCount === 1 ? 'pista' : 'pistas'} e iluminación automática activa
                </p>
              </div>
            </button>

            <button
              type="button"
              aria-label="Cerrar aviso"
              onClick={() => setShowOperationalNotice(false)}
              className="p-1.5 rounded-full text-slate-400 hover:text-[#0B1A2D] hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ======================================================================
          3. ACCIONES RÁPIDAS (JERARQUÍA EN PÍLDORAS + ACCESOS CIRCULARES)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Acciones Rápidas
          </h2>
          <button
            type="button"
            onClick={() => setShowAllQuickActions(!showAllQuickActions)}
            className="text-xs sm:text-sm font-semibold text-[#7C3AED] dark:text-purple-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors duration-200 motion-reduce:transition-none whitespace-nowrap shrink-0"
          >
            <span>{showAllQuickActions ? 'Ver principales' : 'Ver todas'}</span>
            <ArrowRight className={`w-3.5 h-3.5 transition-transform duration-200 motion-reduce:transition-none ${showAllQuickActions ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Botones Principales en Píldora: Lima #B7F229 + Azul Profundo #0B1A2D */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setAdminTab('new_booking');
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/gestion/reservas/nueva');
              }
            }}
            className="w-full min-h-[46px] flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-98 text-[#0B1A2D] font-bold text-[13px] sm:text-sm shadow-2xs border border-[#a3dd1c] transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75] text-[#0B1A2D] shrink-0" />
            <span>Nueva reserva</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAdminTab('new_match');
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/gestion/partidas/nueva');
              }
            }}
            className="w-full min-h-[46px] flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#132A45] dark:hover:bg-[#1B385B] active:scale-98 text-white font-bold text-[13px] sm:text-sm shadow-2xs border border-[#0B1A2D] dark:border-[#B7F229]/30 transition-all duration-200 motion-reduce:transition-none cursor-pointer tracking-tight whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75] text-[#B7F229] shrink-0" />
            <span>Nueva partida</span>
          </button>
        </div>

        {/* 4 Accesos Circulares Principales */}
        <div className="grid grid-cols-4 gap-3 text-center pt-1">
          {/* 1. Reservas */}
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/reservas');
              setAdminTab('agenda');
            }}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] border border-[#0B1A2D] dark:border-slate-700 flex items-center justify-center text-white transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-[#B7F229]" />
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight group-hover:text-[#7C3AED] transition-colors duration-200 motion-reduce:transition-none">
              Reservas
            </span>
          </button>

          {/* 2. Partidas */}
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/partidas');
              setAdminTab('matches');
            }}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#B7F229] border border-[#a3dd1c] flex items-center justify-center text-[#0B1A2D] transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <span className="material-symbols-outlined text-[24px] sm:text-[26px] text-[#0B1A2D] select-none leading-none">
                sports_tennis
              </span>
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight group-hover:text-[#7C3AED] transition-colors duration-200 motion-reduce:transition-none">
              Partidas
            </span>
          </button>

          {/* 3. Torneos */}
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/torneos');
              setAdminTab('tournaments');
            }}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#8B5CF6] border border-[#7C3AED] flex items-center justify-center text-white transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight group-hover:text-[#7C3AED] transition-colors duration-200 motion-reduce:transition-none">
              Torneos
            </span>
          </button>

          {/* 4. Escuela */}
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/escuela');
              setAdminTab('academy');
            }}
            className="flex flex-col items-center group cursor-pointer select-none"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 group-hover:border-[#0B1A2D]/40 shadow-2xs">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#0B1A2D] dark:text-slate-200" />
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight group-hover:text-[#7C3AED] transition-colors duration-200 motion-reduce:transition-none">
              Escuela
            </span>
          </button>
        </div>

        {/* Módulos Adicionales si se pulsa "Ver todas" */}
        {showAllQuickActions && (
          <div className="grid grid-cols-4 gap-3 text-center mt-3 pt-4 border-t border-slate-200/80 dark:border-slate-800 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/tpv');
                setAdminTab('pos_cafe');
              }}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-slate-700 group-active:scale-95 group-hover:border-[#0B1A2D]/40 transition-all duration-200 motion-reduce:transition-none">
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                TPV Club
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCustomerId(null);
                if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/socios');
                setAdminTab('customers');
              }}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-slate-700 group-active:scale-95 group-hover:border-[#0B1A2D]/40 transition-all duration-200 motion-reduce:transition-none">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Clientes
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/equipos');
                setAdminTab('teams');
              }}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-slate-700 group-active:scale-95 group-hover:border-[#0B1A2D]/40 transition-all duration-200 motion-reduce:transition-none">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Equipos
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/ajustes');
                setAdminTab('settings');
              }}
              className="flex flex-col items-center group cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-full bg-white dark:bg-[#1E293B] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-slate-700 group-active:scale-95 group-hover:border-[#0B1A2D]/40 transition-all duration-200 motion-reduce:transition-none">
                <Settings className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                Ajustes
              </span>
            </button>
          </div>
        )}
      </section>

      {/* ======================================================================
          4. RENDIMIENTO EN VIVO (MÉTRICAS CON ALTO CONTRASTE EN MODO CLARO)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Rendimiento en Vivo
          </h2>
          <span className="text-xs sm:text-sm font-medium text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0">
            Hoy, {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Tarjeta 1: Ocupación en tiempo real */}
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-5 sm:p-6 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] space-y-4">
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <span className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-slate-300 block">
                  Ocupación en tiempo real
                </span>
                <div className="flex flex-wrap items-baseline gap-2 mt-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white font-mono tabular-nums">
                    {occupancyPercentage}%
                  </span>
                  <span className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    {formatRatioQuantity(occupiedCourtsCount, totalCourtsCount, 'pista', 'pistas')}
                  </span>
                </div>
              </div>

              <span className="text-xs font-bold text-[#0B1A2D] bg-[#B7F229] dark:bg-[#B7F229]/20 dark:text-[#B7F229] border border-[#a3dd1c] dark:border-[#B7F229]/40 flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>Hora Punta</span>
              </span>
            </div>

            {/* Barra de Progreso #B7F229 sobre pista #0B1A2D/10 */}
            <div className="w-full bg-[#0B1A2D]/8 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
              <div
                className="bg-[#B7F229] h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                style={{ width: `${Math.min(100, Math.max(5, occupancyPercentage))}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-300 pt-1">
              <span>Próxima rotación: 18:30</span>
              <span>Turno pico: 18:30 – 22:30</span>
            </div>
          </div>

          {/* Tarjeta 2: Facturación de hoy */}
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-5 sm:p-6 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-slate-300">
                Facturación de hoy
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#F0FCCF] dark:bg-[#B7F229]/20 border border-[#B7F229]/60 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>+18,4% mes</span>
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1">
              <div className="text-3xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-mono tabular-nums whitespace-nowrap">
                {formatEuro(totalRevenueToday)}
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-300 block whitespace-nowrap">
                  Mes acumulado
                </span>
                <span className="text-sm font-bold text-[#0B1A2D] dark:text-white font-mono tabular-nums whitespace-nowrap">
                  {formatEuro(totalRevenueMonth)}
                </span>
              </div>
            </div>

            {/* Desglose Limpio de Canales Online y TPV */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-4 pt-3.5 border-t border-slate-200/70 dark:border-[#1A314D]">
              <div className="flex items-center justify-between gap-1.5 min-w-0">
                <span className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 whitespace-nowrap">App Online</span>
                <span className="text-xs sm:text-sm font-bold text-[#0B1A2D] dark:text-white font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatEuro(onlineRevenueToday)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1.5 pl-3 border-l border-slate-200/70 dark:border-[#1A314D] min-w-0">
                <span className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 whitespace-nowrap">TPV Club</span>
                <span className="text-xs sm:text-sm font-bold text-[#0B1A2D] dark:text-white font-mono tabular-nums whitespace-nowrap shrink-0">
                  {formatEuro(tpvRevenueToday)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================
          5. PRÓXIMAS RESERVAS DE HOY (TARJETAS LIMPIAS + PÍLDORA SECUNDARIA)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Próximas Reservas de Hoy
            </h2>
            {isShowingNextScheduled && (
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Sin franjas pendientes hoy · Mostrando las próximas reservas programadas
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin/reservas/todas');
              setAdminTab('all_bookings');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#0B1A2D]/20 dark:border-white/15 hover:border-[#0B1A2D] dark:hover:border-[#B7F229] text-xs sm:text-sm font-bold text-[#0B1A2D] dark:text-white transition-colors duration-200 motion-reduce:transition-none cursor-pointer active:scale-95 whitespace-nowrap shrink-0 shadow-2xs"
          >
            <Calendar className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            <span>Todas las reservas</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Listado de Tarjetas de Reservas (Tickets limpios de alto contraste) */}
        {displayedBookings.length === 0 ? (
          <div className="bg-white dark:bg-[#0E2239] rounded-2xl p-8 border border-dashed border-slate-200 dark:border-[#1A314D] text-center space-y-3">
            <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                No hay reservas registradas en esta sede
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Crea una reserva directa o cambia a todas las sedes para revisar la red completa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdminTab('new_booking');
                if (typeof window !== 'undefined') {
                  window.history.pushState({}, '', '/gestion/reservas/nueva');
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs shadow-2xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Crear reserva</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {displayedBookings.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedReservation(item)}
                className="bg-white dark:bg-[#0E2239] rounded-2xl p-5 border border-slate-200/90 dark:border-[#1A314D] shadow-[0_2px_10px_rgba(11,26,45,0.03)] space-y-4 cursor-pointer transition duration-200 motion-reduce:transition-none hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/40 group min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  {/* Pastilla de Horario con Acento Violeta Corporativo (#8B5CF6) */}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDE9FE] dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#6D28D9] dark:text-[#C4B5FD] text-xs font-bold tracking-tight whitespace-nowrap shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                    <span>{item.timeSlot}</span>
                    <span className="opacity-85 font-semibold">· {calculateDurationMinutes(item.startTime, item.endTime, item.timeSlot)} min</span>
                  </span>
                  <span className="text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap">
                    {item.courtName}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0 flex-1 space-y-1">
                    {isConsolidatedView && (item.venueShortName || item.venueName) && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] tracking-tight">
                        <Building2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        <span>{cleanVenueName(item.venueShortName || item.venueName)}</span>
                      </div>
                    )}
                    <h4 className="text-base font-bold text-[#0B1A2D] dark:text-white truncate group-hover:text-[#7C3AED] transition-colors duration-200 motion-reduce:transition-none">
                      {item.creatorName}
                    </h4>
                    <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-snug">
                      {item.title} · {item.sport}
                    </p>
                  </div>
                  <span className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white font-mono tabular-nums shrink-0 whitespace-nowrap">
                    {typeof item.totalPrice === 'number'
                      ? formatEuro(item.totalPrice)
                      : item.totalPrice}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between pt-3.5 border-t border-slate-100 dark:border-slate-800 gap-2 min-w-0">
                  {item.paymentStatus === 'paid' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#F0FCCF] dark:bg-[#B7F229]/20 px-2.5 py-1 rounded-full border border-[#B7F229]/60 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#659b02] dark:text-[#B7F229] shrink-0" />
                      <span>Pagado</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200/80 dark:border-slate-700 whitespace-nowrap shrink-0">
                      <AlertCircle className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 shrink-0" />
                      <span>{item.paymentStatus === 'partially_paid' ? 'Pago parcial' : 'Pendiente TPV'}</span>
                    </span>
                  )}

                  {/* Tag de Acceso Domótico PIN */}
                  <div className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 px-2.5 py-1 rounded-full text-xs font-bold text-[#0B1A2D] dark:text-slate-200 font-mono tracking-wide whitespace-nowrap shrink-0">
                    <KeyRound className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-slate-300 shrink-0" />
                    <span>
                      PIN:{' '}
                      <strong className="text-[#0B1A2D] dark:text-white font-black">
                        {revealedPinId === item.id ? item.accessPin : '••••'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRevealedPinId(revealedPinId === item.id ? null : item.id);
                      }}
                      className="ml-1 inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-[#7C3AED] dark:text-[#B7F229] hover:underline cursor-pointer"
                      aria-label={revealedPinId === item.id ? 'Ocultar PIN' : 'Mostrar PIN'}
                    >
                      {revealedPinId === item.id ? (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Ocultar</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Mostrar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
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
