import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking, CustomerItem, Invoice, POSTransactionItem } from '../../types/database';
import { getTodayIso } from '../../lib/format';
import { cleanCourtDisplayName, cleanVenueShortName, localizeVenueName, resolvePaymentStatus } from '../../lib/bookingStatus';
import {
  computeCustomerLedgerStats,
  inferSpanishGenderByName,
  parseLocalIsoMs,
  SharedCustomerMovementRow,
} from '../../lib/demoMetrics';
import { adminT, formatAdminCurrency, formatAdminNumber, formatAdminDate, formatAdminDateShort } from '../../lib/adminI18n';
import { extractTimeHmSafe, getInitials, resolvePlayerAvatarUrl } from './modalShared';
import {
  ArrowUpRight,
  Calendar,
  Camera,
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
  AdminProfileDetailHeader,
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

type CustomerMovementRow = SharedCustomerMovementRow;

// Preserva pestaña y scroll al navegar a detalle de reserva o partida y volver a este cliente
let pendingMemberProfileRestore: {
  customerId: string;
  tab: ProfileTab;
  scrollY: number;
} | null = null;

const PRESET_TAGS = ['VIP', 'Frecuente', 'Torneos', 'Escuela'];

const PAYMENT_METHOD_KEYS: Record<Invoice['paymentMethod'], string> = {
  online: 'grp.pay.online',
  pos_terminal: 'grp.pay.pos',
  cash: 'grp.pay.cash',
  wallet: 'grp.pay.wallet',
  bank_transfer: 'grp.pay.transfer',
  sepa: 'grp.pay.sepa',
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
    currentUser,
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
    adminLanguage,
  } = useApp();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtCurrency = (val: number) =>
    formatAdminCurrency(adminLanguage, val, currentTenant.currency || 'EUR');
  const fmtLevel = (val: number | string) =>
    formatAdminNumber(adminLanguage, Number(val) || 0, 2);
  const fmtShortDate = (iso: string) =>
    formatAdminDateShort(adminLanguage, iso);
  const roleLabel = (name: string) =>
    tt(inferSpanishGenderByName(name) === 'f' ? 'cust.memberF' : 'cust.memberM');
  const handLabel = (hand: string | undefined, name: string) => {
    const isF = inferSpanishGenderByName(name) === 'f';
    if ((hand || '').toLowerCase().includes('zurd') || (hand || '').toLowerCase().includes('left')) {
      return tt(isF ? 'cust.handLeftF' : 'cust.handLeftM');
    }
    return tt(isF ? 'cust.handRightF' : 'cust.handRightM');
  };
  const posLabel = (pos?: string) => {
    if (pos === 'Drive') return tt('cust.posDrive');
    if (pos === 'Ambas') return tt('cust.posBoth');
    return tt('cust.posReves');
  };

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
        tt('mp.toast.photo'),
        tt('mp.toast.photoDesc', { name: liveMember.name }),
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

  const normalizedMemberName = liveMember.name.trim().toLowerCase();
  const todayIso = getTodayIso();

  const ledgerStats = useMemo(
    () =>
      computeCustomerLedgerStats({
        member: liveMember,
        bookings,
        openMatches,
        transactions: posTransactions,
        invoices,
        courts,
        todayIso,
      }),
    [liveMember, bookings, openMatches, posTransactions, invoices, courts, todayIso]
  );

  const isWalletMovement = (mov: CustomerMovementRow) =>
    mov.kind === 'topup' ||
    mov.status === 'topup' ||
    mov.invoice?.paymentMethod === 'wallet' ||
    mov.posTx?.conceptType === 'wallet_topup' ||
    Boolean(mov.posTx?.items?.some((it) => it.category === 'Monedero')) ||
    /monedero|wallet/i.test(mov.concept || '') ||
    /monedero|wallet/i.test(mov.paymentMethodLabel || '');

  const playerBookings = ledgerStats.playerBookings;
  const customerMovements = isReception
    ? ledgerStats.movements.filter((mov) => !isWalletMovement(mov))
    : ledgerStats.movements;
  const financialTotals = isReception
    ? {
        paidTotal: Math.max(
          0,
          Math.round(
            customerMovements.reduce((sum, mov) => {
              if (mov.isFuture) return sum;
              if (mov.status === 'paid') return sum + mov.amountAbs;
              if (mov.status === 'rectified') return sum - mov.amountAbs;
              return sum;
            }, 0) * 100
          ) / 100
        ),
        pendingTotal: Math.max(
          0,
          Math.round(
            customerMovements.reduce((sum, mov) => {
              if (mov.status === 'pending') return sum + mov.amountAbs;
              return sum;
            }, 0) * 100
          ) / 100
        ),
      }
    : {
        paidTotal: ledgerStats.paidTotal,
        pendingTotal: ledgerStats.pendingTotal,
      };
  const bookingsThisMonth = ledgerStats.bookingsThisMonth;
  const totalSpent = financialTotals.paidTotal;
  const lastVisitLabel = ledgerStats.lastVisitLabel;

  const playerMatches = useMemo(() => {
    return openMatches
      .filter(
        (m) =>
          m.creatorName.trim().toLowerCase() === normalizedMemberName ||
          m.players.some((p) => p.name.trim().toLowerCase() === normalizedMemberName)
      )
      .sort((a, b) => b.startTime.localeCompare(a.startTime));
  }, [openMatches, normalizedMemberName]);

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
        title: tt('mp.doc.receiptBooking', { court: cleanCourtDisplayName(b.courtName, adminLanguage) }),
        subtitle: tt('mp.doc.receiptSub', { club: currentTenant.name }),
        issueDate: mov.dateLabel,
        statusLabel: isCanceled ? tt('mp.status.canceled') : isPaid ? tt('mp.doc.paid') : tt('mp.doc.pending'),
        statusTone: isCanceled ? 'neutral' : isPaid ? 'paid' : 'pending',
        venueName: resolveVenueLabel(b.venueId, b.venueShortName, b.venueName, b.courtId) || currentTenant.name,
        paymentMethodLabel: isCanceled
          ? tt('mp.doc.voided')
          : isPaid
          ? tt('mp.doc.confirmed')
          : tt('mp.doc.pending'),
        recipient: {
          label: tt('mp.doc.recipientLabel'),
          name: liveMember.name,
          taxId:
            liveMember.isMember && liveMember.memberNum
              ? `${roleLabel(liveMember.name)} #${liveMember.memberNum}`
              : undefined,
          email: liveMember.email,
          phone: liveMember.phone,
        },
        items: [
          {
            id: b.id,
            description: `${cleanCourtDisplayName(b.courtName, adminLanguage)} (${extractTimeHmSafe(b.startTime)})`,
            subtitle: participant ? tt('mp.doc.playerShare') : tt('mp.doc.fullBooking'),
            quantity: 1,
            unitPrice: amount,
            taxPercent: 21,
            total: amount,
          },
        ],
        subtotal: Number((amount / 1.21).toFixed(2)),
        taxLabel: tt('mp.doc.vatInc21'),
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
        title:
          mov.kind === 'topup'
            ? tt('mp.doc.topupTitle', { concept: tx.concept })
            : tt('mp.doc.posTitle', { concept: tx.concept }),
        subtitle: `${currentTenant.name}${tx.venueName ? ` · ${localizeVenueName(tx.venueName, adminLanguage)}` : ''}`,
        issueDate: `${mov.dateLabel} · ${tx.time}`,
        statusLabel: mov.statusLabel,
        statusTone: 'paid',
        venueName: tx.venueName || currentTenant.name,
        paymentMethodLabel: tx.paymentMethod,
        recipient: {
          label: tt('mp.doc.recipientLabel'),
          name: liveMember.name,
          taxId: liveMember.isMember
            ? `${roleLabel(liveMember.name)} #${liveMember.memberNum}`
            : undefined,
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
        subtitle: `${currentTenant.name} · ${inv.venueName ? localizeVenueName(inv.venueName, adminLanguage) : 'Club'}`,
        issueDate: fmtShortDate(inv.issueDate),
        statusLabel:
          inv.status === 'rectified'
            ? tt('mp.doc.rectified')
            : inv.status === 'pending'
            ? tt('mp.doc.pending')
            : tt('mp.status.paid'),
        statusTone: inv.status === 'pending' ? 'pending' : inv.status === 'rectified' ? 'neutral' : 'paid',
        venueName: inv.venueName || currentTenant.name,
        paymentMethodLabel: tt(PAYMENT_METHOD_KEYS[inv.paymentMethod]),
        recipient: {
          label: tt('mp.doc.recipientLabel'),
          name: inv.customerName,
          taxId:
            inv.customerNif ||
            (liveMember.isMember
              ? `${roleLabel(liveMember.name)} #${liveMember.memberNum}`
              : undefined),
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
        taxLabel: tt('mp.doc.vatInc'),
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
    const statementItems =
      customerMovements.length > 0
        ? customerMovements.map((mov) => ({
            id: mov.id,
            description: mov.concept,
            subtitle: mov.paymentMethodLabel,
            date: mov.dateLabel,
            total: mov.amountAbs,
            badge: mov.statusLabel,
            statusTone: (mov.status === 'pending'
              ? 'pending'
              : mov.status === 'canceled' || mov.status === 'rectified'
              ? 'neutral'
              : 'paid') as 'paid' | 'pending' | 'neutral',
          }))
        : isReception
        ? []
        : [
            {
              id: 'saldo-actual',
              description: tt('mp.doc.walletAvail'),
              date: tt('mp.today'),
              total: liveMember.balance,
              badge: tt('mp.doc.available'),
              statusTone: 'paid' as const,
            },
          ];

    setMemberViewerDoc({
      kind: 'movimientos',
      id: `mov-${liveMember.id}`,
      number: `EXT-${liveMember.memberNum && liveMember.isMember ? liveMember.memberNum : liveMember.id.slice(-4).toUpperCase()}`,
      title: tt('mp.doc.statementTitle', { name: liveMember.name }),
      subtitle: isReception
        ? currentTenant.name
        : tt('mp.doc.statementSub', { club: currentTenant.name }),
      issueDate: fmtShortDate(todayIso),
      statusLabel: liveMember.status || tt('mp.enabled'),
      statusTone: 'paid',
      recipient: {
        label: tt('mp.doc.recipientLabel'),
        name: liveMember.name,
        taxId:
          liveMember.isMember && liveMember.memberNum
            ? `${roleLabel(liveMember.name)} #${liveMember.memberNum}`
            : tt('mp.doc.registeredClient'),
        email: liveMember.email,
        phone: liveMember.phone,
      },
      ...(isReception
        ? {}
        : {
            walletSummary: {
              balance: liveMember.balance,
              paidTotal: financialTotals.paidTotal,
              pendingTotal: financialTotals.pendingTotal,
              movementsCount: customerMovements.length,
            },
          }),
      items: statementItems,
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
      tt('mp.toast.wallet'),
      tt('mp.toast.walletDesc', {
        amount: fmtCurrency(amount),
        name: liveMember.name,
        next: fmtCurrency(nextBalance),
      }),
      'success'
    );
  };

  const handleSaveNotes = () => {
    updateCustomer(liveMember.id, {
      internalNotes: notesDraft.trim(),
      tags: tagsDraft,
    });
    triggerDemoToast(tt('mp.toast.notes'), tt('mp.toast.notesDesc', { name: liveMember.name }), 'success');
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
    triggerDemoToast(tt('mp.toast.saved'), tt('mp.toast.savedDesc', { name: cleanedName }), 'success');
  };

  const handleUpdatePaymentPermission = (
    next: 'default' | 'all' | 'online_only' | 'counter_allowed'
  ) => {
    setPaymentPermission(next);
    updateCustomer(liveMember.id, { paymentMethodPermission: next });
    triggerDemoToast(tt('mp.toast.payRule'), tt('mp.toast.payRuleDesc'), 'success');
  };

  const memberVenueLabel = resolveVenueLabel(liveMember.venueId);

  const memberTypeLabel = liveMember.isMember
    ? `${roleLabel(liveMember.name)} ${liveMember.memberNum}`
    : tt('cust.client');

  const levelBadgeNode = (
    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[12px] font-bold tabular-nums shrink-0 whitespace-nowrap">
      {tt('cust.level', { level: fmtLevel(liveMember.level) })}
    </span>
  );

  const memberBadgeNode = (
    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1E3A5A] text-[#0B1A2D] dark:text-slate-100 text-[12px] font-bold tabular-nums shrink-0 whitespace-nowrap">
      {memberTypeLabel}
    </span>
  );

  return (
    <div className="font-sans text-[#0B1A2D] dark:text-slate-100 antialiased pb-20 sm:pb-16">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoFileChange}
        className="hidden"
        aria-label={tt('mp.photoInputAria')}
      />

      {/* Primera sección: banda superior blanca (claro) / marina (oscuro) sin borde bajo la cabecera, curva sutil inferior */}
      <div className="-mx-4 -mt-5 sm:-mx-7 sm:-mt-7 lg:-mx-9 lg:-mt-9 px-4 sm:px-7 lg:px-9 pt-1 sm:pt-2 pb-6 sm:pb-7 bg-white dark:bg-[#0E2239] rounded-b-[24px] sm:rounded-b-[28px]">
        <div className="max-w-4xl mx-auto">
          <AdminProfileDetailHeader
            seamlessSurface={true}
            name={liveMember.name}
            avatarUrl={resolvedAvatarUrl && !avatarImgError ? resolvedAvatarUrl : null}
            initials={getInitials(liveMember.name)}
            onAvatarClick={
              resolvedAvatarUrl && !avatarImgError ? () => setIsPhotoViewerOpen(true) : undefined
            }
            onAvatarError={() => setAvatarImgError(true)}
            avatarAriaLabel={tt('mp.photoViewAria', { name: liveMember.name })}
            onBack={() => {
              pendingMemberProfileRestore = null;
              onBack();
            }}
            stickyBadge={levelBadgeNode}
            roleLine={
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {memberBadgeNode}
                  {levelBadgeNode}
                </div>
                <span className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
                  {posLabel(liveMember.position)} · {handLabel(liveMember.hand, liveMember.name)}
                </span>
              </div>
            }
            metaLine={
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11.5px] sm:text-[13px] font-medium text-[#475569] dark:text-slate-300 max-w-full">
                <a
                  href={`tel:${cleanPhoneHref}`}
                  className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums hover:text-[#0B1A2D] dark:hover:text-white transition"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#64748B] dark:text-slate-400" />
                  <span>{liveMember.phone}</span>
                </a>
                <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
                <a
                  href={`mailto:${liveMember.email}`}
                  className="inline-flex items-center gap-1 min-w-0 max-w-full [overflow-wrap:anywhere] hover:text-[#0B1A2D] dark:hover:text-white transition"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#64748B] dark:text-slate-400" />
                  <span>{liveMember.email}</span>
                </a>
              </div>
            }
            actions={[
              {
                id: 'new-booking',
                label: tt('mp.act.newBooking'),
                icon: Plus,
                variant: 'primary',
                onClick: handleCreateBookingForMember,
              },
            ]}
            menuItems={[
              {
                id: 'call',
                label: tt('mp.act.call'),
                icon: Phone,
                href: `tel:${cleanPhoneHref}`,
              },
              {
                id: 'whatsapp',
                label: tt('mp.act.whatsapp'),
                icon: MessageCircle,
                href: whatsappUrl,
                target: '_blank',
                rel: 'noopener noreferrer',
              },
              {
                id: 'edit-data',
                label: tt('mp.menu.edit'),
                icon: Edit3,
                dividerBefore: true,
                onClick: handleOpenEditDatos,
              },
              {
                id: 'change-photo',
                label: tt('mp.menu.photo'),
                icon: Camera,
                onClick: () => photoInputRef.current?.click(),
              },
              {
                id: 'view-statement',
                label: tt('mp.menu.statement'),
                icon: FileText,
                onClick: handleOpenExtracto,
              },
            ]}
          />
        </div>
      </div>

      {/* Segunda sección en adelante: sobre el fondo gris de página */}
      <div className="max-w-4xl mx-auto pt-5 sm:pt-6 space-y-6 sm:space-y-7">
      {/* Barra resumen unificada */}
      <AdminKPIStrip
        density="compact"
        items={[
          {
            id: 'bookings-month',
            label: tt('mp.kpi.bookingsMonth'),
            value: bookingsThisMonth,
            tone: 'neutral',
          },
          {
            id: 'total-spent',
            label: tt('mp.kpi.totalSpent'),
            value: fmtCurrency(totalSpent),
            tone: 'neutral',
          },
          {
            id: 'last-visit',
            label: tt('mp.kpi.lastVisit'),
            value: lastVisitLabel,
            tone: 'neutral',
          },
          ...(!isReception
            ? [
                {
                  id: 'wallet-balance',
                  label: tt('mp.kpi.balance'),
                  value: fmtCurrency(liveMember.balance),
                  tone: (liveMember.balance > 0 ? 'delta' : 'neutral') as 'delta' | 'neutral',
                  hint: liveMember.balance > 0 ? tt('mp.kpi.wallet') : undefined,
                },
              ]
            : []),
        ]}
      />

      {/* Pestañas píldora estilo global desplazables */}
      <nav aria-label={tt('mp.navAria')}>
        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={activeTab}
          trackClassName="flex items-center gap-2"
        >
          {(
            [
              { id: 'actividad', label: tt('mp.tab.activity') },
              { id: 'pagos', label: tt('mp.tab.payments') },
              { id: 'notas', label: tt('mp.tab.notes') },
              { id: 'datos', label: tt('mp.tab.data') },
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
                  {tt('mp.bookingsTitle', { count: playerBookings.length })}
                </h2>
                <button
                  type="button"
                  onClick={() => setAdminTab('agenda')}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  {tt('mp.viewSchedule')}
                </button>
              </div>

              {playerBookings.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center shadow-2xs space-y-2.5">
                  <Calendar className="w-6 h-6 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('mp.noBookings')}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('mp.noBookingsDesc', { name: liveMember.name })}
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateBookingForMember}
                    className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tt('mp.createFirstBooking')}</span>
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
                    const isCreator =
                      b.creatorId === liveMember.id ||
                      b.creatorName.trim().toLowerCase() === normalizedMemberName;
                    const isCanceled = b.status === 'canceled';
                    const amount = isCanceled
                      ? 0
                      : participant
                      ? participant.amount
                      : b.totalPrice;
                    const isPaid = !isCanceled && (participant ? participant.paid : b.paymentStatus === 'paid');
                    const bookingStartMs = parseLocalIsoMs(b.startTime, startHm);
                    const isFutureBooking = bookingStartMs !== null && bookingStartMs > Date.now();
                    const bookingPaySummary = resolvePaymentStatus(b);
                    const paidSharesCount = (b.participants || []).filter((p) => p.paid).length;
                    const totalSharesCount = (b.participants || []).length;
                    const showOrganizerPending =
                      isCreator && !isCanceled && bookingPaySummary.pendingAmount > 0 && totalSharesCount > 1;
                    const statusLabel = isCanceled
                      ? tt('mp.status.canceled')
                      : isPaid
                      ? isFutureBooking
                        ? tt('mp.status.nextPaid')
                        : tt('mp.status.paid')
                      : isFutureBooking
                      ? tt('mp.status.scheduledPend')
                      : tt('mp.status.pending');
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
                              {cleanCourtDisplayName(b.courtName, adminLanguage)}
                            </div>
                            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                              {dateIso === todayIso ? tt('mp.today') : fmtShortDate(dateIso)} · {startHm}–{endHm}
                              {venueLabel ? ` · ${venueLabel}` : ''}
                            </div>
                            {showOrganizerPending && (
                              <div className="text-[11px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] mt-0.5 tabular-nums">
                                {tt('mp.organizedPending', {
                                  amount: fmtCurrency(bookingPaySummary.pendingAmount),
                                  paid: paidSharesCount,
                                  total: totalSharesCount,
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right space-y-1">
                            <div className="tabular-nums font-extrabold text-[14px] text-[#0B1A2D] dark:text-white whitespace-nowrap">
                              {fmtCurrency(amount)}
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
                  {tt('mp.matchesTitle', { count: playerMatches.length })}
                </h2>
                <button
                  type="button"
                  onClick={() => setAdminTab('matches')}
                  className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                >
                  {tt('mp.goToMatches')}
                </button>
              </div>

              {playerMatches.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center shadow-2xs space-y-1.5">
                  <Trophy className="w-6 h-6 text-[#8B5CF6] mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('mp.noMatches')}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('mp.noMatchesDesc')}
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
                      m.mode === 'competitive' ? tt('mp.matchCompetitive') : tt('mp.matchFriendly')
                    } · ${cleanCourtDisplayName(m.courtName, adminLanguage)}`;
                    const isFull = m.players.length >= 4;
                    const matchStatusLabel =
                      m.status === 'canceled'
                        ? tt('mp.status.canceled')
                        : isFull
                        ? tt('mp.matchFull')
                        : tt('mp.matchOpen');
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
                              {dateIso === todayIso ? tt('mp.today') : fmtShortDate(dateIso)} · {startHm}
                              {venueLabel ? ` · ${venueLabel}` : ''} · {tt('cust.levelRange', { min: fmtLevel(m.minLevel), max: fmtLevel(m.maxLevel) })}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right space-y-1">
                            <div className="tabular-nums font-extrabold text-[13.5px] text-[#0B1A2D] dark:text-white whitespace-nowrap">
                              {tt('mp.matchSpots', { count: m.players.length })}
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
            {/* Recarga rápida de monedero (solo roles con acceso económico) */}
            {!isReception && (
              <section className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <div className="space-y-0.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {tt('mp.topupTitle')}
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('mp.topupDesc')}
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
                      +{fmtCurrency(amt)}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Regla de método de pago autorizado */}
            <section className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {tt('mp.payRuleTitle')}
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'default', label: tt('mp.payRule.default') },
                    { id: 'all', label: tt('mp.payRule.all') },
                    { id: 'online_only', label: tt('mp.payRule.online_only') },
                    { id: 'counter_allowed', label: tt('mp.payRule.counter_allowed') },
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
                  {tt('mp.movementsTitle', { count: customerMovements.length })}
                </h2>

                <button
                  type="button"
                  onClick={handleOpenExtracto}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                >
                  <FileText className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                  <span>{tt('mp.menu.statement')}</span>
                </button>
              </div>

              {customerMovements.length === 0 ? (
                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 text-center shadow-2xs space-y-1.5">
                  <Receipt className="w-6 h-6 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('mp.noMovements')}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {tt('mp.noMovementsDesc', { name: liveMember.name })}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {customerMovements.map((mov) => {
                    const isClickable = mov.kind === 'booking' || mov.kind === 'invoice' || Boolean(mov.posTx);
                    const formattedSignedAmount =
                      mov.status === 'canceled'
                        ? fmtCurrency(0)
                        : mov.signedDirection === 'credit'
                        ? `+${fmtCurrency(mov.amountAbs)}`
                        : `−${fmtCurrency(mov.amountAbs)}`;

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
                            <div className="font-bold text-[14.5px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white break-words flex items-center gap-2 flex-wrap">
                              <span>{mov.concept}</span>
                              {mov.isFuture && mov.status !== 'canceled' && (
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-[#64748B] dark:text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                                  {tt('mp.nextBadge')}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                              {mov.dateLabel} · {mov.paymentMethodLabel}
                            </div>
                            {mov.organizerPendingAmount !== undefined && (() => {
                              const m = String(mov.organizerPaidSharesLabel || '').match(/(\d+)\s*\/\s*(\d+)/);
                              return (
                                <div className="text-[11px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] mt-0.5 tabular-nums">
                                  {tt('mp.organizedPending', {
                                    amount: fmtCurrency(mov.organizerPendingAmount),
                                    paid: m ? m[1] : '0',
                                    total: m ? m[2] : '4',
                                  })}
                                </div>
                              );
                            })()}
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
                  {tt('mp.tagsTitle')}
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
                  placeholder={tt('mp.tagPh')}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                >
                  {tt('mp.tagAdd')}
                </button>
              </form>
            </section>

            {/* Notas internas */}
            <section className="space-y-3">
              <label
                htmlFor="member-internal-notes"
                className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block"
              >
                {tt('mp.notesTitle')}
              </label>
              <textarea
                id="member-internal-notes"
                rows={5}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder={tt('mp.notesPh')}
                className="w-full p-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] leading-relaxed"
              />
              <button
                type="button"
                onClick={handleSaveNotes}
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>{tt('mp.saveNotes')}</span>
              </button>
            </section>
          </div>
        )}

        {/* TAB 4: DATOS Y RGPD (MODO INFORMATIVO + BOTÓN EDITAR DATOS EN SHEET) */}
        {activeTab === 'datos' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 px-0.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                {tt('mp.infoTitle')}
              </h2>
              <button
                type="button"
                onClick={handleOpenEditDatos}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90 active:scale-[0.98] shadow-2xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{tt('mp.menu.edit')}</span>
              </button>
            </div>

            {/* Datos personales */}
            <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {tt('mp.personalSection')}
                </h3>
              </div>
              <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.fullName')}</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right break-words">
                    {liveMember.name}
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.phone')}</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right tabular-nums">
                    {liveMember.phone || '—'}
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.email')}</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right break-all">
                    {liveMember.email || '—'}
                  </dd>
                </div>
                {realVenues.length > 1 && (
                  <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.form.venue')}</dt>
                    <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right">
                      {memberVenueLabel || tt('mp.unassigned')}
                    </dd>
                  </div>
                )}
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.userType')}</dt>
                  <dd className="text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        liveMember.isMember ? STATUS_CHIP_PAID : STATUS_CHIP_NEUTRAL
                      }`}
                    >
                      {liveMember.isMember ? tt(isFemaleMember ? 'cust.memberClubF' : 'cust.memberClubM') : tt('cust.nonMember')}
                    </span>
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.memberNum')}</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right tabular-nums">
                    {liveMember.isMember ? liveMember.memberNum || '—' : tt('cust.nonMember')}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Perfil deportivo */}
            <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {tt('mp.sportSection')}
                </h3>
              </div>
              <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.form.levelLabel')}</dt>
                  <dd className="text-right">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-xs font-extrabold tabular-nums">
                      {fmtLevel(liveMember.level)}
                    </span>
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.position')}</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right">
                    {posLabel(liveMember.position || 'Revés')}
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{tt('cust.edit.hand')}</dt>
                  <dd className="text-sm font-bold text-[#0B1A2D] dark:text-white text-right">
                    {handLabel(liveMember.hand, liveMember.name)}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Consentimientos RGPD */}
            <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#64748B] dark:text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {tt('mp.rgpdSection')}
                </h3>
              </div>
              <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200">
                    <Mail className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span>{tt('mp.rgpdEmail')}</span>
                  </dt>
                  <dd className="shrink-0">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        liveMember.rgpdEmailConsent ?? true ? STATUS_CHIP_PAID : STATUS_CHIP_NEUTRAL
                      }`}
                    >
                      {liveMember.rgpdEmailConsent ?? true ? tt('mp.enabled') : tt('mp.disabled')}
                    </span>
                  </dd>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200">
                    <MessageCircle className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                    <span>{tt('mp.rgpdWa')}</span>
                  </dt>
                  <dd className="shrink-0">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        liveMember.rgpdWhatsappConsent ?? true ? STATUS_CHIP_PAID : STATUS_CHIP_NEUTRAL
                      }`}
                    >
                      {liveMember.rgpdWhatsappConsent ?? true ? tt('mp.enabled') : tt('mp.disabled')}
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
        eyebrow={liveMember.isMember ? `${roleLabel(liveMember.name)} ${liveMember.memberNum}` : tt('cust.client')}
        title={tt('mp.menu.edit')}
        formId="member-edit-datos-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={tt('mp.edit.save')}
        summaryLeft={formData.name || liveMember.name}
        summaryRight={tt('cust.level', { level: fmtLevel(formData.level) })}
      >
        <form id="member-edit-datos-form" onSubmit={handleSaveDatos} className="space-y-5">
          <section className={ADMIN_FORM_SECTION_CLASS}>
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{tt('mp.personalSection')}</h2>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.fullName')} *</label>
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
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.phone')} *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.email')} *</label>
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
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.form.venue')}</label>
                <select
                  value={formData.venueId}
                  onChange={(e) => setFormData({ ...formData, venueId: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {localizeVenueName(cleanVenueShortName(v.shortName || v.name, v.id), adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.userType')}</label>
                <select
                  value={formData.isMember ? 'member' : 'non_member'}
                  onChange={(e) =>
                    setFormData({ ...formData, isMember: e.target.value === 'member' })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="member">{tt(inferSpanishGenderByName(formData.name) === 'f' ? 'cust.memberF' : 'cust.memberM')}</option>
                  <option value="non_member">{tt('cust.nonMember')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.memberNum')}</label>
                <input
                  type="text"
                  disabled={!formData.isMember}
                  value={formData.isMember ? formData.memberNum : tt('cust.nonMember')}
                  onChange={(e) => setFormData({ ...formData, memberNum: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} disabled:opacity-50 tabular-nums`}
                />
              </div>
            </div>
          </section>

          <section className={ADMIN_FORM_SECTION_CLASS}>
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{tt('mp.sportSection')}</h2>

            <AdminPlayerLevelSelector
              id="member-profile-edit-level"
              label={tt('cust.form.levelLabel')}
              value={formData.level}
              onChange={(next) => setFormData({ ...formData, level: next })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.position')}</label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Drive">{tt('cust.posDrive')}</option>
                  <option value="Revés">{tt('cust.posReves')}</option>
                  <option value="Ambas">{tt('cust.posBoth')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('cust.edit.hand')}</label>
                <select
                  value={formData.hand}
                  onChange={(e) => setFormData({ ...formData, hand: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Diestro">{handLabel('Diestro', formData.name)}</option>
                  <option value="Zurdo">{handLabel('Zurdo', formData.name)}</option>
                </select>
              </div>
            </div>
          </section>

          <section className={ADMIN_FORM_SECTION_CLASS}>
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Consentimientos RGPD</h2>

            <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer">
              <span className="flex items-center gap-2 text-sm text-[#0B1A2D] dark:text-slate-200">
                <Mail className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                <span>{tt('mp.rgpdEmailCheck')}</span>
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
                <span>{tt('mp.rgpdWaCheck')}</span>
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
          aria-label={tt('mp.photoDialogAria', { name: liveMember.name })}
          onClick={() => setIsPhotoViewerOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsPhotoViewerOpen(false)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition cursor-pointer"
            aria-label={tt('mp.photoCloseAria')}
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
                {liveMember.isMember ? `${roleLabel(liveMember.name)} ${liveMember.memberNum}` : tt('cust.client')} · {tt('cust.level', { level: fmtLevel(liveMember.level) })}
              </p>
            </div>
          </div>
        </div>
      )}

      {!isReception && (
        <AdminConfirmModal
          isOpen={pendingTopUpAmount !== null}
          title={tt('mp.topupConfirmTitle')}
          description={
            pendingTopUpAmount !== null
              ? tt('mp.topupConfirmDesc', {
                  amount: fmtCurrency(pendingTopUpAmount),
                  name: liveMember.name,
                  next: fmtCurrency(liveMember.balance + pendingTopUpAmount),
                })
              : ''
          }
          cancelLabel={tt('common.cancel')}
          confirmLabel={
            pendingTopUpAmount !== null
              ? tt('mp.topupConfirmBtn', { amount: fmtCurrency(pendingTopUpAmount) })
              : tt('ai.chat.confirm')
          }
          onClose={() => setPendingTopUpAmount(null)}
          onConfirm={() => {
            if (pendingTopUpAmount !== null) {
              handleWalletTopUp(pendingTopUpAmount);
            }
            setPendingTopUpAmount(null);
          }}
        />
      )}
      </div>
    </div>
  );
};

export default AdminMemberProfile;
