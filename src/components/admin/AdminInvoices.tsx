import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types/database';
import {
  CreditCard,
  Receipt,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  Download,
  Send,
  Plus,
  ShieldCheck,
  Eye,
  Landmark,
  Wallet,
  Coins,
  Check,
  RefreshCw,
  Globe,
  FileText,
  Building2,
} from 'lucide-react';
import { cleanVenueShortName } from '../../lib/bookingStatus';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  AdminConfirmModal,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
} from './AdminUI';
import { AdminDocumentViewer, AdminDocumentKind, AdminDocumentPayload } from './AdminDocumentViewer';
import { VerifactuQrCode } from './VerifactuQrCode';
import {
  formatEuro,
  formatDateDdMmYyyy,
  formatDateTimeDdMmYyyy24h,
  formatQuantity,
  getRelativeIsoDate,
  getTodayIso,
} from '../../lib/format';
import {
  buildVerifactuHash,
  buildVerifactuQrUrl,
  VERIFACTU_DEFAULT_COMPANY_NIF,
  VERIFACTU_EMITTER_NIF,
} from '../../lib/verifactu';

export const AdminInvoices: React.FC = () => {
  const {
    invoices,
    syncInvoiceVerifactu,
    syncAllVerifactu,
    createInvoice,
    markInvoicePaid,
    createRectificativeInvoice,
    currentTenant,
    selectedVenue,
    selectedVenueId,
    isConsolidatedView,
    getAccessibleVenues,
    isMultiVenue,
    triggerDemoToast,
  } = useApp();

  const realVenues = useMemo(() => getAccessibleVenues().filter((v) => v.id !== 'all'), [getAccessibleVenues]);
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';

  const getInvoiceVenueLabel = (inv: Invoice) => {
    const matched = inv.venueId ? realVenues.find((v) => v.id === inv.venueId) : realVenues[0];
    return cleanVenueShortName(
      (inv as { venueName?: string }).venueName || matched?.shortName || matched?.name,
      inv.venueId || matched?.id
    );
  };

  // Validación geográfica y fiscal: Veri*factu / AEAT solo existe si el país del club es España (por defecto si no existe)
  const isSpainClub = useMemo(() => {
    const countryRaw = (currentTenant?.country || '').trim().toLowerCase();
    if (!countryRaw) return true;
    return countryRaw === 'españa' || countryRaw === 'spain' || countryRaw === 'es';
  }, [currentTenant?.country]);

  // Filters state
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'rectified'>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '7d' | '30d' | 'month'>('all');
  const [verifactuFilter, setVerifactuFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);

  // Modals state
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [viewerKind, setViewerKind] = useState<'factura' | 'recibo'>('factura');
  const [showVerifactuModal, setShowVerifactuModal] = useState<Invoice | null>(null);
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [showRectifyModal, setShowRectifyModal] = useState<Invoice | null>(null);
  const [rectifyReason, setRectifyReason] = useState('');
  const [syncConfirmTarget, setSyncConfirmTarget] = useState<'all' | Invoice | null>(null);

  // New Invoice Form state
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerNif, setNewCustomerNif] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newConcept, setNewConcept] = useState('Alquiler de Pista Pádel');
  const [newCategory, setNewCategory] = useState<Invoice['category']>('courts');
  const [newAmount, setNewAmount] = useState<number>(28.0);
  const [newPaymentMethod, setNewPaymentMethod] = useState<Invoice['paymentMethod']>('online');
  const [newStatus, setNewStatus] = useState<Invoice['status']>('paid');
  const [newType] = useState<Invoice['type']>('standard');
  const [newVenueId, setNewVenueId] = useState<string>(
    selectedVenueId && selectedVenueId !== 'all' ? selectedVenueId : realVenues[0]?.id || 'venue-san-mateo'
  );
  const [newRegisterVerifactu, setNewRegisterVerifactu] = useState(false);

  React.useEffect(() => {
    if (!isSpainClub) {
      setVerifactuFilter('all');
      setShowVerifactuModal(null);
      setSyncConfirmTarget(null);
      setNewRegisterVerifactu(false);
    }
  }, [isSpainClub]);

  React.useEffect(() => {
    if (!isAllVenues && selectedVenueId && selectedVenueId !== 'all') {
      setNewVenueId(selectedVenueId);
    } else if (realVenues[0]?.id) {
      setNewVenueId((prev) => (prev && prev !== 'all' ? prev : realVenues[0].id));
    }
  }, [isAllVenues, selectedVenueId, realVenues]);

  const todayIso = getTodayIso();
  const sevenDaysAgoIso = getRelativeIsoDate(-7);
  const thirtyDaysAgoIso = getRelativeIsoDate(-30);
  const currentMonthPrefix = todayIso.slice(0, 7);

  const venueScopedInvoices = useMemo(() => {
    const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
    return isAllVenues
      ? invoices
      : invoices.filter((inv) => (inv.venueId || defaultVenueId) === selectedVenueId);
  }, [invoices, isAllVenues, selectedVenueId, realVenues]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return venueScopedInvoices.filter((inv) => {
      // Status filter
      if (statusFilter !== 'all') {
        if (statusFilter === 'rectified' && inv.status !== 'rectified') return false;
        if (statusFilter === 'paid' && inv.status !== 'paid') return false;
        if (statusFilter === 'pending' && inv.status !== 'pending') return false;
      }
      // Date filter
      if (dateFilter !== 'all') {
        const invDay = (inv.issueDate || '').slice(0, 10);
        if (dateFilter === 'today' && invDay !== todayIso) return false;
        if (dateFilter === '7d' && invDay < sevenDaysAgoIso) return false;
        if (dateFilter === '30d' && invDay < thirtyDaysAgoIso) return false;
        if (dateFilter === 'month' && !invDay.startsWith(currentMonthPrefix)) return false;
      }
      // Channel filter
      if (channelFilter !== 'all') {
        if (channelFilter === 'online' && inv.paymentMethod !== 'online') return false;
        if (channelFilter === 'pos_terminal' && inv.paymentMethod !== 'pos_terminal') return false;
        if (channelFilter === 'cash' && inv.paymentMethod !== 'cash') return false;
        if (channelFilter === 'wallet' && inv.paymentMethod !== 'wallet') return false;
        if (channelFilter === 'bank_transfer' && inv.paymentMethod !== 'bank_transfer' && inv.paymentMethod !== 'sepa') return false;
      }
      // Verifactu filter (solo España)
      if (isSpainClub && verifactuFilter !== 'all' && inv.verifactu_status !== verifactuFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesNumber = inv.number.toLowerCase().includes(query);
        const matchesCustomer = inv.customerName.toLowerCase().includes(query);
        const matchesNif = inv.customerNif?.toLowerCase().includes(query);
        const matchesConcept = inv.concept.toLowerCase().includes(query);
        if (!matchesNumber && !matchesCustomer && !matchesNif && !matchesConcept) {
          return false;
        }
      }
      return true;
    });
  }, [venueScopedInvoices, statusFilter, dateFilter, todayIso, sevenDaysAgoIso, thirtyDaysAgoIso, currentMonthPrefix, channelFilter, verifactuFilter, searchQuery, isSpainClub]);

  // Financial KPI calculations (single source: venueScopedInvoices)
  const totalInvoiced = useMemo(() => {
    return Number(
      venueScopedInvoices
        .reduce((sum, inv) => sum + (inv.status !== 'canceled' ? inv.total : 0), 0)
        .toFixed(2)
    );
  }, [venueScopedInvoices]);

  const paidInvoices = useMemo(
    () => venueScopedInvoices.filter((inv) => inv.status === 'paid'),
    [venueScopedInvoices]
  );

  const pendingInvoices = useMemo(
    () => venueScopedInvoices.filter((inv) => inv.status === 'pending'),
    [venueScopedInvoices]
  );

  const rectifiedInvoices = useMemo(
    () => venueScopedInvoices.filter((inv) => inv.status === 'rectified'),
    [venueScopedInvoices]
  );

  const totalPaid = useMemo(() => {
    return Number(paidInvoices.reduce((sum, inv) => sum + inv.total, 0).toFixed(2));
  }, [paidInvoices]);

  const totalPending = useMemo(() => {
    return Number(pendingInvoices.reduce((sum, inv) => sum + inv.total, 0).toFixed(2));
  }, [pendingInvoices]);

  const totalRectified = useMemo(() => {
    return Number(rectifiedInvoices.reduce((sum, inv) => sum + inv.total, 0).toFixed(2));
  }, [rectifiedInvoices]);

  const totalGrossIssued = useMemo(() => {
    return Number((totalPaid + totalPending).toFixed(2));
  }, [totalPaid, totalPending]);

  const pendingVerifactuCount = useMemo(() => {
    return venueScopedInvoices.filter((inv) => inv.verifactu_status === 'pending').length;
  }, [venueScopedInvoices]);

  const syncedVerifactuCount = useMemo(() => {
    return venueScopedInvoices.filter((inv) => inv.verifactu_status === 'synced').length;
  }, [venueScopedInvoices]);

  const verifactuEligibleCount = useMemo(() => {
    return venueScopedInvoices.filter((inv) => inv.verifactu_status !== 'opt_out').length;
  }, [venueScopedInvoices]);

  // Payment channel & reconciliation breakdown (paid channels + Transferencia pendiente + Rectificativa)
  const channelBreakdown = useMemo(() => {
    const online = Number(
      paidInvoices
        .filter((i) => i.paymentMethod === 'online')
        .reduce((sum, i) => sum + i.total, 0)
        .toFixed(2)
    );
    const pos = Number(
      paidInvoices
        .filter((i) => i.paymentMethod === 'pos_terminal')
        .reduce((sum, i) => sum + i.total, 0)
        .toFixed(2)
    );
    const cash = Number(
      paidInvoices
        .filter((i) => i.paymentMethod === 'cash')
        .reduce((sum, i) => sum + i.total, 0)
        .toFixed(2)
    );
    const walletAndOther = Number(
      paidInvoices
        .filter((i) => i.paymentMethod !== 'online' && i.paymentMethod !== 'pos_terminal' && i.paymentMethod !== 'cash')
        .reduce((sum, i) => sum + i.total, 0)
        .toFixed(2)
    );
    const pendingTransfer = Number(
      pendingInvoices
        .filter((i) => i.paymentMethod === 'bank_transfer' || i.paymentMethod === 'sepa')
        .reduce((sum, i) => sum + i.total, 0)
        .toFixed(2)
    );
    const pendingTransferCount = pendingInvoices.filter(
      (i) => i.paymentMethod === 'bank_transfer' || i.paymentMethod === 'sepa'
    ).length;

    const paidDenominator = totalPaid || 1;
    return {
      online,
      onlinePercent: Math.round((online / paidDenominator) * 100),
      pos,
      posPercent: Math.round((pos / paidDenominator) * 100),
      cash,
      cashPercent: Math.round((cash / paidDenominator) * 100),
      walletAndOther,
      walletPercent: Math.round((walletAndOther / paidDenominator) * 100),
      pendingTransfer,
      pendingTransferCount,
      pendingOther: Number((totalPending - pendingTransfer).toFixed(2)),
    };
  }, [paidInvoices, pendingInvoices, totalPaid, totalPending]);

  // Handler for creating invoice
  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;

    createInvoice({
      customerName: newCustomerName,
      customerNif: newCustomerNif || (isSpainClub ? VERIFACTU_DEFAULT_COMPANY_NIF : ''),
      customerEmail: newCustomerEmail || `${newCustomerName.toLowerCase().replace(/\s+/g, '.')}@email.es`,
      concept: newConcept,
      category: newCategory,
      type: newType,
      total: Number(newAmount),
      paymentMethod: newPaymentMethod,
      status: newStatus,
      venueId: newVenueId || realVenues[0]?.id || 'venue-san-mateo',
      verifactu_status: isSpainClub && newRegisterVerifactu ? 'pending' : 'opt_out',
    });

    setShowNewInvoiceModal(false);
    setNewCustomerName('');
    setNewCustomerNif('');
    setNewCustomerEmail('');
    setNewAmount(28.0);
    setNewRegisterVerifactu(false);
  };

  // Handler for rectifying invoice
  const handleRectifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    createRectificativeInvoice(selectedInvoice.id, rectifyReason || 'Anulación por rectificación contable');
    setShowRectifyModal(null);
    setSelectedInvoice(null);
    setRectifyReason('');
  };

  const openInvoiceViewer = (inv: Invoice, kind: 'factura' | 'recibo' = 'factura') => {
    setViewerKind(kind);
    setSelectedInvoice(inv);
  };

  const selectedInvoiceDoc = useMemo<AdminDocumentPayload | null>(() => {
    if (!selectedInvoice) return null;
    const methodLabel =
      selectedInvoice.paymentMethod === 'online'
        ? 'Online (Stripe)'
        : selectedInvoice.paymentMethod === 'pos_terminal'
        ? 'TPV Datáfono'
        : selectedInvoice.paymentMethod === 'cash'
        ? 'Efectivo'
        : selectedInvoice.paymentMethod === 'wallet'
        ? 'Monedero socio'
        : 'Transferencia / SEPA';

    const statusLabel =
      viewerKind === 'recibo'
        ? 'Recibo emitido'
        : selectedInvoice.status === 'paid'
        ? 'Cobrada'
        : selectedInvoice.status === 'pending'
        ? 'Pendiente de cobro'
        : 'Rectificativa';

    const statusTone: AdminDocumentPayload['statusTone'] =
      selectedInvoice.status === 'paid'
        ? 'paid'
        : selectedInvoice.status === 'pending'
        ? 'pending'
        : 'neutral';

    return {
      kind: viewerKind as AdminDocumentKind,
      id: selectedInvoice.id,
      number: viewerKind === 'recibo' ? `REC-${selectedInvoice.number}` : selectedInvoice.number,
      title: viewerKind === 'recibo' ? `Recibo de pago · ${selectedInvoice.concept}` : selectedInvoice.concept,
      subtitle: `${currentTenant.name} · ${
        selectedInvoice.type === 'rectificative' ? 'Documento rectificativo' : 'Facturación oficial'
      }`,
      issueDate: formatDateDdMmYyyy(selectedInvoice.issueDate),
      statusLabel,
      statusTone,
      paymentMethodLabel: methodLabel,
      issuer: {
        label: 'Emisor',
        name: currentTenant.name,
        taxId: `${isSpainClub ? 'CIF' : 'ID fiscal'}: ${currentTenant.taxId || VERIFACTU_EMITTER_NIF}`,
        address: currentTenant.address,
        email: currentTenant.contactEmail,
      },
      recipient: {
        label: 'Cliente / Receptor',
        name: selectedInvoice.customerName,
        taxId: selectedInvoice.customerNif
          ? `${isSpainClub ? 'NIF/CIF' : 'ID fiscal'}: ${selectedInvoice.customerNif}`
          : undefined,
        address: selectedInvoice.customerAddress || 'Cliente registrado en club',
        email: selectedInvoice.customerEmail,
      },
      items: selectedInvoice.items.map((item) => ({
        id: item.id,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxPercent: item.taxPercent,
        total: item.total,
      })),
      subtotal: selectedInvoice.subtotal,
      taxLabel: 'Cuota IVA',
      taxAmount: selectedInvoice.taxAmount,
      total: selectedInvoice.total,
      notes:
        isSpainClub || !selectedInvoice.notes || !/veri\*?factu|aeat/i.test(selectedInvoice.notes)
          ? selectedInvoice.notes
          : undefined,
      verifactu:
        isSpainClub && selectedInvoice.verifactu_status !== 'opt_out'
          ? {
              enabled: true,
              synced: selectedInvoice.verifactu_status === 'synced',
              hash: selectedInvoice.verifactu_hash,
              syncedAt: selectedInvoice.verifactu_synced_at,
            }
          : undefined,
      shareRecipientHint: selectedInvoice.customerEmail || selectedInvoice.customerName,
    };
  }, [
    selectedInvoice,
    viewerKind,
    currentTenant.name,
    currentTenant.taxId,
    currentTenant.address,
    currentTenant.contactEmail,
    isSpainClub,
  ]);

  const handleConfirmFiscalSync = () => {
    if (!syncConfirmTarget) return;
    if (syncConfirmTarget === 'all') {
      syncAllVerifactu();
    } else {
      syncInvoiceVerifactu(syncConfirmTarget.id);
      if (selectedInvoice && selectedInvoice.id === syncConfirmTarget.id) {
        setSelectedInvoice({ ...selectedInvoice, verifactu_status: 'synced' });
      }
    }
    setSyncConfirmTarget(null);
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
      {/* ======================================================================
          1. CABECERA LIMPIA Y SIMÉTRICA CON SELECTOR DE SEDE UNIFICADO
          ====================================================================== */}
      <AdminSectionHeader
        title="Facturación"
        allowAllVenues={true}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setNewRegisterVerifactu(false);
              setShowNewInvoiceModal(true);
            }}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Emitir factura"
            aria-label="Emitir factura"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      {/* Estado y sincronización fiscal Veri*factu / AEAT (solo clubes en España) */}
      {isSpainClub && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:px-5 sm:py-3.5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0 flex-1">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] inline-flex items-center gap-1.5 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400" />
                <span>Veri*factu · AEAT</span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                {pendingVerifactuCount > 0
                  ? `${pendingVerifactuCount} ${pendingVerifactuCount === 1 ? 'registro pendiente' : 'registros pendientes'} de envío`
                  : 'Todos los registros verificados con huella SHA-256'}
              </span>
            </div>

            {pendingVerifactuCount > 0 ? (
              <button
                type="button"
                onClick={() => setSyncConfirmTarget('all')}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs shadow-2xs transition flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                title="Sincronizar facturas pendientes con la Agencia Tributaria"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D] shrink-0" />
                <span>Sincronizar ({pendingVerifactuCount})</span>
              </button>
            ) : (
              <div className="px-3.5 py-1.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/45 text-[#0B1A2D] dark:text-[#B7F229] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                <span>AEAT al día</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ======================================================================
          2. KPIS FINANCIEROS (STRIP UNIFICADO SIN CAJAS)
          ====================================================================== */}
      <AdminKPIStrip
        items={[
          {
            label: 'Total facturado',
            value: formatEuro(totalInvoiced),
            hint: `${formatQuantity(venueScopedInvoices.length, 'registro', 'registros')} · Bruto ${formatEuro(totalGrossIssued)}`,
            icon: Receipt,
          },
          {
            label: 'Cobrado',
            value: formatEuro(totalPaid),
            hint: `${paidInvoices.length} de ${paidInvoices.length + pendingInvoices.length} emitidas (${Math.round((totalPaid / (totalGrossIssued || 1)) * 100)}%)`,
            icon: CheckCircle2,
            accent: true,
          },
          {
            label: 'Pendiente',
            value: formatEuro(totalPending),
            hint:
              channelBreakdown.pendingTransferCount > 0
                ? `${pendingInvoices.length} · Transferencia (${formatEuro(channelBreakdown.pendingTransfer)})`
                : totalPending > 0
                ? `${pendingInvoices.length} por liquidar`
                : 'Sin pendientes',
            icon: Clock,
          },
          isSpainClub
            ? {
                label: 'Veri*factu AEAT',
                value: `${syncedVerifactuCount} / ${verifactuEligibleCount}`,
                hint:
                  rectifiedInvoices.length > 0
                    ? `Rectif. ${formatEuro(totalRectified)}`
                    : 'Huella SHA-256',
                icon: ShieldCheck,
              }
            : {
                label: 'Rectificativas',
                value: formatEuro(totalRectified),
                hint: formatQuantity(rectifiedInvoices.length, 'abono', 'abonos'),
                icon: RotateCcw,
              },
        ]}
      />

      {/* ======================================================================
          3. DESGLOSE POR CANAL DE COBRO (COMPACTO Y CUADRADO CON LIBRO ÚNICO)
          ====================================================================== */}
      <div className="p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1A314D]">
          <div className="flex items-center gap-2 min-w-0">
            <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
              Desglose por Canal de Cobro
            </h2>
          </div>

          {isSpainClub && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Auto-envío Veri*factu:</span>{' '}
              <button
                type="button"
                onClick={() => setAutoSyncEnabled(!autoSyncEnabled)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer border ${
                  autoSyncEnabled
                    ? 'bg-[#B7F229]/22 text-[#0B1A2D] border-[#B7F229]/50 dark:bg-[#B7F229]/15 dark:text-[#B7F229] dark:border-[#B7F229]/40'
                    : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#071220] dark:text-slate-400 dark:border-[#1A314D]'
                }`}
              >
                {autoSyncEnabled ? 'Auto-envío activo' : 'Por lotes'}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4 text-xs">
          {/* Canal Online */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-600 dark:text-slate-300 truncate flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Online (Stripe)</span>
              </span>
              <span className="tabular-nums font-bold text-slate-500 dark:text-slate-400 shrink-0">
                {channelBreakdown.onlinePercent}%
              </span>
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuro(channelBreakdown.online)}
            </div>
            <div className="w-full bg-slate-100 dark:bg-[#071220] h-1 rounded-full overflow-hidden">
              <div
                className="bg-[#0B1A2D] dark:bg-[#B7F229] h-full rounded-full transition-all duration-300"
                style={{ width: `${channelBreakdown.onlinePercent}%` }}
              />
            </div>
          </div>

          {/* Canal TPV / Datáfono */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-600 dark:text-slate-300 truncate flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">TPV / Datáfono</span>
              </span>
              <span className="tabular-nums font-bold text-slate-500 dark:text-slate-400 shrink-0">
                {channelBreakdown.posPercent}%
              </span>
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuro(channelBreakdown.pos)}
            </div>
            <div className="w-full bg-slate-100 dark:bg-[#071220] h-1 rounded-full overflow-hidden">
              <div
                className="bg-[#B7F229] h-full rounded-full transition-all duration-300"
                style={{ width: `${channelBreakdown.posPercent}%` }}
              />
            </div>
          </div>

          {/* Canal Efectivo */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-600 dark:text-slate-300 truncate flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Efectivo / Caja</span>
              </span>
              <span className="tabular-nums font-bold text-slate-500 dark:text-slate-400 shrink-0">
                {channelBreakdown.cashPercent}%
              </span>
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuro(channelBreakdown.cash)}
            </div>
            <div className="w-full bg-slate-100 dark:bg-[#071220] h-1 rounded-full overflow-hidden">
              <div
                className="bg-[#64748B] dark:bg-slate-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${channelBreakdown.cashPercent}%` }}
              />
            </div>
          </div>

          {/* Canal Monedero */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-600 dark:text-slate-300 truncate flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Monedero socio</span>
              </span>
              <span className="tabular-nums font-bold text-slate-500 dark:text-slate-400 shrink-0">
                {channelBreakdown.walletPercent}%
              </span>
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEuro(channelBreakdown.walletAndOther)}
            </div>
            <div className="w-full bg-slate-100 dark:bg-[#071220] h-1 rounded-full overflow-hidden">
              <div
                className="bg-[#8B5CF6] h-full rounded-full transition-all duration-300"
                style={{ width: `${channelBreakdown.walletPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cuadre con Transferencia pendiente y Rectificativa */}
        <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Landmark className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
              <span className="font-semibold">Transferencia pendiente:</span>{' '}
              <strong className="tabular-nums text-[#0B1A2D] dark:text-white">
                {formatEuro(channelBreakdown.pendingTransfer)}
              </strong>
              {channelBreakdown.pendingOther > 0 && (
                <>
                  {' '}
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                    (+ {formatEuro(channelBreakdown.pendingOther)} otros)
                  </span>
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <RotateCcw className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              <span className="font-semibold">Rectificativa:</span>{' '}
              <strong className={`tabular-nums ${totalRectified < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#0B1A2D] dark:text-white'}`}>
                {formatEuro(totalRectified)}
              </strong>
            </span>
          </div>

          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums font-medium">
            {formatEuro(totalPaid)} cobrado + {formatEuro(totalPending)} pendiente{' '}
            {totalRectified < 0 ? `− ${formatEuro(Math.abs(totalRectified))}` : `+ ${formatEuro(totalRectified)}`} rectif. ={' '}
            <strong className="text-[#0B1A2D] dark:text-white">{formatEuro(totalInvoiced)}</strong>
          </div>
        </div>
      </div>

      {/* ======================================================================
          4. BUSCADOR Y FILTROS COMPACTOS (STICKY HEADER)
          ====================================================================== */}
      <div className="sticky top-14 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 bg-slate-50/90 dark:bg-[#0B1A2D]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-white/10 transition-colors">
        <div className="space-y-2.5">
          {/* Fila 1: Buscador + Selectores compactos de Canal y Veri*factu */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={isSpainClub ? 'Buscar por número, cliente o NIF' : 'Buscar por número, cliente o ID fiscal'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
                aria-label="Filtrar por fecha"
                className="w-full sm:w-auto min-h-[44px] text-xs bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] px-3 py-2 font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
              >
                <option value="all">Fecha: Todas</option>
                <option value="today">Hoy</option>
                <option value="7d">Últimos 7 días</option>
                <option value="30d">Últimos 30 días</option>
                <option value="month">Este mes</option>
              </select>

              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                aria-label="Filtrar por canal de cobro"
                className="w-full sm:w-auto min-h-[44px] text-xs bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] px-3 py-2 font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
              >
                <option value="all">Canal: Todos</option>
                <option value="online">Online (Stripe)</option>
                <option value="pos_terminal">TPV Datáfono</option>
                <option value="cash">Efectivo</option>
                <option value="wallet">Monedero</option>
                <option value="bank_transfer">Transferencia</option>
              </select>

              {isSpainClub && (
                <select
                  value={verifactuFilter}
                  onChange={(e) => setVerifactuFilter(e.target.value)}
                  aria-label="Filtrar por estado Veri*factu"
                  className="col-span-2 sm:col-span-1 w-full sm:w-auto min-h-[44px] text-xs bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] px-3 py-2 font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
                >
                  <option value="all">Veri*factu: Todos</option>
                  <option value="synced">Sincronizado AEAT</option>
                  <option value="pending">Pendiente envío</option>
                  <option value="opt_out">Sin Veri*factu</option>
                </select>
              )}
            </div>
          </div>

          {/* Fila 2: Sub-tabs compactos de Estado */}
          <AdminHorizontalScroll
            fadeSurface="page"
            bleedOnMobile
            activeKey={statusFilter}
            trackClassName="flex items-center gap-2"
          >
            {[
              { id: 'all', label: 'Todas', count: venueScopedInvoices.length },
              { id: 'paid', label: 'Cobradas', count: venueScopedInvoices.filter((i) => i.status === 'paid').length },
              { id: 'pending', label: 'Pendientes', count: venueScopedInvoices.filter((i) => i.status === 'pending').length },
              { id: 'rectified', label: 'Rectificativas', count: venueScopedInvoices.filter((i) => i.status === 'rectified').length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
                className={`${ADMIN_CHIP_BASE} ${
                  statusFilter === tab.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                <span>{tab.label} ({tab.count})</span>
              </button>
            ))}
          </AdminHorizontalScroll>
        </div>
      </div>

      {/* ======================================================================
          5. LISTADO DE FACTURAS: TARJETAS EN MÓVIL + TABLA EN ESCRITORIO
          ====================================================================== */}
      <div className="bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-[22px] overflow-hidden shadow-2xs mb-8">
        {/* Vista Móvil (< md): Tarjetas sin scroll horizontal */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
          {filteredInvoices.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-400 text-xs">
              No se han encontrado facturas que coincidan con los filtros aplicados.
            </div>
          ) : (
            filteredInvoices.map((inv) => {
              const isPaid = inv.status === 'paid';
              const isPending = inv.status === 'pending';
              const isRectified = inv.status === 'rectified';
              const isSynced = inv.verifactu_status === 'synced';
              const channelLabel =
                inv.paymentMethod === 'online'
                  ? 'Online'
                  : inv.paymentMethod === 'pos_terminal'
                  ? 'TPV'
                  : inv.paymentMethod === 'cash'
                  ? 'Efectivo'
                  : inv.paymentMethod === 'wallet'
                  ? 'Monedero'
                  : 'Transferencia';

              return (
                <div key={inv.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white inline-flex items-center gap-1">
                          <Receipt className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                          <span>{inv.number}</span>
                        </span>
                        <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {formatDateDdMmYyyy(inv.issueDate)}
                        </span>
                        {isMultiVenueActive && isAllVenues && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span>{getInvoiceVenueLabel(inv)}</span>
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-sm text-[#0B1A2D] dark:text-white truncate">
                        {inv.customerName}
                      </div>
                      {inv.customerNif && (
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {isSpainClub ? 'NIF' : 'ID'}: {inv.customerNif}
                        </div>
                      )}
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <div
                        className={`text-base font-extrabold tabular-nums ${
                          inv.total < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#0B1A2D] dark:text-white'
                        }`}
                      >
                        {formatEuro(inv.total)}
                      </div>
                      <div>
                        {isPaid && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229] border border-[#B7F229]/50">
                            <Check className="w-2.5 h-2.5" />
                            <span>Cobrada</span>
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/12 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30">
                            <Clock className="w-2.5 h-2.5 text-[#8B5CF6]" />
                            <span>Pendiente</span>
                          </span>
                        )}
                        {isRectified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-[#071220] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]">
                            <RotateCcw className="w-2.5 h-2.5" />
                            <span>Rectificativa</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-2xl px-3 py-2">
                    <span className="truncate font-medium flex-1 min-w-0">{inv.concept}</span>
                    <span className="font-bold text-slate-500 dark:text-slate-400 shrink-0">{channelLabel}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    {isSpainClub ? (
                      isSynced ? (
                        <button
                          type="button"
                          onClick={() => setShowVerifactuModal(inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
                        >
                          <ShieldCheck className="w-3 h-3 text-[#64748B] dark:text-slate-400" />
                          <span>Veri*factu OK</span>
                        </button>
                      ) : inv.verifactu_status === 'opt_out' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border border-[#E5E7EB] dark:border-[#1A314D]">
                          <span>Sin Veri*factu</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSyncConfirmTarget(inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
                        >
                          <Clock className="w-3 h-3 text-[#64748B] dark:text-slate-400" />
                          <span>Enviar Veri*factu</span>
                        </button>
                      )
                    ) : (
                      <span />
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openInvoiceViewer(inv, 'factura')}
                        className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver factura</span>
                      </button>

                      {isPaid && (
                        <button
                          type="button"
                          onClick={() => openInvoiceViewer(inv, 'recibo')}
                          className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                          <span>Recibo</span>
                        </button>
                      )}

                      {isPending && (
                        <button
                          type="button"
                          onClick={() => markInvoicePaid(inv.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold text-[11px] cursor-pointer"
                        >
                          Cobrar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Vista Escritorio (>= md): Tabla completa */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#071220] border-b border-slate-200/80 dark:border-[#1A314D] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
                <th className="py-3 px-2.5 sm:px-3 whitespace-nowrap">Nº Factura</th>
                <th className="py-3 px-2.5 sm:px-3 whitespace-nowrap">Fecha</th>
                <th className="py-3 px-2.5 sm:px-3 whitespace-nowrap">{isSpainClub ? 'Cliente / NIF' : 'Cliente / ID fiscal'}</th>
                <th className="py-3 px-2.5 sm:px-3 whitespace-nowrap">Concepto</th>
                <th className="py-3 px-2.5 sm:px-3 whitespace-nowrap">Canal</th>
                <th className="py-3 px-2.5 sm:px-3 text-right whitespace-nowrap">Importe</th>
                <th className="py-3 px-2.5 sm:px-3 text-center whitespace-nowrap">Estado</th>
                {isSpainClub && (
                  <th className="py-3 px-2.5 sm:px-3 text-center whitespace-nowrap">Veri*factu</th>
                )}
                <th className="py-3 px-3 text-right whitespace-nowrap sticky right-0 z-10 bg-slate-50 dark:bg-[#071220] border-l border-slate-200/80 dark:border-[#1A314D]">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D] font-medium">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={isSpainClub ? 9 : 8} className="py-10 text-center text-slate-400 text-xs">
                    No se han encontrado facturas que coincidan con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const isPaid = inv.status === 'paid';
                  const isPending = inv.status === 'pending';
                  const isRectified = inv.status === 'rectified';
                  const isSynced = inv.verifactu_status === 'synced';

                  return (
                    <tr
                      key={inv.id}
                      className="group hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      {/* Nº Factura */}
                      <td className="py-3 px-2.5 sm:px-3 tabular-nums font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Receipt className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{inv.number}</span>
                        </div>
                      </td>

                      {/* Fecha */}
                      <td className="py-3 px-2.5 sm:px-3 tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDateDdMmYyyy(inv.issueDate)}
                      </td>

                      {/* Cliente */}
                      <td className="py-3 px-2.5 sm:px-3 min-w-[130px] max-w-[180px]">
                        <div
                          className="font-bold text-[#0B1A2D] dark:text-white line-clamp-2 break-words"
                          title={inv.customerName}
                        >
                          {inv.customerName}
                        </div>
                        {inv.customerNif && (
                          <div className="text-[10px] text-slate-400 tabular-nums">
                            {isSpainClub ? 'NIF' : 'ID'}: {inv.customerNif}
                          </div>
                        )}
                      </td>

                      {/* Concepto */}
                      <td className="py-3 px-2.5 sm:px-3 min-w-[150px] max-w-[200px]">
                        <div className="line-clamp-2 break-words text-slate-700 dark:text-slate-300" title={inv.concept}>
                          {inv.concept}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                            {inv.category === 'courts'
                              ? 'Pistas'
                              : inv.category === 'academy'
                              ? 'Escuela'
                              : inv.category === 'tournaments'
                              ? 'Torneo'
                              : inv.category === 'shop'
                              ? 'Tienda'
                              : inv.category === 'pos'
                              ? 'Cafetería'
                              : 'General'}
                          </span>
                          {isMultiVenueActive && isAllVenues && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                              <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                              <span>{getInvoiceVenueLabel(inv)}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Canal de Cobro */}
                      <td className="py-3 px-2.5 sm:px-3 whitespace-nowrap">
                        {inv.paymentMethod === 'online' ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <Globe className="w-3.5 h-3.5 text-slate-400" />
                            <span>Online</span>
                          </span>
                        ) : inv.paymentMethod === 'pos_terminal' ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                            <span>TPV</span>
                          </span>
                        ) : inv.paymentMethod === 'cash' ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <Coins className="w-3.5 h-3.5 text-slate-400" />
                            <span>Efectivo</span>
                          </span>
                        ) : inv.paymentMethod === 'wallet' ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <Wallet className="w-3.5 h-3.5 text-slate-400" />
                            <span>Monedero</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <Landmark className="w-3.5 h-3.5 text-slate-400" />
                            <span>Transferencia</span>
                          </span>
                        )}
                      </td>

                      {/* Importe Total */}
                      <td className="py-3 px-2.5 sm:px-3 text-right tabular-nums font-bold whitespace-nowrap">
                        <span className={inv.total < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#0B1A2D] dark:text-white'}>
                          {formatEuro(inv.total)}
                        </span>
                      </td>

                      {/* Estado Cobro (Píldora Estandarizada) */}
                      <td className="py-3 px-2.5 sm:px-3 text-center whitespace-nowrap">
                        {isPaid && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229] border border-[#B7F229]/50">
                            <Check className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span>Cobrada</span>
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#8B5CF6]/12 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border border-[#8B5CF6]/30">
                            <Clock className="w-3 h-3 text-[#8B5CF6]" />
                            <span>Pendiente</span>
                          </span>
                        )}
                        {isRectified && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 dark:bg-[#071220] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]">
                            <RotateCcw className="w-3 h-3" />
                            <span>Rectificativa</span>
                          </span>
                        )}
                      </td>

                      {/* Estado Veri*factu (Solo España) */}
                      {isSpainClub && (
                        <td className="py-3 px-2.5 sm:px-3 text-center whitespace-nowrap">
                          {isSynced ? (
                            <button
                              type="button"
                              onClick={() => setShowVerifactuModal(inv)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-200/70 dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer"
                              title="Ver detalles de verificación tributaria Veri*factu"
                            >
                              <ShieldCheck className="w-3 h-3 text-[#64748B] dark:text-slate-400" />
                              <span>Sincronizada</span>
                            </button>
                          ) : inv.verifactu_status === 'opt_out' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border border-[#E5E7EB] dark:border-[#1A314D]">
                              <span>No registrada</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSyncConfirmTarget(inv)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-200/70 dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer"
                              title="Sincronizar ahora con la AEAT"
                            >
                              <Clock className="w-3 h-3 text-[#64748B] dark:text-slate-400" />
                              <span>Pendiente</span>
                            </button>
                          )}
                        </td>
                      )}

                      {/* Acciones Compactas y Precisas */}
                      <td className="py-2.5 px-2.5 sm:px-3 text-right whitespace-nowrap sticky right-0 z-10 bg-white dark:bg-[#0E2239] group-hover:bg-slate-50 dark:group-hover:bg-[#132A45] border-l border-slate-200/80 dark:border-[#1A314D] transition-colors">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => openInvoiceViewer(inv, 'factura')}
                            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                            title="Abrir en visor de factura"
                            aria-label="Abrir en visor de factura"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {isPaid && (
                            <button
                              type="button"
                              onClick={() => openInvoiceViewer(inv, 'recibo')}
                              className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                              title="Ver recibo de cobro"
                              aria-label="Ver recibo de cobro"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => openInvoiceViewer(inv, 'factura')}
                            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                            title="Descargar desde visor"
                            aria-label="Descargar desde visor"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openInvoiceViewer(inv, 'factura')}
                            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                            title="Compartir desde visor"
                            aria-label="Compartir desde visor"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>

                          {isPending && (
                            <button
                              type="button"
                              onClick={() => markInvoicePaid(inv.id)}
                              className="ml-1 min-h-[34px] px-3 py-1 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-[10px] transition cursor-pointer"
                              title="Marcar como pagada"
                            >
                              Cobrar
                            </button>
                          )}

                          {isPaid && inv.type !== 'rectificative' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setShowRectifyModal(inv);
                              }}
                              className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                              title="Emitir Factura Rectificativa (Abono)"
                              aria-label="Emitir Factura Rectificativa"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          VISOR INTERNO: FACTURA / RECIBO CON DESCARGA Y ENVÍO CONFIRMADOS
          ========================================================================= */}
      <AdminDocumentViewer
        isOpen={Boolean(selectedInvoice && !showRectifyModal)}
        onClose={() => setSelectedInvoice(null)}
        documentData={selectedInvoiceDoc}
        onOpenVerifactuQr={
          isSpainClub && selectedInvoice && selectedInvoice.verifactu_status === 'synced'
            ? () => setShowVerifactuModal(selectedInvoice)
            : undefined
        }
        onSyncVerifactu={
          isSpainClub && selectedInvoice && selectedInvoice.verifactu_status === 'pending'
            ? () => setSyncConfirmTarget(selectedInvoice)
            : undefined
        }
        extraFooterSlot={
          selectedInvoice && selectedInvoice.status === 'paid' ? (
            <button
              type="button"
              onClick={() => setViewerKind((prev) => (prev === 'factura' ? 'recibo' : 'factura'))}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{viewerKind === 'factura' ? 'Ver recibo' : 'Ver factura'}</span>
            </button>
          ) : undefined
        }
      />

      {/* =========================================================================
          SHEET: CÓDIGO QR Y HUELLA CRIPTOGRÁFICA VERI*FACTU (AEAT)
          ========================================================================= */}
      <AdminTaskSheet
        isOpen={Boolean(isSpainClub && showVerifactuModal)}
        onClose={() => setShowVerifactuModal(null)}
        title="Verificación QR · Veri*factu"
        subtitle={showVerifactuModal ? `Factura ${showVerifactuModal.number} · Homologación RD 1007/2023` : undefined}
        maxWidthClass="sm:max-w-md"
        zIndexClass="z-[135]"
        shouldRestoreScrollOnClose={() => !selectedInvoice}
        footer={
          <button
            type="button"
            onClick={() => setShowVerifactuModal(null)}
            className="w-full min-h-[46px] py-2.5 px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer"
          >
            Entendido
          </button>
        }
      >
        {showVerifactuModal && (() => {
          const emitterNif = currentTenant.taxId || VERIFACTU_EMITTER_NIF;
          const modalHash =
            showVerifactuModal.verifactu_hash ||
            buildVerifactuHash(showVerifactuModal, emitterNif);
          const storedQr = showVerifactuModal.verifactu_qr_data;
          const modalQrData =
            storedQr && storedQr.includes(`nif=${encodeURIComponent(emitterNif)}`)
              ? storedQr
              : buildVerifactuQrUrl(showVerifactuModal, emitterNif, modalHash);

          return (
            <div className="space-y-4 text-center">
              <div className="inline-flex flex-col items-center p-4 bg-white rounded-2xl border border-[#E5E7EB] shadow-2xs mx-auto">
                <VerifactuQrCode value={modalQrData} size={184} />
                <div className="mt-2.5 text-center space-y-0.5">
                  <div className="text-[10px] font-mono font-bold tracking-wider text-[#0B1A2D]">
                    QR Veri*factu · AEAT
                  </div>
                  <div className="text-[10px] text-[#64748B] font-medium tabular-nums">
                    {emitterNif} · {showVerifactuModal.number} · {formatEuro(showVerifactuModal.total)}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] text-left text-xs font-mono space-y-1.5 border border-[#E5E7EB] dark:border-[#1A314D]">
                <div className="text-[10px] text-[#64748B] uppercase font-bold">Huella Hash SHA-256 (Encadenamiento):</div>
                <div className="text-[10px] text-[#0B1A2D] dark:text-[#B7F229] break-all">
                  {modalHash}
                </div>
                <div className="text-[10px] text-[#64748B] uppercase font-bold pt-1">Contenido QR Tributario:</div>
                <div className="text-[10px] text-[#0B1A2D] dark:text-slate-200 break-all">
                  {modalQrData}
                </div>
                <div className="text-[10px] text-[#64748B] pt-1 font-sans tabular-nums">
                  Sincronizado:{' '}
                  <strong>
                    {showVerifactuModal.verifactu_synced_at
                      ? formatDateTimeDdMmYyyy24h(showVerifactuModal.verifactu_synced_at)
                      : 'Reciente'}
                  </strong>
                </div>
              </div>

              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                Cualquier cliente o inspector puede escanear este código QR con la cámara de su móvil para comprobar en la sede electrónica de la Agencia Tributaria que la factura fue emitida y remitida sin alteraciones.
              </p>
            </div>
          );
        })()}
      </AdminTaskSheet>

      {/* =========================================================================
          SHEET: EMISIÓN DE FACTURA RECTIFICATIVA
          ========================================================================= */}
      <AdminTaskSheet
        isOpen={Boolean(showRectifyModal)}
        onClose={() => setShowRectifyModal(null)}
        title="Emitir factura rectificativa"
        subtitle={showRectifyModal ? `Factura ${showRectifyModal.number} · ${formatEuro(showRectifyModal.total)}` : undefined}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRectifyModal(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold text-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="rectify-invoice-form"
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-2xs transition cursor-pointer"
            >
              Emitir Factura Rectificativa
            </button>
          </div>
        }
      >
        {showRectifyModal && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-[16px] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-300 leading-relaxed">
              Estás a punto de emitir una factura de abono rectificativa para anular o corregir la factura{' '}
              <strong>{showRectifyModal.number}</strong> (Importe: {formatEuro(showRectifyModal.total)}). Se emitirá una nueva serie con signo negativo{isSpainClub ? ' y reporte Veri*factu' : ''}.
            </div>

            <form id="rectify-invoice-form" onSubmit={handleRectifySubmit} className="space-y-4">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Motivo de la Rectificación (Exigido por normativa)
                </label>
                <textarea
                  required
                  rows={3}
                  value={rectifyReason}
                  onChange={(e) => setRectifyReason(e.target.value)}
                  placeholder="Ej: Anulación de reserva por inclemencias meteorológicas / Error en tarifa aplicada"
                  className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
                />
              </div>
            </form>
          </div>
        )}
      </AdminTaskSheet>

      {/* =========================================================================
          SHEET: EMISIÓN RÁPIDA DE NUEVA FACTURA
          ========================================================================= */}
      <AdminFormSheet
        isOpen={showNewInvoiceModal}
        onClose={() => {
          setShowNewInvoiceModal(false);
          setNewRegisterVerifactu(false);
        }}
        title="Emitir factura"
        eyebrow="Facturación"
        formId="new-invoice-form"
        summaryLeft={newConcept.trim() || 'Factura manual'}
        summaryRight={formatEuro(Number(newAmount) || 0)}
        submitLabel="Emitir factura"
        maxWidthClass="sm:max-w-xl"
      >
        <form id="new-invoice-form" onSubmit={handleCreateInvoiceSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nombre o Razón Social Cliente *
              </label>
              <input
                type="text"
                required
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                placeholder="Ej. Carlos Méndez"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {isSpainClub ? 'NIF / CIF Receptor' : 'ID Fiscal Receptor'}
              </label>
              <input
                type="text"
                value={newCustomerNif}
                onChange={(e) => setNewCustomerNif(e.target.value)}
                placeholder="Ej. 32849102L"
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Concepto Principal *
              </label>
              <input
                type="text"
                required
                value={newConcept}
                onChange={(e) => setNewConcept(e.target.value)}
                placeholder="Ej. Alquiler Pista 1 Panorámica"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Categoría
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Invoice['category'])}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="courts">Alquiler de Pistas</option>
                <option value="academy">Escuela & Clases</option>
                <option value="tournaments">Competición / Torneo</option>
                <option value="shop">Tienda Deportiva</option>
                <option value="pos">Cafetería & Bar</option>
                <option value="membership">Cuota de Socio</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Importe Total (€ con IVA) *
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={newAmount}
                onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Canal de Cobro
              </label>
              <select
                value={newPaymentMethod}
                onChange={(e) => setNewPaymentMethod(e.target.value as Invoice['paymentMethod'])}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="online">Online (Pasarela Stripe)</option>
                <option value="pos_terminal">TPV Datáfono</option>
                <option value="cash">Efectivo Mostrador</option>
                <option value="wallet">Saldo Monedero</option>
                <option value="bank_transfer">Transferencia Bancaria</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Estado
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as Invoice['status'])}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="paid">Cobrada / Pagada</option>
                <option value="pending">Pendiente de Cobro</option>
              </select>
            </div>
          </div>

          {isMultiVenueActive && realVenues.length > 0 && (
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Sede de emisión
              </label>
              <select
                value={newVenueId}
                onChange={(e) => setNewVenueId(e.target.value)}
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

          {isSpainClub && (
            <div className="space-y-2.5">
              <label className="flex items-start gap-3 p-3.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer transition hover:border-[#0B1A2D]/30 dark:hover:border-[#B7F229]/40">
                <input
                  type="checkbox"
                  checked={newRegisterVerifactu}
                  onChange={(e) => setNewRegisterVerifactu(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#64748B] accent-[#0B1A2D] dark:accent-[#B7F229] shrink-0 cursor-pointer"
                />
                <div className="min-w-0 space-y-0.5">
                  <span className="block text-xs font-bold text-[#0B1A2D] dark:text-white">
                    Registrar en Veri*factu (AEAT)
                  </span>
                  <span className={`${ADMIN_FORM_HELPER_CLASS} block`}>
                    Opcional. Desmarcado por defecto: puedes emitir la factura sin enviarla a Veri*factu.
                  </span>
                </div>
              </label>

              {newRegisterVerifactu && (
                <div className="p-3.5 rounded-[16px] bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/18 border border-[#8B5CF6]/35 text-xs text-[#0B1A2D] dark:text-slate-100 flex items-start gap-2.5 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                  <span>
                    La factura quedará bloqueada al registrarse en Veri*factu y no podrá editarse ni eliminarse. Cualquier corrección posterior deberá realizarse mediante factura rectificativa.
                  </span>
                </div>
              )}
            </div>
          )}
        </form>
      </AdminFormSheet>

      {/* =========================================================================
          MODAL CRÍTICO DE CONFIRMACIÓN: SINCRONIZACIÓN FISCAL AEAT (VERI*FACTU)
          ========================================================================= */}
      <AdminConfirmModal
        isOpen={Boolean(isSpainClub && syncConfirmTarget)}
        onClose={() => setSyncConfirmTarget(null)}
        onConfirm={handleConfirmFiscalSync}
        title="Confirmación de sincronización fiscal"
        description="Estás a punto de enviar los registros de facturación a la Agencia Tributaria (AEAT) mediante huella SHA-256. Esta acción es irreversible una vez procesada."
        confirmLabel="Confirmar y Enviar a AEAT"
        tone="primary"
        detailContent={
          syncConfirmTarget ? (
            <div className="font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
              {syncConfirmTarget === 'all'
                ? `Alcance: Lote de ${pendingVerifactuCount} ${pendingVerifactuCount === 1 ? 'factura pendiente' : 'facturas pendientes'}`
                : `Factura seleccionada: ${syncConfirmTarget.number} · ${formatEuro(syncConfirmTarget.total)}`}
            </div>
          ) : undefined
        }
      />
    </div>
  );
};
