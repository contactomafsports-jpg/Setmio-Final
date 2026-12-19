import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  QrCode,
  Receipt,
  Share2,
  Shield,
  ShieldCheck,
  Trophy,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminT, formatAdminCurrency, formatAdminNumber } from '../../lib/adminI18n';
import { localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import { VERIFACTU_EMITTER_NIF } from '../../lib/verifactu';
import { getCountryFiscalProfile } from '../../lib/countryFiscal';

export type AdminDocumentKind = 'factura' | 'recibo' | 'ticket' | 'acta' | 'movimientos';

export interface AdminDocParty {
  label: string;
  name: string;
  taxId?: string;
  address?: string;
  email?: string;
  phone?: string;
}

export interface AdminDocLineItem {
  id?: string;
  description: string;
  subtitle?: string;
  quantity?: number;
  unitPrice?: number;
  taxPercent?: number;
  total: number;
  badge?: string;
  statusTone?: 'paid' | 'pending' | 'neutral' | 'danger';
  date?: string;
}

export interface AdminDocActaMatch {
  tournamentTitle: string;
  category: string;
  round: string;
  courtName: string;
  scheduledTime: string;
  status: 'live' | 'completed' | 'scheduled';
  team1: string;
  team2: string;
  seed1?: string;
  seed2?: string;
  set1Team1?: number;
  set1Team2?: number;
  set2Team1?: number;
  set2Team2?: number;
  set3Team1?: number;
  set3Team2?: number;
  winner?: 1 | 2;
  referee?: string;
  officialBall?: string;
  duration?: string;
  goldenPoints?: string;
  breaks?: string;
}

export interface AdminDocumentPayload {
  kind: AdminDocumentKind;
  id: string;
  number: string;
  title: string;
  subtitle?: string;
  issueDate: string;
  statusLabel: string;
  statusTone?: 'paid' | 'pending' | 'neutral' | 'danger';
  venueName?: string;
  paymentMethodLabel?: string;
  issuer?: AdminDocParty;
  recipient?: AdminDocParty;
  items?: AdminDocLineItem[];
  subtotal?: number;
  taxLabel?: string;
  taxAmount?: number;
  total?: number;
  notes?: string;
  referenceCode?: string;
  verifactu?: {
    enabled: boolean;
    synced: boolean;
    hash?: string;
    syncedAt?: string;
  };
  acta?: AdminDocActaMatch;
  walletSummary?: {
    balance: number;
    paidTotal: number;
    pendingTotal: number;
    movementsCount: number;
  };
  shareRecipientHint?: string;
}

interface AdminDocumentViewerProps {
  isOpen: boolean;
  onClose: () => void;
  documentData: AdminDocumentPayload | null;
  onOpenVerifactuQr?: () => void;
  onSyncVerifactu?: () => void;
  extraFooterSlot?: React.ReactNode;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPrintableHtml(
  doc: AdminDocumentPayload,
  lang: string,
  currency: string,
  tt: (key: string, params?: Record<string, string | number>) => string
): string {
  const kindTitle = tt(`doc.kind.${doc.kind}`);
  const fmtMoney = (n: number) => formatAdminCurrency(lang, n, currency);
  const rowsHtml = (doc.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #E5E7EB;">
          <strong>${escapeHtml(item.description)}</strong>
          ${item.subtitle ? `<div style="font-size:11px;color:#64748B;">${escapeHtml(item.subtitle)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #E5E7EB;text-align:center;">${item.quantity ?? '—'}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #E5E7EB;text-align:right;">${
          typeof item.unitPrice === 'number' ? fmtMoney(item.unitPrice) : item.date ? escapeHtml(item.date) : '—'
        }</td>
        <td style="padding:10px 8px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:700;">${fmtMoney(item.total)}</td>
      </tr>`
    )
    .join('');

  const actaHtml = doc.acta
    ? `
      <div style="margin-top:16px;padding:14px;border:1px solid #E5E7EB;border-radius:12px;background:#F5F7F8;">
        <div style="font-weight:700;margin-bottom:8px;">${escapeHtml(doc.acta.tournamentTitle)} · ${escapeHtml(doc.acta.round)} (${escapeHtml(doc.acta.category)})</div>
        <div style="font-size:13px;margin-bottom:6px;">
          <strong>${escapeHtml(tt('doc.pairA'))}:</strong> ${escapeHtml(doc.acta.team1)} ${doc.acta.winner === 1 ? escapeHtml(tt('doc.printWinners')) : ''}<br/>
          <strong>${escapeHtml(tt('doc.pairB'))}:</strong> ${escapeHtml(doc.acta.team2)} ${doc.acta.winner === 2 ? escapeHtml(tt('doc.printWinners')) : ''}
        </div>
        <div style="font-size:13px;">
          <strong>${escapeHtml(tt('doc.printResult'))}</strong>
          Set 1 (${doc.acta.set1Team1 ?? '-'}-${doc.acta.set1Team2 ?? '-'}) ·
          Set 2 (${doc.acta.set2Team1 ?? '-'}-${doc.acta.set2Team2 ?? '-'})
          ${doc.acta.set3Team1 || doc.acta.set3Team2 ? ` · Set 3 (${doc.acta.set3Team1 ?? '-'}-${doc.acta.set3Team2 ?? '-'})` : ''}
        </div>
        <div style="font-size:12px;color:#64748B;margin-top:8px;">
          ${escapeHtml(tt('doc.printCourt'))} ${escapeHtml(localizeCourtName(doc.acta.courtName, lang))} · ${escapeHtml(tt('doc.printSchedule'))} ${escapeHtml(doc.acta.scheduledTime)} · ${escapeHtml(tt('doc.printReferee'))} ${escapeHtml(doc.acta.referee || tt('doc.printRefereeDefault'))}
        </div>
      </div>`
    : '';

  return `<!doctype html>
<html lang="${escapeHtml(lang || 'es')}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(kindTitle)} ${escapeHtml(doc.number)}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;color:#0B1A2D;background:#F5F7F8;padding:24px;">
  <div style="max-width:760px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:18px;padding:28px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #E5E7EB;padding-bottom:16px;">
      <div>
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#0B1A2D;font-weight:700;">${escapeHtml(kindTitle)}</div>
        <h1 style="margin:4px 0 0;font-size:22px;">${escapeHtml(doc.title)}</h1>
        <div style="font-size:12px;color:#64748B;margin-top:4px;">Nº ${escapeHtml(doc.number)} · ${escapeHtml(doc.issueDate)}</div>
      </div>
      <div style="padding:6px 12px;border-radius:999px;background:#B7F229;color:#0B1A2D;font-size:12px;font-weight:700;">
        ${escapeHtml(doc.statusLabel)}
      </div>
    </div>
    ${
      doc.issuer || doc.recipient
        ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px;font-size:12px;">
            ${
              doc.issuer
                ? `<div style="padding:12px;background:#F5F7F8;border-radius:12px;"><strong>${escapeHtml(doc.issuer.label)}</strong><div>${escapeHtml(doc.issuer.name)}</div>${doc.issuer.taxId ? `<div>${escapeHtml(doc.issuer.taxId)}</div>` : ''}${doc.issuer.address ? `<div>${escapeHtml(doc.issuer.address)}</div>` : ''}</div>`
                : ''
            }
            ${
              doc.recipient
                ? `<div style="padding:12px;background:#F5F7F8;border-radius:12px;"><strong>${escapeHtml(doc.recipient.label)}</strong><div>${escapeHtml(doc.recipient.name)}</div>${doc.recipient.taxId ? `<div>${escapeHtml(doc.recipient.taxId)}</div>` : ''}${doc.recipient.email ? `<div>${escapeHtml(doc.recipient.email)}</div>` : ''}</div>`
                : ''
            }
          </div>`
        : ''
    }
    ${actaHtml}
    ${
      doc.items && doc.items.length > 0
        ? `<table style="width:100%;border-collapse:collapse;margin-top:18px;font-size:12px;">
            <thead>
              <tr style="background:#F5F7F8;color:#64748B;text-transform:uppercase;font-size:11px;">
                <th style="padding:8px;text-align:left;">${escapeHtml(tt('doc.concept'))}</th>
                <th style="padding:8px;text-align:center;">${escapeHtml(tt('doc.qty'))}</th>
                <th style="padding:8px;text-align:right;">${escapeHtml(tt('doc.detail'))}</th>
                <th style="padding:8px;text-align:right;">${escapeHtml(tt('doc.amount'))}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>`
        : ''
    }
    ${
      typeof doc.total === 'number'
        ? `<div style="margin-top:18px;padding:14px;background:#F5F7F8;border-radius:12px;text-align:right;font-size:13px;">
            ${typeof doc.subtotal === 'number' ? `<div>${escapeHtml(tt('doc.subtotal'))} <strong>${fmtMoney(doc.subtotal)}</strong></div>` : ''}
            ${typeof doc.taxAmount === 'number' ? `<div>${escapeHtml(doc.taxLabel || tt('doc.tax'))}: <strong>${fmtMoney(doc.taxAmount)}</strong></div>` : ''}
            <div style="font-size:18px;font-weight:800;margin-top:4px;">${escapeHtml(tt('doc.total'))} ${fmtMoney(doc.total)}</div>
          </div>`
        : ''
    }
    ${doc.notes ? `<p style="margin-top:14px;font-size:12px;color:#64748B;">${escapeHtml(doc.notes)}</p>` : ''}
  </div>
</body>
</html>`;
}

export const AdminDocumentViewer: React.FC<AdminDocumentViewerProps> = ({
  isOpen,
  onClose,
  documentData,
  onOpenVerifactuQr,
  onSyncVerifactu,
  extraFooterSlot,
}) => {
  const { currentTenant, triggerDemoToast, adminLanguage } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const currency = currentTenant.currency || 'EUR';
  const fmtMoney = (n: number) => formatAdminCurrency(adminLanguage, n, currency);
  const [sharePanelOpen, setSharePanelOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    type: 'download' | 'share';
    title: string;
    detail: string;
  } | null>(null);

  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSharePanelOpen(false);
    setConfirmation(null);
  }, [isOpen, documentData?.id, documentData?.kind]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const dialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
      if (dialogs.length > 0 && overlayRef.current && dialogs[dialogs.length - 1] !== overlayRef.current) {
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !documentData) return null;

  const kindLabel = tt(`doc.kind.${documentData.kind}`);
  const docFiscal = getCountryFiscalProfile(currentTenant.country);
  const resolvedIssuerTaxId =
    currentTenant.taxId || (docFiscal.isSpain ? VERIFACTU_EMITTER_NIF : '');
  const issuer: AdminDocParty = documentData.issuer || {
    label: tt('doc.issuer'),
    name: currentTenant.name,
    taxId: resolvedIssuerTaxId
      ? `${docFiscal.isSpain ? tt('doc.taxIdPrefix') : docFiscal.taxIdShort}: ${resolvedIssuerTaxId}`
      : undefined,
    address: currentTenant.address,
    email: currentTenant.contactEmail,
  };

  const statusPillClass =
    documentData.statusTone === 'paid'
      ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/50'
      : documentData.statusTone === 'pending'
      ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
      : documentData.statusTone === 'danger'
      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]';

  const handleDownloadFromViewer = () => {
    const safeNumber = documentData.number.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase();
    const filename = `${documentData.kind}-${safeNumber}.html`;
    try {
      const html = buildPrintableHtml({ ...documentData, issuer }, adminLanguage, currency, tt);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Fallback gracefully inside sandboxed contexts
    }

    const detailMsg = tt('doc.downloadDetail', {
      kind: kindLabel,
      number: documentData.number,
      filename,
    });
    setSharePanelOpen(false);
    setConfirmation({
      type: 'download',
      title: tt('doc.downloadConfirmed'),
      detail: detailMsg,
    });
    triggerDemoToast(tt('doc.toastDownloadedTitle'), detailMsg, 'success');
  };

  const handleShareChannel = async (channel: 'whatsapp' | 'email' | 'copy') => {
    const shareText = `${kindLabel} ${documentData.number} · ${documentData.title}${
      typeof documentData.total === 'number' ? ` · ${tt('doc.total')} ${fmtMoney(documentData.total)}` : ''
    } · ${currentTenant.name}`;

    if (channel === 'copy' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // Ignore clipboard denial in sandbox
      }
    }

    const recipientLabel =
      documentData.shareRecipientHint ||
      documentData.recipient?.email ||
      documentData.recipient?.name ||
      tt('doc.shareRecipientFallback');

    const detailMsg =
      channel === 'whatsapp'
        ? tt('doc.shareWhatsappDetail', { recipient: recipientLabel, number: documentData.number })
        : channel === 'email'
        ? tt('doc.shareEmailDetail', { recipient: recipientLabel, number: documentData.number })
        : tt('doc.shareCopyDetail', { number: documentData.number });

    setSharePanelOpen(false);
    setConfirmation({
      type: 'share',
      title: tt('doc.shareConfirmed'),
      detail: detailMsg,
    });
    triggerDemoToast(tt('doc.toastSharedTitle'), detailMsg, 'success');
  };

  const KindIcon =
    documentData.kind === 'acta'
      ? Trophy
      : documentData.kind === 'movimientos'
      ? Wallet
      : documentData.kind === 'ticket'
      ? Receipt
      : FileText;

  const modalNode = (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${kindLabel} ${documentData.number}`}
      className="fixed inset-0 z-[125] flex items-end sm:items-center justify-center bg-[#071220]/75 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[94dvh] bg-white dark:bg-[#0E2239] border-t sm:border border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] sm:rounded-[24px] shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 duration-200 motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Asa superior */}
        <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />

        {/* Cabecera fija del visor */}
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
              <KindIcon className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#64748B] dark:text-[#B7F229] uppercase tracking-wider">
                  {kindLabel}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-slate-400 truncate">
                  {documentData.number}
                </span>
              </div>
              <h2 className="text-base sm:text-[17px] leading-snug font-bold text-[#0B1A2D] dark:text-white break-words">
                {documentData.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${statusPillClass}`}>
              {documentData.statusLabel}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer"
              aria-label={tt('doc.closeAria')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cuerpo desplazable del documento */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-4 bg-[#F5F7F8]/60 dark:bg-[#071220]/70">
          {/* Banner de confirmación tras descargar o compartir */}
          {confirmation && (
            <div
              role="status"
              className="p-3.5 rounded-2xl bg-[#B7F229]/25 dark:bg-[#B7F229]/15 border border-[#B7F229]/60 flex items-start gap-2.5 text-xs animate-in fade-in duration-150"
            >
              <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-[#0B1A2D] dark:text-white">{confirmation.title}</div>
                <div className="text-[#0B1A2D]/80 dark:text-slate-200 mt-0.5">{confirmation.detail}</div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#0B1A2D] dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                aria-label={tt('doc.hideConfirmAria')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Panel inline de canales para compartir con confirmación */}
          {sharePanelOpen && (
            <div className="p-4 rounded-2xl bg-white dark:bg-[#0E2239] border border-[#0B1A2D]/25 dark:border-[#B7F229]/40 shadow-sm space-y-3 text-xs animate-in fade-in duration-150">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#0B1A2D] dark:text-white">
                    {tt('doc.sharePanelTitle', { kind: kindLabel.toLowerCase() })}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {tt('doc.sharePanelDesc', { number: documentData.number })}
                    {documentData.shareRecipientHint ? tt('doc.sharePanelWith', { recipient: documentData.shareRecipientHint }) : ''}.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSharePanelOpen(false)}
                  className="text-[11px] font-bold text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                >
                  {tt('common.cancel')}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleShareChannel('whatsapp')}
                  className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{tt('doc.sendWhatsapp')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShareChannel('email')}
                  className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] hover:opacity-90 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{tt('doc.sendEmail')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShareChannel('copy')}
                  className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <Copy className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{tt('doc.copySummary')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Hoja de documento formateado */}
          <div className="rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5 space-y-5 shadow-2xs">
            {/* Cabecera del documento */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {documentData.subtitle || issuer.name}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-300 tabular-nums">
                  <span className="font-bold text-[#0B1A2D] dark:text-white">{documentData.number}</span>
                  <span>·</span>
                  <span>{documentData.issueDate}</span>
                  {documentData.venueName && (
                    <>
                      <span>·</span>
                      <span>{localizeVenueName(documentData.venueName, adminLanguage)}</span>
                    </>
                  )}
                </div>
              </div>
              <span className={`sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${statusPillClass}`}>
                {documentData.statusLabel}
              </span>
            </div>

            {/* Emisor / Receptor (Factura, Recibo, Ticket, Movimientos) */}
            {(documentData.recipient || documentData.kind === 'factura' || documentData.kind === 'recibo') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {issuer.label}
                  </span>
                  <div className="font-bold text-[#0B1A2D] dark:text-white text-sm">{issuer.name}</div>
                  {issuer.taxId && <div className="text-[#64748B] dark:text-slate-400 tabular-nums">{issuer.taxId}</div>}
                  {issuer.address && <div className="text-[#64748B] dark:text-slate-400">{issuer.address}</div>}
                  {issuer.email && <div className="text-[#64748B] dark:text-slate-400 truncate">{issuer.email}</div>}
                </div>

                {documentData.recipient && (
                  <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {documentData.recipient.label}
                    </span>
                    <div className="font-bold text-[#0B1A2D] dark:text-white text-sm">{documentData.recipient.name}</div>
                    {documentData.recipient.taxId && (
                      <div className="text-[#64748B] dark:text-slate-400 tabular-nums">{documentData.recipient.taxId}</div>
                    )}
                    {documentData.recipient.address && (
                      <div className="text-[#64748B] dark:text-slate-400">{documentData.recipient.address}</div>
                    )}
                    {documentData.recipient.email && (
                      <div className="text-[#64748B] dark:text-slate-400 truncate">{documentData.recipient.email}</div>
                    )}
                    {documentData.recipient.phone && (
                      <div className="text-[#64748B] dark:text-slate-400 tabular-nums">{documentData.recipient.phone}</div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Resumen de Movimientos del Cliente */}
            {documentData.kind === 'movimientos' && documentData.walletSummary && (
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400 block">{tt('doc.balance')}</span>
                  <span className="text-base sm:text-lg font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                    {fmtMoney(documentData.walletSummary.balance)}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400 block">{tt('doc.collected')}</span>
                  <span className="text-base sm:text-lg font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                    {fmtMoney(documentData.walletSummary.paidTotal)}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400 block">{tt('doc.pending')}</span>
                  <span className="text-base sm:text-lg font-extrabold tabular-nums text-[#0B1A2D] dark:text-slate-200">
                    {fmtMoney(documentData.walletSummary.pendingTotal)}
                  </span>
                </div>
              </div>
            )}

            {/* Contenido específico de ACTA OFICIAL */}
            {documentData.kind === 'acta' && documentData.acta && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className={`p-3.5 rounded-2xl border ${
                      documentData.acta.winner === 1
                        ? 'bg-[#B7F229]/15 dark:bg-[#B7F229]/10 border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400">{tt('doc.pairA')}</span>
                      {documentData.acta.seed1 && (
                        <span className="text-[10px] font-bold tabular-nums text-[#64748B] dark:text-[#B7F229]">
                          {documentData.acta.seed1}
                        </span>
                      )}
                    </div>
                    <div className="font-extrabold text-sm text-[#0B1A2D] dark:text-white">{documentData.acta.team1}</div>
                    {documentData.acta.winner === 1 && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{tt('doc.winners')}</span>
                      </div>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border ${
                      documentData.acta.winner === 2
                        ? 'bg-[#B7F229]/15 dark:bg-[#B7F229]/10 border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400">{tt('doc.pairB')}</span>
                      {documentData.acta.seed2 && (
                        <span className="text-[10px] font-bold tabular-nums text-[#64748B] dark:text-[#B7F229]">
                          {documentData.acta.seed2}
                        </span>
                      )}
                    </div>
                    <div className="font-extrabold text-sm text-[#0B1A2D] dark:text-white">{documentData.acta.team2}</div>
                    {documentData.acta.winner === 2 && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{tt('doc.winners')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Marcador por sets */}
                <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2">
                    {tt('doc.scoreTitle')}
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center items-center">
                    <div className="text-left font-bold text-[11px] text-[#64748B] dark:text-slate-400">{tt('doc.pairCol')}</div>
                    <div className="font-bold text-[11px] text-[#64748B] dark:text-slate-400">Set 1</div>
                    <div className="font-bold text-[11px] text-[#64748B] dark:text-slate-400">Set 2</div>
                    <div className="font-bold text-[11px] text-[#64748B] dark:text-slate-400">Set 3</div>

                    <div className="text-left font-bold text-[#0B1A2D] dark:text-white truncate">{documentData.acta.team1}</div>
                    <div className="tabular-nums font-extrabold text-sm">{documentData.acta.set1Team1 ?? '-'}</div>
                    <div className="tabular-nums font-extrabold text-sm">{documentData.acta.set2Team1 ?? '-'}</div>
                    <div className="tabular-nums font-extrabold text-sm">{documentData.acta.set3Team1 ?? '-'}</div>

                    <div className="text-left font-bold text-[#64748B] dark:text-slate-300 truncate">{documentData.acta.team2}</div>
                    <div className="tabular-nums font-bold text-sm text-[#64748B] dark:text-slate-300">{documentData.acta.set1Team2 ?? '-'}</div>
                    <div className="tabular-nums font-bold text-sm text-[#64748B] dark:text-slate-300">{documentData.acta.set2Team2 ?? '-'}</div>
                    <div className="tabular-nums font-bold text-sm text-[#64748B] dark:text-slate-300">{documentData.acta.set3Team2 ?? '-'}</div>
                  </div>
                </div>

                {/* Metadatos arbitrales */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">{adminT(adminLanguage, 'dialog.court')}</span>
                    <span className="font-bold inline-flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                      {localizeCourtName(documentData.acta.courtName, adminLanguage)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">{tt('doc.schedule')}</span>
                    <span className="font-bold tabular-nums inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                      {documentData.acta.scheduledTime}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">{tt('doc.referee')}</span>
                    <span className="font-bold inline-flex items-center gap-1 mt-0.5">
                      <Shield className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                      {documentData.acta.referee || 'R. Méndez (N2)'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">{tt('doc.officialBall')}</span>
                    <span className="font-bold inline-flex items-center gap-1 mt-0.5">
                      <Award className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                      {documentData.acta.officialBall || 'Bullpadel Next Pro'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Líneas de detalle: tarjetas en móvil, tabla en escritorio */}
            {documentData.items && documentData.items.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                  {documentData.kind === 'movimientos' ? tt('doc.movementsDetail') : tt('doc.itemsDetail')}
                </div>

                {/* Móvil: Tarjetas */}
                <div className="sm:hidden space-y-2">
                  {documentData.items.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{item.description}</div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                          {item.date || item.subtitle || (item.quantity ? tt('doc.unitShort', { qty: formatAdminNumber(adminLanguage, item.quantity) }) : tt('doc.concept'))}
                          {typeof item.unitPrice === 'number' ? ` · ${fmtMoney(item.unitPrice)}` : ''}
                          {typeof item.taxPercent === 'number' ? ` · ${docFiscal.isSpain ? tt('doc.tax') : docFiscal.taxName} ${item.taxPercent}%` : ''}
                        </div>
                      </div>
                      <div className="text-right shrink-0 space-y-0.5">
                        <div className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                          {fmtMoney(item.total)}
                        </div>
                        {item.badge && (
                          <span
                            className={`inline-block text-[10px] font-bold ${
                              item.statusTone === 'paid'
                                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                : item.statusTone === 'pending'
                                ? 'text-[#64748B] dark:text-slate-300'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Escritorio: Tabla */}
                <div className="hidden sm:block rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">{tt('doc.concept')}</th>
                        {documentData.kind === 'movimientos' ? (
                          <>
                            <th className="py-2.5 px-3">{tt('doc.date')}</th>
                            <th className="py-2.5 px-3 text-center">{tt('doc.status')}</th>
                          </>
                        ) : (
                          <>
                            <th className="py-2.5 px-2 text-center">{tt('doc.qty')}</th>
                            <th className="py-2.5 px-3 text-right">{tt('doc.unitPrice')}</th>
                            <th className="py-2.5 px-2 text-center">{docFiscal.isSpain ? tt('doc.tax') : docFiscal.taxName}</th>
                          </>
                        )}
                        <th className="py-2.5 px-3 text-right">{tt('doc.amount')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                      {documentData.items.map((item, idx) => (
                        <tr key={item.id || idx}>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-[#0B1A2D] dark:text-slate-100">{item.description}</div>
                            {item.subtitle && (
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400">{item.subtitle}</div>
                            )}
                          </td>
                          {documentData.kind === 'movimientos' ? (
                            <>
                              <td className="py-2.5 px-3 tabular-nums text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                                {item.date || '—'}
                              </td>
                              <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    item.statusTone === 'paid'
                                      ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                                      : 'bg-[#E5E7EB]/80 dark:bg-[#64748B]/20 text-[#0B1A2D] dark:text-slate-200 border border-[#64748B]/25'
                                  }`}
                                >
                                  {item.badge || tt('doc.registered')}
                                </span>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="py-2.5 px-2 text-center tabular-nums text-[#64748B] dark:text-slate-400">
                                {item.quantity ?? 1}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B] dark:text-slate-400">
                                {typeof item.unitPrice === 'number' ? fmtMoney(item.unitPrice) : fmtMoney(item.total)}
                              </td>
                              <td className="py-2.5 px-2 text-center tabular-nums text-[#64748B] dark:text-slate-400">
                                {typeof item.taxPercent === 'number' ? `${item.taxPercent}%` : '—'}
                              </td>
                            </>
                          )}
                          <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                            {fmtMoney(item.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Totales y método de pago */}
            {typeof documentData.total === 'number' && (
              <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  {documentData.paymentMethodLabel && (
                    <div className="text-[#64748B] dark:text-slate-300">
                      {tt('doc.paymentMethod')}{' '}
                      <strong className="text-[#0B1A2D] dark:text-white uppercase">
                        {documentData.paymentMethodLabel}
                      </strong>
                    </div>
                  )}
                  <div className="text-[#64748B] dark:text-slate-300">
                    {tt('doc.dateLabel')}{' '}
                    <strong className="text-[#0B1A2D] dark:text-white tabular-nums">{documentData.issueDate}</strong>
                  </div>
                  {documentData.referenceCode && (
                    <div className="text-[#64748B] dark:text-slate-400 font-mono text-[11px]">
                      Ref: {documentData.referenceCode}
                    </div>
                  )}
                  {documentData.notes && <div className="text-[#64748B] dark:text-slate-400 italic">{documentData.notes}</div>}
                </div>

                <div className="text-right space-y-1 tabular-nums">
                  {typeof documentData.subtotal === 'number' && (
                    <div className="text-[#64748B] dark:text-slate-400">
                      {tt('doc.subtotal')} <strong className="text-[#0B1A2D] dark:text-slate-200">{fmtMoney(documentData.subtotal)}</strong>
                    </div>
                  )}
                  {typeof documentData.taxAmount === 'number' && (
                    <div className="text-[#64748B] dark:text-slate-400">
                      {documentData.taxLabel || tt('doc.taxDefault')}:{' '}
                      <strong className="text-[#0B1A2D] dark:text-slate-200">{fmtMoney(documentData.taxAmount)}</strong>
                    </div>
                  )}
                  <div className="text-lg font-extrabold text-[#0B1A2D] dark:text-white border-t border-[#E5E7EB] dark:border-[#1A314D] pt-1">
                    {tt('doc.total')} {fmtMoney(documentData.total)}
                  </div>
                </div>
              </div>
            )}

            {/* Bloque Veri*factu si aplica */}
            {documentData.verifactu?.enabled && (
              <div className="p-3.5 rounded-2xl bg-[#B7F229]/15 dark:bg-[#B7F229]/10 border border-[#B7F229]/45 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                      {documentData.verifactu.synced
                        ? tt('doc.vfSynced')
                        : tt('doc.vfPending')}
                    </div>
                    <div className="text-[10px] text-[#64748B] dark:text-slate-300 font-mono truncate max-w-xs sm:max-w-sm">
                      {documentData.verifactu.hash
                        ? tt('doc.vfHash', { hash: documentData.verifactu.hash })
                        : tt('doc.vfDefaultNote')}
                    </div>
                  </div>
                </div>

                {documentData.verifactu.synced && onOpenVerifactuQr && (
                  <button
                    type="button"
                    onClick={onOpenVerifactuQr}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#B7F229]/40 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-xs hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{tt('doc.vfViewQr')}</span>
                  </button>
                )}

                {!documentData.verifactu.synced && onSyncVerifactu && (
                  <button
                    type="button"
                    onClick={onSyncVerifactu}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer shrink-0"
                  >
                    {tt('doc.vfSync')}
                  </button>
                )}
              </div>
            )}

            {/* Pie autenticidad interno */}
            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px] text-[#64748B] dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{tt('doc.footerBrand', { club: currentTenant.name })}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                <Check className="w-3.5 h-3.5" />
                <span>{tt('doc.verifiedCopy')}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Pie fijo del visor: Descargar, Compartir y Cerrar */}
        <div className="px-4 sm:px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadFromViewer}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{tt('doc.download')}</span>
              </button>

              <button
                type="button"
                onClick={() => setSharePanelOpen((prev) => !prev)}
                className={`min-h-[44px] px-4 py-2 rounded-full font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer border ${
                  sharePanelOpen
                    ? 'bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] border-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                <Share2 className="w-4 h-4" />
                <span>{tt('doc.share')}</span>
              </button>

              {extraFooterSlot}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer ml-auto"
            >
              {tt('doc.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
