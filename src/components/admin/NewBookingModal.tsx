import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking, OpenMatch } from '../../types/database';
import { getTodayIso } from '../../lib/format';
import {
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminTime,
} from '../../lib/adminI18n';
import {
  cleanCourtDisplayName,
  cleanVenueShortName,
} from '../../lib/bookingStatus';
import {
  buildLocalEndHm,
  extractBookingDateIso,
  extractBookingTimeHm,
  findScheduleOverlaps,
  getAdminMemberRoleLabel,
} from '../../lib/demoMetrics';
import {
  Building2,
  Users,
  Lock,
  User,
  Phone,
  Mail,
  AlertTriangle,
  Info,
  Check,
  Calendar,
  Clock,
} from 'lucide-react';
import {
  ADMIN_FORM_CHOICE_SUB_CLASS,
  ADMIN_FORM_CHOICE_TITLE_CLASS,
  ADMIN_FORM_ERROR_CLASS,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  AdminCheckbox,
  AdminFormFooter,
  AdminFormHeader,
  AdminFormSheet,
  useScrollResetOnOpen,
} from './AdminUI';

export interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: 'page' | 'modal' | 'sheet';
  syncAgendaDate?: boolean;
  editingBooking?: Booking | null;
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
  variant = 'sheet',
  syncAgendaDate = true,
  editingBooking = null,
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
    openMatches,
    getAccessibleVenues,
    isMultiVenue,
    selectedVenueId,
    operationalVenueId,
    createBooking,
    updateBooking,
    addCustomer,
    customers,
    triggerDemoToast,
    currentTenant,
    currentUser,
    setAgendaDate,
    adminLanguage,
  } = useApp();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';

  const mt = (key: string, params?: Record<string, string | number>, fallback?: string) =>
    adminT(adminLanguage, key, params, fallback);

  const todayIso = getTodayIso();
  const isPage = variant === 'page';
  const isEditing = Boolean(editingBooking);

  const nowMinutes = useMemo(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }, []);

  const getNextAvailableTodayTime = useMemo(() => {
    const next = TIME_OPTIONS.find((t) => parseTimeToMins(t) > nowMinutes);
    return next || TIME_OPTIONS[TIME_OPTIONS.length - 1];
  }, [nowMinutes]);

  const resolvedDefaultDate = useMemo(() => {
    if (editingBooking?.startTime) {
      return editingBooking.startTime.split('T')[0] || todayIso;
    }
    if (defaultDate && defaultDate >= todayIso) return defaultDate;
    return todayIso;
  }, [editingBooking, defaultDate, todayIso]);

  const resolvedDefaultTime = useMemo(() => {
    if (editingBooking?.startTime) {
      return editingBooking.startTime.split('T')[1]?.slice(0, 5) || '17:00';
    }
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
  }, [editingBooking, defaultTime, resolvedDefaultDate, todayIso, nowMinutes, getNextAvailableTodayTime]);

  const resolvedEditDuration = useMemo<60 | 90 | 120>(() => {
    if (!editingBooking?.startTime || !editingBooking?.endTime) return 90;
    const diff = parseTimeToMins(editingBooking.endTime) - parseTimeToMins(editingBooking.startTime);
    if (diff === 60 || diff === 90 || diff === 120) return diff;
    if (diff > 0 && diff <= 75) return 60;
    if (diff > 105) return 120;
    return 90;
  }, [editingBooking]);

  const accessibleVenues = getAccessibleVenues();
  const activeVenues = useMemo(() => accessibleVenues.filter((v) => v.id !== 'all'), [accessibleVenues]);
  const hasMultipleVenues = isMultiVenue && activeVenues.length > 1;

  const initialVenueId = useMemo(() => {
    if (editingBooking) {
      const courtVenue = courts.find((c) => c.id === editingBooking.courtId)?.venueId;
      return editingBooking.venueId || courtVenue || activeVenues[0]?.id || 'venue-san-mateo';
    }
    if (defaultVenueId && defaultVenueId !== 'all') return defaultVenueId;
    if (selectedVenueId && selectedVenueId !== 'all') return selectedVenueId;
    if (operationalVenueId && operationalVenueId !== 'all') return operationalVenueId;
    return activeVenues[0]?.id || 'venue-san-mateo';
  }, [editingBooking, courts, defaultVenueId, selectedVenueId, operationalVenueId, activeVenues]);

  // Form states
  const [formVenueId, setFormVenueId] = useState<string>(initialVenueId);
  const [formDate, setFormDate] = useState<string>(resolvedDefaultDate);
  const [formTime, setFormTime] = useState<string>(resolvedDefaultTime);
  const [formDuration, setFormDuration] = useState<60 | 90 | 120>(resolvedEditDuration);
  const [formCourtId, setFormCourtId] = useState<string>(
    editingBooking?.courtId || defaultCourtId || courts[0]?.id || 'court-1'
  );

  // Edit-only fields
  const [editTitularName, setEditTitularName] = useState<string>(editingBooking?.creatorName || '');
  const [editStatus, setEditStatus] = useState<Booking['status']>(editingBooking?.status || 'confirmed');
  const [editMode, setEditMode] = useState<'friendly' | 'competitive'>(editingBooking?.mode || 'friendly');
  const [editGender, setEditGender] = useState<'male' | 'female' | 'mixed'>(editingBooking?.gender || 'mixed');
  const [editPrice, setEditPrice] = useState<string>(
    editingBooking ? String(editingBooking.totalPrice ?? 28) : ''
  );
  const [editNotes, setEditNotes] = useState<string>(editingBooking?.notes || '');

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

  useScrollResetOnOpen(isOpen && isPage);

  // Socio Club selection
  const clubRegisteredPlayers = useMemo(() => {
    const scopedVenueKey = formVenueId || 'venue-san-mateo';
    const baseCustomers = isReception
      ? (customers || []).filter((c) => (c.venueId || 'venue-san-mateo') === scopedVenueKey)
      : customers;
    if (baseCustomers && baseCustomers.length > 0) {
      return baseCustomers.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email,
        isMember: c.isMember,
        label: `${c.name} (${
          c.isMember
            ? getAdminMemberRoleLabel(c.name, adminLanguage)
            : adminT(adminLanguage, 'nb.client')
        }${c.phone ? ` · ${c.phone}` : ''})`,
      }));
    }
    return [
      { id: 'c-1', name: 'Carlos Méndez', phone: '+34 611 22 33 44', email: 'carlos.mendez@galiciapadel.com', isMember: true, label: `Carlos Méndez (${getAdminMemberRoleLabel('Carlos Méndez', adminLanguage)} #108 · 611 22 33 44)` },
      { id: 'c-2', name: 'Laura Senra', phone: '+34 655 44 33 22', email: 'laura.senra@padelsanmateo.es', isMember: true, label: `Laura Senra (${getAdminMemberRoleLabel('Laura Senra', adminLanguage)} #214 · 655 44 33 22)` },
      { id: 'c-3', name: 'Diego Soto', phone: '+34 622 33 44 55', email: 'diego.soto@email.es', isMember: true, label: `Diego Soto (${getAdminMemberRoleLabel('Diego Soto', adminLanguage)} #305 · 622 33 44 55)` },
      { id: 'c-4', name: 'Mateo Varela', phone: '+34 600 11 22 33', email: 'mateo@padelsanmateo.es', isMember: true, label: `Mateo Varela (${getAdminMemberRoleLabel('Mateo Varela', adminLanguage)} #412 · 600 11 22 33)` },
      { id: 'c-5', name: 'Rosa Carballo', phone: '+34 633 11 44 22', email: 'rosa.carballo@email.es', isMember: true, label: `Rosa Carballo (${getAdminMemberRoleLabel('Rosa Carballo', adminLanguage)} #519 · 633 11 44 22)` },
      { id: 'c-6', name: 'Rubén Loureiro', phone: '+34 666 77 88 99', email: 'ruben.loureiro@email.es', isMember: true, label: `Rubén Loureiro (${getAdminMemberRoleLabel('Rubén Loureiro', adminLanguage)} #601 · 666 77 88 99)` },
    ];
  }, [customers, adminLanguage, isReception, formVenueId]);

  const [selectedMember, setSelectedMember] = useState(clubRegisteredPlayers[0]?.label || 'Carlos Méndez (Socio #108)');

  // Nuevo Cliente
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');

  // Reserva del Propio Club
  const [clubReasonPreset, setClubReasonPreset] = useState('Entrenamiento de Equipo Federado');
  const [customClubReason, setCustomClubReason] = useState('');
  const [clubResponsible, setClubResponsible] = useState(() => adminT(adminLanguage, 'nb.club.defaultResponsible'));

  // Bloqueo de Pista
  const [blockReasonPreset, setBlockReasonPreset] = useState('Mantenimiento y limpieza de césped');
  const [customBlockReason, setCustomBlockReason] = useState('');
  const [blockResponsible, setBlockResponsible] = useState(() => adminT(adminLanguage, 'nb.block.defaultResponsible'));

  useEffect(() => {
    setClubResponsible((prev) => {
      const defaults = ['es', 'es-AR', 'gl', 'en', 'it', 'pt', 'sv'].map((l) => adminT(l, 'nb.club.defaultResponsible'));
      return defaults.includes(prev) ? adminT(adminLanguage, 'nb.club.defaultResponsible') : prev;
    });
    setBlockResponsible((prev) => {
      const defaults = ['es', 'es-AR', 'gl', 'en', 'it', 'pt', 'sv'].map((l) => adminT(l, 'nb.block.defaultResponsible'));
      return defaults.includes(prev) ? adminT(adminLanguage, 'nb.block.defaultResponsible') : prev;
    });
  }, [adminLanguage]);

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
    if (!isReception && !hasMultipleVenues) return ordered;
    const filtered = ordered.filter(
      (c) => c.venueId === formVenueId || (!c.venueId && formVenueId === 'venue-san-mateo')
    );
    return filtered.length > 0 ? filtered : ordered;
  }, [courts, formVenueId, hasMultipleVenues, isReception]);

  useEffect(() => {
    if (availableCourts.length > 0 && !availableCourts.some((c) => c.id === formCourtId)) {
      setFormCourtId(availableCourts[0].id);
    }
  }, [availableCourts, formCourtId]);

  // Sync default or editing props on mount/open
  useEffect(() => {
    if (!isOpen) return;
    if (editingBooking) {
      const courtVenue = courts.find((c) => c.id === editingBooking.courtId)?.venueId;
      setFormVenueId(editingBooking.venueId || courtVenue || initialVenueId);
      setFormDate(editingBooking.startTime?.split('T')[0] || todayIso);
      setFormTime(editingBooking.startTime?.split('T')[1]?.slice(0, 5) || '17:00');
      setFormDuration(resolvedEditDuration);
      setFormCourtId(editingBooking.courtId || courts[0]?.id || 'court-1');
      setEditTitularName(editingBooking.creatorName || '');
      setEditStatus(editingBooking.status || 'confirmed');
      setEditMode(editingBooking.mode || 'friendly');
      setEditGender(editingBooking.gender || 'mixed');
      setEditPrice(String(editingBooking.totalPrice ?? 28));
      setEditNotes(editingBooking.notes || '');
      setFormErrors({});
      return;
    }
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
    editingBooking,
    resolvedEditDuration,
    initialVenueId,
    courts,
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

  // Ensure time slot is valid when changing date back to today (create mode only)
  useEffect(() => {
    if (!isEditing && formDate === todayIso && parseTimeToMins(formTime) <= nowMinutes) {
      setFormTime(getNextAvailableTodayTime);
    }
  }, [isEditing, formDate, formTime, todayIso, nowMinutes, getNextAvailableTodayTime]);

  const timeOptionsForSelect = useMemo(() => {
    if (!formTime || TIME_OPTIONS.includes(formTime)) return TIME_OPTIONS;
    return [...TIME_OPTIONS, formTime].sort((a, b) => parseTimeToMins(a) - parseTimeToMins(b));
  }, [formTime]);

  // Compute conflict map for all courts in the active venue for (formDate, formTime, formDuration)
  const selectedStartMins = parseTimeToMins(formTime);
  const selectedEndMins = selectedStartMins + formDuration;

  const courtConflictsById = useMemo(() => {
    const map: Record<string, { booking?: Booking; match?: OpenMatch; rangeLabel: string }> = {};
    const activeDayBookings = bookings.filter(
      (b) =>
        b.id !== editingBooking?.id &&
        b.status !== 'canceled' &&
        b.startTime?.startsWith(formDate)
    );
    const activeDayMatches = openMatches.filter(
      (m) =>
        m.status !== 'canceled' &&
        extractBookingDateIso(m.startTime) === formDate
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
        return;
      }

      const matchConflict = activeDayMatches.find((m) => {
        if (m.courtId !== court.id && m.courtName !== court.name) return false;
        const mStartHm = extractBookingTimeHm(m.startTime);
        const mStart = parseTimeToMins(mStartHm);
        const mEnd = mStart + (m.durationMinutes || 90);
        return mStart < selectedEndMins && mEnd > selectedStartMins;
      });
      if (matchConflict) {
        const mStartHm = extractBookingTimeHm(matchConflict.startTime);
        const mEndHm = buildLocalEndHm(mStartHm, matchConflict.durationMinutes || 90);
        map[court.id] = {
          match: matchConflict,
          rangeLabel: `${mStartHm}–${mEndHm}`,
        };
      }
    });
    return map;
  }, [bookings, openMatches, editingBooking?.id, formDate, availableCourts, selectedStartMins, selectedEndMins]);

  const currentCourt = availableCourts.find((c) => c.id === formCourtId) || availableCourts[0] || courts[0];
  const currentCourtConflict = currentCourt ? courtConflictsById[currentCourt.id] : undefined;
  const freeCourtsForSlot = useMemo(
    () => availableCourts.filter((c) => !courtConflictsById[c.id]),
    [availableCourts, courtConflictsById]
  );

  // Auto-select a free court only if no explicit defaultCourtId/editing was locked and current court is occupied
  useEffect(() => {
    if (!isEditing && !defaultCourtId && currentCourtConflict && freeCourtsForSlot.length > 0) {
      setFormCourtId(freeCourtsForSlot[0].id);
    }
  }, [isEditing, defaultCourtId, currentCourtConflict, freeCourtsForSlot]);

  if (!isOpen) return null;

  const hours = formDuration / 60;
  const isZeroPrice = !isEditing && (clientType === 'block' || clientType === 'club');
  const parsedEditPrice = Math.max(0, parseFloat(editPrice) || 0);
  const rateCalculatedPrice = Math.round((currentCourt?.hourlyRate || 28) * hours * 100) / 100;
  const calculatedPrice = isEditing
    ? (isReception ? rateCalculatedPrice : parsedEditPrice)
    : isZeroPrice
    ? 0
    : rateCalculatedPrice;

  const isPastDate = formDate < todayIso;
  const isTodaySelected = formDate === todayIso;
  const isSlotInPast = !isEditing && (isPastDate || (isTodaySelected && selectedStartMins <= nowMinutes));
  const noSlotsLeftToday =
    !isEditing && isTodaySelected && !TIME_OPTIONS.some((t) => parseTimeToMins(t) > nowMinutes);

  const selectedVenueObj = activeVenues.find((v) => v.id === formVenueId) || activeVenues[0];
  const venueLabel = cleanVenueShortName(selectedVenueObj?.shortName || selectedVenueObj?.name, formVenueId);
  const courtLabel = cleanCourtDisplayName(currentCourt?.name, adminLanguage);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!formDate || (!isEditing && isPastDate)) {
      nextErrors.date = mt('nb.error.datePast');
    }
    if (!isEditing && isSlotInPast) {
      nextErrors.time = mt('nb.error.timePast');
    }
    if (!currentCourt) {
      nextErrors.court = mt('nb.error.noCourt');
    } else if (currentCourtConflict && editStatus !== 'canceled') {
      nextErrors.court = mt('nb.error.courtBusy', {
        court: cleanCourtDisplayName(currentCourt.name, adminLanguage),
        range: currentCourtConflict.rangeLabel,
      });
    }

    if (isEditing && editTitularName.trim().length < 2) {
      nextErrors.editTitularName = mt('nb.error.titular');
    }

    if (!isEditing && clientType === 'new') {
      if (newClientName.trim().length < 2) {
        nextErrors.newClientName = mt('nb.error.newName');
      }
      if (newClientPhone.trim().replace(/\D/g, '').length < 6) {
        nextErrors.newClientPhone = mt('nb.error.newPhone');
      }
    }

    if (!isEditing && clientType === 'club' && clubReasonPreset === 'Otro motivo oficial' && !customClubReason.trim()) {
      nextErrors.customClubReason = mt('nb.error.clubReason');
    }

    if (!isEditing && clientType === 'block' && blockReasonPreset === 'Otro motivo personalizado' && !customBlockReason.trim()) {
      nextErrors.customBlockReason = mt('nb.error.blockReason');
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});

    if (isEditing && editingBooking) {
      const resolvedCourtVenueId = currentCourt.venueId || formVenueId || 'venue-san-mateo';
      const targetVenue = activeVenues.find((v) => v.id === resolvedCourtVenueId) || activeVenues[0];
      const startISO = `${formDate}T${formTime}:00`;
      const endISO = `${formDate}T${formatMinsToHm(selectedEndMins)}:00`;

      if (editStatus !== 'canceled') {
        const participantCheckNames = [
          editTitularName.trim() || editingBooking.creatorName,
          ...(editingBooking.participants || []).map((p) => p.name),
        ];
        const overlapCheck = findScheduleOverlaps({
          date: formDate,
          startHm: formTime,
          durationMinutes: formDuration,
          courtId: currentCourt.id,
          participantNames: participantCheckNames,
          excludeBookingId: editingBooking.id,
          bookings,
          openMatches,
          courts,
          lang: adminLanguage,
        });
        if (overlapCheck.hasOverlap) {
          setFormErrors({ court: overlapCheck.message });
          triggerDemoToast(mt('nb.toast.conflict'), overlapCheck.message, 'warning');
          return;
        }
      }

      updateBooking(editingBooking.id, {
        courtId: currentCourt.id,
        courtName: currentCourt.name,
        venueId: targetVenue?.id,
        venueName: targetVenue?.name,
        venueShortName: targetVenue?.shortName,
        creatorName: editTitularName.trim() || editingBooking.creatorName,
        startTime: startISO,
        endTime: endISO,
        totalPrice: parsedEditPrice,
        status: editStatus,
        mode: editMode,
        gender: editGender,
        notes: editNotes.trim(),
      });
      if (syncAgendaDate) {
        setAgendaDate(formDate);
      }
      triggerDemoToast(
        mt('nb.toast.updated'),
        mt('nb.toast.detail', {
          court: cleanCourtDisplayName(currentCourt.name, adminLanguage),
          date: formatAdminDate(adminLanguage, formDate),
          time: formatAdminTime(adminLanguage, formTime),
          duration: formDuration,
        }),
        'success'
      );
      onClose();
      return;
    }

    // Validate overlaps (court + participants) before creating
    const candidateNames =
      clientType === 'existing'
        ? isSplitPayment
          ? [
              selectedMember.split(' (')[0],
              invitedMember2.split(' (')[0],
              invitedMember3.split(' (')[0],
              invitedMember4.split(' (')[0],
            ]
          : [selectedMember.split(' (')[0]]
        : clientType === 'new'
        ? [newClientName.trim()]
        : [];
    const createOverlap = findScheduleOverlaps({
      date: formDate,
      startHm: formTime,
      durationMinutes: formDuration,
      courtId: currentCourt.id,
      participantNames: candidateNames,
      bookings,
      openMatches,
      courts,
      lang: adminLanguage,
    });
    if (createOverlap.hasOverlap) {
      setFormErrors({ court: createOverlap.message });
      triggerDemoToast(mt('nb.toast.conflict'), createOverlap.message, 'warning');
      return;
    }

    // 1. Target Venue
    const resolvedCourtVenueId = currentCourt.venueId || formVenueId || 'venue-san-mateo';
    const targetVenue = activeVenues.find((v) => v.id === resolvedCourtVenueId) || activeVenues[0];

    // 2. Client Name & CRM
    let clientDisplayName = 'Cliente Mostrador';
    let createdCustomerId: string | undefined = undefined;

    if (clientType === 'block') {
      const reasonText =
        blockReasonPreset === 'Otro motivo personalizado'
          ? customBlockReason.trim() || 'Mantenimiento preventivo'
          : blockReasonPreset;
      clientDisplayName = `BLOQUEO: ${reasonText} (${blockResponsible || mt('nb.block.defaultRespShort')})`;
    } else if (clientType === 'club') {
      const reasonText =
        clubReasonPreset === 'Otro motivo oficial'
          ? customClubReason.trim() || 'Actividad Oficial'
          : clubReasonPreset;
      clientDisplayName = `CLUB: ${reasonText} (${clubResponsible || mt('nb.club.defaultRespShort')})`;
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
          statusText: idx === 0 ? mt('nb.split.holderStatus') : mt('nb.split.invitedStatus'),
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
        ? mt('nb.note.online')
        : paymentConfig === 'club'
        ? mt('nb.note.club')
        : mt('nb.note.both');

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
          ? mt('nb.note.block')
          : clientType === 'club'
          ? mt('nb.note.clubInternal')
          : ''
      }`,
      participants,
    });

    if (syncAgendaDate) {
      setAgendaDate(formDate);
    }

    triggerDemoToast(
      clientType === 'block' ? mt('nb.toast.blocked') : mt('nb.toast.confirmed'),
      mt('nb.toast.detail', {
        court: cleanCourtDisplayName(currentCourt.name, adminLanguage),
        date: formatAdminDate(adminLanguage, formDate),
        time: formatAdminTime(adminLanguage, formTime),
        duration: formDuration,
      }),
      'success'
    );

    onClose();
  };

  const formBody = (
    <form
      id="new-booking-form"
      noValidate
      onSubmit={handleSubmit}
      className={`space-y-5 ${isPage ? 'pb-40 sm:pb-36' : 'pb-2'}`}
    >
        {/* 1. Sede (Multi-sede) */}
        {hasMultipleVenues && (
          <section className={`${ADMIN_FORM_SECTION_CLASS} space-y-2.5`}>
            <label
              htmlFor="nb-venue"
              className="flex items-center justify-between text-[13px] leading-snug font-semibold text-[#0B1A2D] dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-slate-300" />
                <span>{mt('nb.venue.label')}</span>
              </span>
              <span className={ADMIN_FORM_HELPER_CLASS}>
                {mt('nb.venue.courtsAvailable', { count: availableCourts.length })}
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
              className={ADMIN_INPUT_CLASS}
            >
              {activeVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {mt('nb.venue.courtsOption', {
                    venue: cleanVenueShortName(v.shortName || v.name, v.id),
                    count: v.courtsCount,
                  })}
                </option>
              ))}
            </select>
          </section>
        )}

        {/* 2. Titular (modo edición) o Tipo de operación + Titular (modo creación) */}
        {isEditing ? (
          <section className={ADMIN_FORM_SECTION_CLASS}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="eb-titular" className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nb.titular.label')} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="eb-titular"
                  type="text"
                  required
                  value={editTitularName}
                  onChange={(e) => {
                    setEditTitularName(e.target.value);
                    setFormErrors((prev) => ({ ...prev, editTitularName: '' }));
                  }}
                  className={`${ADMIN_INPUT_CLASS} ${
                    formErrors.editTitularName ? 'border-rose-500' : ''
                  }`}
                />
                {formErrors.editTitularName && (
                  <p className={ADMIN_FORM_ERROR_CLASS}>
                    {formErrors.editTitularName}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="eb-status" className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nb.status.label')}
                </label>
                <select
                  id="eb-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as Booking['status'])}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="confirmed">{mt('nb.status.confirmed')}</option>
                  <option value="completed">{mt('nb.status.completed')}</option>
                  <option value="no_show">{mt('nb.status.no_show')}</option>
                  <option value="canceled">{mt('nb.status.canceled')}</option>
                </select>
              </div>
            </div>
          </section>
        ) : (
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <div className="space-y-2.5">
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>
              {mt('nb.opType.title')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-slate-100 dark:bg-[#071220] rounded-[22px] sm:rounded-full border border-slate-200/80 dark:border-[#1A314D]">
              {[
                { id: 'existing' as const, label: mt('nb.opType.existing') },
                { id: 'new' as const, label: mt('nb.opType.new') },
                { id: 'club' as const, label: mt('nb.opType.club') },
                { id: 'block' as const, label: mt('nb.opType.block') },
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
                    className={`min-h-[44px] px-3 rounded-full font-bold text-[13px] transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      isActive
                        ? opt.id === 'club'
                          ? 'bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] shadow-xs'
                          : 'bg-[#0B1A2D] dark:bg-[#132A45] text-white border border-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-[#132A45]'
                    }`}
                  >
                    {isActive && opt.id !== 'club' && (
                      <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {clientType === 'existing' && (
            <div>
              <label
                htmlFor="nb-existing-member"
                className={ADMIN_FORM_LABEL_CLASS}
              >
                {mt('nb.titular.label')}
              </label>
              <select
                id="nb-existing-member"
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className={ADMIN_INPUT_CLASS}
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
                <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white">
                  {mt('nb.newClient.title')}
                </span>
                <span className="text-[11.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 bg-slate-100 dark:bg-[#132A45] px-2.5 py-0.5 rounded-full">
                  {mt('nb.newClient.badge')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="nb-new-name" className={ADMIN_FORM_LABEL_CLASS}>
                    {mt('nb.newClient.fullName')} <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="nb-new-name"
                      type="text"
                      placeholder={mt('nb.newClient.namePlaceholder')}
                      value={newClientName}
                      onChange={(e) => {
                        setNewClientName(e.target.value);
                        if (formErrors.newClientName) {
                          setFormErrors((prev) => ({ ...prev, newClientName: '' }));
                        }
                      }}
                      className={`${ADMIN_INPUT_CLASS} pl-10 ${
                        formErrors.newClientName ? 'border-rose-500' : ''
                      }`}
                    />
                  </div>
                  {formErrors.newClientName && (
                    <p className={ADMIN_FORM_ERROR_CLASS}>
                      {formErrors.newClientName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="nb-new-phone" className={ADMIN_FORM_LABEL_CLASS}>
                    {mt('nb.newClient.phone')} <span className="text-rose-600">*</span>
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
                      className={`${ADMIN_INPUT_CLASS} pl-10 tabular-nums ${
                        formErrors.newClientPhone ? 'border-rose-500' : ''
                      }`}
                    />
                  </div>
                  {formErrors.newClientPhone && (
                    <p className={ADMIN_FORM_ERROR_CLASS}>
                      {formErrors.newClientPhone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="nb-new-email" className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nb.newClient.email')} <span className="text-[#64748B] dark:text-slate-400 font-normal">{mt('nb.newClient.optional')}</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="nb-new-email"
                    type="email"
                    placeholder={mt('nb.newClient.emailPlaceholder')}
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className={`${ADMIN_INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>
            </div>
          )}

          {clientType === 'club' && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="nb-club-reason" className={ADMIN_FORM_LABEL_CLASS}>
                    {mt('nb.club.reasonLabel')}
                  </label>
                  <select
                    id="nb-club-reason"
                    value={clubReasonPreset}
                    onChange={(e) => setClubReasonPreset(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="Entrenamiento de Equipo Federado">{mt('nb.club.reason.training')}</option>
                    <option value="Clase Magistral / Clinic Oficial">{mt('nb.club.reason.clinic')}</option>
                    <option value="Reserva Institucional / Patrocinadores">{mt('nb.club.reason.institutional')}</option>
                    <option value="Evento Interno / Actividad Social">{mt('nb.club.reason.social')}</option>
                    <option value="Calibración y Pruebas Domóticas">{mt('nb.club.reason.domotics')}</option>
                    <option value="Otro motivo oficial">{mt('nb.club.reason.other')}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-club-resp" className={ADMIN_FORM_LABEL_CLASS}>
                    {mt('nb.club.responsible')}
                  </label>
                  <input
                    id="nb-club-resp"
                    type="text"
                    value={clubResponsible}
                    onChange={(e) => setClubResponsible(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              {clubReasonPreset === 'Otro motivo oficial' && (
                <div>
                  <input
                    type="text"
                    placeholder={mt('nb.club.customPlaceholder')}
                    value={customClubReason}
                    onChange={(e) => setCustomClubReason(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                  {formErrors.customClubReason && (
                    <p className={ADMIN_FORM_ERROR_CLASS}>
                      {formErrors.customClubReason}
                    </p>
                  )}
                </div>
              )}
              <p className="text-[12px] text-[#64748B] dark:text-slate-300 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3 rounded-[15px] flex items-center gap-2">
                <Info className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                <span>{mt('nb.club.info', { price: formatAdminCurrency(adminLanguage, 0) })}</span>
              </p>
            </div>
          )}

          {clientType === 'block' && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="nb-block-reason" className={ADMIN_FORM_LABEL_CLASS}>
                    {mt('nb.block.reasonLabel')}
                  </label>
                  <select
                    id="nb-block-reason"
                    value={blockReasonPreset}
                    onChange={(e) => setBlockReasonPreset(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="Mantenimiento y limpieza de césped">{mt('nb.block.reason.turf')}</option>
                    <option value="Reparación de red y postes">{mt('nb.block.reason.net')}</option>
                    <option value="Revisión técnica de iluminación LED">{mt('nb.block.reason.led')}</option>
                    <option value="Sustitución / Reparación de cristal">{mt('nb.block.reason.glass')}</option>
                    <option value="Condiciones meteorológicas adversas">{mt('nb.block.reason.weather')}</option>
                    <option value="Entrenamiento oficial del club">{mt('nb.block.reason.training')}</option>
                    <option value="Otro motivo personalizado">{mt('nb.block.reason.other')}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-block-resp" className={ADMIN_FORM_LABEL_CLASS}>
                    {mt('nb.club.responsible')}
                  </label>
                  <input
                    id="nb-block-resp"
                    type="text"
                    value={blockResponsible}
                    onChange={(e) => setBlockResponsible(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              {blockReasonPreset === 'Otro motivo personalizado' && (
                <div>
                  <input
                    type="text"
                    placeholder={mt('nb.block.customPlaceholder')}
                    value={customBlockReason}
                    onChange={(e) => setCustomBlockReason(e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                  {formErrors.customBlockReason && (
                    <p className={ADMIN_FORM_ERROR_CLASS}>
                      {formErrors.customBlockReason}
                    </p>
                  )}
                </div>
              )}
              <div className={`flex items-center gap-2 ${ADMIN_FORM_HELPER_CLASS}`}>
                <Lock className="w-4 h-4 shrink-0" />
                <span>{mt('nb.block.info')}</span>
              </div>
            </div>
          )}
        </section>
        )}

        {/* 3. Fecha, Hora, Duración y Pista (con comprobación real de disponibilidad) */}
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <div className="flex items-center justify-between gap-2">
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>
              {mt('nb.schedule.title')}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] px-2.5 py-0.5 rounded-full tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>{formatAdminTime(adminLanguage, formTime)}–{formatAdminTime(adminLanguage, formatMinsToHm(selectedEndMins))}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="nb-date" className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nb.schedule.date')} <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="nb-date"
                  type="date"
                  min={isEditing ? undefined : todayIso}
                  required
                  value={formDate}
                  onChange={(e) => {
                    setFormDate(e.target.value);
                    setFormErrors((prev) => ({ ...prev, date: '', time: '', court: '' }));
                  }}
                  className={`${ADMIN_INPUT_CLASS} pl-10 tabular-nums ${
                    formErrors.date ? 'border-rose-500' : ''
                  }`}
                />
              </div>
              {formErrors.date && (
                <p className={ADMIN_FORM_ERROR_CLASS}>
                  {formErrors.date}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="nb-court" className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nb.schedule.court')} <span className="text-rose-600">*</span>
              </label>
              <select
                id="nb-court"
                value={formCourtId}
                onChange={(e) => {
                  setFormCourtId(e.target.value);
                  setFormErrors((prev) => ({ ...prev, court: '' }));
                }}
                className={`${ADMIN_INPUT_CLASS} ${
                  currentCourtConflict || formErrors.court ? 'border-rose-500' : ''
                }`}
              >
                {availableCourts.map((court) => {
                  const conflict = courtConflictsById[court.id];
                  const label = cleanCourtDisplayName(court.name, adminLanguage);
                  const courtVenue = activeVenues.find((v) => v.id === (court.venueId || formVenueId));
                  const courtVenueShort = cleanVenueShortName(courtVenue?.shortName || courtVenue?.name, court.venueId);
                  return (
                    <option key={court.id} value={court.id}>
                      {courtVenueShort} · {label} ({formatAdminCurrency(adminLanguage, court.hourlyRate)}/h)
                      {conflict
                        ? ` · ${mt('nb.schedule.courtBusy', { range: conflict.rangeLabel })}`
                        : ` · ${mt('nb.schedule.courtFree')}`}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="nb-time" className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nb.schedule.startTime')} <span className="text-rose-600">*</span>
              </label>
              <select
                id="nb-time"
                value={formTime}
                onChange={(e) => {
                  setFormTime(e.target.value);
                  setFormErrors((prev) => ({ ...prev, time: '', court: '' }));
                }}
                className={`${ADMIN_INPUT_CLASS} font-semibold tabular-nums ${
                  isSlotInPast || formErrors.time ? 'border-rose-500' : ''
                }`}
              >
                {timeOptionsForSelect.map((opt) => {
                  const optMins = parseTimeToMins(opt);
                  const disabled = !isEditing && isTodaySelected && optMins <= nowMinutes;
                  return (
                    <option key={opt} value={opt} disabled={disabled}>
                      {formatAdminTime(adminLanguage, opt)}{disabled ? ` ${mt('nb.schedule.pastSlot')}` : ''}
                    </option>
                  );
                })}
              </select>
              {formErrors.time && (
                <p className={ADMIN_FORM_ERROR_CLASS}>
                  {formErrors.time}
                </p>
              )}
              {noSlotsLeftToday && (
                <p className="text-[12px] font-medium text-[#8B5CF6] mt-1">
                  {mt('nb.schedule.noSlotsToday')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="nb-duration" className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nb.schedule.duration')}
              </label>
              <select
                id="nb-duration"
                value={formDuration}
                onChange={(e) => setFormDuration(Number(e.target.value) as 60 | 90 | 120)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value={60}>{mt('nb.schedule.dur60')}</option>
                <option value={90}>{mt('nb.schedule.dur90')}</option>
                <option value={120}>{mt('nb.schedule.dur120')}</option>
              </select>
            </div>
          </div>

          {/* Live Availability Status / Conflict Check */}
          {currentCourtConflict ? (
            <div
              role="alert"
              className="p-3.5 rounded-[16px] bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 space-y-2.5"
            >
              <div className="flex items-start gap-2.5 text-[13px] text-rose-800 dark:text-rose-200 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div>
                  <span>
                    {mt('nb.conflict.alreadyBusy', {
                      court: courtLabel,
                      range: currentCourtConflict.rangeLabel,
                      who:
                        currentCourtConflict.booking?.creatorName ||
                        (currentCourtConflict.match
                          ? mt('nb.conflict.matchWithCount', { count: currentCourtConflict.match.players.length })
                          : mt('nb.conflict.matchFallback')),
                    })}
                  </span>
                  {formErrors.court && (
                    <span className="block text-[12px] font-normal mt-0.5">{formErrors.court}</span>
                  )}
                </div>
              </div>
              {freeCourtsForSlot.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[12px] font-medium text-rose-800 dark:text-rose-200 mr-1">
                    {mt('nb.conflict.freeCourtsAt', { time: formatAdminTime(adminLanguage, formTime) })}
                  </span>
                  {freeCourtsForSlot.slice(0, 4).map((freeCourt) => (
                    <button
                      key={freeCourt.id}
                      type="button"
                      onClick={() => {
                        setFormCourtId(freeCourt.id);
                        setFormErrors((prev) => ({ ...prev, court: '' }));
                      }}
                      className="min-h-[36px] px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-rose-200 dark:border-rose-500/40 text-[12px] font-bold text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] transition cursor-pointer"
                    >
                      {cleanCourtDisplayName(freeCourt.name, adminLanguage)} ({formatAdminCurrency(adminLanguage, freeCourt.hourlyRate)}/h)
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] text-rose-700 dark:text-rose-300">
                  {mt('nb.conflict.allBusy', { venue: venueLabel })}
                </p>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-[16px] bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 dark:border-[#B7F229]/40 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[12.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] min-w-0">
                <Check className="w-4 h-4 shrink-0 text-[#0B1A2D] dark:text-[#B7F229] stroke-[2.5]" />
                <span className="truncate">
                  {mt('nb.available.summary', {
                    court: courtLabel,
                    date: formatAdminDate(adminLanguage, formDate),
                    start: formatAdminTime(adminLanguage, formTime),
                    end: formatAdminTime(adminLanguage, formatMinsToHm(selectedEndMins)),
                  })}
                </span>
              </div>
              <span className="text-[12px] font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums whitespace-nowrap shrink-0">
                {mt('nb.available.freeCount', { free: freeCourtsForSlot.length, total: availableCourts.length })}
              </span>
            </div>
          )}
        </section>

        {/* 4. Detalles / Pago dividido según modo */}
        {isEditing ? (
          <section className={ADMIN_FORM_SECTION_CLASS}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="eb-mode" className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nb.edit.mode')}
                </label>
                <select
                  id="eb-mode"
                  value={editMode}
                  onChange={(e) => setEditMode(e.target.value as 'friendly' | 'competitive')}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="friendly">{mt('nb.edit.modeFriendly')}</option>
                  <option value="competitive">{mt('nb.edit.modeCompetitive')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="eb-gender" className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nb.edit.gender')}
                </label>
                <select
                  id="eb-gender"
                  value={editGender}
                  onChange={(e) => setEditGender(e.target.value as 'male' | 'female' | 'mixed')}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="mixed">{mt('nb.edit.genderMixed')}</option>
                  <option value="male">{mt('nb.edit.genderMale')}</option>
                  <option value="female">{mt('nb.edit.genderFemale')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="eb-price" className={ADMIN_FORM_LABEL_CLASS}>
                  {mt('nb.edit.price')}
                </label>
                {isReception ? (
                  <div className={`${ADMIN_INPUT_CLASS} flex items-center justify-between font-bold tabular-nums`}>
                    <span>{formatAdminCurrency(adminLanguage, rateCalculatedPrice, currentTenant.currency || 'EUR')}</span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Tarifa</span>
                  </div>
                ) : (
                  <input
                    id="eb-price"
                    type="number"
                    step="0.5"
                    min="0"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
                  />
                )}
              </div>
            </div>
            <div>
              <label htmlFor="eb-notes" className={ADMIN_FORM_LABEL_CLASS}>
                {mt('nb.edit.notes')}
              </label>
              <textarea
                id="eb-notes"
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder={mt('nb.edit.notesPlaceholder')}
                className={`${ADMIN_INPUT_CLASS} min-h-[84px] resize-none`}
              />
            </div>
          </section>
        ) : (
        clientType !== 'block' && clientType !== 'club' && (
          <section className={ADMIN_FORM_SECTION_CLASS}>
            <label className="flex items-start gap-3 cursor-pointer select-none min-h-[44px] py-1">
              <AdminCheckbox
                checked={isSplitPayment}
                onChange={(e) => setIsSplitPayment(e.target.checked)}
                size="md"
                className="mt-0.5 shrink-0"
              />
              <div>
                <span className="font-bold text-[#0B1A2D] dark:text-white text-[13.5px] block">
                  {mt('nb.split.toggle')}
                </span>
                <span className={ADMIN_FORM_HELPER_CLASS}>
                  {mt('nb.split.helper')}
                </span>
              </div>
            </label>

            {clientType === 'existing' && isSplitPayment && (
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#0B1A2D] dark:text-slate-300" />
                    <span>{mt('nb.split.inviteTitle')}</span>
                  </span>
                  <span className={ADMIN_FORM_HELPER_CLASS}>
                    {mt('nb.split.slotsCount')}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    { label: mt('nb.split.slotLabel', { num: 2 }), value: invitedMember2, setter: setInvitedMember2, prefix: 'p2' },
                    { label: mt('nb.split.slotLabel', { num: 3 }), value: invitedMember3, setter: setInvitedMember3, prefix: 'p3' },
                    { label: mt('nb.split.slotLabel', { num: 4 }), value: invitedMember4, setter: setInvitedMember4, prefix: 'p4' },
                  ].map((slot) => (
                    <div key={slot.prefix}>
                      <label className={ADMIN_FORM_LABEL_CLASS}>
                        {slot.label}
                      </label>
                      <select
                        value={slot.value}
                        onChange={(e) => slot.setter(e.target.value)}
                        className={ADMIN_INPUT_CLASS}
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
            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {mt('nb.payment.title')}
                </span>
                <span className={ADMIN_FORM_HELPER_CLASS}>
                  {mt('nb.payment.helper')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'both' as const, title: mt('nb.payment.bothTitle'), sub: mt('nb.payment.bothSub') },
                  { id: 'online' as const, title: mt('nb.payment.onlineTitle'), sub: mt('nb.payment.onlineSub') },
                  { id: 'club' as const, title: mt('nb.payment.clubTitle'), sub: mt('nb.payment.clubSub') },
                ].map((opt) => {
                  const active = paymentConfig === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentConfig(opt.id)}
                      className={`min-h-[54px] p-3 rounded-[16px] border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white shadow-xs'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={ADMIN_FORM_CHOICE_TITLE_CLASS}>{opt.title}</div>
                        <div
                          className={`${ADMIN_FORM_CHOICE_SUB_CLASS} ${
                            active ? 'text-slate-200 dark:text-slate-300' : 'text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {opt.sub}
                        </div>
                      </div>
                      {active && <Check className="w-4 h-4 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )
        )}
      </form>
  );

  const submitLabel = isEditing
    ? mt('nb.submit.save')
    : clientType === 'block'
    ? mt('nb.submit.block')
    : mt('nb.submit.confirm');
  const summaryText = `${venueLabel} · ${courtLabel} · ${formatAdminDate(adminLanguage, formDate)} · ${formatAdminTime(adminLanguage, formTime)}`;
  const modalTitle = isEditing ? mt('nb.title.edit') : mt('nb.title.new');

  if (isPage) {
    return (
      <div className="max-w-3xl mx-auto w-full">
        <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100">
          <AdminFormHeader
            title={modalTitle}
            eyebrow={venueLabel}
            onBack={onClose}
          />
          {formBody}
          <AdminFormFooter
            summaryLeft={summaryText}
            summaryRight={formatAdminCurrency(adminLanguage, calculatedPrice)}
            onCancel={onClose}
            submitLabel={submitLabel}
            formId="new-booking-form"
          />
        </div>
      </div>
    );
  }

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      eyebrow={venueLabel}
      summaryLeft={summaryText}
      summaryRight={formatAdminCurrency(adminLanguage, calculatedPrice)}
      submitLabel={submitLabel}
      formId="new-booking-form"
    >
      {formBody}
    </AdminFormSheet>
  );
};

export default NewBookingModal;
