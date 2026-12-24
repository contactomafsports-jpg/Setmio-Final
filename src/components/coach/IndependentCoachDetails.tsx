import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  RotateCcw,
  Ticket,
  Trash2,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';
import { getTodayIso, formatDateDdMmYyyy } from '../../lib/format';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
} from '../admin/AdminUI';
import { getInitials } from '../admin/modalShared';
import {
  COACH_PRO_PAYMENT_METHODS,
  COACH_PRO_TIME_SLOTS,
  COACH_PRO_VENUES,
  classTypeLabel,
  formatMoneyEur,
  formatProDate,
  formatProLevel,
  isProDateFuture,
  normalizeProDateIso,
  pluralEs,
  proClassSortKey,
  roundMoney,
  type CoachProBono,
  type CoachProClass,
  type CoachProClassType,
  type CoachProPayment,
  type CoachProPaymentMethod,
  type CoachProProfile,
  type CoachProRoute,
  type CoachProSettings,
  type CoachProStudent,
} from './independentCoachData';

export interface CoachProHeaderSyncPayload {
  stickyTitle: string;
  stickyAvatarUrl?: string | null;
  stickyAvatarInitials?: string | null;
  isTitleCollapsed: boolean;
}

interface ActionItem {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

interface MenuItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  danger?: boolean;
  dividerBefore?: boolean;
}

function useStickyCollapse(
  titleRef: React.RefObject<HTMLElement | null>,
  payload: Omit<CoachProHeaderSyncPayload, 'isTitleCollapsed'>,
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void
) {
  const onSyncRef = useRef(onSyncHeader);
  onSyncRef.current = onSyncHeader;

  useLayoutEffect(() => {
    const evaluate = () => {
      const el = titleRef.current;
      const collapsed = el ? el.getBoundingClientRect().bottom <= 56 : false;
      onSyncRef.current({
        stickyTitle: payload.stickyTitle,
        stickyAvatarUrl: payload.stickyAvatarUrl ?? null,
        stickyAvatarInitials: payload.stickyAvatarInitials ?? null,
        isTitleCollapsed: collapsed,
      });
    };
    evaluate();
    const raf = requestAnimationFrame(evaluate);
    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', evaluate, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, [titleRef, payload.stickyTitle, payload.stickyAvatarUrl, payload.stickyAvatarInitials]);
}

const ProDetailHeader: React.FC<{
  title: string;
  compactTitle?: string;
  avatarUrl?: string | null;
  initials: string;
  fallbackIcon?: LucideIcon;
  roleLine: React.ReactNode;
  metaLine?: React.ReactNode;
  actions?: ActionItem[];
  menuItems?: MenuItem[];
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({
  title,
  compactTitle,
  avatarUrl,
  initials,
  fallbackIcon: FallbackIcon,
  roleLine,
  metaLine,
  actions = [],
  menuItems = [],
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc, true);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc, true);
    };
  }, [menuOpen]);

  const effectiveUrl = avatarUrl && !imgError ? avatarUrl : null;

  useStickyCollapse(
    titleRef,
    {
      stickyTitle: compactTitle || title,
      stickyAvatarUrl: effectiveUrl,
      stickyAvatarInitials: initials,
    },
    onSyncHeader
  );

  return (
    <header className="w-full pt-1 pb-2 flex flex-col items-center text-center">
      <div
        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0 shadow-2xs"
        aria-label={title}
      >
        {effectiveUrl ? (
          <img
            src={effectiveUrl}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover block"
          />
        ) : FallbackIcon ? (
          <FallbackIcon className="w-9 h-9 sm:w-10 sm:h-10 text-[#B7F229]" />
        ) : (
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white dark:text-[#B7F229] select-none">
            {initials}
          </span>
        )}
      </div>

      <h1
        ref={titleRef}
        className="mt-3.5 text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center break-words max-w-full"
      >
        {title}
      </h1>

      <div className="mt-2 space-y-1.5 max-w-xl mx-auto w-full">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
          {roleLine}
        </div>
        {metaLine && (
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {metaLine}
          </div>
        )}
      </div>

      {(actions.length > 0 || menuItems.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 w-full">
          {actions.map((act) => {
            const Icon = act.icon;
            const cls =
              act.variant === 'primary'
                ? 'min-h-[44px] px-4 sm:px-5 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] font-bold text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 sm:gap-2 border border-[#B7F229] transition cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed'
                : 'min-h-[44px] px-3.5 sm:px-4 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] active:scale-[0.98] text-[#0B1A2D] dark:text-white font-bold text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 sm:gap-2 border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap';
            if (act.href) {
              return (
                <a key={act.id} href={act.href} target={act.target} rel={act.rel} className={cls}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{act.label}</span>
                </a>
              );
            }
            return (
              <button
                key={act.id}
                type="button"
                disabled={act.disabled}
                onClick={act.onClick}
                className={cls}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{act.label}</span>
              </button>
            );
          })}

          {menuItems.length > 0 && (
            <div ref={menuWrapRef} className="relative">
              <button
                ref={menuBtnRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="min-h-[44px] px-3.5 sm:px-4 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" />
                <span>Más</span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-[18px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-[0_12px_32px_rgba(11,26,45,0.18)] dark:shadow-[0_14px_34px_rgba(3,9,20,0.65)] py-1.5 z-50 text-left"
                >
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const itemCls = `w-full min-h-[42px] px-3.5 py-2 flex items-center gap-2.5 text-xs font-semibold transition cursor-pointer ${
                      item.danger
                        ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
                        : 'text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                    }`;
                    return (
                      <React.Fragment key={item.id}>
                        {item.dividerBefore && (
                          <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />
                        )}
                        {item.href ? (
                          <a
                            role="menuitem"
                            href={item.href}
                            target={item.target}
                            rel={item.rel}
                            onClick={() => setMenuOpen(false)}
                            className={itemCls}
                          >
                            {Icon && <Icon className="w-4 h-4 shrink-0 opacity-80" />}
                            <span className="truncate">{item.label}</span>
                          </a>
                        ) : (
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              item.onClick?.();
                            }}
                            className={itemCls}
                          >
                            {Icon && <Icon className="w-4 h-4 shrink-0 opacity-80" />}
                            <span className="truncate">{item.label}</span>
                          </button>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export const CoachProConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, description, confirmLabel, danger = false, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1A2D]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-confirm-title"
    >
      <div className="w-full max-w-sm rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 space-y-4 shadow-xl">
        <div className="space-y-1.5">
          <h2 id="pro-confirm-title" className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
            {title}
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] px-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white text-xs font-bold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[42px] px-5 rounded-full text-xs font-bold cursor-pointer transition ${
              danger
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-[#B7F229] hover:brightness-95 text-[#0B1A2D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const CoachProNotFoundCard: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({ title, description, actionLabel, onAction, onSyncHeader }) => {
  useEffect(() => {
    onSyncHeader({ stickyTitle: title, stickyAvatarUrl: null, stickyAvatarInitials: null, isTitleCollapsed: false });
  }, [title, onSyncHeader]);

  return (
    <section className="max-w-lg mx-auto py-8">
      <div className={`${ADMIN_CARD_CLASS} rounded-[24px] p-6 text-center space-y-4`}>
        <div className="w-12 h-12 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">{title}</h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">{description}</p>
        </div>
        <button type="button" onClick={onAction} className={ADMIN_BTN_PRIMARY}>
          {actionLabel}
        </button>
      </div>
    </section>
  );
};

/* ============================================================================
   1. DETALLE DE CLASE (/clases/:id)
   ============================================================================ */

export const CoachProClassDetail: React.FC<{
  cls: CoachProClass;
  students: CoachProStudent[];
  bonos: CoachProBono[];
  payments: CoachProPayment[];
  onToggleCompleted: (cls: CoachProClass) => void;
  onSaveNote: (classId: string, note: string) => void;
  onDelete: (classId: string) => void;
  onOpenRoute: (route: CoachProRoute) => void;
  onOpenNewPaymentForClass: (cls: CoachProClass) => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({
  cls,
  students,
  bonos,
  payments,
  onToggleCompleted,
  onSaveNote,
  onDelete,
  onOpenRoute,
  onOpenNewPaymentForClass,
  onSyncHeader,
}) => {
  const [noteText, setNoteText] = useState(cls.sessionNote || '');
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setNoteText(cls.sessionNote || '');
  }, [cls.id, cls.sessionNote]);

  const isCompleted = cls.status === 'completed';
  const isFuture = isProDateFuture(cls.date);
  const linkedBono = cls.bonoId ? bonos.find((b) => b.id === cls.bonoId) || null : null;
  const linkedPayment = payments.find((p) => p.relatedId === cls.id) || null;
  const linkedStudents = students.filter((s) => cls.studentIds.includes(s.id));

  return (
    <article
      data-pro-detail="class"
      className="max-w-3xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <ProDetailHeader
        title={cls.studentName}
        compactTitle={cls.studentName}
        initials={getInitials(cls.studentName)}
        fallbackIcon={cls.type === 'small_group' ? Calendar : undefined}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{classTypeLabel(cls.type)}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className="tabular-nums">{formatProDate(cls.date)} · {cls.time}</span>
          </>
        }
        metaLine={
          <>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{cls.venue}</span>
            </span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className={isCompleted ? 'text-[#3F6212] dark:text-[#B7F229] font-bold' : ''}>
              {isCompleted ? 'Impartida' : isFuture ? 'Programada' : 'Pendiente de confirmar'}
            </span>
          </>
        }
        actions={[
          {
            id: 'toggle-done',
            label: isCompleted ? 'Reabrir clase' : 'Marcar impartida',
            icon: isCompleted ? RotateCcw : Check,
            variant: 'primary',
            onClick: () => {
              if (!isCompleted && isFuture) {
                return;
              }
              setConfirmComplete(true);
            },
            disabled: !isCompleted && isFuture,
          },
          {
            id: 'edit-class',
            label: 'Editar',
            icon: Edit3,
            variant: 'secondary',
            onClick: () => onOpenRoute({ view: 'edit_class', id: cls.id }),
          },
        ]}
        menuItems={[
          {
            id: 'whatsapp',
            label: 'Enviar WhatsApp',
            icon: MessageCircle,
            href: `https://wa.me/${cls.studentPhone.replace(/\D/g, '')}`,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          ...(linkedStudents[0]
            ? [
                {
                  id: 'open-student',
                  label: `Ver ficha de ${linkedStudents[0].name.split(' ')[0]}`,
                  icon: User,
                  onClick: () => onOpenRoute({ view: 'student_detail', id: linkedStudents[0].id }),
                },
              ]
            : []),
          ...(cls.paymentSource === 'single' && !linkedPayment
            ? [
                {
                  id: 'register-payment',
                  label: 'Registrar pago',
                  icon: Banknote,
                  onClick: () => onOpenNewPaymentForClass(cls),
                },
              ]
            : []),
          ...(linkedBono
            ? [
                {
                  id: 'open-bono',
                  label: 'Ver bono vinculado',
                  icon: Ticket,
                  onClick: () => onOpenRoute({ view: 'bono_detail', id: linkedBono.id }),
                },
              ]
            : []),
          {
            id: 'delete-class',
            label: 'Eliminar clase',
            icon: Trash2,
            danger: true,
            dividerBefore: true,
            onClick: () => setConfirmDelete(true),
          },
        ]}
      />

      {!isCompleted && isFuture && (
        <div className="rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] px-4 py-3 text-xs font-medium text-[#475569] dark:text-slate-300 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#64748B] shrink-0" />
          <span>Esta clase es futura. Podrás confirmar asistencia cuando llegue el día.</span>
        </div>
      )}

      {/* Resumen económico y técnico */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-lg font-extrabold tabular-nums text-[#B7F229]">
            {formatMoneyEur(cls.price)}
          </div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">
            {cls.paymentSource === 'bono' ? 'Con bono' : 'Clase suelta'}
          </div>
        </div>
        <div className="border-x border-white/12">
          <div className="text-lg font-extrabold tabular-nums text-white">
            {cls.durationMinutes} min
          </div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">Duración</div>
        </div>
        <div>
          <div className="text-lg font-extrabold text-white">
            {isCompleted ? 'Sí' : 'No'}
          </div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">Impartida</div>
        </div>
      </section>

      {/* Objetivo */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-2.5`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Objetivo de la sesión</h2>
        <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">{cls.focusTopic}</p>
        {linkedBono && (
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'bono_detail', id: linkedBono.id })}
            className="mt-2 w-full rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-90 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate">{linkedBono.title}</div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                Quedan {Math.max(0, linkedBono.totalSessions - linkedBono.usedSessions)} de {linkedBono.totalSessions} sesiones
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>
        )}
        {linkedPayment && (
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'payment_detail', id: linkedPayment.id })}
            className="mt-2 w-full rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-90 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                Pago {linkedPayment.status === 'paid' ? 'cobrado' : 'pendiente'} · {linkedPayment.method}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                {formatMoneyEur(linkedPayment.amount)} · Ref. {linkedPayment.reference}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>
        )}
      </section>

      {/* Nota técnica editable */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#64748B]" />
          <span>Notas de seguimiento</span>
        </h2>
        <textarea
          rows={3}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Anota ejercicios, correcciones o puntos a repasar en la próxima clase..."
          className={ADMIN_INPUT_CLASS}
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSaveNote(cls.id, noteText.trim())}
            className={ADMIN_BTN_SECONDARY}
          >
            Guardar nota
          </button>
        </div>
      </section>

      <CoachProConfirmDialog
        open={confirmComplete}
        title={isCompleted ? 'Reabrir clase' : 'Confirmar asistencia'}
        description={
          isCompleted
            ? `¿Quieres volver a marcar la clase con ${cls.studentName} como pendiente?`
            : linkedBono
              ? `Se marcará la clase como impartida y se descontará 1 sesión de «${linkedBono.title}».`
              : `Se marcará la clase con ${cls.studentName} como impartida.`
        }
        confirmLabel={isCompleted ? 'Reabrir' : 'Confirmar'}
        onCancel={() => setConfirmComplete(false)}
        onConfirm={() => {
          setConfirmComplete(false);
          onToggleCompleted(cls);
        }}
      />

      <CoachProConfirmDialog
        open={confirmDelete}
        title="Eliminar clase"
        description={`Se eliminará la clase de ${cls.studentName} (${formatProDate(cls.date)} · ${cls.time}) de tu agenda.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          onDelete(cls.id);
        }}
      />
    </article>
  );
};

/* ============================================================================
   2. DETALLE DE ALUMNO (/alumnos/:id)
   ============================================================================ */

export const CoachProStudentDetail: React.FC<{
  student: CoachProStudent;
  classes: CoachProClass[];
  bonos: CoachProBono[];
  payments: CoachProPayment[];
  onSaveNotes: (studentId: string, notes: string) => void;
  onDelete: (studentId: string) => void;
  onScheduleForStudent: (student: CoachProStudent) => void;
  onNewBonoForStudent: (student: CoachProStudent) => void;
  onNewPaymentForStudent: (student: CoachProStudent) => void;
  onOpenRoute: (route: CoachProRoute) => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({
  student,
  classes,
  bonos,
  payments,
  onSaveNotes,
  onDelete,
  onScheduleForStudent,
  onNewBonoForStudent,
  onNewPaymentForStudent,
  onOpenRoute,
  onSyncHeader,
}) => {
  const [notes, setNotes] = useState(student.notes);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setNotes(student.notes);
  }, [student.id, student.notes]);

  const studentClasses = useMemo(
    () =>
      classes
        .filter((c) => c.studentIds.includes(student.id))
        .sort((a, b) => proClassSortKey(b).localeCompare(proClassSortKey(a))),
    [classes, student.id]
  );
  const studentBonos = useMemo(
    () => bonos.filter((b) => b.studentId === student.id),
    [bonos, student.id]
  );
  const activeBonos = studentBonos.filter((b) => b.status === 'active' && b.usedSessions < b.totalSessions);
  const remainingSessions = activeBonos.reduce((acc, b) => acc + Math.max(0, b.totalSessions - b.usedSessions), 0);

  const studentPayments = useMemo(
    () => payments.filter((p) => p.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date)),
    [payments, student.id]
  );
  const totalPaid = roundMoney(
    studentPayments.filter((p) => p.status === 'paid').reduce((acc, p) => acc + p.amount, 0)
  );
  const totalPending = roundMoney(
    studentPayments.filter((p) => p.status === 'pending').reduce((acc, p) => acc + p.amount, 0)
  );

  return (
    <article
      data-pro-detail="student"
      className="max-w-3xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <ProDetailHeader
        title={student.name}
        compactTitle={student.name}
        initials={getInitials(student.name)}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span className="tabular-nums">Nivel {formatProLevel(student.level)}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{student.hand}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{student.position}</span>
          </>
        }
        metaLine={
          <>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{student.phone}</span>
            </span>
            {student.email && (
              <>
                <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 break-all">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{student.email}</span>
                </span>
              </>
            )}
          </>
        }
        actions={[
          {
            id: 'new-class-student',
            label: 'Nueva clase',
            icon: Plus,
            variant: 'primary',
            onClick: () => onScheduleForStudent(student),
          },
          {
            id: 'new-bono-student',
            label: 'Vender bono',
            icon: Ticket,
            variant: 'secondary',
            onClick: () => onNewBonoForStudent(student),
          },
        ]}
        menuItems={[
          {
            id: 'register-payment-student',
            label: 'Registrar pago',
            icon: Banknote,
            onClick: () => onNewPaymentForStudent(student),
          },
          {
            id: 'wa-student',
            label: 'Abrir WhatsApp',
            icon: MessageCircle,
            href: `https://wa.me/${student.phone.replace(/\D/g, '')}`,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          {
            id: 'call-student',
            label: 'Llamar',
            icon: Phone,
            href: `tel:${student.phone.replace(/\s+/g, '')}`,
          },
          {
            id: 'delete-student',
            label: 'Eliminar alumno',
            icon: Trash2,
            danger: true,
            dividerBefore: true,
            onClick: () => setConfirmDelete(true),
          },
        ]}
      />

      {/* Resumen derivado de listas visibles */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-extrabold tabular-nums text-white">{studentClasses.length}</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">
              {studentClasses.length === 1 ? 'Clase' : 'Clases'}
            </div>
          </div>
          <div className="border-x border-white/12">
            <div className="text-lg font-extrabold tabular-nums text-[#B7F229]">{remainingSessions}</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Sesiones bono</div>
          </div>
          <div>
            <div className="text-lg font-extrabold tabular-nums text-white">{formatMoneyEur(totalPaid)}</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">
              {totalPending > 0 ? `Pend. ${formatMoneyEur(totalPending)}` : 'Pagado'}
            </div>
          </div>
        </div>
        <div className="pt-2.5 border-t border-white/12 text-xs text-slate-300 text-center">
          Objetivo: <span className="text-white font-semibold">{student.goal}</span>
        </div>
      </section>

      {/* Bonos del alumno */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Bonos</h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(studentBonos.length, 'bono', 'bonos')}
          </span>
        </div>
        {studentBonos.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            Este alumno no tiene bonos todavía.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {studentBonos.map((b) => {
              const left = Math.max(0, b.totalSessions - b.usedSessions);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'bono_detail', id: b.id })}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                      {b.title}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      {b.usedSessions}/{b.totalSessions} usadas · Caduca {formatDateDdMmYyyy(b.expiresDate)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-xs font-bold tabular-nums ${left > 0 ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#64748B]'}`}>
                      {left > 0 ? `${left} disp.` : 'Agotado'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Clases del alumno */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Historial y próximas clases</h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(studentClasses.length, 'clase', 'clases')}
          </span>
        </div>
        {studentClasses.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            Sin clases registradas para este alumno.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {studentClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'class_detail', id: cls.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {formatProDate(cls.date)} · {cls.time} · {classTypeLabel(cls.type)}
                  </div>
                  <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white break-words">
                    {cls.focusTopic}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">{cls.venue}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`text-[11px] font-bold ${cls.status === 'completed' ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#64748B] dark:text-slate-300'}`}>
                    {cls.status === 'completed' ? 'Impartida' : 'Programada'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Pagos */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Pagos</h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(studentPayments.length, 'pago', 'pagos')}
          </span>
        </div>
        {studentPayments.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            Sin pagos registrados.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {studentPayments.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'payment_detail', id: p.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white break-words">{p.concept}</div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    {formatProDate(p.date)} · {p.method}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">{formatMoneyEur(p.amount)}</div>
                    <div className={`text-[11px] font-bold ${p.status === 'paid' ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#64748B] dark:text-slate-300'}`}>
                      {p.status === 'paid' ? 'Cobrado' : 'Pendiente'}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Notas técnicas editables */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Notas técnicas</h2>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={ADMIN_INPUT_CLASS}
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSaveNotes(student.id, notes.trim())}
            className={ADMIN_BTN_SECONDARY}
          >
            Guardar notas
          </button>
        </div>
      </section>

      <CoachProConfirmDialog
        open={confirmDelete}
        title="Eliminar alumno"
        description={`Se eliminará la ficha de ${student.name} de tu cartera de alumnos.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          onDelete(student.id);
        }}
      />
    </article>
  );
};

/* ============================================================================
   3. DETALLE DE BONO (/bonos/:id)
   ============================================================================ */

export const CoachProBonoDetail: React.FC<{
  bono: CoachProBono;
  classes: CoachProClass[];
  payments: CoachProPayment[];
  onConsumeSession: (bonoId: string) => void;
  onDelete: (bonoId: string) => void;
  onScheduleWithBono: (bono: CoachProBono) => void;
  onOpenRoute: (route: CoachProRoute) => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({
  bono,
  classes,
  payments,
  onConsumeSession,
  onDelete,
  onScheduleWithBono,
  onOpenRoute,
  onSyncHeader,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const remaining = Math.max(0, bono.totalSessions - bono.usedSessions);
  const progressPct = bono.totalSessions > 0 ? Math.min(100, Math.round((bono.usedSessions / bono.totalSessions) * 100)) : 0;
  const linkedClasses = classes.filter((c) => c.bonoId === bono.id).sort((a, b) => proClassSortKey(b).localeCompare(proClassSortKey(a)));
  const linkedPayment = payments.find((p) => p.relatedId === bono.id) || null;

  return (
    <article
      data-pro-detail="bono"
      className="max-w-3xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <ProDetailHeader
        title={bono.title}
        compactTitle={bono.title}
        initials="BN"
        fallbackIcon={Ticket}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{bono.studentName}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className="tabular-nums">{formatMoneyEur(bono.price)}</span>
          </>
        }
        metaLine={
          <span className="tabular-nums">
            Comprado {formatDateDdMmYyyy(bono.purchasedDate)} · Caduca {formatDateDdMmYyyy(bono.expiresDate)}
          </span>
        }
        actions={[
          {
            id: 'consume-bono',
            label: remaining > 0 ? 'Descontar 1 sesión' : 'Bono agotado',
            icon: Check,
            variant: 'primary',
            disabled: remaining <= 0,
            onClick: () => onConsumeSession(bono.id),
          },
          {
            id: 'schedule-bono',
            label: 'Agendar clase',
            icon: Plus,
            variant: 'secondary',
            disabled: remaining <= 0,
            onClick: () => onScheduleWithBono(bono),
          },
        ]}
        menuItems={[
          {
            id: 'open-bono-student',
            label: 'Ver ficha del alumno',
            icon: User,
            onClick: () => onOpenRoute({ view: 'student_detail', id: bono.studentId }),
          },
          ...(linkedPayment
            ? [
                {
                  id: 'open-bono-payment',
                  label: 'Ver pago asociado',
                  icon: Banknote,
                  onClick: () => onOpenRoute({ view: 'payment_detail', id: linkedPayment.id }),
                },
              ]
            : []),
          {
            id: 'delete-bono',
            label: 'Eliminar bono',
            icon: Trash2,
            danger: true,
            dividerBefore: true,
            onClick: () => setConfirmDelete(true),
          },
        ]}
      />

      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-300">Sesiones disponibles</div>
            <div className="text-3xl font-extrabold tabular-nums text-[#B7F229] leading-tight mt-0.5">
              {remaining} <span className="text-base font-bold text-slate-300">/ {bono.totalSessions}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-slate-300">Estado</div>
            <div className="text-sm font-bold text-white mt-0.5">{remaining > 0 ? 'Activo' : 'Agotado'}</div>
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
          <div className="h-full rounded-full bg-[#B7F229] transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
        {bono.notes && <p className="text-xs text-slate-300 leading-relaxed">{bono.notes}</p>}
      </section>

      {linkedPayment && (
        <section className={ADMIN_DIVIDER_LIST_CLASS}>
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'payment_detail', id: linkedPayment.id })}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Pago · {linkedPayment.method}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                {formatProDate(linkedPayment.date)} · Ref. {linkedPayment.reference}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                {formatMoneyEur(linkedPayment.amount)}
              </span>
              <ChevronRight className="w-4 h-4 text-[#64748B]" />
            </div>
          </button>
        </section>
      )}

      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white">Clases vinculadas</h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(linkedClasses.length, 'clase', 'clases')}
          </span>
        </div>
        {linkedClasses.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            Ninguna clase vinculada todavía.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {linkedClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'class_detail', id: cls.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {formatProDate(cls.date)} · {cls.time}
                  </div>
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">{cls.focusTopic}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`text-[11px] font-bold ${cls.status === 'completed' ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#64748B]'}`}>
                    {cls.status === 'completed' ? 'Impartida' : 'Programada'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <CoachProConfirmDialog
        open={confirmDelete}
        title="Eliminar bono"
        description={`Se eliminará «${bono.title}» de ${bono.studentName}.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          onDelete(bono.id);
        }}
      />
    </article>
  );
};

/* ============================================================================
   4. DETALLE DE PAGO (/pagos/:id)
   ============================================================================ */

export const CoachProPaymentDetail: React.FC<{
  payment: CoachProPayment;
  onTogglePaid: (paymentId: string) => void;
  onCopyReceipt: (payment: CoachProPayment) => void;
  onDelete: (paymentId: string) => void;
  onOpenRoute: (route: CoachProRoute) => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({ payment, onTogglePaid, onCopyReceipt, onDelete, onOpenRoute, onSyncHeader }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isPaid = payment.status === 'paid';

  return (
    <article
      data-pro-detail="payment"
      className="max-w-3xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <ProDetailHeader
        title={formatMoneyEur(payment.amount)}
        compactTitle={`${formatMoneyEur(payment.amount)} · ${payment.studentName}`}
        initials="PG"
        fallbackIcon={Banknote}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{payment.studentName}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className={isPaid ? 'text-[#3F6212] dark:text-[#B7F229] font-bold' : ''}>
              {isPaid ? 'Cobrado' : 'Pendiente'}
            </span>
          </>
        }
        metaLine={
          <span className="tabular-nums">
            {payment.method} · {formatProDate(payment.date)} · Ref. {payment.reference}
          </span>
        }
        actions={[
          isPaid
            ? {
                id: 'copy-receipt',
                label: 'Copiar recibo',
                icon: Copy,
                variant: 'primary',
                onClick: () => onCopyReceipt(payment),
              }
            : {
                id: 'mark-paid',
                label: 'Marcar como cobrado',
                icon: Check,
                variant: 'primary',
                onClick: () => onTogglePaid(payment.id),
              },
        ]}
        menuItems={[
          {
            id: 'open-pay-student',
            label: 'Ver ficha del alumno',
            icon: User,
            onClick: () => onOpenRoute({ view: 'student_detail', id: payment.studentId }),
          },
          ...(payment.relatedId && payment.kind === 'bono'
            ? [
                {
                  id: 'open-pay-bono',
                  label: 'Ver bono vinculado',
                  icon: Ticket,
                  onClick: () => onOpenRoute({ view: 'bono_detail', id: payment.relatedId! }),
                },
              ]
            : []),
          ...(payment.relatedId && payment.kind === 'single_class'
            ? [
                {
                  id: 'open-pay-class',
                  label: 'Ver clase vinculada',
                  icon: Calendar,
                  onClick: () => onOpenRoute({ view: 'class_detail', id: payment.relatedId! }),
                },
              ]
            : []),
          ...(isPaid
            ? [
                {
                  id: 'reopen-payment',
                  label: 'Marcar como pendiente',
                  icon: RotateCcw,
                  onClick: () => onTogglePaid(payment.id),
                },
              ]
            : []),
          {
            id: 'delete-payment',
            label: 'Eliminar pago',
            icon: Trash2,
            danger: true,
            dividerBefore: true,
            onClick: () => setConfirmDelete(true),
          },
        ]}
      />

      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Detalle del movimiento</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Concepto</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white mt-0.5">{payment.concept}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Método</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white mt-0.5">{payment.method}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Fecha</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
              {formatDateDdMmYyyy(normalizeProDateIso(payment.date))}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Referencia</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
              {payment.reference}
            </div>
          </div>
        </div>
        {payment.notes && (
          <p className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#64748B] dark:text-slate-400">
            {payment.notes}
          </p>
        )}
      </section>

      <CoachProConfirmDialog
        open={confirmDelete}
        title="Eliminar pago"
        description={`Se eliminará el pago de ${formatMoneyEur(payment.amount)} de ${payment.studentName}.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          onDelete(payment.id);
        }}
      />
    </article>
  );
};

/* ============================================================================
   5. FORMULARIO CLASE (/clases/nueva y /clases/:id/editar)
   ============================================================================ */

export interface CoachProClassFormValues {
  type: CoachProClassType;
  studentIds: string[];
  studentName: string;
  studentPhone: string;
  venue: string;
  date: string;
  time: string;
  durationMinutes: number;
  price: number;
  paymentSource: 'bono' | 'single';
  bonoId?: string;
  focusTopic: string;
}

export const CoachProClassFormPage: React.FC<{
  mode: 'create' | 'edit';
  students: CoachProStudent[];
  bonos: CoachProBono[];
  settings: CoachProSettings;
  initialClass?: CoachProClass;
  initialDraft?: Partial<CoachProClassFormValues>;
  onSubmit: (values: CoachProClassFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({
  mode,
  students,
  bonos,
  settings,
  initialClass,
  initialDraft,
  onSubmit,
  onCancel,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const defaultType: CoachProClassType = initialClass?.type || initialDraft?.type || 'individual';
  const rateForType = (t: CoachProClassType) =>
    t === 'pair' ? settings.pairRate : t === 'small_group' ? settings.smallGroupRate : settings.individualRate;

  const [type, setType] = useState<CoachProClassType>(defaultType);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialClass?.studentIds[0] || initialDraft?.studentIds?.[0] || ''
  );
  const [customStudentName, setCustomStudentName] = useState<string>(
    initialClass?.studentName || initialDraft?.studentName || ''
  );
  const [phone, setPhone] = useState<string>(
    initialClass?.studentPhone || initialDraft?.studentPhone || ''
  );
  const [venue, setVenue] = useState<string>(
    initialClass?.venue || initialDraft?.venue || COACH_PRO_VENUES[0]
  );
  const [date, setDate] = useState<string>(
    initialClass ? normalizeProDateIso(initialClass.date) : initialDraft?.date || getTodayIso()
  );
  const [time, setTime] = useState<string>(
    initialClass?.time || initialDraft?.time || '18:00 - 19:00'
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    initialClass?.durationMinutes || settings.defaultDurationMinutes
  );
  const [price, setPrice] = useState<string>(
    String(initialClass?.price ?? initialDraft?.price ?? rateForType(defaultType))
  );
  const [paymentSource, setPaymentSource] = useState<'bono' | 'single'>(
    initialClass?.paymentSource || initialDraft?.paymentSource || 'single'
  );
  const [bonoId, setBonoId] = useState<string>(
    initialClass?.bonoId || initialDraft?.bonoId || ''
  );
  const [focusTopic, setFocusTopic] = useState<string>(initialClass?.focusTopic || '');
  const [error, setError] = useState<string | null>(null);

  useStickyCollapse(
    titleRef,
    { stickyTitle: mode === 'create' ? 'Nueva clase' : 'Editar clase', stickyAvatarUrl: null, stickyAvatarInitials: null },
    onSyncHeader
  );

  const studentActiveBonos = useMemo(() => {
    if (!selectedStudentId) return [];
    return bonos.filter(
      (b) => b.studentId === selectedStudentId && b.usedSessions < b.totalSessions
    );
  }, [bonos, selectedStudentId]);

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    setError(null);
    const st = students.find((s) => s.id === id);
    if (st) {
      setCustomStudentName(st.name);
      setPhone(st.phone);
      const firstBono = bonos.find((b) => b.studentId === id && b.usedSessions < b.totalSessions);
      if (firstBono && paymentSource === 'bono') {
        setBonoId(firstBono.id);
      } else {
        setBonoId('');
      }
    } else {
      setCustomStudentName('');
      setPhone('');
      setBonoId('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customStudentName.trim();
    if (!trimmedName) {
      setError('Selecciona un alumno o escribe el nombre para programar la clase.');
      return;
    }
    if (!date) {
      setError('Elige una fecha válida.');
      return;
    }
    if (mode === 'create' && date < getTodayIso()) {
      setError('No puedes programar una clase nueva en una fecha pasada.');
      return;
    }
    const numericPrice = Number(price.replace(',', '.'));
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Introduce un importe válido.');
      return;
    }
    setError(null);
    onSubmit({
      type,
      studentIds: selectedStudentId ? [selectedStudentId] : [],
      studentName: trimmedName,
      studentPhone: phone.trim() || '+34 600 00 00 00',
      venue,
      date,
      time,
      durationMinutes,
      price: roundMoney(numericPrice),
      paymentSource: paymentSource === 'bono' && bonoId ? 'bono' : 'single',
      bonoId: paymentSource === 'bono' && bonoId ? bonoId : undefined,
      focusTopic: focusTopic.trim() || 'Tecnificación general y táctica en pista.',
    });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      data-pro-form="class"
      className="max-w-2xl mx-auto space-y-5 pb-10 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1 px-0.5">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Setmio Pro · Agenda privada
        </p>
        <h1
          ref={titleRef}
          className="text-[24px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {mode === 'create' ? 'Nueva clase' : 'Editar clase'}
        </h1>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Tipo y alumno</h2>

        <div className="grid grid-cols-3 gap-2">
          {([
            { id: 'individual', label: 'Individual' },
            { id: 'pair', label: 'Pareja' },
            { id: 'small_group', label: 'Grupo' },
          ] as { id: CoachProClassType; label: string }[]).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setType(opt.id);
                if (mode === 'create') setPrice(String(rateForType(opt.id)));
              }}
              className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                type === opt.id
                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="pro-class-student" className={ADMIN_FORM_LABEL_CLASS}>
            Alumno de tu cartera
          </label>
          <select
            id="pro-class-student"
            value={selectedStudentId}
            onChange={(e) => handleSelectStudent(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          >
            <option value="">Selecciona un alumno...</option>
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} · Nivel {formatProLevel(st.level)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-class-name" className={ADMIN_FORM_LABEL_CLASS}>
              Nombre en agenda
            </label>
            <input
              id="pro-class-name"
              type="text"
              value={customStudentName}
              onChange={(e) => {
                setCustomStudentName(e.target.value);
                setError(null);
              }}
              placeholder={type === 'pair' ? 'Ej. Martín y Sergio' : 'Nombre del alumno'}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="pro-class-phone" className={ADMIN_FORM_LABEL_CLASS}>
              Teléfono
            </label>
            <input
              id="pro-class-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+34 600 00 00 00"
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>
      </section>

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Fecha, hora y pista</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-class-date" className={ADMIN_FORM_LABEL_CLASS}>
              Fecha
            </label>
            <input
              id="pro-class-date"
              type="date"
              min={mode === 'create' ? getTodayIso() : undefined}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError(null);
              }}
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="pro-class-time" className={ADMIN_FORM_LABEL_CLASS}>
              Franja horaria
            </label>
            <select
              id="pro-class-time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            >
              {COACH_PRO_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-class-venue" className={ADMIN_FORM_LABEL_CLASS}>
              Ubicación / Pista
            </label>
            <select
              id="pro-class-venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {COACH_PRO_VENUES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pro-class-duration" className={ADMIN_FORM_LABEL_CLASS}>
              Duración
            </label>
            <select
              id="pro-class-duration"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            >
              <option value={60}>60 minutos</option>
              <option value={90}>90 minutos</option>
              <option value={120}>120 minutos</option>
            </select>
          </div>
        </div>
      </section>

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Cobro y objetivo</h2>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setPaymentSource('single');
              setBonoId('');
            }}
            className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
              paymentSource === 'single'
                ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            Clase suelta
          </button>
          <button
            type="button"
            onClick={() => setPaymentSource('bono')}
            className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
              paymentSource === 'bono'
                ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            Usar bono
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-class-price" className={ADMIN_FORM_LABEL_CLASS}>
              Importe (€)
            </label>
            <input
              id="pro-class-price"
              type="text"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            />
          </div>

          {paymentSource === 'bono' && (
            <div>
              <label htmlFor="pro-class-bono" className={ADMIN_FORM_LABEL_CLASS}>
                Bono del alumno
              </label>
              <select
                id="pro-class-bono"
                value={bonoId}
                onChange={(e) => setBonoId(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="">
                  {studentActiveBonos.length === 0 ? 'Sin bonos activos' : 'Elige un bono...'}
                </option>
                {studentActiveBonos.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({Math.max(0, b.totalSessions - b.usedSessions)} disp.)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="pro-class-topic" className={ADMIN_FORM_LABEL_CLASS}>
            Objetivo técnico
          </label>
          <textarea
            id="pro-class-topic"
            rows={2}
            value={focusTopic}
            onChange={(e) => setFocusTopic(e.target.value)}
            placeholder="Ej. Bandeja cruzada y transición defensa-ataque..."
            className={ADMIN_INPUT_CLASS}
          />
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
          Cancelar
        </button>
        <button type="submit" className={ADMIN_BTN_PRIMARY}>
          {mode === 'create' ? 'Guardar clase' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
};

/* ============================================================================
   6. FORMULARIO NUEVO ALUMNO (/alumnos/nuevo)
   ============================================================================ */

export const CoachProStudentFormPage: React.FC<{
  onSubmit: (student: Omit<CoachProStudent, 'id' | 'joinedDate'>) => void;
  onCancel: () => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({ onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState('3.25');
  const [hand, setHand] = useState<CoachProStudent['hand']>('Diestro');
  const [position, setPosition] = useState<CoachProStudent['position']>('Drive');
  const [goal, setGoal] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useStickyCollapse(titleRef, { stickyTitle: 'Nuevo alumno', stickyAvatarUrl: null, stickyAvatarInitials: null }, onSyncHeader);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Escribe el nombre del alumno.');
      return;
    }
    const lvl = Number(level.replace(',', '.'));
    setError(null);
    onSubmit({
      name: name.trim(),
      phone: phone.trim() || '+34 600 00 00 00',
      email: email.trim() || undefined,
      level: Number.isNaN(lvl) ? 3.0 : Math.min(7, Math.max(1, lvl)),
      hand,
      position,
      goal: goal.trim() || 'Mejorar regularidad y técnica global.',
      notes: notes.trim() || 'Sin notas técnicas todavía.',
    });
  };

  return (
    <form onSubmit={handleSubmit} data-pro-form="student" className="max-w-2xl mx-auto space-y-5 pb-10">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Setmio Pro · Alumnos</p>
        <h1 ref={titleRef} className="text-[24px] sm:text-[28px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Nuevo alumno
        </h1>
      </header>

      {error && (
        <div role="alert" className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos de contacto</h2>
        <div>
          <label htmlFor="pro-st-name" className={ADMIN_FORM_LABEL_CLASS}>Nombre completo</label>
          <input id="pro-st-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setError(null); }} placeholder="Ej. Álvaro Pérez" className={ADMIN_INPUT_CLASS} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-st-phone" className={ADMIN_FORM_LABEL_CLASS}>Teléfono</label>
            <input id="pro-st-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+34 600 00 00 00" className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
          </div>
          <div>
            <label htmlFor="pro-st-email" className={ADMIN_FORM_LABEL_CLASS}>Correo (opcional)</label>
            <input id="pro-st-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alumno@correo.es" className={ADMIN_INPUT_CLASS} />
          </div>
        </div>
      </section>

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Perfil de juego</h2>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="pro-st-level" className={ADMIN_FORM_LABEL_CLASS}>Nivel</label>
            <input id="pro-st-level" type="text" inputMode="decimal" value={level} onChange={(e) => setLevel(e.target.value)} className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
          </div>
          <div>
            <label htmlFor="pro-st-hand" className={ADMIN_FORM_LABEL_CLASS}>Mano</label>
            <select id="pro-st-hand" value={hand} onChange={(e) => setHand(e.target.value as CoachProStudent['hand'])} className={ADMIN_INPUT_CLASS}>
              <option value="Diestro">Diestro</option>
              <option value="Diestra">Diestra</option>
              <option value="Zurdo">Zurdo</option>
              <option value="Zurda">Zurda</option>
            </select>
          </div>
          <div>
            <label htmlFor="pro-st-pos" className={ADMIN_FORM_LABEL_CLASS}>Lado</label>
            <select id="pro-st-pos" value={position} onChange={(e) => setPosition(e.target.value as CoachProStudent['position'])} className={ADMIN_INPUT_CLASS}>
              <option value="Drive">Drive</option>
              <option value="Revés">Revés</option>
              <option value="Ambas">Ambas</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="pro-st-goal" className={ADMIN_FORM_LABEL_CLASS}>Objetivo principal</label>
          <input id="pro-st-goal" type="text" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Ej. Ganar consistencia en globo y volea" className={ADMIN_INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="pro-st-notes" className={ADMIN_FORM_LABEL_CLASS}>Notas iniciales</label>
          <textarea id="pro-st-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={ADMIN_INPUT_CLASS} />
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
        <button type="submit" className={ADMIN_BTN_PRIMARY}>Guardar alumno</button>
      </div>
    </form>
  );
};

/* ============================================================================
   7. FORMULARIO NUEVO BONO (/bonos/nuevo)
   ============================================================================ */

export const CoachProBonoFormPage: React.FC<{
  students: CoachProStudent[];
  settings: CoachProSettings;
  preselectedStudentId?: string;
  onSubmit: (payload: {
    studentId: string;
    studentName: string;
    title: string;
    totalSessions: number;
    price: number;
    method: CoachProPaymentMethod;
    paid: boolean;
    notes?: string;
  }) => void;
  onCancel: () => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({ students, settings, preselectedStudentId = '', onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [studentId, setStudentId] = useState(preselectedStudentId);
  const [packPreset, setPackPreset] = useState<'5' | '10' | 'custom'>('5');
  const [title, setTitle] = useState('Bono 5 clases individuales');
  const [totalSessions, setTotalSessions] = useState('5');
  const [price, setPrice] = useState(String(settings.bono5Rate));
  const [method, setMethod] = useState<CoachProPaymentMethod>('Bizum');
  const [paid, setPaid] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useStickyCollapse(titleRef, { stickyTitle: 'Nuevo bono', stickyAvatarUrl: null, stickyAvatarInitials: null }, onSyncHeader);

  const applyPreset = (p: '5' | '10' | 'custom') => {
    setPackPreset(p);
    if (p === '5') {
      setTitle('Bono 5 clases individuales');
      setTotalSessions('5');
      setPrice(String(settings.bono5Rate));
    } else if (p === '10') {
      setTitle('Bono 10 clases individuales');
      setTotalSessions('10');
      setPrice(String(settings.bono10Rate));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find((s) => s.id === studentId);
    if (!st) {
      setError('Selecciona el alumno que adquiere el bono.');
      return;
    }
    const sessionsNum = Math.max(1, Number(totalSessions) || 1);
    const amount = Number(price.replace(',', '.'));
    if (Number.isNaN(amount) || amount <= 0) {
      setError('Introduce un precio válido.');
      return;
    }
    setError(null);
    onSubmit({
      studentId: st.id,
      studentName: st.name,
      title: title.trim() || `Bono ${sessionsNum} sesiones`,
      totalSessions: sessionsNum,
      price: roundMoney(amount),
      method,
      paid,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} data-pro-form="bono" className="max-w-2xl mx-auto space-y-5 pb-10">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Setmio Pro · Bonos y pagos</p>
        <h1 ref={titleRef} className="text-[24px] sm:text-[28px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Nuevo bono
        </h1>
      </header>

      {error && (
        <div role="alert" className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Alumno y formato</h2>
        <div>
          <label htmlFor="pro-bn-student" className={ADMIN_FORM_LABEL_CLASS}>Alumno</label>
          <select id="pro-bn-student" value={studentId} onChange={(e) => { setStudentId(e.target.value); setError(null); }} className={ADMIN_INPUT_CLASS}>
            <option value="">Selecciona un alumno...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([
            { id: '5', label: '5 clases' },
            { id: '10', label: '10 clases' },
            { id: 'custom', label: 'Personalizado' },
          ] as const).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${
                packPreset === p.id
                  ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="pro-bn-title" className={ADMIN_FORM_LABEL_CLASS}>Nombre del bono</label>
          <input id="pro-bn-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={ADMIN_INPUT_CLASS} />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-bn-sessions" className={ADMIN_FORM_LABEL_CLASS}>Sesiones</label>
            <input id="pro-bn-sessions" type="number" min={1} max={50} value={totalSessions} onChange={(e) => setTotalSessions(e.target.value)} className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
          </div>
          <div>
            <label htmlFor="pro-bn-price" className={ADMIN_FORM_LABEL_CLASS}>Precio (€)</label>
            <input id="pro-bn-price" type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
          </div>
        </div>
      </section>

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Cobro asociado</h2>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setPaid(true)} className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${paid ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]' : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'}`}>
            Cobrado ahora
          </button>
          <button type="button" onClick={() => setPaid(false)} className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${!paid ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]' : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'}`}>
            Dejar pendiente
          </button>
        </div>
        <div>
          <label htmlFor="pro-bn-method" className={ADMIN_FORM_LABEL_CLASS}>Método de pago</label>
          <select id="pro-bn-method" value={method} onChange={(e) => setMethod(e.target.value as CoachProPaymentMethod)} className={ADMIN_INPUT_CLASS}>
            {COACH_PRO_PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pro-bn-notes" className={ADMIN_FORM_LABEL_CLASS}>Notas (opcional)</label>
          <textarea id="pro-bn-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={ADMIN_INPUT_CLASS} />
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
        <button type="submit" className={ADMIN_BTN_PRIMARY}>Crear bono</button>
      </div>
    </form>
  );
};

/* ============================================================================
   8. FORMULARIO REGISTRAR PAGO (/pagos/nuevo)
   ============================================================================ */

export const CoachProPaymentFormPage: React.FC<{
  students: CoachProStudent[];
  initialDraft?: { studentId?: string; concept?: string; amount?: number; relatedId?: string; kind?: 'bono' | 'single_class' };
  onSubmit: (payload: Omit<CoachProPayment, 'id' | 'reference'>) => void;
  onCancel: () => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({ students, initialDraft, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [studentId, setStudentId] = useState(initialDraft?.studentId || '');
  const [concept, setConcept] = useState(initialDraft?.concept || '');
  const [amount, setAmount] = useState(initialDraft?.amount ? String(initialDraft.amount) : '');
  const [method, setMethod] = useState<CoachProPaymentMethod>('Bizum');
  const [date, setDate] = useState(getTodayIso());
  const [status, setStatus] = useState<'paid' | 'pending'>('paid');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useStickyCollapse(titleRef, { stickyTitle: 'Registrar pago', stickyAvatarUrl: null, stickyAvatarInitials: null }, onSyncHeader);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find((s) => s.id === studentId);
    if (!st) {
      setError('Selecciona el alumno.');
      return;
    }
    const num = Number(amount.replace(',', '.'));
    if (Number.isNaN(num) || num <= 0) {
      setError('Introduce un importe mayor que cero.');
      return;
    }
    setError(null);
    onSubmit({
      studentId: st.id,
      studentName: st.name,
      concept: concept.trim() || 'Clase privada',
      kind: initialDraft?.kind || 'single_class',
      relatedId: initialDraft?.relatedId,
      date: date || getTodayIso(),
      amount: roundMoney(num),
      method,
      status,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} data-pro-form="payment" className="max-w-2xl mx-auto space-y-5 pb-10">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Setmio Pro · Bonos y pagos</p>
        <h1 ref={titleRef} className="text-[24px] sm:text-[28px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Registrar pago
        </h1>
      </header>

      {error && (
        <div role="alert" className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className={ADMIN_FORM_SECTION_CLASS}>
        <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos del cobro</h2>
        <div>
          <label htmlFor="pro-pg-student" className={ADMIN_FORM_LABEL_CLASS}>Alumno</label>
          <select id="pro-pg-student" value={studentId} onChange={(e) => { setStudentId(e.target.value); setError(null); }} className={ADMIN_INPUT_CLASS}>
            <option value="">Selecciona un alumno...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pro-pg-concept" className={ADMIN_FORM_LABEL_CLASS}>Concepto</label>
          <input id="pro-pg-concept" type="text" value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Ej. Clase individual suelta (60 min)" className={ADMIN_INPUT_CLASS} />
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-pg-amount" className={ADMIN_FORM_LABEL_CLASS}>Importe (€)</label>
            <input id="pro-pg-amount" type="text" inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value); setError(null); }} placeholder="45" className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
          </div>
          <div>
            <label htmlFor="pro-pg-date" className={ADMIN_FORM_LABEL_CLASS}>Fecha</label>
            <input id="pro-pg-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pro-pg-method" className={ADMIN_FORM_LABEL_CLASS}>Método</label>
            <select id="pro-pg-method" value={method} onChange={(e) => setMethod(e.target.value as CoachProPaymentMethod)} className={ADMIN_INPUT_CLASS}>
              {COACH_PRO_PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <span className={ADMIN_FORM_LABEL_CLASS}>Estado</span>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setStatus('paid')} className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${status === 'paid' ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]' : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'}`}>Cobrado</button>
              <button type="button" onClick={() => setStatus('pending')} className={`min-h-[42px] rounded-full text-xs font-bold border transition cursor-pointer ${status === 'pending' ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]' : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#475569] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'}`}>Pendiente</button>
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="pro-pg-notes" className={ADMIN_FORM_LABEL_CLASS}>Notas (opcional)</label>
          <textarea id="pro-pg-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={ADMIN_INPUT_CLASS} />
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
        <button type="submit" className={ADMIN_BTN_PRIMARY}>Guardar pago</button>
      </div>
    </form>
  );
};

/* ============================================================================
   9. MI PERFIL (/perfil)
   ============================================================================ */

export const CoachProProfilePage: React.FC<{
  profile: CoachProProfile;
  avatarUrl?: string | null;
  onSave: (next: CoachProProfile) => void;
  onSyncHeader: (next: CoachProHeaderSyncPayload) => void;
}> = ({ profile, avatarUrl, onSave, onSyncHeader }) => {
  const [draft, setDraft] = useState(profile);
  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...draft, name: draft.name.trim() || profile.name });
  };

  return (
    <article data-pro-detail="profile" className="max-w-3xl mx-auto space-y-5 pb-8">
      <ProDetailHeader
        title={profile.name}
        compactTitle={profile.name}
        avatarUrl={avatarUrl || null}
        initials={getInitials(profile.name)}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{profile.title}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{profile.city}</span>
          </>
        }
        metaLine={
          <>
            <span className="tabular-nums">{profile.phone}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{profile.email}</span>
          </>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos públicos y contacto</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="pro-pf-name" className={ADMIN_FORM_LABEL_CLASS}>Nombre visible</label>
              <input id="pro-pf-name" type="text" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div>
              <label htmlFor="pro-pf-title" className={ADMIN_FORM_LABEL_CLASS}>Título profesional</label>
              <input id="pro-pf-title" type="text" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="pro-pf-phone" className={ADMIN_FORM_LABEL_CLASS}>Teléfono</label>
              <input id="pro-pf-phone" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={`${ADMIN_INPUT_CLASS} tabular-nums`} />
            </div>
            <div>
              <label htmlFor="pro-pf-email" className={ADMIN_FORM_LABEL_CLASS}>Correo electrónico</label>
              <input id="pro-pf-email" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="pro-pf-city" className={ADMIN_FORM_LABEL_CLASS}>Zona de entrenamiento</label>
              <input id="pro-pf-city" type="text" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div>
              <label htmlFor="pro-pf-cert" className={ADMIN_FORM_LABEL_CLASS}>Titulación</label>
              <input id="pro-pf-cert" type="text" value={draft.certification} onChange={(e) => setDraft({ ...draft, certification: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div>
            <label htmlFor="pro-pf-spec" className={ADMIN_FORM_LABEL_CLASS}>Especialidades</label>
            <input id="pro-pf-spec" type="text" value={draft.specialties} onChange={(e) => setDraft({ ...draft, specialties: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="pro-pf-bio" className={ADMIN_FORM_LABEL_CLASS}>Presentación</label>
            <textarea id="pro-pf-bio" rows={3} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`}>
            Guardar perfil
          </button>
        </div>
      </form>
    </article>
  );
};
