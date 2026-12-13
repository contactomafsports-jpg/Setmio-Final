import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import {
  X,
  Calendar,
  Zap,
  CreditCard,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  Phone,
  Trophy,
  Edit3,
  Trash2,
  Building2,
  Info,
  MoreHorizontal,
  Clock,
  Receipt,
  ChevronRight,
  Eye,
  EyeOff,
  ArrowLeft,
} from 'lucide-react';
import {
  PlayerAvatar,
  extractIsoDateSafe,
  extractTimeHmSafe,
  formatModalDateEs,
  formatTimeRangeSafe,
  parseSafeDateParts,
} from './modalShared';
import { formatEuro } from '../../lib/format';
import { Booking } from '../../types/database';
import {
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';

export interface ReservationDrawerParticipant {
  name: string;
  level?: number;
  position?: string;
  avatar?: string;
  paid: boolean;
  amount?: number;
  paymentMethod?: string;
  statusText?: string;
}

export interface ReservationDrawerData {
  id: string;
  venueId?: string;
  venueName?: string;
  venueShortName?: string;
  courtId?: string;
  courtName: string;
  courtType?: string;
  courtPhotoUrl?: string;
  sport?: string;
  creatorName: string;
  creatorPhone?: string;
  creatorMemberNum?: string;
  startTime: string;
  endTime?: string;
  timeSlot?: string;
  totalPrice?: number | string;
  paymentStatus?: Booking['paymentStatus'];
  bookingStatusCode?: Booking['status'];
  status?: string;
  accessPin?: string;
  lightsStatus?: 'on' | 'off' | 'auto';
  doorStatus?: 'open' | 'locked' | 'auto';
  title?: string;
  category?: 'match' | 'academy' | 'private' | 'tournament' | 'maintenance';
  mode?: 'friendly' | 'competitive';
  gender?: 'male' | 'female' | 'mixed';
  participants?: ReservationDrawerParticipant[];
  notes?: string;
  matchScore?: string;
  isScoreHiddenInPublicProfile?: boolean;
}

interface ReservationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  reservation: ReservationDrawerData | null;
  variant?: 'modal' | 'page';
  onOpenTPV?: (reservation: ReservationDrawerData) => void;
  onReassignCourt?: (reservation: ReservationDrawerData) => void;
  onCancelReservation?: (reservationId: string) => void;
  onOpenPlayerProfile?: (playerName: string) => void;
  userRole?: 'admin' | 'player';
}

const getPositionCode = (pos?: string): 'D' | 'R' | 'A' => {
  const lower = (pos || '').toLowerCase();
  if (lower.includes('drive') || lower === 'd') return 'D';
  if (lower.includes('rev') || lower === 'r') return 'R';
  return 'A';
};

const WhatsAppMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75 0 1.725.448 3.346 1.233 4.752L2.25 21.75l5.158-1.202A9.708 9.708 0 0 0 12 21.75c5.385 0 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Z"
      fill="#25D366"
    />
    <path
      d="M16.59 14.37c-.25-.125-1.477-.728-1.706-.811-.23-.084-.396-.126-.563.125-.167.25-.646.811-.792.978-.146.167-.292.188-.542.063-.25-.125-1.055-.389-2.01-1.241-.743-.663-1.245-1.481-1.391-1.732-.146-.25-.016-.385.11-.51.112-.112.25-.292.375-.438.125-.146.167-.25.25-.417.084-.167.042-.313-.021-.438-.062-.125-.563-1.356-.771-1.857-.203-.488-.409-.422-.563-.43l-.48-.008c-.167 0-.438.062-.667.313-.229.25-.875.855-.875 2.086s.896 2.42 1.021 2.587c.125.167 1.764 2.694 4.273 3.777.597.258 1.063.412 1.426.527.599.19 1.144.163 1.575.099.48-.072 1.477-.604 1.685-1.188.209-.584.209-1.084.146-1.188-.062-.105-.229-.167-.479-.292Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const ReservationDrawer: React.FC<ReservationDrawerProps> = ({
  isOpen,
  onClose,
  reservation,
  variant = 'modal',
  onCancelReservation,
  onOpenPlayerProfile,
  userRole,
}) => {
  const {
    currentUser,
    currentView,
    currentTenant,
    courts,
    venues,
    customers,
    setAdminTab,
    triggerDemoToast,
    setPosPendingCharge,
    navigateToPlayerProfile,
    updateBooking,
    deleteBooking,
    openEditBooking,
    bookingReturnTab,
    language,
    t,
  } = useApp();

  const [copiedPin, setCopiedPin] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [isReassigning, setIsReassigning] = useState(false);
  const [tpvChoiceModal, setTpvChoiceModal] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [selectedNewCourt, setSelectedNewCourt] = useState(reservation?.courtName || '');
  const [matchScoreInput, setMatchScoreInput] = useState(reservation?.matchScore || '');
  const [isScoreHidden, setIsScoreHidden] = useState(reservation?.isScoreHiddenInPublicProfile || false);
  const [isScoreSaved, setIsScoreSaved] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isCancelConfirmModalOpen, setIsCancelConfirmModalOpen] = useState(false);
  const [isPlayerEditModalOpen, setIsPlayerEditModalOpen] = useState(false);
  const [playerSpotNotes, setPlayerSpotNotes] = useState('');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editCourtName, setEditCourtName] = useState(reservation?.courtName || '');
  const [editPrice, setEditPrice] = useState(String(reservation?.totalPrice ?? 28));
  const [editNotes, setEditNotes] = useState(reservation?.notes || '');
  const [editStatus, setEditStatus] = useState<string>(reservation?.bookingStatusCode || 'confirmed');
  const [editMode, setEditMode] = useState<'friendly' | 'competitive'>(reservation?.mode || 'friendly');
  const [editGender, setEditGender] = useState<'male' | 'female' | 'mixed'>(reservation?.gender || 'mixed');
  const [editDate, setEditDate] = useState(() => extractIsoDateSafe(reservation?.startTime));
  const [editStartTime, setEditStartTime] = useState(() => extractTimeHmSafe(reservation?.startTime, '17:00'));

  useEffect(() => {
    if (!reservation) return;
    setSelectedNewCourt(reservation.courtName || '');
    setMatchScoreInput(reservation.matchScore || '');
    setIsScoreHidden(reservation.isScoreHiddenInPublicProfile || false);
    setIsDeleteConfirmOpen(false);
    setShowMoreActions(false);
    setTicketModalOpen(false);
    setShowPin(false);
    setIsHistoryExpanded(false);
  }, [reservation?.id]);

  useEffect(() => {
    if (!showPin) return;
    const timer = window.setTimeout(() => setShowPin(false), 8000);
    return () => window.clearTimeout(timer);
  }, [showPin]);

  const isPlayerRole =
    userRole === 'player' ||
    currentView === 'player' ||
    currentUser.role === 'PLAYER' ||
    currentUser.role === 'PROFESSIONAL_PLAYER';

  const handleOpenEditModal = () => {
    if (!reservation) return;
    if (variant === 'page' && !isPlayerRole) {
      openEditBooking(reservation.id, bookingReturnTab);
      return;
    }
    setEditCourtName(reservation.courtName);
    setEditPrice(String(parseFloat(String(reservation.totalPrice ?? 28)) || 28));
    setEditNotes(reservation.notes || '');
    const lowerRaw = String(reservation.status || '').toLowerCase();
    const inferredStatus =
      reservation.bookingStatusCode ||
      (lowerRaw.includes('cancel')
        ? 'canceled'
        : lowerRaw.includes('no present')
        ? 'no_show'
        : lowerRaw.includes('finaliz')
        ? 'completed'
        : 'confirmed');
    setEditStatus(inferredStatus);
    setEditMode(reservation.mode || 'friendly');
    setEditGender(reservation.gender || 'mixed');
    setEditDate(extractIsoDateSafe(reservation.startTime));
    setEditStartTime(extractTimeHmSafe(reservation.startTime, '17:00'));
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservation) return;
    const priceNum = parseFloat(editPrice) || 0;
    const targetCourt = courts.find((c) => c.name === editCourtName || c.name.startsWith(editCourtName));
    const startISO = `${editDate}T${editStartTime}:00`;

    updateBooking(reservation.id, {
      courtId: targetCourt?.id || reservation.courtId || 'court-1',
      courtName: targetCourt?.name || editCourtName,
      startTime: startISO,
      totalPrice: priceNum,
      mode: editMode,
      gender: editGender,
      notes: editNotes,
      status: editStatus as any,
    });
    triggerDemoToast('Reserva Modificada', `Cambios guardados en la reserva de ${reservation.creatorName}.`, 'success');
    setIsEditModalOpen(false);
    onClose();
  };

  const handleSavePlayerSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservation) return;
    updateBooking(reservation.id, {
      notes: playerSpotNotes ? `[Jugador]: ${playerSpotNotes}` : reservation.notes,
    });
    triggerDemoToast('Plaza Actualizada', 'Tus preferencias de plaza han sido actualizadas.', 'success');
    setIsPlayerEditModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!reservation) return;
    deleteBooking(reservation.id);
    setIsDeleteConfirmOpen(false);
    triggerDemoToast(
      'Reserva Eliminada',
      `Se ha eliminado la reserva de ${reservation.creatorName} en ${reservation.courtName}.`,
      'info'
    );
    onClose();
  };

  const handleSaveScore = () => {
    if (!reservation) return;
    updateBooking(reservation.id, {
      matchScore: matchScoreInput,
      isScoreHiddenInPublicProfile: isScoreHidden,
    });
    setIsScoreSaved(true);
    triggerDemoToast('Resultado Guardado', `Marcador "${matchScoreInput}" registrado con éxito.`, 'success');
    setTimeout(() => setIsScoreSaved(false), 2000);
  };

  if (!isOpen || !reservation) return null;

  const pinCode = reservation.accessPin || '4821#';
  const sportType = reservation.sport || 'Pádel Indoor WPT';
  const formattedExplicitDate = formatModalDateEs(reservation.startTime, { language });
  const cleanTimeSlot = formatTimeRangeSafe(reservation.startTime, reservation.endTime, reservation.timeSlot);
  const startClean = extractTimeHmSafe(reservation.startTime, '18:00');
  const rawIsoDate = extractIsoDateSafe(reservation.startTime);

  const now = new Date();
  const parsedStart = parseSafeDateParts(reservation.startTime).dateObj;
  const endHm = reservation.endTime ? extractTimeHmSafe(reservation.endTime, '') : '';
  const endDateTime = endHm ? new Date(`${rawIsoDate}T${endHm}:00`) : parsedStart;

  const computeDurationMins = (): number => {
    const [sh, sm] = startClean.split(':').map(Number);
    if (isNaN(sh) || isNaN(sm)) return 90;
    if (endHm) {
      const [eh, em] = endHm.split(':').map(Number);
      if (!isNaN(eh) && !isNaN(em)) {
        const diff = eh * 60 + em - (sh * 60 + sm);
        if (diff > 0) return diff;
      }
    }
    return 90;
  };
  const durationMins = computeDurationMins();
  const formatEndFallback = () => {
    if (endHm) return endHm;
    const [sh, sm] = startClean.split(':').map(Number);
    if (isNaN(sh) || isNaN(sm)) return '19:30';
    const total = sh * 60 + sm + durationMins;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };
  const endRangeDisplay = formatEndFallback();

  const rawLowerStatus = String(reservation.status || '').toLowerCase();
  const inferredStatusCode: Booking['status'] =
    reservation.bookingStatusCode ||
    (rawLowerStatus.includes('cancel')
      ? 'canceled'
      : rawLowerStatus.includes('no present') || rawLowerStatus === 'no_show'
      ? 'no_show'
      : rawLowerStatus.includes('finaliz') || rawLowerStatus === 'completed'
      ? 'completed'
      : 'confirmed');

  const unifiedBookingStatus = resolveBookingStatus({
    status: inferredStatusCode,
    startTime: reservation.startTime,
    endTime: reservation.endTime || reservation.startTime,
  });

  const isCanceled = unifiedBookingStatus.code === 'canceled';
  const isPast =
    unifiedBookingStatus.code === 'completed' ||
    (!isNaN(endDateTime.getTime()) && endDateTime < now);
  const isPaid = reservation.paymentStatus === 'paid';

  const totalCourtPrice =
    typeof reservation.totalPrice === 'number'
      ? reservation.totalPrice
      : parseFloat(String(reservation.totalPrice).replace(',', '.').replace(/[^\d.-]/g, '')) || 0;

  const unifiedPaymentStatus = resolvePaymentStatus({
    status: inferredStatusCode,
    paymentStatus: reservation.paymentStatus || 'pending',
    totalPrice: totalCourtPrice,
    participants: reservation.participants || [],
  });

  const remainingToCharge = Math.max(
    0,
    unifiedPaymentStatus.pendingAmount > 0 ? unifiedPaymentStatus.pendingAmount : totalCourtPrice
  );
  const hasPartialPayment = unifiedPaymentStatus.paidAmount > 0 && remainingToCharge > 0;

  const resolvedCustomer = customers.find(
    (c) => c.name.toLowerCase() === reservation.creatorName.toLowerCase()
  );
  const creatorPhone = reservation.creatorPhone || resolvedCustomer?.phone || '+34 611 22 33 44';
  const creatorPhoneClean = creatorPhone.replace(/[^\d+]/g, '');
  const creatorMemberLabel =
    reservation.creatorMemberNum ||
    (resolvedCustomer?.isMember ? `Socio #${resolvedCustomer.memberNum}` : 'Cliente');

  const participants: ReservationDrawerParticipant[] =
    reservation.participants && reservation.participants.length > 0
      ? reservation.participants.map((p) => {
          const matched = customers.find((c) => c.name.toLowerCase() === p.name.toLowerCase());
          return {
            ...p,
            level: p.level ?? matched?.level ?? 4.0,
            position: p.position ?? matched?.position ?? 'Ambas',
          };
        })
      : [
          {
            name: reservation.creatorName,
            level: resolvedCustomer?.level ?? 4.15,
            position: resolvedCustomer?.position ?? 'Ambas',
            paid: isPaid,
            amount: totalCourtPrice,
            paymentMethod: isPaid ? 'Tarjeta Online' : 'Pendiente TPV',
            statusText: isPaid ? 'Pagado' : 'Pendiente TPV',
          },
        ];

  const pricePerPlayer = participants[0]?.amount ?? (participants.length > 0 ? totalCourtPrice / participants.length : totalCourtPrice);
  const matchMode: 'friendly' | 'competitive' = reservation.mode || 'friendly';
  const venueDisplayName =
    reservation.venueName ||
    (reservation.venueId ? venues.find((v) => v.id === reservation.venueId)?.name : null) ||
    currentTenant.name ||
    'Centro de Pádel San Mateo';

  // Club Cancellation Policies
  const cancellationWindowHours =
    currentTenant.settings?.policies?.cancellationWindowHours ??
    currentTenant.settings?.cancellationWindowHours ??
    12;
  const cancellationRefundType = currentTenant.settings?.policies?.cancellationRefundType ?? 'partial';
  const cancellationPenaltyPercent = currentTenant.settings?.policies?.cancellationPenaltyPercent ?? 50;

  const startTimestamp = new Date(`${rawIsoDate}T${startClean}:00`).getTime();
  const hoursUntilMatch = Number.isFinite(startTimestamp)
    ? Math.max(0, (startTimestamp - Date.now()) / (1000 * 60 * 60))
    : 0;

  const isFreeCancellationWindow =
    cancellationRefundType !== 'no_refund' &&
    (cancellationRefundType === 'full' || hoursUntilMatch >= cancellationWindowHours);

  const baseTargetAmount = isPlayerRole ? pricePerPlayer : totalCourtPrice;
  let retentionAmount = 0;
  let refundAmount = baseTargetAmount;
  if (cancellationRefundType === 'no_refund') {
    retentionAmount = baseTargetAmount;
    refundAmount = 0;
  } else if (!isFreeCancellationWindow) {
    retentionAmount = (baseTargetAmount * cancellationPenaltyPercent) / 100;
    refundAmount = baseTargetAmount - retentionAmount;
  }

  const handleCopyPin = () => {
    navigator.clipboard.writeText(pinCode.replace('#', ''));
    setCopiedPin(true);
    triggerDemoToast('PIN Copiado', `Código ${pinCode} copiado al portapapeles.`, 'info');
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleWhatsAppPin = () => {
    const message = encodeURIComponent(
      `Hola ${reservation.creatorName}, recordatorio de tu reserva en ${currentTenant.name}:\n` +
        `Fecha: ${formattedExplicitDate}\n` +
        `Horario: ${cleanTimeSlot}\n` +
        `Pista: ${reservation.courtName} (${venueDisplayName})\n` +
        `PIN acceso y luces: ${pinCode}`
    );
    window.open(`https://wa.me/${creatorPhoneClean.replace('+', '')}?text=${message}`, '_blank');
  };

  const handleWhatsAppContact = () => {
    const message = encodeURIComponent(
      `Hola ${reservation.creatorName}, te escribimos desde ${currentTenant.name} sobre tu reserva de ${reservation.courtName} (${cleanTimeSlot}).`
    );
    window.open(`https://wa.me/${creatorPhoneClean.replace('+', '')}?text=${message}`, '_blank');
  };

  const handleGoToTPV = () => {
    const hasUnpaid = participants.some((p) => !p.paid);
    if (hasPartialPayment || (participants.length > 1 && hasUnpaid)) {
      setTpvChoiceModal(true);
      return;
    }

    setPosPendingCharge({
      id: reservation.id,
      concept: `Reserva ${reservation.courtName} — ${hasPartialPayment ? 'Cobro restante' : 'Pago Total'}`,
      amount: remainingToCharge,
      reservationId: reservation.id,
      courtName: reservation.courtName,
      type: 'reservation_full',
    });
    triggerDemoToast('Cargado en TPV', `Reserva de ${reservation.courtName} (${formatEuro(remainingToCharge)}) cargada en TPV.`, 'success');
    onClose();
    setAdminTab('pos_cafe');
  };

  const chargeFullInTPV = () => {
    setPosPendingCharge({
      id: reservation.id,
      concept: `Reserva ${reservation.courtName} — ${hasPartialPayment ? 'Cobro restante' : 'Pago Total'}`,
      amount: remainingToCharge,
      reservationId: reservation.id,
      courtName: reservation.courtName,
      type: 'reservation_full',
    });
    setTpvChoiceModal(false);
    triggerDemoToast('Cargado en TPV', `${hasPartialPayment ? 'Importe restante' : 'Pago completo'} (${formatEuro(remainingToCharge)}) cargado en TPV.`, 'success');
    onClose();
    setAdminTab('pos_cafe');
  };

  const chargeParticipantInTPV = (p: ReservationDrawerParticipant, index: number) => {
    const shareAmount = p.amount || pricePerPlayer;
    setPosPendingCharge({
      id: `${reservation.id}-${index}`,
      concept: `Reserva ${reservation.courtName} — Cuota ${p.name}`,
      amount: shareAmount,
      reservationId: reservation.id,
      participantIndex: index,
      playerName: p.name,
      courtName: reservation.courtName,
      type: 'reservation_split',
    });
    setTpvChoiceModal(false);
    triggerDemoToast('Cargado en TPV', `Cuota de ${p.name} (${formatEuro(shareAmount)}) cargada en TPV.`, 'success');
    onClose();
    setAdminTab('pos_cafe');
  };

  const handleConfirmReassign = () => {
    const targetCourt = courts.find((c) => c.name === selectedNewCourt);
    updateBooking(reservation.id, {
      courtId: targetCourt?.id || reservation.courtId,
      courtName: selectedNewCourt,
    });
    triggerDemoToast('Pista Reasignada', `Reserva trasladada a ${selectedNewCourt}.`, 'success');
    setIsReassigning(false);
  };

  const handleExecuteCancellation = () => {
    if (onCancelReservation) {
      onCancelReservation(reservation.id);
    }
    const message = isFreeCancellationWindow
      ? `Cancelación gratuita. Reembolso de ${formatEuro(refundAmount)} al monedero.`
      : cancellationRefundType === 'no_refund'
      ? 'Reserva cancelada según política sin devolución.'
      : `Cancelación con retención de ${formatEuro(retentionAmount)} (${cancellationPenaltyPercent}%). ${formatEuro(refundAmount)} devueltos.`;

    triggerDemoToast('Reserva Cancelada', message, isFreeCancellationWindow ? 'success' : 'info');
    setIsCancelConfirmModalOpen(false);
    onClose();
  };

  const handlePlayerClick = (playerName: string) => {
    onClose();
    if (onOpenPlayerProfile) {
      onOpenPlayerProfile(playerName);
    } else {
      navigateToPlayerProfile(playerName, 'agenda');
    }
  };

  // Historial breve (sin PIN en texto plano)
  const timelineEvents: Array<{ label: string; detail: string }> = [
    {
      label: 'Reserva registrada',
      detail: `${reservation.creatorName} · ${cleanCourtDisplayName(reservation.courtName)}`,
    },
    ...(isPast
      ? [{ label: 'Franja completada', detail: `${formattedExplicitDate} · ${cleanTimeSlot}` }]
      : [{ label: 'Acceso domótico programado', detail: 'Código privado · Luces auto' }]),
    {
      label:
        unifiedPaymentStatus.code === 'paid'
          ? 'Cobro completado'
          : unifiedPaymentStatus.code === 'partially_paid'
          ? 'Pago parcial registrado'
          : unifiedPaymentStatus.code === 'refunded'
          ? 'Pago reembolsado'
          : 'Pendiente de cobro',
      detail: `${participants.filter((p) => p.paid).length}/${participants.length} plazas abonadas`,
    },
    ...(reservation.matchScore
      ? [{ label: 'Marcador registrado', detail: reservation.matchScore }]
      : []),
  ];

  const primaryPaymentMethod =
    participants.find((p) => p.paid)?.paymentMethod || (isPaid ? 'Online / Monedero' : 'Pendiente en TPV');

  const isPage = variant === 'page';
  const courtShort = cleanCourtDisplayName(reservation.courtName);
  const venueShort = cleanVenueShortName(venueDisplayName, reservation.venueId);

  const showOperationalStatusBadge =
    unifiedBookingStatus.code === 'in_progress' ||
    unifiedBookingStatus.code === 'completed' ||
    unifiedBookingStatus.code === 'canceled' ||
    unifiedBookingStatus.code === 'no_show';

  const heroSummaryCard = (
    <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_30px_rgba(11,26,45,0.18)] space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#B7F229]">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{venueShort}</span>
          </div>
          <h2 className="text-[20px] leading-[26px] font-bold text-white truncate">
            {courtShort}
          </h2>
          <p className="text-[12.5px] text-slate-300 truncate">
            {reservation.title || 'Reserva de pista'} · {reservation.courtType || 'Indoor Cristal Pro'}
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[26px] leading-tight font-extrabold tabular-nums text-white">
            {formatEuro(totalCourtPrice)}
          </div>
          {participants.length > 1 && (
            <div className="text-[11.5px] font-medium tabular-nums text-slate-300 mt-0.5">
              {formatEuro(pricePerPlayer)} / jug.
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[12px] font-bold text-white tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
            <span>{`${startClean}–${endRangeDisplay} · ${durationMins} min`}</span>
          </span>
          <span className="text-[12px] font-medium text-slate-300 inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{formattedExplicitDate}</span>
          </span>
        </div>

        {!isCanceled && (
          isPaid ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11.5px] font-extrabold whitespace-nowrap">
              <Check className="w-3 h-3 shrink-0" strokeWidth={2.8} />
              <span>Pagado</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#8B5CF6]/25 border border-[#8B5CF6]/50 text-white text-[11.5px] font-bold whitespace-nowrap tabular-nums">
              <Clock className="w-3 h-3 text-[#C4B5FD] shrink-0" />
              <span>Pendiente · {formatEuro(remainingToCharge)}</span>
            </span>
          )
        )}
      </div>
    </section>
  );

  const detailSections = (
    <div className="space-y-3">
      {isPage && heroSummaryCard}

      {reservation.notes && (
        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Notas
          </span>
          <p className="text-[13px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
            {reservation.notes}
          </p>
        </section>
      )}

      {/* Panel inline de Reasignar pista si se activa desde ··· */}
      {isReassigning && (
        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#8B5CF6]/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#8B5CF6]">
              Reasignar pista
            </span>
            <button
              type="button"
              onClick={() => setIsReassigning(false)}
              className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer transition"
            >
              Cancelar
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={selectedNewCourt}
              onChange={(e) => setSelectedNewCourt(e.target.value)}
              className="flex-1 min-h-[48px] px-3 bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white"
            >
              {courts.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} ({formatEuro(c.hourlyRate)}/h)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleConfirmReassign}
              className="min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition cursor-pointer shrink-0"
            >
              Confirmar traslado
            </button>
          </div>
        </section>
      )}

      {/* 2. CLIENTE Y JUGADORES */}
      <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Cliente y jugadores ({participants.length})
          </span>
        </div>

        <button
          type="button"
          onClick={() => handlePlayerClick(reservation.creatorName)}
          className="w-full flex items-center gap-3 min-w-0 text-left group cursor-pointer"
        >
          <PlayerAvatar
            name={reservation.creatorName}
            customers={customers}
            currentUser={currentUser}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-[15px] text-[#0B1A2D] dark:text-white truncate flex items-center gap-1 group-hover:underline">
              <span className="truncate">{reservation.creatorName}</span>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            <div className="text-[12.5px] text-[#64748B] dark:text-slate-400 tabular-nums truncate">
              {creatorMemberLabel} · {creatorPhone}
            </div>
          </div>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${creatorPhoneClean}`}
            className="min-h-[48px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-[13px] flex items-center justify-center gap-2 transition"
          >
            <Phone className="w-4 h-4 text-[#0B1A2D] dark:text-slate-300" />
            <span>Llamar</span>
          </a>
          <button
            type="button"
            onClick={handleWhatsAppContact}
            className="min-h-[48px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-[13px] flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <WhatsAppMark className="w-4.5 h-4.5 shrink-0" />
            <span>WhatsApp</span>
          </button>
        </div>

        <div className="pt-1 divide-y divide-slate-100 dark:divide-[#1A314D]">
          <div className="pb-1.5 flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span>Participantes</span>
            <span>D Drive · R Revés · A Ambas</span>
          </div>
          {participants.map((p, idx) => {
            const posCode = getPositionCode(p.position);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePlayerClick(p.name)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-[#132A45]/40 transition cursor-pointer rounded-lg px-1 -mx-1"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar
                    name={p.name}
                    avatar={p.avatar}
                    customers={customers}
                    currentUser={currentUser}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-[13.5px] text-[#0B1A2D] dark:text-white truncate">
                      {p.name}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums truncate">
                      Nivel {(p.level ?? 4.0).toFixed(2)} · Pos. {posCode}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 space-y-0.5">
                  <div className="text-[13.5px] font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                    {formatEuro(p.amount ?? pricePerPlayer)}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      p.paid ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-[#8B5CF6]'
                    }`}
                  >
                    {p.paid ? (
                      <>
                        <Check className="w-3 h-3 shrink-0" strokeWidth={2.6} />
                        <span>Pagado</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>Pendiente</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. PAGO Y RESULTADO */}
      <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
          Pago
        </span>

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <span
              className={`inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-0.5 rounded-full border ${unifiedPaymentStatus.badgeClass}`}
            >
              {isPaid ? (
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
              ) : (
                <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
              )}
              <span>{unifiedPaymentStatus.label}</span>
            </span>
            <div className="text-[12.5px] text-[#64748B] dark:text-slate-400">
              Canal: {primaryPaymentMethod}
            </div>
          </div>

          <div className="text-right shrink-0 space-y-0.5 tabular-nums text-[12.5px]">
            <div className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">
              Cobrado: {formatEuro(unifiedPaymentStatus.paidAmount)}
            </div>
            {unifiedPaymentStatus.pendingAmount > 0 && (
              <div className="text-[#8B5CF6] font-bold">
                Pendiente: {formatEuro(unifiedPaymentStatus.pendingAmount)}
              </div>
            )}
          </div>
        </div>

        {matchMode === 'competitive' && (
          <div className="pt-3 space-y-2 border-t border-slate-100 dark:border-[#1A314D]">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>Resultado competitivo (ELO)</span>
              </span>
              {isScoreSaved && (
                <span className="text-[11.5px] text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Guardado
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Ej. 6-4, 3-6, 7-6"
                value={matchScoreInput}
                onChange={(e) => setMatchScoreInput(e.target.value)}
                className="flex-1 min-h-[48px] px-3 bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              />
              <button
                type="button"
                onClick={handleSaveScore}
                className="min-h-[48px] px-5 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] hover:bg-[#132A45] text-white font-bold text-xs transition shrink-0 cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. ACCESO A PISTA */}
      <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
          Acceso a pista
        </span>
        {isPast || isCanceled ? (
          <p className="text-[13px] text-[#64748B] dark:text-slate-400">
            {isCanceled
              ? 'Reserva cancelada · Código de acceso desactivado.'
              : 'Franja finalizada · Código de acceso expirado.'}
          </p>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="tabular-nums text-[19px] font-extrabold text-[#0B1A2D] dark:text-white tracking-[0.18em]">
                  {showPin ? pinCode : '••••'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-[12px] font-bold text-[#0B1A2D] dark:text-slate-200 transition cursor-pointer"
                  aria-label={showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                >
                  {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPin ? 'Ocultar' : 'Mostrar'}</span>
                </button>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#64748B] dark:text-slate-300">
                  <Zap
                    className={`w-3.5 h-3.5 shrink-0 ${
                      reservation.lightsStatus === 'on'
                        ? 'text-[#B7F229] fill-[#B7F229]'
                        : 'text-[#8B5CF6]'
                    }`}
                  />
                  {reservation.lightsStatus === 'on' ? 'Luces encendidas' : 'Luces programadas'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyPin}
                className="min-h-[44px] min-w-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                aria-label="Copiar PIN"
              >
                {copiedPin ? (
                  <Check className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
                <span className="hidden sm:inline">{copiedPin ? 'Copiado' : 'Copiar'}</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppPin}
                className="min-h-[44px] min-w-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                aria-label="Enviar PIN por WhatsApp"
              >
                <WhatsAppMark className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Enviar PIN</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5. HISTORIAL */}
      <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] px-4 py-3">
        <button
          type="button"
          onClick={() => setIsHistoryExpanded((prev) => !prev)}
          aria-expanded={isHistoryExpanded}
          className="w-full min-h-[36px] flex items-center justify-between gap-2 text-left cursor-pointer group"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-slate-200 transition-colors tabular-nums">
            Historial ({timelineEvents.length})
          </span>
          <ChevronRight
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isHistoryExpanded ? 'rotate-90 text-[#0B1A2D] dark:text-white' : ''
            }`}
          />
        </button>

        {isHistoryExpanded && (
          <ul className="mt-2.5 space-y-1.5 pb-1 animate-in fade-in duration-150 motion-reduce:animate-none">
            {timelineEvents.map((ev, i) => (
              <li key={i} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span className="font-semibold text-[#0B1A2D] dark:text-slate-200 shrink-0">
                  {ev.label}
                </span>
                <span className="text-[#64748B] dark:text-slate-400 text-right truncate">
                  {ev.detail}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );

  const actionFooterBar = (
    <div className="relative">
      {isPlayerRole ? (
        <div className="flex items-center gap-2">
          {!isPast ? (
            <>
              <button
                type="button"
                onClick={() => setIsPlayerEditModalOpen(true)}
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Edit3 className="w-4 h-4 shrink-0" />
                <span className="truncate">Editar mi plaza</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCancelConfirmModalOpen(true)}
                className="min-h-[48px] px-4 rounded-xl border border-rose-500/35 text-rose-700 dark:text-rose-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Cancelar</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-sm cursor-pointer transition"
            >
              Cerrar
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {!isPaid ? (
            <button
              type="button"
              onClick={handleGoToTPV}
              className="flex-1 min-h-[48px] px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="truncate">Cobrar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setTicketModalOpen(true)}
              className="flex-1 min-h-[48px] px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span className="truncate">Ver ticket</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleWhatsAppContact}
            className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs flex items-center justify-center transition cursor-pointer shrink-0"
            title="Enviar WhatsApp"
            aria-label="WhatsApp"
          >
            <WhatsAppMark className="w-4.5 h-4.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleOpenEditModal}
            className="min-h-[48px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <Edit3 className="w-4 h-4 text-slate-500" />
            <span>Editar</span>
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowMoreActions((v) => !v)}
              className={`w-12 h-12 min-h-[48px] min-w-[48px] rounded-full border flex items-center justify-center transition cursor-pointer ${
                showMoreActions
                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D]'
                  : 'bg-[#F5F7F8] hover:bg-slate-100 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
              }`}
              aria-label="Más acciones"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {showMoreActions && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMoreActions(false)} />
                <div className="absolute bottom-full right-0 mb-2 w-56 max-w-[calc(100vw-2rem)] rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] shadow-xl p-1.5 space-y-0.5 z-50 text-xs">
                  {!isPast && !isCanceled && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setShowMoreActions(false);
                          handleCopyPin();
                        }}
                        className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                      >
                        <Copy className="w-4 h-4 text-slate-400" />
                        <span>Copiar PIN</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowMoreActions(false);
                          setIsReassigning(true);
                        }}
                        className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 text-slate-400" />
                        <span>Reasignar pista</span>
                      </button>
                    </>
                  )}
                  {isPaid && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreActions(false);
                        handleGoToTPV();
                      }}
                      className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4 text-slate-400" />
                      <span>Añadir consumo en TPV</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreActions(false);
                      setIsCancelConfirmModalOpen(true);
                    }}
                    className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    <span>Cancelar reserva</span>
                  </button>
                  <div className="h-px bg-slate-100 dark:bg-[#1A314D] my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreActions(false);
                      setIsDeleteConfirmOpen(true);
                    }}
                    className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span>Eliminar reserva</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const overlaysContent = (
    <>
      {/* SUBMODAL VER TICKET */}
      {ticketModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm">
          <div className="w-full sm:max-w-md bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">Ticket de Reserva</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  #{reservation.id.slice(-6).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTicketModalOpen(false)}
                className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                aria-label="Cerrar ticket"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 py-4 space-y-3 text-xs divide-y divide-slate-100 dark:divide-[#1A314D]">
              <div className="space-y-1 pb-2">
                <div className="font-bold text-[#0B1A2D] dark:text-white">{venueDisplayName}</div>
                <div className="text-slate-500 dark:text-slate-400">
                  {reservation.courtName} · {formattedExplicitDate} · {cleanTimeSlot}
                </div>
              </div>
              <div className="pt-2 space-y-1.5">
                {participants.map((p, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{p.name}</span>
                    <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                      {formatEuro(p.amount ?? pricePerPlayer)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 flex items-baseline justify-between font-bold text-sm">
                <span>Total abonado</span>
                <span className="tabular-nums text-lg">{formatEuro(totalCourtPrice)}</span>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setTicketModalOpen(false)}
                className="w-full min-h-[48px] rounded-full bg-[#0B1A2D] text-white font-bold text-xs cursor-pointer"
              >
                Cerrar ticket
              </button>
            </div>
          </div>
        </div>
      )}

        {/* MODAL CONFIRMACIÓN DE ELIMINACIÓN */}
        {isDeleteConfirmOpen && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm">
            <div className="w-full sm:max-w-md bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white truncate">Eliminar Reserva</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{reservation.courtName} · {reservation.creatorName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                  aria-label="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                ¿Seguro que deseas eliminar permanentemente esta reserva? La pista quedará libre de inmediato en la agenda.
              </div>
              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  className="min-h-[48px] px-4 rounded-full bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="flex-1 min-h-[48px] px-4 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm cursor-pointer"
                >
                  Eliminar definitivamente
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL CANCELACIÓN SEGÚN POLÍTICAS */}
        {isCancelConfirmModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm">
            <div className="w-full sm:max-w-md bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">Confirmar Cancelación</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Política de cancelación del club</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCancelConfirmModalOpen(false)}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                  aria-label="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 py-4 space-y-3 text-xs overflow-y-auto">
                <div className="space-y-1">
                  <div className="font-bold text-[#0B1A2D] dark:text-white">
                    {reservation.courtName} · {venueDisplayName}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {formattedExplicitDate} · {cleanTimeSlot} · {formatEuro(baseTargetAmount)}
                  </div>
                </div>

                {cancellationRefundType === 'no_refund' ? (
                  <div className="p-3 rounded-[16px] bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Política sin devolución</span>
                    </div>
                    <p className="text-[11px]">Se anulará la reserva y se liberará la pista sin reembolso.</p>
                  </div>
                ) : isFreeCancellationWindow ? (
                  <div className="p-3 rounded-[16px] bg-[#B7F229]/20 border border-[#B7F229]/50 text-[#0B1A2D] dark:text-[#B7F229] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                      <span>Cancelación gratuita ({hoursUntilMatch.toFixed(1)} h restantes)</span>
                    </div>
                    <div className="font-bold tabular-nums">Reembolso al monedero: {formatEuro(refundAmount)}</div>
                  </div>
                ) : (
                  <div className="p-3 rounded-[16px] bg-[#8B5CF6]/12 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                      <span>Fuera de plazo ({cancellationPenaltyPercent}% retención)</span>
                    </div>
                    <div className="flex justify-between tabular-nums text-xs pt-1">
                      <span>Retención: {formatEuro(retentionAmount)}</span>
                      <span>Reembolso: {formatEuro(refundAmount)}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCancelConfirmModalOpen(false)}
                  className="min-h-[48px] px-4 rounded-full bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  Volver
                </button>
                <button
                  type="button"
                  onClick={handleExecuteCancellation}
                  className="flex-1 min-h-[48px] px-4 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm cursor-pointer"
                >
                  Confirmar cancelación
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL JUGADOR: EDITAR MI PLAZA */}
        {isPlayerEditModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm">
            <div className="w-full sm:max-w-md bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">Editar mi Plaza</h3>
                <button
                  type="button"
                  onClick={() => setIsPlayerEditModalOpen(false)}
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form id="player-spot-edit-form" onSubmit={handleSavePlayerSpot} className="px-5 py-4 space-y-3 text-xs">
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200">
                  Observaciones / Preferencias
                </label>
                <textarea
                  rows={3}
                  value={playerSpotNotes}
                  onChange={(e) => setPlayerSpotNotes(e.target.value)}
                  placeholder="Ej. Juego al revés, llegaré 10 min antes..."
                  className="w-full bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3 py-2.5 text-xs"
                />
              </form>
              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D] flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlayerEditModalOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-[#071220] text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="player-spot-edit-form"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#B7F229] text-[#0B1A2D] font-bold text-sm cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL ADMIN: EDICIÓN DE RESERVA */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm">
            <div className="w-full sm:max-w-lg bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white truncate">Editar Reserva</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{reservation.creatorName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form id="admin-edit-booking-form" onSubmit={handleSaveEdit} className="px-5 py-4 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div>
                  <label className="block font-bold mb-1">Pista</label>
                  <select
                    value={editCourtName}
                    onChange={(e) => setEditCourtName(e.target.value)}
                    className="w-full min-h-[44px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                  >
                    {courts.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({formatEuro(c.hourlyRate)}/h)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Fecha</label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full min-h-[44px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Hora Inicio</label>
                    <input
                      type="time"
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.target.value)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-bold tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Carácter</label>
                    <select
                      value={editMode}
                      onChange={(e) => setEditMode(e.target.value as any)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                    >
                      <option value="competitive">Competitivo (ELO)</option>
                      <option value="friendly">Amistoso</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Género</label>
                    <select
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value as any)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                    >
                      <option value="male">Masculino</option>
                      <option value="female">Femenino</option>
                      <option value="mixed">Mixto</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Importe Pista (€)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Estado</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                    >
                      <option value="confirmed">Confirmada</option>
                      <option value="completed">Finalizada</option>
                      <option value="no_show">No presentada</option>
                      <option value="canceled">Cancelada</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">Notas Internas</label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Observaciones de recepción..."
                    className="w-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 py-2 text-xs resize-none"
                  />
                </div>
              </form>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="min-h-[48px] px-4 rounded-full bg-slate-100 dark:bg-[#071220] font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="admin-edit-booking-form"
                  className="flex-1 min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-sm cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL SELECCIÓN TPV */}
        {tpvChoiceModal && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/70 p-0 sm:p-4 backdrop-blur-sm">
            <div className="w-full sm:max-w-md bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[22px] sm:text-[24px] leading-tight font-bold text-[#0B1A2D] dark:text-white">
                    Cobrar reserva
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {courtShort} · {venueShort} · {startClean}–{endRangeDisplay}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTpvChoiceModal(false)}
                  className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer shrink-0"
                  aria-label="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 py-4 space-y-3.5 overflow-y-auto flex-1 text-xs">
                <div className="grid grid-cols-3 gap-2 p-3 rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D]">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total</div>
                    <div className="tabular-nums text-[14px] font-bold text-[#0B1A2D] dark:text-white">
                      {formatEuro(totalCourtPrice)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Pagado</div>
                    <div className="tabular-nums text-[14px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {formatEuro(unifiedPaymentStatus.paidAmount)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Restante</div>
                    <div className="tabular-nums text-[14px] font-extrabold text-[#8B5CF6]">
                      {formatEuro(remainingToCharge)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={chargeFullInTPV}
                  className="w-full min-h-[56px] p-3.5 rounded-[20px] bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] text-left flex items-center justify-between cursor-pointer shadow-xs transition"
                >
                  <div>
                    <div className="font-extrabold text-[14px] text-[#0B1A2D]">
                      {hasPartialPayment ? 'Cobrar importe restante' : 'Cobrar importe completo'}
                    </div>
                    <div className="text-[11.5px] font-semibold text-[#0B1A2D]/75">
                      {hasPartialPayment
                        ? `Liquida la diferencia pendiente (${formatEuro(remainingToCharge)})`
                        : 'Carga el total pendiente en el ticket TPV'}
                    </div>
                  </div>
                  <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] shrink-0 pl-2">
                    {formatEuro(remainingToCharge)}
                  </div>
                </button>

                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    O cobrar cuota individual
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {participants.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={p.paid}
                        onClick={() => !p.paid && chargeParticipantInTPV(p, idx)}
                        className={`w-full min-h-[44px] py-2.5 text-left flex items-center justify-between gap-2 px-1.5 rounded-lg transition ${
                          p.paid
                            ? 'opacity-60 cursor-default'
                            : 'hover:bg-slate-50 dark:hover:bg-[#132A45]/40 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PlayerAvatar
                            name={p.name}
                            avatar={p.avatar}
                            customers={customers}
                            currentUser={currentUser}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{p.name}</div>
                            <div
                              className={`text-[11px] font-semibold ${
                                p.paid
                                  ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                  : 'text-[#8B5CF6]'
                              }`}
                            >
                              {p.paid ? 'Pagado' : 'Pendiente de cobro'}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`tabular-nums font-bold shrink-0 ${
                            p.paid ? 'text-slate-400 line-through' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                          }`}
                        >
                          {formatEuro(p.amount ?? pricePerPlayer)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setTpvChoiceModal(false)}
                  className="w-full min-h-[48px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
    </>
  );

  if (isPage) {
    const pageContent = (
      <div className="max-w-3xl mx-auto w-full text-[#0B1A2D] dark:text-slate-100 pb-28 sm:pb-24 space-y-4">
        {/* Cabecera Secundaria: Atrás 44px + Título 24px 1 línea */}
        <header className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
              title="Volver"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
            </button>
            <div className="min-w-0 flex-1">
              <span className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 block truncate">
                Detalle de reserva
              </span>
              <h1 className="text-[24px] leading-[30px] font-bold tracking-tight text-[#0B1A2D] dark:text-white truncate whitespace-nowrap">
                {reservation.creatorName}
              </h1>
            </div>
          </div>

          {showOperationalStatusBadge && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11.5px] font-bold shrink-0 ${unifiedBookingStatus.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${unifiedBookingStatus.dotClass}`} />
              <span>{unifiedBookingStatus.label}</span>
            </span>
          )}
        </header>

        {detailSections}

        {/* Barra inferior fija de acciones (Sin barra principal) */}
        <footer className="fixed bottom-0 left-0 right-0 md:left-64 z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1A314D] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)]">
          <div className="max-w-3xl mx-auto">
            {actionFooterBar}
          </div>
        </footer>

        {typeof document !== 'undefined' ? createPortal(overlaysContent, document.body) : overlaysContent}
      </div>
    );

    return pageContent;
  }

  const drawerContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Detalles de Reserva"
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/70 dark:bg-black/85 backdrop-blur-sm p-0 sm:p-4 overflow-hidden"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92dvh] sm:max-h-[90vh] bg-[#F5F7F8] dark:bg-[#071220] border-t sm:border border-slate-200/90 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 mb-0.5 sm:hidden shrink-0" />

        <header className="px-5 sm:px-6 py-4 bg-white dark:bg-[#0E2239] border-b border-slate-100 dark:border-[#1A314D] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                {courtShort}
              </h2>
              {showOperationalStatusBadge && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-bold ${unifiedBookingStatus.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${unifiedBookingStatus.dotClass}`} />
                  <span>{unifiedBookingStatus.label}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 flex-wrap">
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>{venueShort}</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="truncate">{venueDisplayName}</span>
            </div>

            <div className="flex items-center gap-2 text-[12.5px] text-[#0B1A2D] dark:text-slate-200 font-semibold flex-wrap pt-0.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formattedExplicitDate}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#8B5CF6]" />
                {cleanTimeSlot}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer shrink-0"
            aria-label="Cerrar detalles de reserva"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="p-4 sm:p-5 overflow-y-auto overscroll-contain flex-1">
          {detailSections}
        </div>

        <footer className="relative px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-[#1A314D] bg-white dark:bg-[#071220] shrink-0">
          {actionFooterBar}
        </footer>

        {overlaysContent}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : drawerContent;
};

export interface BookingDetailPageProps {
  bookingId?: string | null;
  onBack?: () => void;
}

export const BookingDetailPage: React.FC<BookingDetailPageProps> = ({ bookingId, onBack }) => {
  const {
    bookings,
    courts,
    venues,
    customers,
    currentTenant,
    selectedBookingId,
    setSelectedBookingId,
    bookingReturnTab,
    setAdminTab,
    setShouldRestoreAgendaScroll,
    updateBooking,
  } = useApp();

  const targetId = bookingId || selectedBookingId;
  const booking = bookings.find((b) => b.id === targetId) || null;

  const handleBack = () => {
    setSelectedBookingId(null);
    setShouldRestoreAgendaScroll(true);
    if (onBack) {
      onBack();
      return;
    }
    const returnTab =
      bookingReturnTab === 'all_bookings'
        ? 'all_bookings'
        : bookingReturnTab === 'dashboard'
        ? 'dashboard'
        : 'agenda';
    setAdminTab(returnTab);
    if (typeof window !== 'undefined') {
      const subPath =
        returnTab === 'all_bookings'
          ? '/gestion/todas-las-reservas'
          : returnTab === 'dashboard'
          ? '/gestion'
          : '/gestion/reservas';
      window.history.pushState({}, '', buildClubAdminPath(subPath, currentTenant.slug));
    }
  };

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto w-full py-6 space-y-5 text-[#0B1A2D] dark:text-slate-100">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="w-11 h-11 min-w-[44px] min-h-[44px] -ml-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
          <h1 className="text-[28px] leading-[34px] sm:text-[30px] sm:leading-[36px] font-bold tracking-tight">
            Reserva no encontrada
          </h1>
        </header>
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] p-6 text-sm text-slate-500 dark:text-slate-400">
          La reserva seleccionada no está disponible o ha sido eliminada.
        </div>
      </div>
    );
  }

  const timeSlot = `${booking.startTime.split('T')[1]?.slice(0, 5) || ''} - ${booking.endTime?.split('T')[1]?.slice(0, 5) || ''}`;
  const bookingState = resolveBookingStatus(booking);
  const paymentState = resolvePaymentStatus(booking);
  const court = courts.find((c) => c.id === booking.courtId);
  const resolvedVenueId = booking.venueId || court?.venueId || 'venue-san-mateo';
  const venueObj = venues.find((v) => v.id === resolvedVenueId);
  const customer = customers.find(
    (c) => c.id === booking.creatorId || c.name.toLowerCase() === booking.creatorName.toLowerCase()
  );

  const drawerData: ReservationDrawerData = {
    id: booking.id,
    venueId: resolvedVenueId,
    venueName: booking.venueName || venueObj?.name,
    venueShortName: booking.venueShortName || venueObj?.shortName,
    courtId: booking.courtId,
    courtName: cleanCourtDisplayName(booking.courtName || court?.name),
    courtType: court?.courtType || 'Indoor Cristal Pro',
    startTime: booking.startTime,
    endTime: booking.endTime,
    timeSlot,
    creatorName: booking.creatorName,
    creatorPhone: customer?.phone || '+34 611 22 33 44',
    creatorMemberNum: customer?.isMember ? `Socio #${customer.memberNum}` : 'Cliente',
    totalPrice: booking.totalPrice,
    paymentStatus: booking.paymentStatus,
    bookingStatusCode: booking.status,
    status: bookingState.label,
    accessPin: booking.accessPin || court?.accessPin || '4821#',
    lightsStatus: court?.isLightOn ? 'on' : 'auto',
    category: booking.category || (booking.isSplitPayment ? 'match' : 'private'),
    title:
      booking.title ||
      (booking.category === 'academy'
        ? 'Clase de Escuela'
        : booking.isSplitPayment
        ? 'Pádel Abierto'
        : `Reserva ${cleanCourtDisplayName(booking.courtName || court?.name)}`),
    sport: 'Pádel Indoor WPT',
    mode: booking.mode || 'friendly',
    gender: booking.gender || 'mixed',
    matchScore: booking.matchScore,
    participants: booking.participants?.map((p) => {
      const pCust = customers.find((c) => c.name.toLowerCase() === p.name.toLowerCase());
      return {
        name: p.name,
        level: p.level ?? pCust?.level ?? 4.0,
        paid: p.paid,
        amount: p.amount,
        paymentMethod: p.paid ? 'Online / Monedero' : 'Pendiente de cobro',
        statusText: p.paid ? 'Pagado' : paymentState.label,
      };
    }),
    notes: booking.notes,
  };

  return (
    <ReservationDrawer
      isOpen={true}
      variant="page"
      onClose={handleBack}
      reservation={drawerData}
      onCancelReservation={(id) => updateBooking(id, { status: 'canceled' })}
    />
  );
};

export default ReservationDrawer;
