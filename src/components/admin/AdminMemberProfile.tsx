import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking, CustomerItem, Invoice, POSTransactionItem } from '../../types/database';
import { formatDateEsShort, formatEuro, formatNumberEs, getTodayIso } from '../../lib/format';
import { cleanCourtDisplayName, cleanVenueShortName } from '../../lib/bookingStatus';
import { formatHandLabelByGender, inferSpanishGenderByName } from '../../lib/demoMetrics';
import { extractTimeHmSafe, getInitials, resolvePlayerAvatarUrl } from './modalShared';
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  CreditCard,
  Edit3,
  FileText,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Receipt,
  Shield,
  Tag,
  Trophy,
  X,
  Check,
} from 'lucide-react';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  AdminCollapsibleTitle,
  AdminCheckbox,
  AdminConfirmModal,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminPlayerLevelSelector,
} from './AdminUI';
import { AdminDocumentViewer, AdminDocumentPayload } from './AdminDocumentViewer';

export interface AdminMemberData {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberNum: string;
  level: number;
  balance: number;
  isMember: boolean;
  matches: number;
  avatarUrl?: string;
  venueId?: string;
  hand?: string;
  position?: string;
  status?: string;
  racket?: string;
  racketBrand?: string;
  internalNotes?: string;
  tags?: string[];
  rgpdEmailConsent?: boolean;
  rgpdWhatsappConsent?: boolean;
  paymentMethodPermission?: 'default' | 'all' | 'online_only' | 'counter_allowed';
}

interface AdminMemberProfileProps {
  member: AdminMemberData;
  onBack: () => void;
}

type ProfileTab = 'actividad' | 'pagos' | 'notas' | 'datos';

interface CustomerMovementRow {
  id: string;
  kind: 'booking' | 'invoice' | 'topup' | 'pos';
  concept: string;
  dateIso: string;
  dateLabel: string;
  sortKey: string;
  paymentMethodLabel: string;
  signedDirection: 'charge' | 'credit' | 'neutral';
  amountAbs: number;
  status: 'paid' | 'pending' | 'canceled' | 'rectified' | 'topup';
  statusLabel: string;
  booking?: Booking;
  invoice?: Invoice;
  posTx?: POSTransactionItem;
}

// Preserva pestaña y scroll al navegar a detalle de reserva o partida y volver a este cliente
let pendingMemberProfileRestore: {
  customerId: string;
  tab: ProfileTab;
  scrollY: number;
} | null = null;

const PRESET_TAGS = ['VIP', 'Frecuente', 'Torneos', 'Escuela'];

const PAYMENT_METHOD_LABELS: Record<Invoice['paymentMethod'], string> = {
  online: 'Pago online',
  pos_terminal: 'TPV mostrador',
  cash: 'Efectivo en club',
  wallet: 'Monedero club',
  bank_transfer: 'Transferencia bancaria',
  sepa: 'Domiciliación SEPA',
};

const CARD_ROW_INTERACTIVE_CLASS =
  'w-full min-h-[78px] px-3.5 py-3 sm:px-4 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/60 flex items-center justify-between gap-3 text-left transition cursor-pointer group active:scale-[0.99]';

const CARD_ROW_STATIC_CLASS =
  'w-full min-h-[78px] px-3.5 py-3 sm:px-4 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex items-center justify-between gap-3 text-left';

const STATUS_CHIP_PAID =
  'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/55';
const STATUS_CHIP_PENDING =
  'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30 dark:border-[#8B5CF6]/40';
const STATUS_CHIP_NEUTRAL =
  'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]';

export const AdminMemberProfile: React.FC<AdminMemberProfileProps> = ({ member, onBack }) => {
  const {
    currentTenant,
    customers,
    updateCustomer,
    bookings,
    openMatches,
    invoices,
    venues,
    courts,
    selectedVenueId,
    setAdminTab,
    openNewBookingSheet,
    openBookingDetail,
    openMatchDetail,
    triggerDemoToast,
    posTransactions,
    topUpCustomerWallet,
  } = useApp();

  // Resolver registro actualizado del cliente
  const liveMember: CustomerItem = useMemo(() => {
    const matched =
      customers.find((c) => c.id === member.id) ||
      customers.find((c) => c.name.toLowerCase() === member.name.toLowerCase());
    if (matched) return matched;
    return {
      ...member,
      status: member.status || (member.isMember ? 'Activo (Al día)' : 'No socio'),
      hand: member.hand || 'Diestro',
      position: member.position || 'Revés',
    };
  }, [customers, member]);
  const isFemaleMember = inferSpanishGenderByName(liveMember.name) === 'f';

  const [activeTab, setActiveTab] = useState<ProfileTab>(() => {
    if (
      pendingMemberProfileRestore &&
      (pendingMemberProfileRestore.customerId === member.id ||
        pendingMemberProfileRestore.customerId === liveMember.id)
    ) {
      return pendingMemberProfileRestore.tab;
    }
    return 'actividad';
  });

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      pendingMemberProfileRestore &&
      (pendingMemberProfileRestore.customerId === member.id ||
        pendingMemberProfileRestore.customerId === liveMember.id)
    ) {
      const { scrollY, tab } = pendingMemberProfileRestore;
      pendingMemberProfileRestore = null;
      setActiveTab(tab);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' as ScrollBehavior });
        });
      });
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [member.id, liveMember.id]);

  const [memberViewerDoc, setMemberViewerDoc] = useState<AdminDocumentPayload | null>(null);
  const [isPhotoViewerOpen, setIsPhotoViewerOpen] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
  const [isEditDatosOpen, setIsEditDatosOpen] = useState(false);
  const [pendingTopUpAmount, setPendingTopUpAmount] = useState<number | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const resolvedAvatarUrl = useMemo(
    () => resolvePlayerAvatarUrl(liveMember.name, liveMember.avatarUrl, customers),
    [liveMember.name, liveMember.avatarUrl, customers]
  );

  useEffect(() => {
    setAvatarImgError(false);
    setIsPhotoViewerOpen(false);
  }, [liveMember.id, resolvedAvatarUrl]);

  useEffect(() => {
    if (!isPhotoViewerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPhotoViewerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPhotoViewerOpen]);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      setAvatarImgError(false);
      updateCustomer(liveMember.id, { avatarUrl: result });
      triggerDemoToast(
        'Foto actualizada',
        `Se ha actualizado la foto de ${liveMember.name}.`,
        'success'
      );
    };
    reader.readAsDataURL(file);
  };

  // Notes & Tags local drafts synced to customer
  const [notesDraft, setNotesDraft] = useState<string>(liveMember.internalNotes || '');
  const [tagsDraft, setTagsDraft] = useState<string[]>(liveMember.tags || []);
  const [customTagInput, setCustomTagInput] = useState('');

  const realVenues = useMemo(
    () => (venues || []).filter((v) => v.id !== 'all'),
    [venues]
  );

  // Editable Datos sheet draft state
  const buildDraftFromMember = (c: CustomerItem) => ({
    name: c.name,
    phone: c.phone,
    email: c.email,
    venueId: c.venueId || realVenues[0]?.id || '',
    level: Number(c.level || 3.5),
    position: c.position || 'Revés',
    hand: c.hand || 'Diestro',
    isMember: Boolean(c.isMember),
    memberNum: c.memberNum || 'No socio',
    rgpdEmailConsent: c.rgpdEmailConsent ?? true,
    rgpdWhatsappConsent: c.rgpdWhatsappConsent ?? true,
  });

  const [formData, setFormData] = useState(() => buildDraftFromMember(liveMember));

  const [paymentPermission, setPaymentPermission] = useState<
    'default' | 'all' | 'online_only' | 'counter_allowed'
  >(liveMember.paymentMethodPermission || 'default');

  useEffect(() => {
    setNotesDraft(liveMember.internalNotes || '');
    setTagsDraft(liveMember.tags || []);
    setPaymentPermission(liveMember.paymentMethodPermission || 'default');
    setFormData(buildDraftFromMember(liveMember));
  }, [liveMember, realVenues]);

  // Helper para resolver sede de reserva / partida / cliente
  const resolveVenueLabel = (venueId?: string, venueShortName?: string, venueName?: string, courtId?: string) => {
    const matchedCourt = courtId ? courts.find((c) => c.id === courtId) : undefined;
    const resolvedVenueId = venueId || matchedCourt?.venueId;
    const matchedVenue = resolvedVenueId
      ? realVenues.find((v) => v.id === resolvedVenueId)
      : undefined;
    const rawName = venueShortName || matchedVenue?.shortName || matchedVenue?.name || venueName;
    if (!rawName && !resolvedVenueId) return '';
    return cleanVenueShortName(rawName, resolvedVenueId);
  };

  // Live player bookings and open matches
  const normalizedMemberName = liveMember.name.trim().toLowerCase();

  const playerBookings = useMemo(() => {
    return bookings
      .filter((b) => {
        const isCreator =
          b.creatorId === liveMember.id ||
          b.creatorName.trim().toLowerCase() === normalizedMemberName;
        const isParticipant = (b.participants || []).some(
          (p) => p.name.trim().toLowerCase() === normalizedMemberName
        );
        return isCreator || isParticipant;
      })
      .sort((a, b) => b.startTime.localeCompare(a.startTime));
  }, [bookings, liveMember.id, normalizedMemberName]);

  const playerMatches = useMemo(() => {
    return openMatches
      .filter(
        (m) =>
          m.creatorName.trim().toLowerCase() === normalizedMemberName ||
          m.players.some((p) => p.name.trim().toLowerCase() === normalizedMemberName)
      )
      .sort((a, b) => b.startTime.localeCompare(a.startTime));
  }, [openMatches, normalizedMemberName]);

  const todayIso = getTodayIso();
  const currentMonthPrefix = todayIso.slice(0, 7);

  // Facturas del cliente (excluyendo alquiler de pistas ordinario ya reflejado en playerBookings para no duplicar)
  const customerExtraInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const belongsToCustomer =
        inv.customerId === liveMember.id ||
        inv.customerName.trim().toLowerCase() === normalizedMemberName;
      if (!belongsToCustomer) return false;
      if (inv.category === 'courts' && inv.status !== 'rectified') return false;
      return inv.status !== 'canceled';
    });
  }, [invoices, liveMember.id, normalizedMemberName]);

  // Movimientos unificados para Pagos, Gasto total y Extracto (reconciliados 100%)
  const customerMovements = useMemo<CustomerMovementRow[]>(() => {
    const rows: CustomerMovementRow[] = [];

    playerBookings.forEach((b) => {
      const dateIso = b.startTime.split('T')[0] || todayIso;
      const startHm = extractTimeHmSafe(b.startTime, '18:00');
      const venueLabel = resolveVenueLabel(b.venueId, b.venueShortName, b.venueName, b.courtId);
      const participant = (b.participants || []).find(
        (p) => p.name.trim().toLowerCase() === normalizedMemberName
      );
      const rawAmount = participant ? participant.amount : b.totalPrice;
      const isCanceled = b.status === 'canceled';
      const isPaid = !isCanceled && (participant ? participant.paid : b.paymentStatus === 'paid');

      rows.push({
        id: `mov-booking-${b.id}`,
        kind: 'booking',
        concept: `Reserva ${cleanCourtDisplayName(b.courtName)}`,
        dateIso,
        dateLabel: dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso),
        sortKey: b.startTime,
        paymentMethodLabel: isCanceled
          ? `Reserva anulada${venueLabel ? ` · ${venueLabel}` : ''}`
          : isPaid
          ? `Pago en club / online · ${startHm}${venueLabel ? ` · ${venueLabel}` : ''}`
          : `Pendiente de cobro · ${startHm}${venueLabel ? ` · ${venueLabel}` : ''}`,
        signedDirection: isCanceled ? 'neutral' : 'charge',
        amountAbs: isCanceled ? 0 : Number(rawAmount || 0),
        status: isCanceled ? 'canceled' : isPaid ? 'paid' : 'pending',
        statusLabel: isCanceled ? 'Cancelada' : isPaid ? 'Cobrado' : 'Pendiente',
        booking: b,
      });
    });

    customerExtraInvoices.forEach((inv) => {
      const dateIso = inv.issueDate || todayIso;
      const isRectified = inv.status === 'rectified' || inv.type === 'rectificative' || inv.total < 0;
      const isPending = inv.status === 'pending';
      const absAmount = Math.abs(Number(inv.total || 0));

      rows.push({
        id: `mov-inv-${inv.id}`,
        kind: 'invoice',
        concept: inv.concept,
        dateIso,
        dateLabel: dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso),
        sortKey: inv.paymentDate || `${dateIso}T12:00:00`,
        paymentMethodLabel: PAYMENT_METHOD_LABELS[inv.paymentMethod] || 'Pago en club',
        signedDirection: isRectified ? 'credit' : 'charge',
        amountAbs: absAmount,
        status: isRectified ? 'rectified' : isPending ? 'pending' : 'paid',
        statusLabel: isRectified ? 'Abonado' : isPending ? 'Pendiente' : 'Cobrado',
        invoice: inv,
      });
    });

    posTransactions.forEach((tx) => {
      const matchesCustomer =
        tx.customerId === liveMember.id ||
        (tx.customerName || '').trim().toLowerCase() === normalizedMemberName;
      if (!matchesCustomer) return;
      if (tx.bookingId && playerBookings.some((b) => b.id === tx.bookingId)) return;

      const isTopup =
        tx.items?.some((it) => it.category === 'Monedero') ||
        tx.concept.toLowerCase().includes('recarga monedero');
      const txDateIso = tx.dateIso || todayIso;
      const venueLabel = resolveVenueLabel(tx.venueId, tx.venueName, tx.venueName);
      const dateLabel =
        tx.date === 'Hoy' || txDateIso === todayIso
          ? 'Hoy'
          : tx.date || formatDateEsShort(txDateIso);

      rows.push({
        id: `mov-tx-${tx.id}`,
        kind: isTopup ? 'topup' : 'pos',
        concept: isTopup ? 'Recarga de monedero' : tx.concept,
        dateIso: txDateIso,
        dateLabel,
        sortKey: `${txDateIso}T${tx.time || '12:00'}:00`,
        paymentMethodLabel: `${tx.paymentMethod}${venueLabel ? ` · ${venueLabel}` : ''}`,
        signedDirection: isTopup ? 'credit' : 'charge',
        amountAbs: Math.abs(Number(tx.amount || 0)),
        status: isTopup ? 'topup' : 'paid',
        statusLabel: isTopup ? 'Recarga' : 'Cobrado',
        posTx: tx,
      });
    });

    return rows.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, [playerBookings, customerExtraInvoices, posTransactions, liveMember.id, normalizedMemberName, todayIso, realVenues, courts]);

  const financialTotals = useMemo(() => {
    const paidCharges = customerMovements.reduce((sum, mov) => {
      if (mov.status === 'paid') return sum + mov.amountAbs;
      if (mov.status === 'rectified') return sum - mov.amountAbs;
      return sum;
    }, 0);
    const pendingCharges = customerMovements.reduce((sum, mov) => {
      if (mov.status === 'pending') return sum + mov.amountAbs;
      return sum;
    }, 0);
    return {
      paidTotal: Math.max(0, Number(paidCharges.toFixed(2))),
      pendingTotal: Math.max(0, Number(pendingCharges.toFixed(2))),
    };
  }, [customerMovements]);

  // 4-Metric Bar Calculations
  const bookingsThisMonth = useMemo(() => {
    return playerBookings.filter(
      (b) => b.status !== 'canceled' && b.startTime.slice(0, 7) === currentMonthPrefix
    ).length;
  }, [playerBookings, currentMonthPrefix]);

  const totalSpent = financialTotals.paidTotal;

  const lastVisitLabel = useMemo(() => {
    const valid = playerBookings.filter((b) => b.status !== 'canceled');
    if (valid.length === 0) return 'Sin visitas';
    const latest = valid[0];
    const dateIso = latest.startTime.split('T')[0] || todayIso;
    return dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso);
  }, [playerBookings, todayIso]);

  // Contact links
  const cleanPhoneHref = liveMember.phone.replace(/[^\d+]/g, '');
  const cleanWhatsappDigits = liveMember.phone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsappDigits.startsWith('34') ? cleanWhatsappDigits : `34${cleanWhatsappDigits}`}`;

  const handleOpenBookingFromProfile = (bookingId: string) => {
    pendingMemberProfileRestore = {
      customerId: liveMember.id,
      tab: activeTab,
      scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    };
    openBookingDetail(bookingId, 'customers');
  };

  const handleOpenMatchFromProfile = (matchId: string) => {
    pendingMemberProfileRestore = {
      customerId: liveMember.id,
      tab: activeTab,
      scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    };
    openMatchDetail(matchId, 'customers');
  };

  const handleOpenMovementDocument = (mov: CustomerMovementRow) => {
    if (mov.kind === 'booking' && mov.booking) {
      const b = mov.booking;
      const participant = (b.participants || []).find(
        (p) => p.name.trim().toLowerCase() === normalizedMemberName
      );
      const isCanceled = b.status === 'canceled';
      const isPaid = !isCanceled && (participant ? participant.paid : b.paymentStatus === 'paid');
      const amount = mov.amountAbs;
      setMemberViewerDoc({
        kind: 'recibo',
        id: `rec-${b.id}`,
        number: `REC-${b.id.slice(-5).toUpperCase()}`,
        title: `Recibo · Reserva ${cleanCourtDisplayName(b.courtName)}`,
        subtitle: `${currentTenant.name} · Comprobante de cliente`,
        issueDate: mov.dateLabel,
        statusLabel: isCanceled ? 'Cancelada' : isPaid ? 'Cobrado' : 'Pendiente de cobro',
        statusTone: isCanceled ? 'neutral' : isPaid ? 'paid' : 'pending',
        venueName: resolveVenueLabel(b.venueId, b.venueShortName, b.venueName, b.courtId) || currentTenant.name,
        paymentMethodLabel: isCanceled
          ? 'Reserva anulada'
          : isPaid
          ? 'Pago confirmado en club'
          : 'Pendiente de cobro',
        recipient: {
          label: 'Cliente / Socio',
          name: liveMember.name,
          taxId: liveMember.isMember && liveMember.memberNum ? `Socio #${liveMember.memberNum}` : undefined,
          email: liveMember.email,
          phone: liveMember.phone,
        },
        items: [
          {
            id: b.id,
            description: `Reserva ${cleanCourtDisplayName(b.courtName)} (${extractTimeHmSafe(b.startTime)})`,
            subtitle: participant ? 'Cuota jugador' : 'Reserva completa',
            quantity: 1,
            unitPrice: amount,
            taxPercent: 21,
            total: amount,
          },
        ],
        subtotal: Number((amount / 1.21).toFixed(2)),
        taxLabel: 'IVA incluido (21%)',
        taxAmount: Number((amount - amount / 1.21).toFixed(2)),
        total: amount,
        shareRecipientHint: liveMember.email || liveMember.name,
      });
      return;
    }

    if ((mov.kind === 'pos' || mov.kind === 'topup') && mov.posTx) {
      const tx = mov.posTx;
      setMemberViewerDoc({
        kind: mov.kind === 'topup' ? 'recibo' : 'ticket',
        id: `tx-doc-${tx.id}`,
        number: mov.kind === 'topup' ? `REC-${tx.id}` : tx.id,
        title: mov.kind === 'topup' ? `Recibo de recarga · ${tx.concept}` : `Ticket TPV · ${tx.concept}`,
        subtitle: `${currentTenant.name}${tx.venueName ? ` · ${tx.venueName}` : ''}`,
        issueDate: `${mov.dateLabel} · ${tx.time}`,
        statusLabel: mov.statusLabel,
        statusTone: 'paid',
        venueName: tx.venueName || currentTenant.name,
        paymentMethodLabel: tx.paymentMethod,
        recipient: {
          label: 'Cliente / Socio',
          name: liveMember.name,
          taxId: liveMember.isMember ? `Socio #${liveMember.memberNum}` : undefined,
          email: liveMember.email,
          phone: liveMember.phone,
        },
        items:
          tx.items && tx.items.length > 0
            ? tx.items.map((it, idx) => ({
                id: `${tx.id}-${idx}`,
                description: it.name,
                subtitle: it.category,
                quantity: it.qty,
                unitPrice: it.unitPrice,
                taxPercent: it.category === 'Monedero' ? 0 : 10,
                total: Number((it.qty * it.unitPrice).toFixed(2)),
              }))
            : [
                {
                  id: tx.id,
                  description: tx.concept,
                  quantity: 1,
                  unitPrice: tx.amount,
                  total: tx.amount,
                },
              ],
        total: tx.amount,
        shareRecipientHint: liveMember.email || liveMember.name,
      });
      return;
    }

    if (mov.kind === 'invoice' && mov.invoice) {
      const inv = mov.invoice;
      setMemberViewerDoc({
        kind: 'factura',
        id: inv.id,
        number: inv.number,
        title: inv.concept,
        subtitle: `${currentTenant.name} · ${inv.venueName || 'Club'}`,
        issueDate: formatDateEsShort(inv.issueDate),
        statusLabel:
          inv.status === 'rectified'
            ? 'Rectificativa (Abono)'
            : inv.status === 'pending'
            ? 'Pendiente de cobro'
            : 'Pagada',
        statusTone: inv.status === 'pending' ? 'pending' : inv.status === 'rectified' ? 'neutral' : 'paid',
        venueName: inv.venueName || currentTenant.name,
        paymentMethodLabel: PAYMENT_METHOD_LABELS[inv.paymentMethod],
        recipient: {
          label: 'Cliente / Socio',
          name: inv.customerName,
          taxId: inv.customerNif || (liveMember.isMember ? `Socio #${liveMember.memberNum}` : undefined),
          address: inv.customerAddress,
          email: inv.customerEmail || liveMember.email,
          phone: inv.customerPhone || liveMember.phone,
        },
        items: inv.items.map((item) => ({
          id: item.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxPercent: item.taxPercent,
          total: item.total,
        })),
        subtotal: inv.subtotal,
        taxLabel: 'IVA incluido',
        taxAmount: inv.taxAmount,
        total: inv.total,
        notes: inv.notes,
        verifactu: {
          enabled: true,
          synced: inv.verifactu_status === 'synced',
          hash: inv.verifactu_hash,
          syncedAt: inv.verifactu_synced_at,
        },
        shareRecipientHint: inv.customerEmail || liveMember.email || liveMember.name,
      });
    }
  };

  const handleOpenExtracto = () => {
    setMemberViewerDoc({
      kind: 'movimientos',
      id: `mov-${liveMember.id}`,
      number: `EXT-${liveMember.memberNum && liveMember.isMember ? liveMember.memberNum : liveMember.id.slice(-4).toUpperCase()}`,
      title: `Extracto de movimientos · ${liveMember.name}`,
      subtitle: `${currentTenant.name} · Cuenta cliente y monedero`,
      issueDate: formatDateEsShort(todayIso),
      statusLabel: liveMember.status || 'Activo',
      statusTone: 'paid',
      recipient: {
        label: 'Cliente / Socio',
        name: liveMember.name,
        taxId: liveMember.isMember && liveMember.memberNum ? `Socio #${liveMember.memberNum}` : 'Jugador registrado',
        email: liveMember.email,
        phone: liveMember.phone,
      },
      walletSummary: {
        balance: liveMember.balance,
        paidTotal: financialTotals.paidTotal,
        pendingTotal: financialTotals.pendingTotal,
        movementsCount: customerMovements.length,
      },
      items:
        customerMovements.length > 0
          ? customerMovements.map((mov) => ({
              id: mov.id,
              description: mov.concept,
              subtitle: mov.paymentMethodLabel,
              date: mov.dateLabel,
              total: mov.signedDirection === 'credit' ? mov.amountAbs : mov.amountAbs,
              badge: mov.statusLabel,
              statusTone:
                mov.status === 'pending'
                  ? 'pending'
                  : mov.status === 'canceled' || mov.status === 'rectified'
                  ? 'neutral'
                  : 'paid',
            }))
          : [
              {
                id: 'saldo-actual',
                description: 'Saldo disponible en monedero del club',
                date: 'Hoy',
                total: liveMember.balance,
                badge: 'Disponible',
                statusTone: 'paid',
              },
            ],
      total: Number((financialTotals.paidTotal + financialTotals.pendingTotal).toFixed(2)),
      shareRecipientHint: liveMember.email || liveMember.name,
    });
  };

  const handleCreateBookingForMember = () => {
    openNewBookingSheet(
      {
        customerId: liveMember.id,
        customerName: liveMember.name,
        date: todayIso,
        venueId: selectedVenueId !== 'all' ? selectedVenueId : liveMember.venueId,
      },
      { syncAgendaDate: false }
    );
  };

  const handleWalletTopUp = (amount: number) => {
    const nextBalance = topUpCustomerWallet(
      liveMember.id,
      amount,
      'Tarjeta',
      selectedVenueId !== 'all' ? selectedVenueId : liveMember.venueId
    );
    triggerDemoToast(
      'Saldo actualizado',
      `Recarga de ${formatEuro(amount)} aplicada a ${liveMember.name}. Nuevo saldo: ${formatEuro(nextBalance)}.`,
      'success'
    );
  };

  const handleSaveNotes = () => {
    updateCustomer(liveMember.id, {
      internalNotes: notesDraft.trim(),
      tags: tagsDraft,
    });
    triggerDemoToast('Notas guardadas', `Notas y etiquetas actualizadas para ${liveMember.name}.`, 'success');
  };

  const handleToggleTag = (tag: string) => {
    const exists = tagsDraft.includes(tag);
    const next = exists ? tagsDraft.filter((t) => t !== tag) : [...tagsDraft, tag];
    setTagsDraft(next);
    updateCustomer(liveMember.id, { tags: next });
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customTagInput.trim();
    if (!cleaned) return;
    if (!tagsDraft.includes(cleaned)) {
      const next = [...tagsDraft, cleaned];
      setTagsDraft(next);
      updateCustomer(liveMember.id, { tags: next });
    }
    setCustomTagInput('');
  };

  const handleOpenEditDatos = () => {
    setFormData(buildDraftFromMember(liveMember));
    setIsEditDatosOpen(true);
  };

  const handleCancelEditDatos = () => {
    setFormData(buildDraftFromMember(liveMember));
    setIsEditDatosOpen(false);
  };

  const handleSaveDatos = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = formData.name.trim() || liveMember.name;
    updateCustomer(liveMember.id, {
      name: cleanedName,
      phone: formData.phone.trim(),
      email: formData.email.trim().toLowerCase(),
      venueId: formData.venueId || liveMember.venueId,
      level: Number(formData.level) || liveMember.level,
      position: formData.position,
      hand: formData.hand,
      isMember: formData.isMember,
      memberNum: formData.isMember ? formData.memberNum.trim() || 'SM-000' : 'No socio',
      status: formData.isMember ? 'Activo (Al día)' : 'No socio',
      rgpdEmailConsent: formData.rgpdEmailConsent,
      rgpdWhatsappConsent: formData.rgpdWhatsappConsent,
    });
    setIsEditDatosOpen(false);
    triggerDemoToast('Ficha guardada', `Los datos de ${cleanedName} se han actualizado.`, 'success');
  };

  const handleUpdatePaymentPermission = (
    next: 'default' | 'all' | 'online_only' | 'counter_allowed'
  ) => {
    setPaymentPermission(next);
    updateCustomer(liveMember.id, { paymentMethodPermission: next });
    triggerDemoToast('Regla de cobro actualizada', 'Preferencia de método de pago guardada.', 'success');
  };

  const memberVenueLabel = resolveVenueLabel(liveMember.venueId);

  return (
    <div className="max-w-4xl mx-auto pt-1 pb-20 sm:pb-16 space-y-6 sm:space-y-7 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* Cabecera de ficha de cliente en superficie elevada del sistema global */}
      <header className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-6 shadow-2xs space-y-5">
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
            {resolvedAvatarUrl && !avatarImgError ? (
              <button
                type="button"
                onClick={() => setIsPhotoViewerOpen(true)}
                className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] cursor-pointer transition hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229]"
                title={`Ver foto de ${liveMember.name}`}
                aria-label={`Ver foto de ${liveMember.name} a tamaño completo`}
              >
                <img
                  src={resolvedAvatarUrl}
                  alt={liveMember.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgError(true)}
                  className="w-full h-full object-cover"
                />
              </button>
            ) : (
              <div
                className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-[#0B1A2D] dark:bg-[#071220] text-white border border-[#E5E7EB] dark:border-[#1A314D] font-extrabold text-lg sm:text-xl flex items-center justify-center select-none"
                aria-label={liveMember.name}
              >
                {getInitials(liveMember.name)}
              </div>
            )}

            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="px-2 py-0.5 rounded-full text-[11px] font-bold text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#071220] transition cursor-pointer whitespace-nowrap"
            >
              Cambiar foto
            </button>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFileChange}
              className="hidden"
              aria-label="Seleccionar nueva foto de cliente"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <AdminCollapsibleTitle
              variant="detalle"
              eyebrow={
                liveMember.isMember
                  ? `${isFemaleMember ? 'Socia' : 'Socio'} ${liveMember.memberNum}`
                  : 'Cliente'
              }
              title={liveMember.name}
              onBack={() => {
                pendingMemberProfileRestore = null;
                onBack();
              }}
              badge={
                <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold tabular-nums shrink-0 whitespace-nowrap">
                  Nivel {formatNumberEs(liveMember.level, 2)}
                </span>
              }
            />

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium text-[#64748B] dark:text-slate-300">
              <span>
                {liveMember.position || 'Revés'} · {formatHandLabelByGender(liveMember.hand, liveMember.name)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
              <span className="tabular-nums">{liveMember.phone}</span>
              <span className="text-[#E5E7EB] dark:text-[#1A314D]">·</span>
              <span className="break-all">{liveMember.email}</span>
            </div>
          </div>
        </div>

        {/* Acciones de contacto + 1 botón principal ("Nueva reserva") */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-1">
          <a
            href={`tel:${cleanPhoneHref}`}
            className="min-h-[48px] flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>Llamar</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCreateBookingForMember}
            className="min-h-[48px] w-full sm:w-auto sm:ml-auto px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
            <span>Nueva reserva</span>
          </button>
        </div>
      </header>

      {/* Barra resumen unificada */}
      <AdminKPIStrip
        density="compact"
        items={[
          {
            id: 'bookings-month',
            label: 'Reservas mes',
            value: bookingsThisMonth,
            tone: 'neutral',
          },
          {
            id: 'total-spent',
            label: 'Gasto total',
            value: formatEuro(totalSpent),
            tone: 'neutral',
          },
          {
            id: 'last-visit',
            label: 'Última visita',
            value: lastVisitLabel,
            tone: 'neutral',
          },
          {
            id: 'wallet-balance',
            label: 'Saldo',
            value: formatEuro(liveMember.balance),
            tone: liveMember.balance > 0 ? 'delta' : 'neutral',
            hint: liveMember.balance > 0 ? 'Monedero' : undefined,
          },
        ]}
      />

      {/* Pestañas píldora estilo global desplazables */}
      <nav aria-label="Secciones de la ficha de cliente">
        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={activeTab}
          trackClassName="flex items-center gap-2"
        >
          {(
            [
              { id: 'actividad', label: 'Actividad' },
              { id: 'pagos', label: 'Pagos' },
              { id: 'notas', label: 'Notas' },
              { id: 'datos', label: 'Datos' },
            ] as { id: ProfileTab; label: string }[]
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`${ADMIN_CHIP_BASE} ${
                  isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </AdminHorizontalScroll>
      </nav>

      {/* CONTENIDO DE PESTAÑA */}
      <div className="space-y-8">
        {/* TAB 1: ACTIVIDAD */}
        {activeTab === 'actividad' && (
          <div className="space-y-7">
            {/* Reservas del jugador */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Reservas ({playerBookings.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setAdminTab('agenda')}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  Ver cuadrante
                </button>
              </div>

              {playerBookings.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center shadow-2xs space-y-2.5">
                  <Calendar className="w-6 h-6 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Sin reservas registradas
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {liveMember.name} todavía no tiene reservas asociadas en el club.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateBookingForMember}
                    className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Crear primera reserva</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {playerBookings.map((b) => {
                    const dateIso = b.startTime.split('T')[0] || todayIso;
                    const startHm = extractTimeHmSafe(b.startTime, '18:00');
                    const endHm = extractTimeHmSafe(b.endTime, '19:30');
                    const venueLabel = resolveVenueLabel(
                      b.venueId,
                      b.venueShortName,
                      b.venueName,
                      b.courtId
                    );
                    const participant = (b.participants || []).find(
                      (p) => p.name.trim().toLowerCase() === normalizedMemberName
                    );
                    const isCanceled = b.status === 'canceled';
                    const amount = isCanceled
                      ? 0
                      : participant
                      ? participant.amount
                      : b.totalPrice;
                    const isPaid = !isCanceled && (participant ? participant.paid : b.paymentStatus === 'paid');
                    const statusLabel = isCanceled
                      ? 'Cancelada'
                      : isPaid
                      ? 'Pagada'
                      : 'Pendiente';
                    const statusChipClass = isCanceled
                      ? STATUS_CHIP_NEUTRAL
                      : isPaid
                      ? STATUS_CHIP_PAID
                      : STATUS_CHIP_PENDING;

                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleOpenBookingFromProfile(b.id)}
                        className={CARD_ROW_INTERACTIVE_CLASS}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#0B1A2D]/[0.05] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229]">
                            <Calendar className="w-5 h-5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[14.5px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white break-words">
                              {cleanCourtDisplayName(b.courtName)}
                            </div>
                            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                              {dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso)} · {startHm}–{endHm}
                              {venueLabel ? ` · ${venueLabel}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right space-y-1">
                            <div className="tabular-nums font-extrabold text-[14px] text-[#0B1A2D] dark:text-white whitespace-nowrap">
                              {formatEuro(amount)}
                            </div>
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${statusChipClass}`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Partidas abiertas del jugador */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Partidas abiertas ({playerMatches.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setAdminTab('matches')}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  Ir a Partidas
                </button>
              </div>

              {playerMatches.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center shadow-2xs space-y-1.5">
                  <Trophy className="w-6 h-6 text-[#8B5CF6] mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Sin partidas abiertas activas
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Este jugador no figura inscrito en partidas abiertas actualmente.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {playerMatches.map((m) => {
                    const dateIso = m.startTime.split('T')[0] || todayIso;
                    const startHm = extractTimeHmSafe(m.startTime, '19:30');
                    const venueLabel = resolveVenueLabel(
                      m.venueId,
                      m.venueShortName,
                      m.venueName,
                      m.courtId
                    );
                    const matchTitle = `${
                      m.mode === 'competitive' ? 'Partida competitiva' : 'Partida amistosa'
                    } · ${cleanCourtDisplayName(m.courtName)}`;
                    const isFull = m.players.length >= 4;
                    const matchStatusLabel =
                      m.status === 'canceled'
                        ? 'Cancelada'
                        : isFull
                        ? 'Completa'
                        : 'Abierta';
                    const matchChipClass =
                      m.status === 'canceled'
                        ? STATUS_CHIP_NEUTRAL
                        : isFull
                        ? STATUS_CHIP_PAID
                        : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30 dark:border-[#8B5CF6]/40';

                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleOpenMatchFromProfile(m.id)}
                        className={CARD_ROW_INTERACTIVE_CLASS}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/25 text-[#8B5CF6]">
                            <Trophy className="w-5 h-5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[14.5px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white break-words">
                              {matchTitle}
                            </div>
                            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                              {dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso)} · {startHm}
                              {venueLabel ? ` · ${venueLabel}` : ''} · Nivel {formatNumberEs(m.minLevel, 2)}–{formatNumberEs(m.maxLevel, 2)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right space-y-1">
                            <div className="tabular-nums font-extrabold text-[13.5px] text-[#0B1A2D] dark:text-white whitespace-nowrap">
                              {m.players.length}/4 plazas
                            </div>
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${matchChipClass}`}
                            >
                              {matchStatusLabel}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: PAGOS Y MONEDERO */}
        {activeTab === 'pagos' && (
          <div className="space-y-8">
            {/* Recarga rápida de monedero (sin duplicar cifra de saldo) */}
            <section className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="space-y-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Recarga rápida de monedero
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Añade saldo directo al monedero del cliente mostrado en la cabecera.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[10, 25, 50].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setPendingTopUpAmount(amt)}
                    className="min-h-[44px] px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] text-[#0B1A2D] dark:text-white tabular-nums font-bold text-xs sm:text-sm transition cursor-pointer active:scale-95 shadow-2xs"
                  >
                    +{amt} €
                  </button>
                ))}
              </div>
            </section>

            {/* Regla de método de pago autorizado */}
            <section className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Método de pago autorizado
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'default', label: 'Por defecto club' },
                    { id: 'all', label: 'Todos los métodos' },
                    { id: 'online_only', label: 'Solo pago online' },
                    { id: 'counter_allowed', label: 'Permite mostrador' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdatePaymentPermission(opt.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                      paymentPermission === opt.id
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Movimientos del cliente en formato tarjeta-fila */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Movimientos ({customerMovements.length})
                </h2>

                <button
                  type="button"
                  onClick={handleOpenExtracto}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                >
                  <FileText className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                  <span>Ver extracto</span>
                </button>
              </div>

              {customerMovements.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center shadow-2xs space-y-1.5">
                  <Receipt className="w-6 h-6 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Sin movimientos registrados
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Todavía no existen cobros, facturas ni recargas para {liveMember.name}.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {customerMovements.map((mov) => {
                    const isClickable = mov.kind === 'booking' || mov.kind === 'invoice' || Boolean(mov.posTx);
                    const formattedSignedAmount =
                      mov.status === 'canceled'
                        ? formatEuro(0)
                        : mov.signedDirection === 'credit'
                        ? `+${formatEuro(mov.amountAbs)}`
                        : `−${formatEuro(mov.amountAbs)}`;

                    const chipClass =
                      mov.status === 'paid' || mov.status === 'topup'
                        ? STATUS_CHIP_PAID
                        : mov.status === 'pending'
                        ? STATUS_CHIP_PENDING
                        : STATUS_CHIP_NEUTRAL;

                    const amountColorClass =
                      mov.signedDirection === 'credit'
                        ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'text-[#0B1A2D] dark:text-white';

                    const leftIcon =
                      mov.kind === 'topup' || mov.status === 'rectified' ? (
                        <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/50 text-[#0B1A2D] dark:text-[#B7F229]">
                          <ArrowUpRight className="w-5 h-5" />
                        </div>
                      ) : mov.kind === 'invoice' ? (
                        <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/25 text-[#8B5CF6]">
                          <FileText className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#0B1A2D]/[0.05] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229]">
                          <Receipt className="w-5 h-5" />
                        </div>
                      );

                    const cardContent = (
                      <>
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {leftIcon}
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[14.5px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white break-words">
                              {mov.concept}
                            </div>
                            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                              {mov.dateLabel} · {mov.paymentMethodLabel}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right space-y-1">
                            <div className={`tabular-nums font-extrabold text-[14px] whitespace-nowrap ${amountColorClass}`}>
                              {formattedSignedAmount}
                            </div>
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${chipClass}`}
                            >
                              {mov.statusLabel}
                            </span>
                          </div>
                          {isClickable && (
                            <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] shrink-0 transition-transform group-hover:translate-x-0.5" />
                          )}
                        </div>
                      </>
                    );

                    if (isClickable) {
                      return (
                        <button
                          key={mov.id}
                          type="button"
                          onClick={() => handleOpenMovementDocument(mov)}
                          className={CARD_ROW_INTERACTIVE_CLASS}
                        >
                          {cardContent}
                        </button>
                      );
                    }

                    return (
                      <div key={mov.id} className={CARD_ROW_STATIC_CLASS}>
                        {cardContent}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: NOTAS Y ETIQUETAS */}
        {activeTab === 'notas' && (
          <div className="space-y-8">
            {/* Etiquetas */}
            <section className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Etiquetas del jugador
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...PRESET_TAGS, ...tagsDraft])).map((tag) => {
                  const active = tagsDraft.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleTag(tag)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                          : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      <span>{tag}</span>
                      {active && <X className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleAddCustomTag} className="flex items-center gap-2 pt-1 max-w-sm">
                <input
                  type="text"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  placeholder="Añadir etiqueta personalizada..."
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                >
                  Añadir
                </button>
              </form>
            </section>

            {/* Notas internas */}
            <section className="space-y-3">
              <label
                htmlFor="member-internal-notes"
                className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block"
              >
                Notas internas del club
              </label>
              <textarea
                id="member-internal-notes"
                rows={5}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Preferencias de horario, pista habitual, incidencias o comentarios de recepción..."
                className="w-full p-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] leading-relaxed"
              />
              <button
                type="button"
                onClick={handleSaveNotes}
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar notas</span>
              </button>
            </section>
          </div>
        )}

        {/* TAB 4: DATOS Y RGPD (MODO INFORMATIVO + BOTÓN EDITAR DATOS EN SHEET) */}
        {activeTab === 'datos' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 px-0.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Ficha informativa
              </h2>
              <button
                type="button"
                onClick={handleOpenEditDatos}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90 active:scale-[0.98] shadow-2xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar datos</span>
              </button>
            </div>

            {/* Datos personales */}
            <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Datos personales y de club
                </h3>
              </div>
              <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Nombre completo</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right break-words">
                    {liveMember.name}
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Teléfono</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right tabular-nums">
                    {liveMember.phone || '—'}
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Email</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right break-all">
                    {liveMember.email || '—'}
                  </dd>
                </div>
                {realVenues.length > 1 && (
                  <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Sede habitual</dt>
                    <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right">
                      {memberVenueLabel || 'Sin asignar'}
                    </dd>
                  </div>
                )}
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Tipo de cliente</dt>
                  <dd className="text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        liveMember.isMember ? STATUS_CHIP_PAID : STATUS_CHIP_NEUTRAL
                      }`}
                    >
                      {liveMember.isMember ? (isFemaleMember ? 'Socia del club' : 'Socio del club') : 'No socio'}
                    </span>
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Nº de socio</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right tabular-nums">
                    {liveMember.isMember ? liveMember.memberNum || '—' : 'No socio'}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Perfil deportivo */}
            <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Perfil deportivo
                </h3>
              </div>
              <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Nivel oficial</dt>
                  <dd className="text-right">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-xs font-extrabold tabular-nums">
                      {formatNumberEs(liveMember.level, 2)}
                    </span>
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Posición en pista</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right">
                    {liveMember.position || 'Revés'}
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Mano hábil</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right">
                    {formatHandLabelByGender(liveMember.hand, liveMember.name)}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Consentimientos RGPD */}
            <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Consentimientos RGPD
                </h3>
              </div>
              <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200">
                    <Mail className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span>Comunicaciones y convocatorias por email</span>
                  </dt>
                  <dd className="shrink-0">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        liveMember.rgpdEmailConsent ?? true ? STATUS_CHIP_PAID : STATUS_CHIP_NEUTRAL
                      }`}
                    >
                      {liveMember.rgpdEmailConsent ?? true ? 'Activado' : 'Desactivado'}
                    </span>
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200">
                    <MessageCircle className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span>Avisos de reservas y partidas por WhatsApp</span>
                  </dt>
                  <dd className="shrink-0">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        liveMember.rgpdWhatsappConsent ?? true ? STATUS_CHIP_PAID : STATUS_CHIP_NEUTRAL
                      }`}
                    >
                      {liveMember.rgpdWhatsappConsent ?? true ? 'Activado' : 'Desactivado'}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </div>

      {/* SHEET DE EDICIÓN DE DATOS DEL CLIENTE */}
      <AdminFormSheet
        isOpen={isEditDatosOpen}
        onClose={handleCancelEditDatos}
        eyebrow={liveMember.isMember ? `Socio ${liveMember.memberNum}` : 'Cliente'}
        title="Editar datos"
        formId="member-edit-datos-form"
        cancelLabel="Cancelar"
        submitLabel="Guardar"
        summaryLeft={formData.name || liveMember.name}
        summaryRight={`Nivel ${formatNumberEs(formData.level, 2)}`}
      >
        <form id="member-edit-datos-form" onSubmit={handleSaveDatos} className="space-y-5">
          <section className={ADMIN_FORM_SECTION_CLASS}>
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos personales y de club</h2>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>Nombre completo *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Teléfono *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            {realVenues.length > 1 && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Sede habitual</label>
                <select
                  value={formData.venueId}
                  onChange={(e) => setFormData({ ...formData, venueId: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {cleanVenueShortName(v.shortName || v.name, v.id)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Tipo de cliente</label>
                <select
                  value={formData.isMember ? 'member' : 'non_member'}
                  onChange={(e) =>
                    setFormData({ ...formData, isMember: e.target.value === 'member' })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="member">Socio</option>
                  <option value="non_member">No socio</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Nº de socio</label>
                <input
                  type="text"
                  disabled={!formData.isMember}
                  value={formData.isMember ? formData.memberNum : 'No socio'}
                  onChange={(e) => setFormData({ ...formData, memberNum: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} disabled:opacity-50 tabular-nums`}
                />
              </div>
            </div>
          </section>

          <section className={ADMIN_FORM_SECTION_CLASS}>
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Perfil deportivo</h2>

            <AdminPlayerLevelSelector
              id="member-profile-edit-level"
              label="Nivel oficial (1,00 - 7,00)"
              value={formData.level}
              onChange={(next) => setFormData({ ...formData, level: next })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Posición en pista</label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Drive">Drive</option>
                  <option value="Revés">Revés</option>
                  <option value="Ambas">Ambas</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Mano hábil</label>
                <select
                  value={formData.hand}
                  onChange={(e) => setFormData({ ...formData, hand: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Diestro">{inferSpanishGenderByName(formData.name) === 'f' ? 'Diestra' : 'Diestro'}</option>
                  <option value="Zurdo">{inferSpanishGenderByName(formData.name) === 'f' ? 'Zurda' : 'Zurdo'}</option>
                </select>
              </div>
            </div>
          </section>

          <section className={ADMIN_FORM_SECTION_CLASS}>
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Consentimientos RGPD</h2>

            <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer">
              <span className="flex items-center gap-2 text-sm text-[#0B1A2D] dark:text-slate-200">
                <Mail className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>Acepta comunicaciones y convocatorias por email</span>
              </span>
              <AdminCheckbox
                checked={formData.rgpdEmailConsent}
                onChange={(e) =>
                  setFormData({ ...formData, rgpdEmailConsent: e.target.checked })
                }
                size="md"
              />
            </label>

            <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer">
              <span className="flex items-center gap-2 text-sm text-[#0B1A2D] dark:text-slate-200">
                <MessageCircle className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>Acepta avisos de reservas y partidas por WhatsApp</span>
              </span>
              <AdminCheckbox
                checked={formData.rgpdWhatsappConsent}
                onChange={(e) =>
                  setFormData({ ...formData, rgpdWhatsappConsent: e.target.checked })
                }
                size="md"
              />
            </label>
          </section>
        </form>
      </AdminFormSheet>

      <AdminDocumentViewer
        isOpen={Boolean(memberViewerDoc)}
        onClose={() => setMemberViewerDoc(null)}
        documentData={memberViewerDoc}
      />

      {isPhotoViewerOpen && resolvedAvatarUrl && !avatarImgError && (
        <div
          className="fixed inset-0 z-[120] bg-[#0B1A2D]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8 animate-in fade-in duration-150 motion-reduce:animate-none"
          role="dialog"
          aria-modal="true"
          aria-label={`Foto de ${liveMember.name}`}
          onClick={() => setIsPhotoViewerOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsPhotoViewerOpen(false)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition cursor-pointer"
            aria-label="Cerrar visor de foto"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="max-w-lg w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={resolvedAvatarUrl}
              alt={liveMember.name}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto max-w-full rounded-[24px] object-contain border border-white/15 shadow-2xl bg-[#071220]"
            />
            <div className="text-center">
              <p className="text-base font-extrabold text-white">{liveMember.name}</p>
              <p className="text-xs font-semibold text-white/70 tabular-nums mt-0.5">
                {liveMember.isMember ? `${isFemaleMember ? 'Socia' : 'Socio'} ${liveMember.memberNum}` : 'Cliente'} · Nivel {formatNumberEs(liveMember.level, 2)}
              </p>
            </div>
          </div>
        </div>
      )}

      <AdminConfirmModal
        isOpen={pendingTopUpAmount !== null}
        title="Confirmar recarga de monedero"
        description={
          pendingTopUpAmount !== null
            ? `Se añadirán +${formatEuro(pendingTopUpAmount)} al saldo de ${liveMember.name} (nuevo saldo: ${formatEuro(liveMember.balance + pendingTopUpAmount)}) y quedará registrado en Pagos y TPV.`
            : ''
        }
        confirmLabel={pendingTopUpAmount !== null ? `Recargar +${pendingTopUpAmount} €` : 'Confirmar'}
        onClose={() => setPendingTopUpAmount(null)}
        onConfirm={() => {
          if (pendingTopUpAmount !== null) {
            handleWalletTopUp(pendingTopUpAmount);
          }
          setPendingTopUpAmount(null);
        }}
      />
    </div>
  );
};

export default AdminMemberProfile;
