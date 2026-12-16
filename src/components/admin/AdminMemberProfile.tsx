import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomerItem } from '../../types/database';
import { formatDateEsShort, formatEuro, getTodayIso } from '../../lib/format';
import { extractTimeHmSafe, getInitials, resolvePlayerAvatarUrl } from './modalShared';
import {
  Calendar,
  Check,
  CreditCard,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Shield,
  Tag,
  Trophy,
  X,
  FileText,
  Receipt,
} from 'lucide-react';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  AdminCollapsibleTitle,
  AdminHorizontalScroll,
  AdminKPIStrip,
  useScrollResetOnOpen,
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

const PRESET_TAGS = ['VIP', 'Frecuente', 'Torneos', 'Escuela'];

export const AdminMemberProfile: React.FC<AdminMemberProfileProps> = ({ member, onBack }) => {
  const {
    currentTenant,
    customers,
    updateCustomer,
    bookings,
    openMatches,
    selectedVenueId,
    setAdminTab,
    openNewBookingSheet,
    triggerDemoToast,
  } = useApp();

  useScrollResetOnOpen(true);

  // Always resolve against the freshest customer record in AppContext when available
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

  const [activeTab, setActiveTab] = useState<ProfileTab>('actividad');
  const [memberViewerDoc, setMemberViewerDoc] = useState<AdminDocumentPayload | null>(null);
  const [isPhotoViewerOpen, setIsPhotoViewerOpen] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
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

  // Editable Datos form state
  const [formData, setFormData] = useState({
    name: liveMember.name,
    phone: liveMember.phone,
    email: liveMember.email,
    level: Number(liveMember.level || 3.5),
    position: liveMember.position || 'Revés',
    hand: liveMember.hand || 'Diestro',
    isMember: Boolean(liveMember.isMember),
    memberNum: liveMember.memberNum || 'No socio',
    rgpdEmailConsent: liveMember.rgpdEmailConsent ?? true,
    rgpdWhatsappConsent: liveMember.rgpdWhatsappConsent ?? true,
  });

  const [paymentPermission, setPaymentPermission] = useState<
    'default' | 'all' | 'online_only' | 'counter_allowed'
  >(liveMember.paymentMethodPermission || 'default');

  useEffect(() => {
    setNotesDraft(liveMember.internalNotes || '');
    setTagsDraft(liveMember.tags || []);
    setPaymentPermission(liveMember.paymentMethodPermission || 'default');
    setFormData({
      name: liveMember.name,
      phone: liveMember.phone,
      email: liveMember.email,
      level: Number(liveMember.level || 3.5),
      position: liveMember.position || 'Revés',
      hand: liveMember.hand || 'Diestro',
      isMember: Boolean(liveMember.isMember),
      memberNum: liveMember.memberNum || 'No socio',
      rgpdEmailConsent: liveMember.rgpdEmailConsent ?? true,
      rgpdWhatsappConsent: liveMember.rgpdWhatsappConsent ?? true,
    });
  }, [liveMember]);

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

  // 4-Metric Bar Calculations
  const todayIso = getTodayIso();
  const currentMonthPrefix = todayIso.slice(0, 7);

  const bookingsThisMonth = useMemo(() => {
    return playerBookings.filter(
      (b) => b.status !== 'canceled' && b.startTime.slice(0, 7) === currentMonthPrefix
    ).length;
  }, [playerBookings, currentMonthPrefix]);

  const totalSpent = useMemo(() => {
    return playerBookings.reduce((sum, b) => {
      if (b.status === 'canceled') return sum;
      const participant = (b.participants || []).find(
        (p) => p.name.trim().toLowerCase() === normalizedMemberName
      );
      if (participant) {
        return sum + (participant.paid ? participant.amount : 0);
      }
      return sum + (b.paymentStatus === 'paid' ? b.totalPrice : 0);
    }, 0);
  }, [playerBookings, normalizedMemberName]);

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

  const handleCreateBookingForMember = () => {
    openNewBookingSheet(
      {
        customerId: liveMember.id,
        customerName: liveMember.name,
        date: todayIso,
        venueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
      },
      { syncAgendaDate: false }
    );
  };

  const handleWalletTopUp = (amount: number) => {
    const nextBalance = Number((liveMember.balance + amount).toFixed(2));
    updateCustomer(liveMember.id, { balance: nextBalance });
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

  const handleSaveDatos = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomer(liveMember.id, {
      name: formData.name.trim() || liveMember.name,
      phone: formData.phone.trim(),
      email: formData.email.trim().toLowerCase(),
      level: Number(formData.level) || liveMember.level,
      position: formData.position,
      hand: formData.hand,
      isMember: formData.isMember,
      memberNum: formData.isMember ? (formData.memberNum.trim() || 'SM-000') : 'No socio',
      status: formData.isMember ? 'Activo (Al día)' : 'No socio',
      rgpdEmailConsent: formData.rgpdEmailConsent,
      rgpdWhatsappConsent: formData.rgpdWhatsappConsent,
    });
    triggerDemoToast('Ficha guardada', `Los datos de ${formData.name} se han actualizado.`, 'success');
  };

  const handleUpdatePaymentPermission = (
    next: 'default' | 'all' | 'online_only' | 'counter_allowed'
  ) => {
    setPaymentPermission(next);
    updateCustomer(liveMember.id, { paymentMethodPermission: next });
    triggerDemoToast('Regla de cobro actualizada', 'Preferencia de método de pago guardada.', 'success');
  };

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
              eyebrow={liveMember.isMember ? `Socio ${liveMember.memberNum}` : 'Cliente'}
              title={liveMember.name}
              onBack={onBack}
              badge={
                <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold tabular-nums shrink-0 whitespace-nowrap">
                  Nivel {liveMember.level.toFixed(2)}
                </span>
              }
            />

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium text-[#64748B] dark:text-slate-300">
              <span>
                {liveMember.position || 'Revés'} · {liveMember.hand || 'Diestro'}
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
            className="min-h-[48px] w-full sm:w-auto sm:ml-auto px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer shadow-xs"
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
          <div className="space-y-8">
            {/* Reservas del jugador */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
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
                <div className="py-8 text-center border-y border-slate-200/70 dark:border-white/10 space-y-3">
                  <Calendar className="w-6 h-6 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Sin reservas registradas para {liveMember.name}.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateBookingForMember}
                    className="min-h-[48px] px-5 py-2.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer"
                  >
                    Crear primera reserva
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-white/10 border-y border-slate-200/70 dark:border-white/10">
                  {playerBookings.map((b) => {
                    const dateIso = b.startTime.split('T')[0] || todayIso;
                    const startHm = extractTimeHmSafe(b.startTime, '18:00');
                    const endHm = extractTimeHmSafe(b.endTime, '19:30');
                    const participant = (b.participants || []).find(
                      (p) => p.name.trim().toLowerCase() === normalizedMemberName
                    );
                    const amount = participant ? participant.amount : b.totalPrice;
                    const isPaid = participant ? participant.paid : b.paymentStatus === 'paid';

                    return (
                      <div
                        key={b.id}
                        className="py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                            {b.courtName}
                            {b.venueName ? (
                              <span className="font-normal text-slate-500 dark:text-slate-400">
                                {' '}· {b.venueName}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            {dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso)} · {startHm}–{endHm}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                            {formatEuro(amount)}
                          </div>
                          <div
                            className={`text-[11px] font-bold ${
                              b.status === 'canceled'
                                ? 'text-rose-500'
                                : isPaid
                                ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {b.status === 'canceled'
                              ? 'Cancelada'
                              : isPaid
                              ? 'Pagada'
                              : 'Pendiente'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Partidas abiertas del jugador */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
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
                <div className="py-6 text-center border-y border-slate-200/70 dark:border-white/10">
                  <Trophy className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No participa en partidas abiertas activas.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-white/10 border-y border-slate-200/70 dark:border-white/10">
                  {playerMatches.map((m) => {
                    const dateIso = m.startTime.split('T')[0] || todayIso;
                    const startHm = extractTimeHmSafe(m.startTime, '19:30');
                    return (
                      <div
                        key={m.id}
                        className="py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                            {m.courtName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            {dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso)} · {startHm} · Nivel {m.minLevel.toFixed(2)}–{m.maxLevel.toFixed(2)}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#0E2239] text-xs font-bold tabular-nums shrink-0">
                          {m.players.length}/4
                        </span>
                      </div>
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
            {/* Recarga rápida de monedero */}
            <section className="space-y-3 pb-6 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Saldo en monedero
                  </h2>
                  <p className="text-3xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] mt-1">
                    {formatEuro(liveMember.balance)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[10, 25, 50].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleWalletTopUp(amt)}
                    className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] tabular-nums font-bold text-xs sm:text-sm transition cursor-pointer active:scale-95"
                  >
                    +{amt} €
                  </button>
                ))}
              </div>
            </section>

            {/* Regla de método de pago autorizado */}
            <section className="space-y-3 pb-6 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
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
                        : 'bg-white dark:bg-[#0E2239] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Historial de cobros en reservas */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Movimientos de reservas ({playerBookings.length})
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    const paidTotal = playerBookings.reduce((sum, b) => {
                      if (b.status === 'canceled') return sum;
                      const participant = (b.participants || []).find(
                        (p) => p.name.trim().toLowerCase() === normalizedMemberName
                      );
                      const amount = participant ? participant.amount : b.totalPrice;
                      const isPaid = participant ? participant.paid : b.paymentStatus === 'paid';
                      return sum + (isPaid ? amount : 0);
                    }, 0);

                    const pendingTotal = playerBookings.reduce((sum, b) => {
                      if (b.status === 'canceled') return sum;
                      const participant = (b.participants || []).find(
                        (p) => p.name.trim().toLowerCase() === normalizedMemberName
                      );
                      const amount = participant ? participant.amount : b.totalPrice;
                      const isPaid = participant ? participant.paid : b.paymentStatus === 'paid';
                      return sum + (!isPaid ? amount : 0);
                    }, 0);

                    setMemberViewerDoc({
                      kind: 'movimientos',
                      id: `mov-${liveMember.id}`,
                      number: `EXT-${liveMember.memberNum || liveMember.id.slice(-4).toUpperCase()}`,
                      title: `Extracto de movimientos · ${liveMember.name}`,
                      subtitle: `${currentTenant.name} · Cuenta cliente y monedero`,
                      issueDate: formatDateEsShort(todayIso),
                      statusLabel: liveMember.status || 'Activo',
                      statusTone: 'paid',
                      recipient: {
                        label: 'Cliente / Socio',
                        name: liveMember.name,
                        taxId: liveMember.memberNum ? `Socio #${liveMember.memberNum}` : 'Jugador registrado',
                        email: liveMember.email,
                        phone: liveMember.phone,
                      },
                      walletSummary: {
                        balance: liveMember.balance,
                        paidTotal,
                        pendingTotal,
                        movementsCount: playerBookings.length,
                      },
                      items:
                        playerBookings.length > 0
                          ? playerBookings.map((b) => {
                              const dateIso = b.startTime.split('T')[0] || todayIso;
                              const participant = (b.participants || []).find(
                                (p) => p.name.trim().toLowerCase() === normalizedMemberName
                              );
                              const amount = participant ? participant.amount : b.totalPrice;
                              const isPaid = participant ? participant.paid : b.paymentStatus === 'paid';
                              return {
                                id: b.id,
                                description: `Reserva ${b.courtName}`,
                                subtitle: `${extractTimeHmSafe(b.startTime)} · ${b.venueName || currentTenant.name}`,
                                date: dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso),
                                total: amount,
                                badge: isPaid ? 'Cobrado' : 'Pendiente',
                                statusTone: isPaid ? 'paid' : 'pending',
                              };
                            })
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
                      total: paidTotal + pendingTotal,
                      shareRecipientHint: liveMember.email || liveMember.name,
                    });
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                >
                  <FileText className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                  <span>Ver extracto</span>
                </button>
              </div>

              {playerBookings.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                  No existen cobros ni cargos asociados todavía.
                </p>
              ) : (
                <div className="divide-y divide-slate-200/70 dark:divide-white/10 border-y border-slate-200/70 dark:border-white/10">
                  {playerBookings.map((b) => {
                    const dateIso = b.startTime.split('T')[0] || todayIso;
                    const participant = (b.participants || []).find(
                      (p) => p.name.trim().toLowerCase() === normalizedMemberName
                    );
                    const amount = participant ? participant.amount : b.totalPrice;
                    const isPaid = participant ? participant.paid : b.paymentStatus === 'paid';
                    return (
                      <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0B1A2D] dark:text-white truncate">
                            Reserva {b.courtName}
                          </div>
                          <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                            {dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            <div className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                              {formatEuro(amount)}
                            </div>
                            <span
                              className={`text-[11px] font-bold ${
                                isPaid ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {isPaid ? 'Cobrado' : 'Pendiente'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setMemberViewerDoc({
                                kind: 'recibo',
                                id: `rec-${b.id}`,
                                number: `REC-${b.id.slice(-5).toUpperCase()}`,
                                title: `Recibo · Reserva ${b.courtName}`,
                                subtitle: `${currentTenant.name} · Comprobante de cliente`,
                                issueDate: dateIso === todayIso ? 'Hoy' : formatDateEsShort(dateIso),
                                statusLabel: isPaid ? 'Cobrado' : 'Pendiente de cobro',
                                statusTone: isPaid ? 'paid' : 'pending',
                                venueName: b.venueName || currentTenant.name,
                                paymentMethodLabel: isPaid ? 'Pago confirmado en club' : 'Pendiente de cobro',
                                recipient: {
                                  label: 'Cliente / Socio',
                                  name: liveMember.name,
                                  taxId: liveMember.memberNum ? `Socio #${liveMember.memberNum}` : undefined,
                                  email: liveMember.email,
                                  phone: liveMember.phone,
                                },
                                items: [
                                  {
                                    id: b.id,
                                    description: `Reserva ${b.courtName} (${extractTimeHmSafe(b.startTime)})`,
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
                              })
                            }
                            className="min-h-[36px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer hover:border-[#0B1A2D] dark:hover:border-[#B7F229]"
                            title="Abrir recibo en visor"
                          >
                            <Receipt className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                            <span>Recibo</span>
                          </button>
                        </div>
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
            <section className="space-y-3 pb-6 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-slate-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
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
                          : 'bg-white dark:bg-[#0E2239] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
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
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-full bg-slate-100 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                >
                  Añadir
                </button>
              </form>
            </section>

            {/* Notas internas */}
            <section className="space-y-3">
              <label
                htmlFor="member-internal-notes"
                className="text-xs font-bold uppercase tracking-wider text-slate-400 block"
              >
                Notas internas del club
              </label>
              <textarea
                id="member-internal-notes"
                rows={5}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Preferencias de horario, pista habitual, incidencias o comentarios de recepción..."
                className="w-full p-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] leading-relaxed"
              />
              <button
                type="button"
                onClick={handleSaveNotes}
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar notas</span>
              </button>
            </section>
          </div>
        )}

        {/* TAB 4: DATOS Y RGPD */}
        {activeTab === 'datos' && (
          <form onSubmit={handleSaveDatos} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Nombre completo
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Teléfono
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm tabular-nums text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Nivel oficial (1.00 - 7.00)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="1"
                  max="7"
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({ ...formData, level: parseFloat(e.target.value) || 3.5 })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm tabular-nums text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Posición en pista
                </label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                >
                  <option value="Drive">Drive</option>
                  <option value="Revés">Revés</option>
                  <option value="Ambas">Ambas</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Mano hábil
                </label>
                <select
                  value={formData.hand}
                  onChange={(e) => setFormData({ ...formData, hand: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                >
                  <option value="Diestro">Diestro</option>
                  <option value="Zurdo">Zurdo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Tipo de cliente
                </label>
                <select
                  value={formData.isMember ? 'member' : 'non_member'}
                  onChange={(e) =>
                    setFormData({ ...formData, isMember: e.target.value === 'member' })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                >
                  <option value="member">Socio</option>
                  <option value="non_member">No socio</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Nº de socio
                </label>
                <input
                  type="text"
                  disabled={!formData.isMember}
                  value={formData.isMember ? formData.memberNum : 'No socio'}
                  onChange={(e) => setFormData({ ...formData, memberNum: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-sm tabular-nums text-[#0B1A2D] dark:text-white disabled:opacity-50 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>
            </div>

            {/* Consentimientos RGPD */}
            <section className="pt-5 border-t border-slate-200/80 dark:border-white/10 space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Consentimientos RGPD
                </h2>
              </div>

              <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
                <span className="flex items-center gap-2 text-sm text-[#0B1A2D] dark:text-slate-200">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>Acepta comunicaciones y convocatorias por email</span>
                </span>
                <input
                  type="checkbox"
                  checked={formData.rgpdEmailConsent}
                  onChange={(e) =>
                    setFormData({ ...formData, rgpdEmailConsent: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-[#0B1A2D] focus:ring-[#B7F229]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
                <span className="flex items-center gap-2 text-sm text-[#0B1A2D] dark:text-slate-200">
                  <MessageCircle className="w-4 h-4 text-slate-400" />
                  <span>Acepta avisos de reservas y partidas por WhatsApp</span>
                </span>
                <input
                  type="checkbox"
                  checked={formData.rgpdWhatsappConsent}
                  onChange={(e) =>
                    setFormData({ ...formData, rgpdWhatsappConsent: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-[#0B1A2D] focus:ring-[#B7F229]"
                />
              </label>
            </section>

            <button
              type="submit"
              className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Guardar datos</span>
            </button>
          </form>
        )}
      </div>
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
                {liveMember.isMember ? `Socio ${liveMember.memberNum}` : 'Cliente'} · Nivel {liveMember.level.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMemberProfile;
