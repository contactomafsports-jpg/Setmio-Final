import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking } from '../../types/database';
import { formatDateDdMmYyyy, formatEuro, getTodayIso } from '../../lib/format';
import {
  cleanCourtDisplayName,
  cleanVenueShortName,
} from '../../lib/bookingStatus';
import {
  ArrowLeft,
  X,
  Building2,
  Users,
  Lock,
  User,
  Phone,
  Mail,
  AlertTriangle,
  Info,
  Sun,
  Moon,
  CheckCircle2,
  Calendar,
  Clock,
} from 'lucide-react';

export interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: 'page' | 'modal';
  defaultDate?: string;
  defaultTime?: string;
  defaultCourtId?: string;
  defaultVenueId?: string;
  defaultCustomerId?: string;
  defaultCustomerName?: string;
}

const TIME_OPTIONS: string[] = [
  '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30', '22:00', '22:30',
];

const parseTimeToMins = (hm?: string, fallbackMins = 18 * 60): number => {
  if (!hm) return fallbackMins;
  const part = hm.includes('T') ? hm.split('T')[1].slice(0, 5) : hm.slice(0, 5);
  const [h, m] = part.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return fallbackMins;
  return h * 60 + m;
};

const formatMinsToHm = (mins: number): string => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const NewBookingModal: React.FC<NewBookingModalProps> = ({
  isOpen,
  onClose,
  variant = 'page',
  defaultDate,
  defaultTime,
  defaultCourtId,
  defaultVenueId,
  defaultCustomerId,
  defaultCustomerName,
}) => {
  const {
    courts,
    bookings,
    venues,
    isMultiVenue,
    selectedVenueId,
    createBooking,
    addCustomer,
    customers,
    triggerDemoToast,
    currentTenant,
    theme,
    toggleTheme,
    setAgendaDate,
  } = useApp();

  const todayIso = getTodayIso();
  const isPage = variant === 'page';

  const nowMinutes = useMemo(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }, []);

  const getNextAvailableTodayTime = useMemo(() => {
    const next = TIME_OPTIONS.find((t) => parseTimeToMins(t) > nowMinutes);
    return next || TIME_OPTIONS[TIME_OPTIONS.length - 1];
  }, [nowMinutes]);

  const resolvedDefaultDate = useMemo(() => {
    if (defaultDate && defaultDate >= todayIso) return defaultDate;
    return todayIso;
  }, [defaultDate, todayIso]);

  const resolvedDefaultTime = useMemo(() => {
    if (defaultTime) {
      if (resolvedDefaultDate === todayIso && parseTimeToMins(defaultTime) <= nowMinutes) {
        return getNextAvailableTodayTime;
      }
      return defaultTime;
    }
    if (resolvedDefaultDate === todayIso) {
      return getNextAvailableTodayTime;
    }
    return '17:00';
  }, [defaultTime, resolvedDefaultDate, todayIso, nowMinutes, getNextAvailableTodayTime]);

  const activeVenues = useMemo(() => venues.filter((v) => v.id !== 'all'), [venues]);
  const hasMultipleVenues = isMultiVenue && activeVenues.length > 1;

  const initialVenueId = useMemo(() => {
    if (defaultVenueId && defaultVenueId !== 'all') return defaultVenueId;
    if (selectedVenueId && selectedVenueId !== 'all') return selectedVenueId;
    return activeVenues[0]?.id || 'venue-san-mateo';
  }, [defaultVenueId, selectedVenueId, activeVenues]);

  // Form states
  const [formVenueId, setFormVenueId] = useState<string>(initialVenueId);
  const [formDate, setFormDate] = useState<string>(resolvedDefaultDate);
  const [formTime, setFormTime] = useState<string>(resolvedDefaultTime);
  const [formDuration, setFormDuration] = useState<60 | 90 | 120>(90);
  const [formCourtId, setFormCourtId] = useState<string>(defaultCourtId || courts[0]?.id || 'court-1');

  const [clientType, setClientType] = useState<'existing' | 'new' | 'club' | 'block'>('existing');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Only lock background scroll in modal variant
  useEffect(() => {
    if (!isOpen || isPage) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, isPage]);

  // Socio Club selection
  const clubRegisteredPlayers = useMemo(() => {
    if (customers && customers.length > 0) {
      return customers.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email,
        isMember: c.isMember,
        label: `${c.name} (${c.isMember ? 'Socio' : 'Cliente'}${c.phone ? ` · ${c.phone}` : ''})`,
      }));
    }
    return [
      { id: 'c-1', name: 'Carlos Méndez', phone: '+34 611 22 33 44', email: 'carlos.mendez@galiciapadel.com', isMember: true, label: 'Carlos Méndez (Socio #108 · 611 22 33 44)' },
      { id: 'c-2', name: 'Laura Senra', phone: '+34 655 44 33 22', email: 'laura.senra@padelsanmateo.es', isMember: true, label: 'Laura Senra (Socia #214 · 655 44 33 22)' },
      { id: 'c-3', name: 'Diego Soto', phone: '+34 622 33 44 55', email: 'diego.soto@email.es', isMember: true, label: 'Diego Soto (Socio #305 · 622 33 44 55)' },
      { id: 'c-4', name: 'Mateo Varela', phone: '+34 600 11 22 33', email: 'mateo@padelsanmateo.es', isMember: true, label: 'Mateo Varela (Socio #412 · 600 11 22 33)' },
      { id: 'c-5', name: 'Rosa Carballo', phone: '+34 633 11 44 22', email: 'rosa.carballo@email.es', isMember: true, label: 'Rosa Carballo (Socia #519 · 633 11 44 22)' },
      { id: 'c-6', name: 'Rubén Loureiro', phone: '+34 666 77 88 99', email: 'ruben.loureiro@email.es', isMember: true, label: 'Rubén Loureiro (Socio #601 · 666 77 88 99)' },
    ];
  }, [customers]);

  const [selectedMember, setSelectedMember] = useState(clubRegisteredPlayers[0]?.label || 'Carlos Méndez (Socio #108)');

  // Nuevo Cliente
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');

  // Reserva del Propio Club
  const [clubReasonPreset, setClubReasonPreset] = useState('Entrenamiento de Equipo Federado');
  const [customClubReason, setCustomClubReason] = useState('');
  const [clubResponsible, setClubResponsible] = useState('Dirección Deportiva / Staff');

  // Bloqueo de Pista
  const [blockReasonPreset, setBlockReasonPreset] = useState('Mantenimiento y limpieza de césped');
  const [customBlockReason, setCustomBlockReason] = useState('');
  const [blockResponsible, setBlockResponsible] = useState('Personal de Mantenimiento / Recepción');

  // Pago Dividido
  const [isSplitPayment, setIsSplitPayment] = useState(false);
  const [invitedMember2, setInvitedMember2] = useState(clubRegisteredPlayers[1]?.label || 'Laura Senra (Socia #214)');
  const [invitedMember3, setInvitedMember3] = useState(clubRegisteredPlayers[2]?.label || 'Diego Soto (Socio #305)');
  const [invitedMember4, setInvitedMember4] = useState(clubRegisteredPlayers[3]?.label || 'Mateo Varela (Socio #412)');

  // Configuración de Pago
  const [paymentConfig, setPaymentConfig] = useState<'both' | 'online' | 'club'>('both');

  // Available courts for selected venue
  const availableCourts = useMemo(() => {
    const ordered = [...courts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    if (!hasMultipleVenues) return ordered;
    const filtered = ordered.filter(
      (c) => c.venueId === formVenueId || (!c.venueId && formVenueId === 'venue-san-mateo')
    );
    return filtered.length > 0 ? filtered : ordered;
  }, [courts, formVenueId, hasMultipleVenues]);

  useEffect(() => {
    if (availableCourts.length > 0 && !availableCourts.some((c) => c.id === formCourtId)) {
      setFormCourtId(availableCourts[0].id);
    }
  }, [availableCourts, formCourtId]);

  // Sync default props on mount/open
  useEffect(() => {
    if (!isOpen) return;
    if (defaultDate && defaultDate >= todayIso) setFormDate(defaultDate);
    if (defaultTime) {
      if ((defaultDate || todayIso) === todayIso && parseTimeToMins(defaultTime) <= nowMinutes) {
        setFormTime(getNextAvailableTodayTime);
      } else {
        setFormTime(defaultTime);
      }
    }
    if (defaultCourtId) setFormCourtId(defaultCourtId);
    if (defaultVenueId && defaultVenueId !== 'all') setFormVenueId(defaultVenueId);
    if (defaultCustomerId || defaultCustomerName) {
      const matched = clubRegisteredPlayers.find(
        (p) =>
          (defaultCustomerId && p.id === defaultCustomerId) ||
          (defaultCustomerName && p.name.toLowerCase() === defaultCustomerName.toLowerCase())
      );
      if (matched) {
        setClientType('existing');
        setSelectedMember(matched.label);
      }
    }
  }, [
    isOpen,
    defaultDate,
    defaultTime,
    defaultCourtId,
    defaultVenueId,
    defaultCustomerId,
    defaultCustomerName,
    clubRegisteredPlayers,
    todayIso,
    nowMinutes,
    getNextAvailableTodayTime,
  ]);

  // Ensure time slot is valid when changing date back to today
  useEffect(() => {
    if (formDate === todayIso && parseTimeToMins(formTime) <= nowMinutes) {
      setFormTime(getNextAvailableTodayTime);
    }
  }, [formDate, formTime, todayIso, nowMinutes, getNextAvailableTodayTime]);

  // Compute conflict map for all courts in the active venue for (formDate, formTime, formDuration)
  const selectedStartMins = parseTimeToMins(formTime);
  const selectedEndMins = selectedStartMins + formDuration;

  const courtConflictsById = useMemo(() => {
    const map: Record<string, { booking: Booking; rangeLabel: string }> = {};
    const activeDayBookings = bookings.filter(
      (b) => b.status !== 'canceled' && b.startTime?.startsWith(formDate)
    );

    availableCourts.forEach((court) => {
      const conflict = activeDayBookings.find((b) => {
        if (b.courtId !== court.id) return false;
        const bStart = parseTimeToMins(b.startTime);
        const bEnd = b.endTime ? parseTimeToMins(b.endTime) : bStart + 90;
        return bStart < selectedEndMins && bEnd > selectedStartMins;
      });
      if (conflict) {
        const bStartHm = conflict.startTime.split('T')[1]?.slice(0, 5) || '';
        const bEndHm =
          conflict.endTime?.split('T')[1]?.slice(0, 5) ||
          formatMinsToHm(parseTimeToMins(conflict.startTime) + 90);
        map[court.id] = {
          booking: conflict,
          rangeLabel: `${bStartHm}–${bEndHm}`,
        };
      }
    });
    return map;
  }, [bookings, formDate, availableCourts, selectedStartMins, selectedEndMins]);

  const currentCourt = availableCourts.find((c) => c.id === formCourtId) || availableCourts[0] || courts[0];
  const currentCourtConflict = currentCourt ? courtConflictsById[currentCourt.id] : undefined;
  const freeCourtsForSlot = useMemo(
    () => availableCourts.filter((c) => !courtConflictsById[c.id]),
    [availableCourts, courtConflictsById]
  );

  // Auto-select a free court only if no explicit defaultCourtId was locked and current court is occupied
  useEffect(() => {
    if (!defaultCourtId && currentCourtConflict && freeCourtsForSlot.length > 0) {
      setFormCourtId(freeCourtsForSlot[0].id);
    }
  }, [defaultCourtId, currentCourtConflict, freeCourtsForSlot]);

  if (!isOpen) return null;

  const hours = formDuration / 60;
  const isZeroPrice = clientType === 'block' || clientType === 'club';
  const calculatedPrice = isZeroPrice ? 0 : (currentCourt?.hourlyRate || 28) * hours;

  const isPastDate = formDate < todayIso;
  const isTodaySelected = formDate === todayIso;
  const isSlotInPast = isPastDate || (isTodaySelected && selectedStartMins <= nowMinutes);
  const noSlotsLeftToday =
    isTodaySelected && !TIME_OPTIONS.some((t) => parseTimeToMins(t) > nowMinutes);

  const selectedVenueObj = activeVenues.find((v) => v.id === formVenueId) || activeVenues[0];
  const venueLabel = cleanVenueShortName(selectedVenueObj?.shortName || selectedVenueObj?.name, formVenueId);
  const courtLabel = cleanCourtDisplayName(currentCourt?.name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!formDate || isPastDate) {
      nextErrors.date = 'Selecciona una fecha actual o futura.';
    }
    if (isSlotInPast) {
      nextErrors.time = 'Esta franja horaria ya ha pasado. Elige una hora futura.';
    }
    if (!currentCourt) {
      nextErrors.court = 'Selecciona una pista disponible.';
    } else if (currentCourtConflict) {
      nextErrors.court = `${cleanCourtDisplayName(currentCourt.name)} está ocupada de ${currentCourtConflict.rangeLabel}.`;
    }

    if (clientType === 'new') {
      if (newClientName.trim().length < 2) {
        nextErrors.newClientName = 'Introduce el nombre completo del titular.';
      }
      if (newClientPhone.trim().replace(/\D/g, '').length < 6) {
        nextErrors.newClientPhone = 'Introduce un teléfono de contacto válido.';
      }
    }

    if (clientType === 'club' && clubReasonPreset === 'Otro motivo oficial' && !customClubReason.trim()) {
      nextErrors.customClubReason = 'Indica el motivo oficial de la reserva.';
    }

    if (clientType === 'block' && blockReasonPreset === 'Otro motivo personalizado' && !customBlockReason.trim()) {
      nextErrors.customBlockReason = 'Indica el motivo del bloqueo.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});

    // 1. Target Venue
    const resolvedCourtVenueId = currentCourt.venueId || formVenueId || 'venue-san-mateo';
    const targetVenue = venues.find((v) => v.id === resolvedCourtVenueId) || activeVenues[0] || venues[0];

    // 2. Client Name & CRM
    let clientDisplayName = 'Cliente Mostrador';
    let createdCustomerId: string | undefined = undefined;

    if (clientType === 'block') {
      const reasonText =
        blockReasonPreset === 'Otro motivo personalizado'
          ? customBlockReason.trim() || 'Mantenimiento preventivo'
          : blockReasonPreset;
      clientDisplayName = `BLOQUEO: ${reasonText} (${blockResponsible || 'Mantenimiento'})`;
    } else if (clientType === 'club') {
      const reasonText =
        clubReasonPreset === 'Otro motivo oficial'
          ? customClubReason.trim() || 'Actividad Oficial'
          : clubReasonPreset;
      clientDisplayName = `CLUB: ${reasonText} (${clubResponsible || 'Dirección Deportiva'})`;
    } else if (clientType === 'existing') {
      clientDisplayName = selectedMember.split(' (')[0];
    } else {
      const newCust = addCustomer({
        name: newClientName.trim(),
        email: newClientEmail.trim() || `cliente.${Date.now()}@${currentTenant?.slug || 'club'}.es`,
        phone: newClientPhone.trim(),
        level: 3.5,
        isMember: false,
      });
      createdCustomerId = newCust.id;
      clientDisplayName = newCust.name;
    }

    // 3. Participants & Split
    const memberDiscountPercent = currentTenant.settings?.policies?.memberCourtDiscountPercent ?? 20;
    let participants: Booking['participants'];

    if (isSplitPayment && clientType === 'existing') {
      const baseShare = calculatedPrice / 4;
      const invitedList = [
        { name: clientDisplayName, isMember: true },
        { name: invitedMember2.split(' (')[0], isMember: true },
        { name: invitedMember3.split(' (')[0], isMember: true },
        { name: invitedMember4.split(' (')[0], isMember: true },
      ];

      participants = invitedList.map((p, idx) => {
        const discounted = p.isMember ? baseShare * (1 - memberDiscountPercent / 100) : baseShare;
        return {
          name: p.name,
          paid: idx === 0 && paymentConfig !== 'online',
          amount: parseFloat(discounted.toFixed(2)),
          statusText: idx === 0 ? 'Titular reserva' : 'Socio convocado (1/4)',
        };
      });
    } else {
      participants = [
        {
          name: clientDisplayName,
          paid: isZeroPrice || paymentConfig === 'club',
          amount: calculatedPrice,
        },
      ];
    }

    // 4. Start & end ISO
    const startISO = `${formDate}T${formTime}:00`;
    const endISO = `${formDate}T${formatMinsToHm(selectedEndMins)}:00`;

    // 5. Payment config note
    const paymentConfigNote =
      paymentConfig === 'online'
        ? 'Pago online exclusivo (Enlace remitido al titular)'
        : paymentConfig === 'club'
        ? 'Pago en club (Mostrador / TPV)'
        : 'Pago flexible (Online o mostrador)';

    // 6. Create Booking & keep agenda on booked date
    createBooking({
      courtId: currentCourt.id,
      courtName: currentCourt.name,
      venueId: targetVenue?.id,
      venueName: targetVenue?.name,
      venueShortName: targetVenue?.shortName,
      creatorId:
        createdCustomerId ||
        (clientType === 'existing'
          ? 'socio-member'
          : clientType === 'club'
          ? 'club-internal'
          : 'reception-client'),
      creatorName: clientDisplayName,
      startTime: startISO,
      endTime: endISO,
      status: 'confirmed',
      totalPrice: calculatedPrice,
      paymentStatus: isZeroPrice
        ? 'paid'
        : paymentConfig === 'online'
        ? 'pending'
        : isSplitPayment
        ? 'partially_paid'
        : 'paid',
      isSplitPayment: isSplitPayment && clientType === 'existing',
      mode: 'competitive',
      gender: 'mixed',
      notes: `${paymentConfigNote}. ${
        clientType === 'block'
          ? 'Bloqueo técnico de pista.'
          : clientType === 'club'
          ? 'Reserva institucional interna del club.'
          : ''
      }`,
      participants,
    });

    setAgendaDate(formDate);

    triggerDemoToast(
      clientType === 'block' ? 'Pista bloqueada' : 'Reserva confirmada',
      `${cleanCourtDisplayName(currentCourt.name)} · ${formatDateDdMmYyyy(formDate)} · ${formTime} (${formDuration} min).`,
      'success'
    );

    onClose();
  };

  const formContent = (
    <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100">
      {/* Level-2 Page Header */}
      {isPage ? (
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 min-w-[44px] min-h-[44px] -ml-1.5 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
              title="Volver a Reservas"
              aria-label="Volver a Reservas"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
            </button>
            <div className="min-w-0 flex-1">
              <span className="text-[12.5px] sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 block truncate">
                {currentTenant?.name || 'Centro de Pádel San Mateo'}
              </span>
              <h1 className="text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold text-[#0B1A2D] dark:text-white tracking-tight truncate">
                Nueva reserva
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-[#0B1A2D]" />
            )}
          </button>
        </header>
      ) : (
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1A314D] pb-3.5">
          <div>
            <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 block">
              {currentTenant?.name || 'Centro de Pádel San Mateo'}
            </span>
            <h2 className="text-[24px] leading-[30px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Nueva reserva
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0E2239] inline-flex items-center justify-center transition cursor-pointer shrink-0"
            title="Cerrar"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <form
        id="new-booking-form"
        noValidate
        onSubmit={handleSubmit}
        className={`space-y-5 ${isPage ? 'pb-40 sm:pb-36' : 'pb-4'}`}
      >
        {/* 1. Sede (Multi-sede) */}
        {hasMultipleVenues && (
          <section className="bg-white dark:bg-[#0E2239] rounded-2xl border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-2.5 shadow-2xs">
            <label
              htmlFor="nb-venue"
              className="flex items-center justify-between text-[13px] font-bold text-[#0B1A2D] dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-slate-300" />
                <span>Sede de la instalación</span>
              </span>
              <span className="text-[12px] font-medium text-[#64748B] dark:text-slate-400">
                {availableCourts.length} pistas disponibles
              </span>
            </label>
            <select
              id="nb-venue"
              value={formVenueId}
              onChange={(e) => {
                const vId = e.target.value;
                setFormVenueId(vId);
                const matchingCourts = courts
                  .filter((c) => c.venueId === vId || (!c.venueId && vId === 'venue-san-mateo'))
                  .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
                if (matchingCourts.length > 0) {
                  setFormCourtId(matchingCourts[0].id);
                }
              }}
              className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] focus:border-[#0B1A2D] transition"
            >
              {activeVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {cleanVenueShortName(v.shortName || v.name, v.id)} — {v.courtsCount} pistas
                </option>
              ))}
            </select>
          </section>
        )}

        {/* 2. Tipo de operación + Titular */}
        <section className="bg-white dark:bg-[#0E2239] rounded-2xl border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="space-y-2">
            <span className="block text-[13px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
              Tipo de operación
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-slate-100 dark:bg-[#071220] rounded-2xl border border-slate-200/80 dark:border-[#1A314D]">
              {[
                { id: 'existing' as const, label: 'Socio Club' },
                { id: 'new' as const, label: 'Nuevo cliente' },
                { id: 'club' as const, label: 'Reserva Club' },
                { id: 'block' as const, label: 'Bloqueo pista' },
              ].map((opt) => {
                const isActive = clientType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setClientType(opt.id);
                      setFormErrors({});
                    }}
                    className={`min-h-[44px] px-3 rounded-xl font-bold text-[13.5px] transition cursor-pointer text-center ${
                      isActive
                        ? opt.id === 'club'
                          ? 'bg-[#8B5CF6] text-white shadow-xs'
                          : 'bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-[#132A45]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {clientType === 'existing' && (
            <div className="space-y-1.5">
              <label
                htmlFor="nb-existing-member"
                className="block text-[14px] font-bold text-[#0B1A2D] dark:text-slate-200"
              >
                Titular de la reserva
              </label>
              <select
                id="nb-existing-member"
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition"
              >
                {clubRegisteredPlayers.map((player) => (
                  <option key={player.id} value={player.label}>
                    {player.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {clientType === 'new' && (
            <div className="space-y-3.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-bold text-[#0B1A2D] dark:text-white">
                  Datos del nuevo usuario
                </span>
                <span className="text-[12px] font-semibold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-[#132A45] px-2.5 py-0.5 rounded-full">
                  Crea ficha CRM
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="nb-new-name" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Nombre completo <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="nb-new-name"
                      type="text"
                      placeholder="Ej. Rodrigo Silva"
                      value={newClientName}
                      onChange={(e) => {
                        setNewClientName(e.target.value);
                        if (formErrors.newClientName) {
                          setFormErrors((prev) => ({ ...prev, newClientName: '' }));
                        }
                      }}
                      className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition ${
                        formErrors.newClientName
                          ? 'border-rose-500'
                          : 'border-slate-200/90 dark:border-[#1A314D]'
                      }`}
                    />
                  </div>
                  {formErrors.newClientName && (
                    <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                      {formErrors.newClientName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="nb-new-phone" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Teléfono <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="nb-new-phone"
                      type="tel"
                      placeholder="+34 600 00 00 00"
                      value={newClientPhone}
                      onChange={(e) => {
                        setNewClientPhone(e.target.value);
                        if (formErrors.newClientPhone) {
                          setFormErrors((prev) => ({ ...prev, newClientPhone: '' }));
                        }
                      }}
                      className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition ${
                        formErrors.newClientPhone
                          ? 'border-rose-500'
                          : 'border-slate-200/90 dark:border-[#1A314D]'
                      }`}
                    />
                  </div>
                  {formErrors.newClientPhone && (
                    <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                      {formErrors.newClientPhone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="nb-new-email" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                  Correo electrónico <span className="text-[#64748B] dark:text-slate-400 font-normal">(opcional)</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="nb-new-email"
                    type="email"
                    placeholder="ejemplo@correo.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition"
                  />
                </div>
              </div>
            </div>
          )}

          {clientType === 'club' && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="nb-club-reason" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Motivo / actividad
                  </label>
                  <select
                    id="nb-club-reason"
                    value={clubReasonPreset}
                    onChange={(e) => setClubReasonPreset(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  >
                    <option value="Entrenamiento de Equipo Federado">Entrenamiento de Equipo Federado</option>
                    <option value="Clase Magistral / Clinic Oficial">Clase Magistral / Clinic Oficial</option>
                    <option value="Reserva Institucional / Patrocinadores">Reserva Institucional / Patrocinadores</option>
                    <option value="Evento Interno / Actividad Social">Evento Interno / Actividad Social</option>
                    <option value="Calibración y Pruebas Domóticas">Calibración y Pruebas Domóticas</option>
                    <option value="Otro motivo oficial">Otro motivo oficial (especificar)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-club-resp" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Responsable
                  </label>
                  <input
                    id="nb-club-resp"
                    type="text"
                    value={clubResponsible}
                    onChange={(e) => setClubResponsible(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                </div>
              </div>
              {clubReasonPreset === 'Otro motivo oficial' && (
                <div>
                  <input
                    type="text"
                    placeholder="Escribe el motivo oficial de la reserva..."
                    value={customClubReason}
                    onChange={(e) => setCustomClubReason(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                  {formErrors.customClubReason && (
                    <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                      {formErrors.customClubReason}
                    </p>
                  )}
                </div>
              )}
              <p className="text-[13px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] p-3 rounded-xl flex items-center gap-2">
                <Info className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <span>Se registrará a tarifa 0,00 € con control domótico y código de acceso activo.</span>
              </p>
            </div>
          )}

          {clientType === 'block' && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="nb-block-reason" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Motivo de bloqueo
                  </label>
                  <select
                    id="nb-block-reason"
                    value={blockReasonPreset}
                    onChange={(e) => setBlockReasonPreset(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  >
                    <option value="Mantenimiento y limpieza de césped">Mantenimiento y limpieza de césped</option>
                    <option value="Reparación de red y postes">Reparación de red y postes</option>
                    <option value="Revisión técnica de iluminación LED">Revisión técnica de iluminación LED</option>
                    <option value="Sustitución / Reparación de cristal">Sustitución / Reparación de cristal</option>
                    <option value="Condiciones meteorológicas adversas">Condiciones meteorológicas adversas</option>
                    <option value="Entrenamiento oficial del club">Entrenamiento oficial del club</option>
                    <option value="Otro motivo personalizado">Otro motivo personalizado (redactar)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-block-resp" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Responsable
                  </label>
                  <input
                    id="nb-block-resp"
                    type="text"
                    value={blockResponsible}
                    onChange={(e) => setBlockResponsible(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                </div>
              </div>
              {blockReasonPreset === 'Otro motivo personalizado' && (
                <div>
                  <input
                    type="text"
                    placeholder="Ej. Torneo express o arreglo urgente"
                    value={customBlockReason}
                    onChange={(e) => setCustomBlockReason(e.target.value)}
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                  />
                  {formErrors.customBlockReason && (
                    <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                      {formErrors.customBlockReason}
                    </p>
                  )}
                </div>
              )}
              <div className="flex items-center gap-2 text-[13px] text-[#64748B] dark:text-slate-300">
                <Lock className="w-4 h-4 shrink-0" />
                <span>La pista quedará bloqueada en el cuadrante y no se ofrecerá en la web pública.</span>
              </div>
            </div>
          )}
        </section>

        {/* 3. Fecha, Hora, Duración y Pista (con comprobación real de disponibilidad) */}
        <section className="bg-white dark:bg-[#0E2239] rounded-2xl border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] sm:text-[17px] font-bold text-[#0B1A2D] dark:text-white">
              Fecha, horario y pista
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#6D28D9] dark:text-[#C4B5FD] bg-[#EDE9FE] dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 px-2.5 py-0.5 rounded-full font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>{formTime}–{formatMinsToHm(selectedEndMins)}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="nb-date" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Fecha de reserva <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="nb-date"
                  type="date"
                  min={todayIso}
                  required
                  value={formDate}
                  onChange={(e) => {
                    setFormDate(e.target.value);
                    setFormErrors((prev) => ({ ...prev, date: '', time: '', court: '' }));
                  }}
                  className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition ${
                    formErrors.date ? 'border-rose-500' : 'border-slate-200/90 dark:border-[#1A314D]'
                  }`}
                />
              </div>
              {formErrors.date && (
                <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                  {formErrors.date}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="nb-court" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Pista asignada <span className="text-rose-600">*</span>
              </label>
              <select
                id="nb-court"
                value={formCourtId}
                onChange={(e) => {
                  setFormCourtId(e.target.value);
                  setFormErrors((prev) => ({ ...prev, court: '' }));
                }}
                className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition ${
                  currentCourtConflict || formErrors.court
                    ? 'border-rose-500'
                    : 'border-slate-200/90 dark:border-[#1A314D]'
                }`}
              >
                {availableCourts.map((court) => {
                  const conflict = courtConflictsById[court.id];
                  const label = cleanCourtDisplayName(court.name);
                  return (
                    <option key={court.id} value={court.id}>
                      {label} ({formatEuro(court.hourlyRate)}/h)
                      {conflict ? ` · Ocupada ${conflict.rangeLabel}` : ' · Libre'}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="nb-time" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Hora de inicio <span className="text-rose-600">*</span>
              </label>
              <select
                id="nb-time"
                value={formTime}
                onChange={(e) => {
                  setFormTime(e.target.value);
                  setFormErrors((prev) => ({ ...prev, time: '', court: '' }));
                }}
                className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-xl px-3.5 py-2.5 text-[15px] font-mono font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition ${
                  isSlotInPast || formErrors.time
                    ? 'border-rose-500'
                    : 'border-slate-200/90 dark:border-[#1A314D]'
                }`}
              >
                {TIME_OPTIONS.map((opt) => {
                  const optMins = parseTimeToMins(opt);
                  const disabled = isTodaySelected && optMins <= nowMinutes;
                  return (
                    <option key={opt} value={opt} disabled={disabled}>
                      {opt}{disabled ? ' (Pasada)' : ''}
                    </option>
                  );
                })}
              </select>
              {formErrors.time && (
                <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">
                  {formErrors.time}
                </p>
              )}
              {noSlotsLeftToday && (
                <p className="text-[12.5px] font-medium text-amber-700 dark:text-amber-300 mt-1">
                  No quedan franjas futuras disponibles hoy. Selecciona mañana u otra fecha.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="nb-duration" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Duración
              </label>
              <select
                id="nb-duration"
                value={formDuration}
                onChange={(e) => setFormDuration(Number(e.target.value) as 60 | 90 | 120)}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition"
              >
                <option value={60}>60 min (1 hora)</option>
                <option value={90}>90 min (1,5 horas)</option>
                <option value={120}>120 min (2 horas)</option>
              </select>
            </div>
          </div>

          {/* Live Availability Status / Conflict Check */}
          {currentCourtConflict ? (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 space-y-2.5"
            >
              <div className="flex items-start gap-2.5 text-[13.5px] text-rose-800 dark:text-rose-200 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div>
                  <span>
                    {courtLabel} ya está ocupada de {currentCourtConflict.rangeLabel} ({currentCourtConflict.booking.creatorName}).
                  </span>
                  {formErrors.court && (
                    <span className="block text-[12.5px] font-normal mt-0.5">{formErrors.court}</span>
                  )}
                </div>
              </div>
              {freeCourtsForSlot.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[12.5px] font-medium text-rose-800 dark:text-rose-200 mr-1">
                    Pistas libres a las {formTime}:
                  </span>
                  {freeCourtsForSlot.slice(0, 4).map((freeCourt) => (
                    <button
                      key={freeCourt.id}
                      type="button"
                      onClick={() => {
                        setFormCourtId(freeCourt.id);
                        setFormErrors((prev) => ({ ...prev, court: '' }));
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-rose-200 dark:border-rose-500/40 text-[12.5px] font-bold text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] transition cursor-pointer"
                    >
                      {cleanCourtDisplayName(freeCourt.name)} ({formatEuro(freeCourt.hourlyRate)}/h)
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[12.5px] text-rose-700 dark:text-rose-300">
                  Todas las pistas de {venueLabel} están ocupadas en esta franja. Prueba otro horario.
                </p>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {courtLabel} disponible · {formatDateDdMmYyyy(formDate)} · {formTime}–{formatMinsToHm(selectedEndMins)}
                </span>
              </div>
              <span className="text-[12.5px] font-bold text-emerald-800 dark:text-emerald-300 font-mono tabular-nums whitespace-nowrap">
                {freeCourtsForSlot.length}/{availableCourts.length} libres
              </span>
            </div>
          )}
        </section>

        {/* 4. Pago dividido e invitación (solo en reservas de jugador) */}
        {clientType !== 'block' && clientType !== 'club' && (
          <section className="bg-white dark:bg-[#0E2239] rounded-2xl border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4 shadow-2xs">
            <label className="flex items-start gap-3 cursor-pointer select-none min-h-[44px] py-1">
              <input
                type="checkbox"
                checked={isSplitPayment}
                onChange={(e) => setIsSplitPayment(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded text-[#0B1A2D] accent-[#0B1A2D] dark:accent-[#B7F229] cursor-pointer shrink-0"
              />
              <div>
                <span className="font-bold text-[#0B1A2D] dark:text-white text-[14.5px] block">
                  Activar pago dividido (4 jugadores)
                </span>
                <span className="text-[13px] text-[#64748B] dark:text-slate-400">
                  Cada jugador abona su cuota de 1/4 de pista
                </span>
              </div>
            </label>

            {clientType === 'existing' && isSplitPayment && (
              <div className="pt-3 border-t border-slate-200/80 dark:border-[#1A314D] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#0B1A2D] dark:text-slate-300" />
                    <span>Invitar a otros socios del club</span>
                  </span>
                  <span className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    3 plazas
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    { label: 'Plaza 2 (Socio convocado)', value: invitedMember2, setter: setInvitedMember2, prefix: 'p2' },
                    { label: 'Plaza 3 (Socio convocado)', value: invitedMember3, setter: setInvitedMember3, prefix: 'p3' },
                    { label: 'Plaza 4 (Socio convocado)', value: invitedMember4, setter: setInvitedMember4, prefix: 'p4' },
                  ].map((slot) => (
                    <div key={slot.prefix}>
                      <label className="block text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                        {slot.label}
                      </label>
                      <select
                        value={slot.value}
                        onChange={(e) => slot.setter(e.target.value)}
                        className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-xl px-3.5 py-2 text-[14px] text-[#0B1A2D] dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
                      >
                        {clubRegisteredPlayers.map((p) => (
                          <option key={`${slot.prefix}-${p.id}`} value={p.label}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Configuración de cobro */}
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#1A314D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Configuración de cobro
                </span>
                <span className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                  Vía de pago inicial
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'both' as const, title: 'Ambas vías', sub: 'Online o mostrador' },
                  { id: 'online' as const, title: 'Pago online', sub: 'Enlace previo (pendiente)' },
                  { id: 'club' as const, title: 'Pago en club', sub: 'Mostrador / TPV (pagado)' },
                ].map((opt) => {
                  const active = paymentConfig === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentConfig(opt.id)}
                      className={`min-h-[54px] p-3 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#0B1A2D] dark:bg-white border-[#0B1A2D] dark:border-white text-white dark:text-[#0B1A2D] shadow-xs'
                          : 'bg-slate-50 dark:bg-[#071220] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="text-[14px] font-bold">{opt.title}</div>
                      <div
                        className={`text-[12.5px] ${
                          active ? 'text-slate-200 dark:text-slate-600' : 'text-[#64748B] dark:text-slate-400'
                        }`}
                      >
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </form>

      {/* Sticky Bottom Summary & Confirm Bar */}
      <div
        className={
          isPage
            ? 'fixed bottom-0 left-0 right-0 md:left-64 z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1A314D] px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)]'
            : 'sticky bottom-0 z-20 pt-3 border-t border-slate-200 dark:border-[#1A314D] bg-white/95 dark:bg-[#071220]/95'
        }
      >
        <div className="max-w-7xl mx-auto space-y-2.5">
          {/* Resumen compacto en una línea */}
          <div className="flex items-center justify-between gap-2 text-[13px] min-w-0">
            <span className="font-medium text-[#64748B] dark:text-slate-300 truncate">
              {venueLabel} · {courtLabel} · {formatDateDdMmYyyy(formDate)} · {formTime}
            </span>
            <span className="font-mono font-extrabold text-[17px] text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
              {formatEuro(calculatedPrice)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-[14px] border border-slate-200/80 dark:border-[#1A314D] transition cursor-pointer active:scale-[0.99] inline-flex items-center justify-center"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="new-booking-form"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-[14.5px] border border-transparent shadow-sm transition active:scale-[0.99] cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
            >
              {clientType === 'block' ? 'Confirmar bloqueo' : 'Confirmar reserva'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isPage) {
    return <div className="max-w-3xl mx-auto w-full">{formContent}</div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs p-0 sm:p-4 lg:p-6 overflow-y-auto">
      <div className="w-full flex flex-col bg-white dark:bg-[#071220] rounded-t-[28px] sm:rounded-3xl shadow-2xl border-t border-slate-200/90 dark:border-[#1A314D] sm:border max-h-[92vh] sm:max-w-2xl lg:max-w-3xl overflow-hidden mt-auto sm:my-auto p-5 sm:p-6 overflow-y-auto">
        {formContent}
      </div>
    </div>
  );
};

export default NewBookingModal;
