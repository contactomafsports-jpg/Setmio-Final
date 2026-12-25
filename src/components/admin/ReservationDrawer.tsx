import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import {
  adminT,
  formatAdminCurrency,
  formatAdminLevel,
  formatAdminNumber,
  formatAdminTime,
} from '../../lib/adminI18n';
import { Booking } from '../../types/database';
import {
  buildClubAdminPath,
  cleanCourtDisplayName,
  cleanVenueShortName,
  localizeCourtName,
  localizeVenueName,
  resolveBookingStatus,
  resolvePaymentStatus,
} from '../../lib/bookingStatus';
import { areAllFemaleNames, findScheduleOverlaps, getAdminMemberRoleLabel } from '../../lib/demoMetrics';
import { AdminCollapsibleTitle, AdminConfirmModal, useAdminShell, useScrollResetOnOpen } from './AdminUI';
import { AdminDocumentViewer, AdminDocumentPayload } from './AdminDocumentViewer';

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

const getPositionCode = (pos: string | undefined, lang: string): string => {
  const lower = (pos || '').toLowerCase();
  if (lower.includes('drive') || lower === 'd') return adminT(lang, 'dialog.posD');
  if (lower.includes('rev') || lower === 'r') return adminT(lang, 'dialog.posR');
  return adminT(lang, 'dialog.posA');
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
    bookings,
    openMatches,
    venues,
    getAccessibleVenues,
    customers,
    setAdminTab,
    triggerDemoToast,
    setPosPendingCharge,
    navigateToPlayerProfile,
    updateBooking,
    deleteBooking,
    openEditBookingSheet,
    language,
    adminLanguage,
    t,
  } = useApp();

  const { isSidebarCollapsed } = useAdminShell();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';
  const accessibleVenueIds = useMemo(
    () => new Set(getAccessibleVenues().filter((v) => v.id !== 'all').map((v) => v.id)),
    [getAccessibleVenues]
  );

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
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showMoreActions) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setShowMoreActions(false);
        moreBtnRef.current?.focus({ preventScroll: true });
      }
    };
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (target.closest?.('[data-booking-more-backdrop]')) return;
      if (moreMenuRef.current && !moreMenuRef.current.contains(target)) {
        setShowMoreActions(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('click', handleOutsideClick, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('click', handleOutsideClick, true);
    };
  }, [showMoreActions]);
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
  const activeLang = isPlayerRole ? (language || 'es') : adminLanguage;
  const rt = (key: string, params?: Record<string, string | number>, fallback?: string) =>
    adminT(activeLang, key, params, fallback);
  const fmtMoney = (v: number | string) => formatAdminCurrency(activeLang, v);

  const handleOpenEditModal = () => {
    if (!reservation) return;
    if (variant === 'page' && !isPlayerRole) {
      openEditBookingSheet(reservation.id);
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
    const targetCourt = courts.find((c) => c.name === editCourtName || c.name.startsWith(editCourtName));
    const targetCourtId = targetCourt?.id || reservation.courtId || 'court-1';
    const ratePrice = (targetCourt?.hourlyRate || 28) * (durationMins / 60);
    const priceNum = isReception
      ? (targetCourt ? Math.round(ratePrice * 100) / 100 : (Number(reservation.totalPrice) || 28))
      : (parseFloat(editPrice) || 0);

    if (editStatus !== 'canceled') {
      const overlapCheck = findScheduleOverlaps({
        date: editDate,
        startHm: editStartTime,
        durationMinutes: durationMins,
        courtId: targetCourtId,
        participantNames: [
          reservation.creatorName,
          ...(reservation.participants || []).map((p) => p.name),
        ],
        excludeBookingId: reservation.id,
        bookings,
        openMatches,
        courts,
        lang: activeLang,
      });
      if (overlapCheck.hasOverlap) {
        triggerDemoToast(rt('nb.toast.conflict'), overlapCheck.message, 'warning');
        return;
      }
    }

    const startISO = `${editDate}T${editStartTime}:00`;

    updateBooking(reservation.id, {
      courtId: targetCourtId,
      courtName: targetCourt?.name || editCourtName,
      startTime: startISO,
      totalPrice: priceNum,
      mode: editMode,
      gender: editGender,
      notes: editNotes,
      status: editStatus as any,
    });
    triggerDemoToast(rt('rd.edit.toastTitle'), rt('rd.edit.toastBody', { name: reservation.creatorName }), 'success');
    setIsEditModalOpen(false);
    onClose();
  };

  const handleSavePlayerSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservation) return;
    updateBooking(reservation.id, {
      notes: playerSpotNotes ? `[Jugador]: ${playerSpotNotes}` : reservation.notes,
    });
    triggerDemoToast(rt('rd.playerEdit.toastTitle'), rt('rd.playerEdit.toastBody'), 'success');
    setIsPlayerEditModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!reservation || isReception) return;
    deleteBooking(reservation.id);
    setIsDeleteConfirmOpen(false);
    triggerDemoToast(
      rt('rd.delete.toastTitle'),
      rt('rd.delete.toastBody', { name: reservation.creatorName, court: localizeCourtName(reservation.courtName, activeLang) }),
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
    triggerDemoToast(rt('rd.score.toastTitle'), rt('rd.score.toastBody', { score: matchScoreInput }), 'success');
    setTimeout(() => setIsScoreSaved(false), 2000);
  };

  if (!isOpen || !reservation) return null;

  const pinCode = reservation.accessPin || '4821#';
  const sportType = reservation.sport || 'Pádel Indoor WPT';
  const formattedExplicitDate = formatModalDateEs(reservation.startTime, { language: activeLang });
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
  }, undefined, activeLang);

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
  }, activeLang);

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
    (resolvedCustomer?.isMember
      ? `${getAdminMemberRoleLabel(reservation.creatorName, activeLang)} #${resolvedCustomer.memberNum}`
      : rt('rd.client'));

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
            paymentMethod: isPaid ? rt('rd.payment.cardOnline') : rt('rd.payment.pendingPosShort'),
            statusText: isPaid ? rt('rd.paid') : rt('rd.payment.pendingPosShort'),
          },
        ];

  const pricePerPlayer = participants[0]?.amount ?? (participants.length > 0 ? totalCourtPrice / participants.length : totalCourtPrice);
  const matchMode: 'friendly' | 'competitive' = reservation.mode || 'friendly';
  const venueDisplayName = localizeVenueName(
    reservation.venueName ||
      (reservation.venueId ? venues.find((v) => v.id === reservation.venueId)?.name : null) ||
      currentTenant.name ||
      'Centro de Pádel San Mateo',
    activeLang
  );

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
    triggerDemoToast(rt('rd.access.toastPinCopied'), rt('rd.access.toastPinCopiedBody'), 'info');
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleWhatsAppPin = () => {
    const message = encodeURIComponent(
      rt('rd.wa.pin', {
        name: reservation.creatorName,
        club: currentTenant.name,
        date: formattedExplicitDate,
        time: cleanTimeSlot,
        court: localizeCourtName(reservation.courtName, activeLang),
        venue: venueDisplayName,
        pin: pinCode,
      })
    );
    window.open(`https://wa.me/${creatorPhoneClean.replace('+', '')}?text=${message}`, '_blank');
  };

  const handleWhatsAppContact = () => {
    const message = encodeURIComponent(
      rt('rd.wa.contact', {
        name: reservation.creatorName,
        club: currentTenant.name,
        court: localizeCourtName(reservation.courtName, activeLang),
        time: cleanTimeSlot,
      })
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
      concept: rt('rd.tpv.conceptFull', {
        court: localizeCourtName(reservation.courtName, activeLang),
        type: hasPartialPayment ? rt('rd.tpv.typeRemaining') : rt('rd.tpv.typeFull'),
      }),
      amount: remainingToCharge,
      reservationId: reservation.id,
      courtName: reservation.courtName,
      type: 'reservation_full',
    });
    triggerDemoToast(
      rt('rd.tpv.toastTitle'),
      rt('rd.tpv.toastBooking', { court: localizeCourtName(reservation.courtName, activeLang), amount: fmtMoney(remainingToCharge) }),
      'success'
    );
    onClose();
    setAdminTab('pos_cafe');
  };

  const chargeFullInTPV = () => {
    setPosPendingCharge({
      id: reservation.id,
      concept: rt('rd.tpv.conceptFull', {
        court: localizeCourtName(reservation.courtName, activeLang),
        type: hasPartialPayment ? rt('rd.tpv.typeRemaining') : rt('rd.tpv.typeFull'),
      }),
      amount: remainingToCharge,
      reservationId: reservation.id,
      courtName: reservation.courtName,
      type: 'reservation_full',
    });
    setTpvChoiceModal(false);
    triggerDemoToast(
      rt('rd.tpv.toastTitle'),
      rt('rd.tpv.toastFull', {
        label: hasPartialPayment ? rt('rd.tpv.remainingLabel') : rt('rd.tpv.fullLabel'),
        amount: fmtMoney(remainingToCharge),
      }),
      'success'
    );
    onClose();
    setAdminTab('pos_cafe');
  };

  const chargeParticipantInTPV = (p: ReservationDrawerParticipant, index: number) => {
    const shareAmount = p.amount || pricePerPlayer;
    setPosPendingCharge({
      id: `${reservation.id}-${index}`,
      concept: rt('rd.tpv.conceptShare', { court: localizeCourtName(reservation.courtName, activeLang), name: p.name }),
      amount: shareAmount,
      reservationId: reservation.id,
      participantIndex: index,
      playerName: p.name,
      courtName: reservation.courtName,
      type: 'reservation_split',
    });
    setTpvChoiceModal(false);
    triggerDemoToast(
      rt('rd.tpv.toastTitle'),
      rt('rd.tpv.toastShare', { name: p.name, amount: fmtMoney(shareAmount) }),
      'success'
    );
    onClose();
    setAdminTab('pos_cafe');
  };

  const handleConfirmReassign = () => {
    const targetCourt = courts.find((c) => c.name === selectedNewCourt);
    const targetCourtId = targetCourt?.id || reservation.courtId || '';
    const overlapCheck = findScheduleOverlaps({
      date: rawIsoDate,
      startHm: startClean,
      durationMinutes: durationMins,
      courtId: targetCourtId,
      excludeBookingId: reservation.id,
      bookings,
      openMatches,
      courts,
      lang: activeLang,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast(rt('rd.reassign.toastBusy'), overlapCheck.message, 'warning');
      return;
    }

    updateBooking(reservation.id, {
      courtId: targetCourt?.id || reservation.courtId,
      courtName: selectedNewCourt,
    });
    triggerDemoToast(rt('rd.reassign.toastOkTitle'), rt('rd.reassign.toastOkBody', { court: selectedNewCourt }), 'success');
    setIsReassigning(false);
  };

  const handleExecuteCancellation = () => {
    if (onCancelReservation) {
      onCancelReservation(reservation.id);
    }
    const message = isFreeCancellationWindow
      ? rt('rd.cancel.toastFree', { refund: fmtMoney(refundAmount) })
      : cancellationRefundType === 'no_refund'
      ? rt('rd.cancel.toastNoRefund')
      : rt('rd.cancel.toastPenalty', {
          retention: fmtMoney(retentionAmount),
          percent: cancellationPenaltyPercent,
          refund: fmtMoney(refundAmount),
        });

    triggerDemoToast(rt('rd.cancel.toastTitle'), message, isFreeCancellationWindow ? 'success' : 'info');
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
      label: rt('rd.history.registered'),
      detail: `${reservation.creatorName} · ${cleanCourtDisplayName(reservation.courtName, activeLang)}`,
    },
    ...(isPast
      ? [{ label: rt('rd.history.slotDone'), detail: `${formattedExplicitDate} · ${cleanTimeSlot}` }]
      : [{ label: rt('rd.history.accessScheduled'), detail: rt('rd.history.accessDetail') }]),
    {
      label:
        unifiedPaymentStatus.code === 'paid'
          ? rt('rd.history.paidDone')
          : unifiedPaymentStatus.code === 'partially_paid'
          ? rt('rd.history.partialPaid')
          : unifiedPaymentStatus.code === 'refunded'
          ? rt('rd.history.refunded')
          : rt('rd.history.paymentPending'),
      detail: rt('rd.history.paidSpots', {
        paid: participants.filter((p) => p.paid).length,
        total: participants.length,
      }),
    },
    ...(reservation.matchScore
      ? [{ label: rt('rd.history.scoreRecorded'), detail: reservation.matchScore }]
      : []),
  ];

  const primaryPaymentMethod =
    participants.find((p) => p.paid)?.paymentMethod ||
    (isPaid ? rt('rd.payment.onlineWallet') : rt('rd.payment.pendingPos'));

  const isPage = variant === 'page';
  const courtShort = cleanCourtDisplayName(reservation.courtName, activeLang);
  const venueShort = cleanVenueShortName(venueDisplayName, reservation.venueId);

  const showOperationalStatusBadge =
    unifiedBookingStatus.code === 'in_progress' ||
    unifiedBookingStatus.code === 'completed' ||
    unifiedBookingStatus.code === 'canceled' ||
    unifiedBookingStatus.code === 'no_show';

  const heroSummaryCard = (
    <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_30px_rgba(11,26,45,0.18)] space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          {!isPage && (
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#B7F229]">
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{venueShort}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-[15px] font-bold text-white tabular-nums">
            <Calendar className="w-4 h-4 text-[#B7F229] shrink-0" />
            <span>{formattedExplicitDate}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-200 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
            <span>{`${formatAdminTime(activeLang, startClean)}–${formatAdminTime(activeLang, endRangeDisplay)} · ${durationMins} min`}</span>
          </div>
          <p className="text-[12px] text-slate-300 truncate">
            {reservation.title || rt('rd.defaultTitle')} · {reservation.courtType || 'Indoor Cristal Pro'}
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[26px] leading-tight font-extrabold tabular-nums text-white">
            {fmtMoney(totalCourtPrice)}
          </div>
          {participants.length > 1 && (
            <div className="text-[11.5px] font-medium tabular-nums text-slate-300 mt-0.5">
              {rt('rd.perPlayerShort', { price: fmtMoney(pricePerPlayer) })}
            </div>
          )}
          {!isCanceled && (
            <div className="mt-2">
              {isPaid ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11.5px] font-extrabold whitespace-nowrap">
                  <Check className="w-3 h-3 shrink-0" strokeWidth={2.8} />
                  <span>{rt('rd.paid')}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 text-white text-[11.5px] font-bold whitespace-nowrap tabular-nums">
                  <Clock className="w-3 h-3 text-[#8B5CF6] shrink-0" />
                  <span>{rt('rd.pendingAmount', { amount: fmtMoney(remainingToCharge) })}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );

  const detailSections = (
    <div className="space-y-3">
      {isPage && heroSummaryCard}

      {reservation.notes && (
        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            {rt('rd.notes')}
          </span>
          <p className="text-[13px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
            {reservation.notes}
          </p>
        </section>
      )}

      {/* Panel inline de Reasignar pista si se activa desde ··· */}
      {isReassigning && (
        <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#0B1A2D]/25 dark:border-[#B7F229]/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#0B1A2D] dark:text-[#B7F229]">
              {rt('rd.reassign.title')}
            </span>
            <button
              type="button"
              onClick={() => setIsReassigning(false)}
              className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer transition"
            >
              {rt('common.cancel')}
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
                  {localizeCourtName(c.name, activeLang)} ({fmtMoney(c.hourlyRate)}/h)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleConfirmReassign}
              className="min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer shrink-0"
            >
              {rt('rd.reassign.confirm')}
            </button>
          </div>
        </section>
      )}

      {/* 2. CLIENTE Y JUGADORES */}
      <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {rt('rd.clientsTitle', {
              players: areAllFemaleNames(
                participants.length > 0
                  ? participants.map((p) => p.name)
                  : [reservation.creatorName]
              )
                ? rt('rd.playersFem')
                : rt('rd.playersMasc'),
              count: participants.length,
            })}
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
            <span>{rt('rd.call')}</span>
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
            <span>{rt('rd.participants')}</span>
            <span>{rt('rd.positionsLegend')}</span>
          </div>
          {participants.map((p, idx) => {
            const posCode = getPositionCode(p.position, activeLang);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePlayerClick(p.name)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-[#132A45]/40 transition cursor-pointer rounded-xl px-2"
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
                      {rt('rd.levelPos', { level: formatAdminLevel(activeLang, p.level ?? 4.0), pos: posCode })}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 space-y-0.5">
                  <div className="text-[13.5px] font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                    {fmtMoney(p.amount ?? pricePerPlayer)}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      p.paid ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-[#0B1A2D] dark:text-slate-200'
                    }`}
                  >
                    {p.paid ? (
                      <>
                        <Check className="w-3 h-3 shrink-0" strokeWidth={2.6} />
                        <span>{rt('rd.paid')}</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3 text-[#8B5CF6] shrink-0" />
                        <span>{rt('rd.pending')}</span>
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
          {rt('rd.payment.title')}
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
              {rt('rd.payment.channel', { method: primaryPaymentMethod })}
            </div>
          </div>

          <div className="text-right shrink-0 space-y-0.5 tabular-nums text-[12.5px]">
            <div className="text-[#0B1A2D] dark:text-[#B7F229] font-bold">
              {rt('rd.payment.collected', { amount: fmtMoney(unifiedPaymentStatus.paidAmount) })}
            </div>
            {unifiedPaymentStatus.pendingAmount > 0 && (
              <div className="text-[#0B1A2D] dark:text-slate-200 font-bold">
                {rt('rd.payment.pendingLabel', { amount: fmtMoney(unifiedPaymentStatus.pendingAmount) })}
              </div>
            )}
          </div>
        </div>

        {matchMode === 'competitive' && (
          <div className="pt-3 space-y-2 border-t border-slate-100 dark:border-[#1A314D]">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{rt('rd.score.title')}</span>
              </span>
              {isScoreSaved && (
                <span className="text-[11.5px] text-[#0B1A2D] dark:text-[#B7F229] font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {rt('rd.score.saved')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder={rt('rd.score.placeholder')}
                value={matchScoreInput}
                onChange={(e) => setMatchScoreInput(e.target.value)}
                className="flex-1 min-h-[48px] px-3 bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              />
              <button
                type="button"
                onClick={handleSaveScore}
                className="min-h-[48px] px-5 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] hover:bg-[#132A45] text-white font-bold text-xs transition shrink-0 cursor-pointer"
              >
                {rt('rd.score.save')}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. ACCESO A PISTA */}
      <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
          {rt('rd.access.title')}
        </span>
        {isPast || isCanceled ? (
          <p className="text-[13px] text-[#64748B] dark:text-slate-400">
            {isCanceled ? rt('rd.access.canceled') : rt('rd.access.expired')}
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
                  aria-label={showPin ? rt('rd.access.hidePin') : rt('rd.access.showPin')}
                >
                  {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPin ? rt('rd.access.hide') : rt('rd.access.show')}</span>
                </button>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#64748B] dark:text-slate-300">
                  <Zap
                    className={`w-3.5 h-3.5 shrink-0 ${
                      reservation.lightsStatus === 'on'
                        ? 'text-[#B7F229] fill-[#B7F229]'
                        : 'text-[#64748B] dark:text-slate-300'
                    }`}
                  />
                  {reservation.lightsStatus === 'on' ? rt('rd.access.lightsOn') : rt('rd.access.lightsAuto')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyPin}
                className="min-h-[44px] min-w-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                aria-label={rt('rd.access.copyPinAria')}
              >
                {copiedPin ? (
                  <Check className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
                <span className="hidden sm:inline">{copiedPin ? rt('rd.access.copied') : rt('rd.access.copy')}</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppPin}
                className="min-h-[44px] min-w-[44px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                aria-label={rt('rd.access.sendPinAria')}
              >
                <WhatsAppMark className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{rt('rd.access.sendPin')}</span>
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
            {rt('rd.history.title', { count: timelineEvents.length })}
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
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Edit3 className="w-4 h-4 shrink-0" />
                <span className="truncate">{rt('rd.footer.editMySpot')}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCancelConfirmModalOpen(true)}
                className="min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition"
              >
                <AlertTriangle className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>{rt('common.cancel')}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm cursor-pointer transition"
            >
              {rt('common.close')}
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {!isPaid ? (
            <button
              type="button"
              onClick={handleGoToTPV}
              className="flex-1 min-h-[48px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="truncate">{rt('rd.footer.charge')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setTicketModalOpen(true)}
              className="flex-1 min-h-[48px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span className="truncate">{rt('rd.footer.viewTicket')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleWhatsAppContact}
            className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs flex items-center justify-center transition cursor-pointer shrink-0"
            title={rt('rd.footer.whatsappTitle')}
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
            <span>{rt('rd.footer.edit')}</span>
          </button>

          <div ref={moreMenuRef} className="relative shrink-0">
            <button
              ref={moreBtnRef}
              type="button"
              onClick={() => setShowMoreActions((v) => !v)}
              aria-expanded={showMoreActions}
              aria-haspopup="menu"
              className={`relative z-50 w-12 h-12 min-h-[48px] min-w-[48px] rounded-full border flex items-center justify-center transition cursor-pointer ${
                showMoreActions
                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D]'
                  : 'bg-[#F5F7F8] hover:bg-slate-100 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
              }`}
              aria-label={rt('rd.footer.moreActions')}
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {showMoreActions && (
              <>
                {variant === 'page' && typeof document !== 'undefined' ? (
                  createPortal(
                    <div
                      data-booking-more-backdrop="true"
                      className="fixed inset-0 z-20"
                      aria-hidden="true"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowMoreActions(false);
                      }}
                    />,
                    document.body
                  )
                ) : (
                  <div
                    data-booking-more-backdrop="true"
                    className="fixed inset-0 z-40"
                    aria-hidden="true"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowMoreActions(false);
                    }}
                  />
                )}
                <div role="menu" className="absolute bottom-full right-0 mb-2 w-56 max-w-[calc(100vw-2rem)] rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] shadow-xl p-1.5 space-y-0.5 z-50 text-xs">
                  {!isPast && !isCanceled && (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setShowMoreActions(false);
                          handleCopyPin();
                        }}
                        className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                      >
                        <Copy className="w-4 h-4 text-slate-400" />
                        <span>{rt('rd.footer.copyPin')}</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setShowMoreActions(false);
                          setIsReassigning(true);
                        }}
                        className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 text-slate-400" />
                        <span>{rt('rd.footer.reassignCourt')}</span>
                      </button>
                    </>
                  )}
                  {isPaid && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowMoreActions(false);
                        handleGoToTPV();
                      }}
                      className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4 text-slate-400" />
                      <span>{rt('rd.footer.addPosCharge')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowMoreActions(false);
                      setIsCancelConfirmModalOpen(true);
                    }}
                    className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-left font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-2.5 cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                    <span>{rt('rd.footer.cancelBooking')}</span>
                  </button>
                  {!isReception && (
                    <>
                      <div className="h-px bg-slate-100 dark:bg-[#1A314D] my-1" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setShowMoreActions(false);
                          setIsDeleteConfirmOpen(true);
                        }}
                        className="w-full min-h-[44px] px-3 rounded-[14px] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-500" />
                        <span>{rt('rd.footer.deleteBooking')}</span>
                      </button>
                    </>
                  )}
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
      {/* VISOR INTERNO: TICKET DE RESERVA */}
      <AdminDocumentViewer
        isOpen={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        documentData={
          ticketModalOpen
            ? ({
                kind: 'ticket',
                id: reservation.id,
                number: `RES-${reservation.id.slice(-6).toUpperCase()}`,
                title: rt('rd.ticket.title', { court: localizeCourtName(reservation.courtName, activeLang) }),
                subtitle: rt('rd.ticket.subtitle', { venue: venueDisplayName }),
                issueDate: `${formattedExplicitDate} · ${cleanTimeSlot}`,
                statusLabel: isPaid ? rt('rd.ticket.collected') : rt('rd.pending'),
                statusTone: isPaid ? 'paid' : 'pending',
                venueName: venueDisplayName,
                paymentMethodLabel:
                  participants.find((p) => p.paymentMethod)?.paymentMethod ||
                  (isPaid ? rt('rd.payment.paidConfirmed') : rt('rd.payment.pendingClub')),
                recipient: {
                  label: rt('rd.ticket.recipientLabel'),
                  name: reservation.creatorName,
                  taxId: reservation.creatorMemberNum ? rt('rd.ticket.memberPrefix', { num: reservation.creatorMemberNum }) : undefined,
                  phone: reservation.creatorPhone,
                },
                items:
                  participants.length > 0
                    ? participants.map((p, idx) => ({
                        id: `${reservation.id}-p-${idx}`,
                        description: p.name,
                        subtitle: p.position || (p.paid ? rt('rd.ticket.sharePaid') : rt('rd.pending')),
                        quantity: 1,
                        unitPrice: p.amount ?? pricePerPlayer,
                        total: p.amount ?? pricePerPlayer,
                        badge: p.paid ? rt('rd.paid') : rt('rd.pending'),
                        statusTone: p.paid ? 'paid' : 'pending',
                      }))
                    : [
                        {
                          id: reservation.id,
                          description: `${localizeCourtName(reservation.courtName, activeLang)} (${cleanTimeSlot})`,
                          quantity: 1,
                          unitPrice: totalCourtPrice,
                          total: totalCourtPrice,
                        },
                      ],
                subtotal: Number((totalCourtPrice / 1.21).toFixed(2)),
                taxLabel: rt('rd.ticket.taxLabel'),
                taxAmount: Number((totalCourtPrice - totalCourtPrice / 1.21).toFixed(2)),
                total: totalCourtPrice,
                referenceCode: reservation.accessPin ? 'PIN ••••' : undefined,
                notes: reservation.notes,
                shareRecipientHint: reservation.creatorPhone || reservation.creatorName,
              } satisfies AdminDocumentPayload)
            : null
        }
      />

        <AdminConfirmModal
          isOpen={isDeleteConfirmOpen}
          onClose={() => setIsDeleteConfirmOpen(false)}
          onConfirm={handleConfirmDelete}
          title={rt('rd.delete.title')}
          description={rt('rd.delete.desc', { name: reservation.creatorName, court: localizeCourtName(reservation.courtName, activeLang) })}
          confirmLabel={rt('rd.delete.confirm')}
          tone="danger"
        />

        <AdminConfirmModal
          isOpen={isCancelConfirmModalOpen}
          onClose={() => setIsCancelConfirmModalOpen(false)}
          onConfirm={handleExecuteCancellation}
          title={rt('rd.cancel.title')}
          description={rt('rd.cancel.desc')}
          confirmLabel={rt('rd.cancel.confirm')}
          cancelLabel={rt('common.back')}
          tone="danger"
          detailContent={
            <div className="space-y-2">
              <div className="font-bold text-[#0B1A2D] dark:text-white">
                {localizeCourtName(reservation.courtName, activeLang)} · {venueDisplayName}
              </div>
              <div className="text-[#64748B] dark:text-slate-400 tabular-nums">
                {formattedExplicitDate} · {cleanTimeSlot} · {fmtMoney(baseTargetAmount)}
              </div>
              {cancellationRefundType === 'no_refund' ? (
                <div className="font-semibold text-rose-600 dark:text-rose-400">
                  {rt('rd.cancel.noRefund')}
                </div>
              ) : isFreeCancellationWindow ? (
                <div className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                  {rt('rd.cancel.free', {
                    hours: formatAdminNumber(activeLang, hoursUntilMatch, 1),
                    refund: fmtMoney(refundAmount),
                  })}
                </div>
              ) : (
                <div className="font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
                  {rt('rd.cancel.penalty', {
                    percent: cancellationPenaltyPercent,
                    retention: fmtMoney(retentionAmount),
                    refund: fmtMoney(refundAmount),
                  })}
                </div>
              )}
            </div>
          }
        />

        {/* MODAL JUGADOR: EDITAR MI PLAZA */}
        {isPlayerEditModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/75 p-0 sm:p-4 backdrop-blur-sm">
            <div className="w-full sm:max-w-md bg-white dark:bg-[#0E2239] border-t sm:border border-slate-200 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">{rt('rd.playerEdit.title')}</h3>
                <button
                  type="button"
                  onClick={() => setIsPlayerEditModalOpen(false)}
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 cursor-pointer"
                  aria-label={rt('common.close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form id="player-spot-edit-form" onSubmit={handleSavePlayerSpot} className="px-5 py-4 space-y-3 text-xs">
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200">
                  {rt('rd.playerEdit.label')}
                </label>
                <textarea
                  rows={3}
                  value={playerSpotNotes}
                  onChange={(e) => setPlayerSpotNotes(e.target.value)}
                  placeholder={rt('rd.playerEdit.placeholder')}
                  className="w-full bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-xl px-3 py-2.5 text-xs"
                />
              </form>
              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-[#1A314D] flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlayerEditModalOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-[#071220] text-xs font-bold cursor-pointer"
                >
                  {rt('common.cancel')}
                </button>
                <button
                  type="submit"
                  form="player-spot-edit-form"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#B7F229] text-[#0B1A2D] font-bold text-sm cursor-pointer"
                >
                  {rt('common.saveChanges')}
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
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white break-words">{rt('rd.edit.title')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 break-words">{reservation.creatorName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                  aria-label={rt('common.close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form id="admin-edit-booking-form" onSubmit={handleSaveEdit} className="px-5 py-4 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div>
                  <label className="block font-bold mb-1">{rt('rd.edit.court')}</label>
                  <select
                    value={editCourtName}
                    onChange={(e) => setEditCourtName(e.target.value)}
                    className="w-full min-h-[44px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                  >
                    {(isReception
                      ? courts.filter((c) =>
                          accessibleVenueIds.size > 0
                            ? accessibleVenueIds.has(c.venueId || 'venue-san-mateo')
                            : (c.venueId || 'venue-san-mateo') === (reservation.venueId || 'venue-san-mateo')
                        )
                      : courts
                    ).map((c) => (
                      <option key={c.id} value={c.name}>
                        {localizeCourtName(c.name, activeLang)} ({fmtMoney(c.hourlyRate)}/h)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">{rt('rd.edit.date')}</label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full min-h-[44px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">{rt('rd.edit.startTime')}</label>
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
                    <label className="block font-bold mb-1">{rt('nb.edit.mode')}</label>
                    <select
                      value={editMode}
                      onChange={(e) => setEditMode(e.target.value as any)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                    >
                      <option value="competitive">{rt('nb.edit.modeCompetitive')}</option>
                      <option value="friendly">{rt('nb.edit.modeFriendly')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">{rt('nb.edit.gender')}</label>
                    <select
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value as any)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                    >
                      <option value="male">{rt('nb.edit.genderMale')}</option>
                      <option value="female">{rt('nb.edit.genderFemale')}</option>
                      <option value="mixed">{rt('nb.edit.genderMixed')}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">{rt('nb.edit.price')}</label>
                    {isReception ? (
                      <div className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 flex items-center justify-between font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200">
                        <span>
                          {fmtMoney(
                            (() => {
                              const targetCourt = courts.find((c) => c.name === editCourtName || c.name.startsWith(editCourtName));
                              return targetCourt
                                ? Math.round((targetCourt.hourlyRate || 28) * (durationMins / 60) * 100) / 100
                                : (parseFloat(editPrice) || 0);
                            })()
                          )}
                        </span>
                        <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Tarifa</span>
                      </div>
                    ) : (
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-bold tabular-nums"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block font-bold mb-1">{rt('rd.edit.status')}</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full min-h-[44px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] px-3 font-semibold"
                    >
                      <option value="confirmed">{rt('nb.status.confirmed')}</option>
                      <option value="completed">{rt('nb.status.completed')}</option>
                      <option value="no_show">{rt('nb.status.no_show')}</option>
                      <option value="canceled">{rt('nb.status.canceled')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">{rt('nb.edit.notes')}</label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder={rt('nb.edit.notesPlaceholder')}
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
                  {rt('common.cancel')}
                </button>
                <button
                  type="submit"
                  form="admin-edit-booking-form"
                  className="flex-1 min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm cursor-pointer"
                >
                  {rt('common.saveChanges')}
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
                    {rt('rd.tpv.title')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {courtShort} · {venueShort} · {formatAdminTime(activeLang, startClean)}–{formatAdminTime(activeLang, endRangeDisplay)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTpvChoiceModal(false)}
                  className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer shrink-0"
                  aria-label={rt('common.close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 py-4 space-y-3.5 overflow-y-auto flex-1 text-xs">
                <div className="grid grid-cols-3 gap-2 p-3 rounded-[20px] bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D]">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{rt('rd.tpv.total')}</div>
                    <div className="tabular-nums text-[14px] font-bold text-[#0B1A2D] dark:text-white">
                      {fmtMoney(totalCourtPrice)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{rt('rd.tpv.paid')}</div>
                    <div className="tabular-nums text-[14px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {fmtMoney(unifiedPaymentStatus.paidAmount)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{rt('rd.tpv.remaining')}</div>
                    <div className="tabular-nums text-[14px] font-extrabold text-[#0B1A2D] dark:text-white">
                      {fmtMoney(remainingToCharge)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={chargeFullInTPV}
                  className="w-full min-h-[56px] p-3.5 rounded-[20px] bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-left flex items-center justify-between cursor-pointer shadow-xs transition"
                >
                  <div>
                    <div className="font-extrabold text-[14px] text-[#0B1A2D]">
                      {hasPartialPayment ? rt('rd.tpv.chargeRemaining') : rt('rd.tpv.chargeFull')}
                    </div>
                    <div className="text-[11.5px] font-semibold text-[#0B1A2D]/75">
                      {hasPartialPayment
                        ? rt('rd.tpv.remainingSub', { amount: fmtMoney(remainingToCharge) })
                        : rt('rd.tpv.fullSub')}
                    </div>
                  </div>
                  <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] shrink-0 pl-2">
                    {fmtMoney(remainingToCharge)}
                  </div>
                </button>

                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {rt('rd.tpv.splitTitle')}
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
                                  : 'text-[#64748B] dark:text-slate-300'
                              }`}
                            >
                              {p.paid ? rt('rd.paid') : rt('rd.tpv.pendingCharge')}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`tabular-nums font-bold shrink-0 ${
                            p.paid ? 'text-slate-400 line-through' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                          }`}
                        >
                          {fmtMoney(p.amount ?? pricePerPlayer)}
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
                  {rt('common.cancel')}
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
        <AdminCollapsibleTitle
          variant="detalle"
          eyebrow={venueShort ? rt('rd.eyebrowWithVenue', { venue: venueShort }) : rt('rd.eyebrow')}
          title={courtShort}
          compactTitle={`${courtShort} · ${formatAdminTime(activeLang, startClean)}`}
          onBack={onClose}
          badge={
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11.5px] font-bold shrink-0 whitespace-nowrap ${unifiedBookingStatus.badgeClass}`}
            >
              {unifiedBookingStatus.label}
            </span>
          }
        />

        {detailSections}

        {/* Barra inferior fija de acciones (Sin barra principal) */}
        <footer
          className={`fixed bottom-0 left-0 right-0 ${
            isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
          } z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1A314D] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] transition-[left] duration-200`}
        >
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
      aria-label={rt('rd.dialogAria')}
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
                <Clock className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                {cleanTimeSlot}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer shrink-0"
            aria-label={rt('rd.closeAria')}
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
    adminLanguage,
  } = useApp();

  const targetId = bookingId || selectedBookingId;
  const booking = bookings.find((b) => b.id === targetId) || null;

  useScrollResetOnOpen(Boolean(targetId));

  const handleBack = () => {
    setSelectedBookingId(null);
    if (onBack) {
      setShouldRestoreAgendaScroll(true);
      onBack();
      return;
    }
    const returnTab =
      bookingReturnTab === 'all_bookings'
        ? 'all_bookings'
        : bookingReturnTab === 'dashboard'
        ? 'dashboard'
        : bookingReturnTab === 'customers'
        ? 'customers'
        : 'agenda';
    if (returnTab !== 'customers') {
      setShouldRestoreAgendaScroll(true);
    }
    setAdminTab(returnTab);
    if (typeof window !== 'undefined') {
      const subPath =
        returnTab === 'all_bookings'
          ? '/gestion/reservas/todas'
          : returnTab === 'dashboard'
          ? '/gestion'
          : returnTab === 'customers'
          ? '/gestion/clientes'
          : '/gestion/reservas';
      window.history.pushState({}, '', buildClubAdminPath(subPath, currentTenant.slug));
    }
  };

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto w-full py-4 space-y-5 text-[#0B1A2D] dark:text-slate-100">
        <AdminCollapsibleTitle
          variant="detalle"
          eyebrow={adminT(adminLanguage, 'rd.notFoundEyebrow')}
          title={adminT(adminLanguage, 'rd.notFoundTitle')}
          onBack={handleBack}
        />
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] p-6 text-sm text-slate-500 dark:text-slate-400">
          {adminT(adminLanguage, 'rd.notFoundBody')}
        </div>
      </div>
    );
  }

  const timeSlot = `${booking.startTime.split('T')[1]?.slice(0, 5) || ''} - ${booking.endTime?.split('T')[1]?.slice(0, 5) || ''}`;
  const bookingState = resolveBookingStatus(booking, undefined, adminLanguage);
  const paymentState = resolvePaymentStatus(booking, adminLanguage);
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
    courtName: cleanCourtDisplayName(booking.courtName || court?.name, adminLanguage),
    courtType: court?.courtType || 'Indoor Cristal Pro',
    startTime: booking.startTime,
    endTime: booking.endTime,
    timeSlot,
    creatorName: booking.creatorName,
    creatorPhone: customer?.phone || '+34 611 22 33 44',
    creatorMemberNum: customer?.isMember
      ? `${getAdminMemberRoleLabel(booking.creatorName, adminLanguage)} #${customer.memberNum}`
      : adminT(adminLanguage, 'rd.client'),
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
        ? adminT(adminLanguage, 'rd.detail.academyTitle')
        : booking.isSplitPayment
        ? adminT(adminLanguage, 'rd.detail.openPadelTitle')
        : adminT(adminLanguage, 'agenda.drawer.defaultBookingTitle', { court: cleanCourtDisplayName(booking.courtName || court?.name, adminLanguage) })),
    sport: adminT(adminLanguage, 'agenda.drawer.sportDefault'),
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
        paymentMethod: p.paid
          ? adminT(adminLanguage, 'rd.payment.onlineWallet')
          : adminT(adminLanguage, 'rd.tpv.pendingCharge'),
        statusText: p.paid ? adminT(adminLanguage, 'rd.paid') : paymentState.label,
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
