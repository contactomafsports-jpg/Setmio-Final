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
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trophy,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { CustomerItem, OpenMatch } from '../../types/database';
import { formatDateDdMmYyyy, getTodayIso } from '../../lib/format';
import { cleanCourtDisplayName } from '../../lib/bookingStatus';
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
import { getInitials, resolvePlayerAvatarUrl } from '../admin/modalShared';
import {
  CLUB_COACH_COURTS,
  COACH_TIME_SLOTS,
  DEFAULT_COACH_ID,
  computePayrollTotals,
  findCourtConflict,
  findFirstFreeCourtAndSlot,
  formatCoachLevel,
  formatCoachMatchSchedule,
  formatEur,
  formatSessionDate,
  getMonitorNameById,
  getSessionsForStudent,
  isSessionFutureDay,
  normalizeCoachCourtName,
  normalizeSessionDateForInput,
  pluralizeEs,
  resolveStudentByNameOrId,
  roundCurrency,
  sessionSortKey,
  sessionTypeLabel,
  slugifyStudentKey,
  type AssignedSchoolGroup,
  type ClubCoachRoute,
  type ClubCoachSession,
  type ClubCoachStudent,
  type CoachMonitor,
  type CoachPayrollRecord,
  type CoachProfileInfo,
  type CoachScheduleDay,
  type CoachScope,
} from './clubCoachData';
import {
  academyCourtStatusLabel,
  academyVenueTypeLabel,
  defaultCourtStatusForVenueType,
  formatAcademyVenueCostSummary,
  resolveAcademyCourtStatus,
  resolveAcademyVenueForEntity,
  type AcademyCourtStatus,
  type AcademyVenue,
} from '../../data/academyEliteData';

export interface CoachHeaderSyncPayload {
  stickyTitle: string;
  stickyAvatarUrl?: string | null;
  stickyAvatarInitials?: string | null;
  isTitleCollapsed: boolean;
}

interface CoachDetailActionItem {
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

interface CoachDetailMenuItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  dividerBefore?: boolean;
}

function useStickyHeaderCollapse(
  titleRef: React.RefObject<HTMLElement | null>,
  payload: Omit<CoachHeaderSyncPayload, 'isTitleCollapsed'>,
  onSyncHeader: (next: CoachHeaderSyncPayload) => void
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

interface CoachDetailHeaderProps {
  title: string;
  compactTitle?: string;
  avatarUrl?: string | null;
  initials: string;
  fallbackIcon?: LucideIcon;
  roleLine: React.ReactNode;
  metaLine?: React.ReactNode;
  actions?: CoachDetailActionItem[];
  menuItems?: CoachDetailMenuItem[];
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

const CoachDetailHeader: React.FC<CoachDetailHeaderProps> = ({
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
  const [menuAlign, setMenuAlign] = useState<'left' | 'center' | 'right'>('right');
  const menuWrapperRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc, true);
    };
  }, [menuOpen]);

  const effectiveAvatarUrl = avatarUrl && !imgError ? avatarUrl : null;

  useStickyHeaderCollapse(
    titleRef,
    {
      stickyTitle: compactTitle || title,
      stickyAvatarUrl: effectiveAvatarUrl,
      stickyAvatarInitials: initials,
    },
    onSyncHeader
  );

  const toggleMenu = () => {
    if (!menuOpen && menuButtonRef.current && typeof window !== 'undefined') {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const menuWidth = 224;
      const fitsRight = rect.right >= menuWidth + 12;
      const fitsLeft = vw - rect.left >= menuWidth + 12;
      if (fitsRight && !fitsLeft) setMenuAlign('right');
      else if (fitsLeft && !fitsRight) setMenuAlign('left');
      else if (fitsRight && rect.right > vw * 0.65) setMenuAlign('right');
      else if (fitsLeft && rect.left < vw * 0.35) setMenuAlign('left');
      else setMenuAlign('center');
    }
    setMenuOpen((prev) => !prev);
  };

  return (
    <header className="w-full pt-1 pb-2 flex flex-col items-center text-center">
      <div
        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0 shadow-2xs"
        aria-label={title}
      >
        {effectiveAvatarUrl ? (
          <img
            src={effectiveAvatarUrl}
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
        className="mt-3.5 px-2 text-[22px] sm:text-[28px] leading-[1.2] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center text-balance break-words max-w-full"
      >
        {title}
      </h1>

      <div className="mt-2 space-y-1.5 max-w-xl mx-auto w-full">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[13px] sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
          {roleLine}
        </div>
        {metaLine && (
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {metaLine}
          </div>
        )}
      </div>

      {(actions.length > 0 || menuItems.length > 0) && (
        <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2 w-full">
          {actions.map((act) => {
            const Icon = act.icon;
            const pillClass =
              act.variant === 'primary'
                ? 'min-h-[44px] px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap'
                : 'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap';

            if (act.href) {
              return (
                <a
                  key={act.id}
                  href={act.href}
                  target={act.target}
                  rel={act.rel}
                  className={pillClass}
                >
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
                aria-disabled={act.disabled || undefined}
                onClick={act.disabled ? undefined : act.onClick}
                className={`${pillClass} ${
                  act.disabled
                    ? 'opacity-50 cursor-not-allowed active:scale-100 hover:brightness-100'
                    : ''
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{act.label}</span>
              </button>
            );
          })}

          {menuItems.length > 0 && (
            <div className="relative" ref={menuWrapperRef}>
              <button
                ref={menuButtonRef}
                type="button"
                onClick={toggleMenu}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Más opciones"
                className="min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" />
                <span>Más</span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className={`absolute top-full mt-2 w-56 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-50 text-left animate-in fade-in zoom-in-95 duration-100 motion-reduce:animate-none ${
                    menuAlign === 'right'
                      ? 'right-0'
                      : menuAlign === 'left'
                        ? 'left-0'
                        : 'left-1/2 -translate-x-1/2'
                  }`}
                >
                  {menuItems.map((item) => {
                    const ItemIcon = item.icon;
                    const cls =
                      'w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer';
                    return (
                      <React.Fragment key={item.id}>
                        {item.dividerBefore && (
                          <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />
                        )}
                        {item.href ? (
                          <a
                            href={item.href}
                            target={item.target}
                            rel={item.rel}
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                            className={cls}
                          >
                            {ItemIcon && (
                              <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                            )}
                            <span className="break-words">{item.label}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMenuOpen(false);
                              item.onClick?.();
                            }}
                            className={cls}
                          >
                            {ItemIcon && (
                              <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                            )}
                            <span className="break-words">{item.label}</span>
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

interface NotFoundViewProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachNotFoundCard: React.FC<NotFoundViewProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, { stickyTitle: title }, onSyncHeader);

  return (
    <section className="max-w-xl mx-auto py-8 space-y-4 text-center">
      <div className={`${ADMIN_CARD_CLASS} rounded-[24px] p-7 space-y-3`}>
        <h1 ref={titleRef} className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
          {title}
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">{description}</p>
        <div className="pt-2">
          <button type="button" onClick={onAction} className={ADMIN_BTN_PRIMARY}>
            {actionLabel}
          </button>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   1. DETALLE DE CLASE (/profesor/agenda/:id)
   ============================================================================ */

interface CoachSessionDetailProps {
  session: ClubCoachSession;
  students: ClubCoachStudent[];
  groups: AssignedSchoolGroup[];
  customers: CustomerItem[];
  monitors: CoachMonitor[];
  scope: CoachScope;
  venues?: AcademyVenue[];
  onToggleCompleted: (s: ClubCoachSession, note?: string) => void;
  onSaveNote: (sessionId: string, note: string) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachSessionDetail: React.FC<CoachSessionDetailProps> = ({
  session,
  students,
  groups,
  customers,
  monitors,
  scope,
  venues,
  onToggleCompleted,
  onSaveNote,
  onOpenRoute,
  onSyncHeader,
}) => {
  const sessionVenue = useMemo(
    () => (venues && venues.length > 0 ? resolveAcademyVenueForEntity(session, venues) : null),
    [venues, session]
  );
  const sessionCourtStatus = useMemo(
    () => (sessionVenue ? resolveAcademyCourtStatus(session, sessionVenue) : null),
    [session, sessionVenue]
  );
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(session.groupNote || '');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmNote, setConfirmNote] = useState(session.groupNote || '');

  useEffect(() => {
    setNoteDraft(session.groupNote || '');
    setConfirmNote(session.groupNote || '');
    setEditingNote(false);
    setConfirmOpen(false);
  }, [session.id, session.groupNote]);

  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmOpen]);

  const isCompleted = session.status === 'completed';
  const isFutureSession = isSessionFutureDay(session.date);
  const attendanceBlocked = !isCompleted && isFutureSession;
  const monitorName = getMonitorNameById(session.coachId, monitors);

  const matchedStudent = useMemo(
    () =>
      session.type === 'individual'
        ? resolveStudentByNameOrId(session.studentName, students, customers)
        : null,
    [session.type, session.studentName, students, customers]
  );
  const relatedGroup = useMemo(
    () =>
      session.groupId
        ? groups.find((g) => g.id === session.groupId)
        : groups.find((g) => g.name.toLowerCase() === session.studentName.toLowerCase()),
    [session.groupId, session.studentName, groups]
  );
  const avatarUrl =
    session.type === 'individual'
      ? resolvePlayerAvatarUrl(session.studentName, undefined, customers)
      : undefined;
  const cleanPhone = session.studentPhone.replace(/\D/g, '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNote(session.id, noteDraft.trim());
    setEditingNote(false);
  };

  const handleConfirmToggle = () => {
    const trimmed = confirmNote.trim();
    onToggleCompleted(session, trimmed || undefined);
    setConfirmOpen(false);
  };

  const menuItems: CoachDetailMenuItem[] = [
    {
      id: 'edit',
      label: 'Editar clase',
      icon: Edit3,
      onClick: () => onOpenRoute({ view: 'edit_session', id: session.id }),
    },
    {
      id: 'note',
      label: session.groupNote ? 'Editar nota técnica' : 'Añadir nota técnica',
      icon: FileText,
      onClick: () => setEditingNote(true),
    },
    ...(cleanPhone
      ? [
          {
            id: 'wa',
            label: 'Enviar WhatsApp',
            icon: MessageCircle,
            href: `https://wa.me/${cleanPhone}`,
            target: '_blank',
            rel: 'noopener noreferrer',
            dividerBefore: true,
          },
          {
            id: 'call',
            label: 'Llamar por teléfono',
            icon: Phone,
            href: `tel:+${cleanPhone}`,
          },
        ]
      : []),
    ...(matchedStudent
      ? [
          {
            id: 'student',
            label: 'Ver ficha del alumno',
            icon: User,
            dividerBefore: true,
            onClick: () => onOpenRoute({ view: 'student_detail', id: matchedStudent.id }),
          },
        ]
      : []),
    ...(relatedGroup
      ? [
          {
            id: 'group',
            label: 'Ver grupo asignado',
            icon: GraduationCap,
            dividerBefore: !matchedStudent,
            onClick: () => onOpenRoute({ view: 'group_detail', id: relatedGroup.id }),
          },
        ]
      : []),
  ];

  return (
    <article
      data-coach-detail="session"
      className="max-w-3xl mx-auto space-y-4 sm:space-y-5 pb-6 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={session.studentName}
        compactTitle={`${session.studentName}`}
        avatarUrl={avatarUrl || null}
        initials={getInitials(session.studentName)}
        fallbackIcon={session.type === 'group_monthly' ? GraduationCap : undefined}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{sessionTypeLabel(session.type)}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className={isCompleted ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#0B1A2D] dark:text-white'}>
              {isCompleted ? 'Impartida' : 'Programada'}
            </span>
          </>
        }
        metaLine={
          <span className="tabular-nums">
            {formatSessionDate(session.date)} · {session.time} · {session.durationMinutes} min
            {scope === 'director' ? ` · ${monitorName}` : ''}
          </span>
        }
        actions={[
          {
            id: 'attendance',
            label: isCompleted ? 'Reabrir clase' : 'Pasar asistencia',
            icon: isCompleted ? RotateCcw : Check,
            variant: 'primary',
            disabled: attendanceBlocked,
            onClick: () => {
              setConfirmNote(session.groupNote || '');
              setConfirmOpen(true);
            },
          },
        ]}
        menuItems={menuItems}
      />

      {attendanceBlocked && (
        <div
          role="note"
          data-future-attendance-warning="true"
          className="rounded-[18px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3 flex items-start gap-2.5 text-xs text-[#475569] dark:text-slate-300"
        >
          <AlertCircle className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
          <p className="leading-snug">
            Esta clase está programada para una fecha futura ({formatSessionDate(session.date)}). No se puede marcar asistencia hasta el día de la sesión.
          </p>
        </div>
      )}

      {/* Diálogo in-page de confirmación de asistencia (sin window.confirm) */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coach-confirm-attendance-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-[#0B1A2D]/55 backdrop-blur-[2px] animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h2
                  id="coach-confirm-attendance-title"
                  className="text-lg font-extrabold text-[#0B1A2D] dark:text-white leading-tight"
                >
                  {isCompleted ? 'Confirmar reapertura' : 'Confirmar asistencia'}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  {session.studentName} · {formatSessionDate(session.date)} · {session.time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                aria-label="Cerrar confirmación"
                className="w-9 h-9 rounded-full hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center justify-center text-[#64748B] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isCompleted ? (
              <div className="space-y-2">
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                  La clase quedará registrada como impartida en la agenda y contará en el resumen del periodo.
                </p>
                <label htmlFor="coach-confirm-note" className={ADMIN_FORM_LABEL_CLASS}>
                  Nota rápida de asistencia (opcional)
                </label>
                <textarea
                  id="coach-confirm-note"
                  rows={2}
                  value={confirmNote}
                  onChange={(e) => setConfirmNote(e.target.value)}
                  placeholder="Ej. Asistencia completa, buen ritmo en red..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            ) : (
              <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                ¿Quieres reabrir esta clase? Volverá al estado programada y se descontará de las sesiones impartidas.
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className={`${ADMIN_BTN_SECONDARY} min-h-[44px]`}
              >
                Cancelar
              </button>
              <button
                type="button"
                data-confirm-attendance-submit="true"
                onClick={handleConfirmToggle}
                className={`${ADMIN_BTN_PRIMARY} min-h-[44px]`}
              >
                {isCompleted ? 'Confirmar reapertura' : 'Confirmar asistencia'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resumen horario y pista (tarjeta marino maestro, sin importes) */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] space-y-3.5">
        <div className="flex items-start gap-2.5 text-[15px] font-bold">
          <Calendar className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
          <span className="tabular-nums">
            {formatSessionDate(session.date)} · {session.time}
          </span>
        </div>
        <div className="flex items-start gap-2.5 text-[13.5px] font-medium text-slate-200">
          <MapPin className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1">
            {sessionVenue && (
              <div className="font-bold text-white leading-snug break-words">
                {sessionVenue.name}
              </div>
            )}
            <div className="break-words">{session.courtName}</div>
            {sessionVenue && sessionCourtStatus && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px]">
                <span className="px-2 py-0.5 rounded-full bg-white/12 text-white font-semibold leading-snug">
                  {academyVenueTypeLabel(sessionVenue.type)}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold leading-snug ${
                    sessionCourtStatus === 'confirmed'
                      ? 'bg-[#B7F229] text-[#0B1A2D]'
                      : 'bg-amber-300 text-[#0B1A2D]'
                  }`}
                >
                  {academyCourtStatusLabel(sessionCourtStatus)}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="pt-3 border-t border-white/12 grid grid-cols-2 gap-3 text-center">
          <div>
            <div className="text-[11px] font-semibold text-slate-300">Duración</div>
            <div className="text-lg font-extrabold tabular-nums mt-0.5">
              {session.durationMinutes} min
            </div>
          </div>
          <div className="border-l border-white/12">
            <div className="text-[11px] font-semibold text-slate-300">Estado</div>
            <div className="text-lg font-extrabold text-[#B7F229] mt-0.5">
              {isCompleted ? 'Impartida' : 'Pendiente'}
            </div>
          </div>
        </div>
      </section>

      {/* Objetivo técnico */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-2`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Objetivo técnico</h2>
        <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed break-words">
          {session.focusTopic}
        </p>
      </section>

      {/* Seguimiento / nota */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            {session.type === 'group_monthly' ? 'Nota del grupo' : 'Seguimiento técnico'}
          </h2>
          {!editingNote && (
            <button
              type="button"
              onClick={() => setEditingNote(true)}
              className="min-h-[36px] px-3 rounded-full text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              {session.groupNote ? 'Editar' : 'Añadir nota'}
            </button>
          )}
        </div>

        {editingNote ? (
          <form onSubmit={handleSave} className="space-y-3">
            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Anota correcciones, ejercicios o sensaciones de la sesión..."
              className={ADMIN_INPUT_CLASS}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(session.groupNote || '');
                  setEditingNote(false);
                }}
                className={`${ADMIN_BTN_SECONDARY} min-h-[42px] px-4 text-xs`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`${ADMIN_BTN_PRIMARY} min-h-[42px] px-4 text-xs`}
              >
                Guardar nota
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed break-words">
            {session.groupNote || 'Todavía no hay nota registrada para esta clase.'}
          </p>
        )}
      </section>

      {/* Enlaces relacionados (alumno o grupo) */}
      {(matchedStudent || relatedGroup) && (
        <section className={ADMIN_DIVIDER_LIST_CLASS}>
          {matchedStudent && (
            <button
              type="button"
              onClick={() => onOpenRoute({ view: 'student_detail', id: matchedStudent.id })}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
            >
              <div className="flex items-center gap-3 min-w-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={matchedStudent.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(matchedStudent.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {matchedStudent.name}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    Nivel {formatCoachLevel(matchedStudent.level)} · {matchedStudent.position}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
          )}
          {relatedGroup && (
            <button
              type="button"
              onClick={() => onOpenRoute({ view: 'group_detail', id: relatedGroup.id })}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {relatedGroup.name}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    {relatedGroup.currentStudents}/{relatedGroup.maxStudents} {relatedGroup.maxStudents === 1 ? 'plaza' : 'plazas'} · {relatedGroup.schedule}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
          )}
        </section>
      )}
    </article>
  );
};

/* ============================================================================
   2. DETALLE DE GRUPO (/profesor/grupos/:id)
   ============================================================================ */

interface CoachGroupDetailProps {
  group: AssignedSchoolGroup;
  students: ClubCoachStudent[];
  sessions: ClubCoachSession[];
  customers: CustomerItem[];
  venues?: AcademyVenue[];
  onSaveGroupNote: (groupId: string, note: string) => void;
  onScheduleForGroup: (group: AssignedSchoolGroup) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onCopyList: (group: AssignedSchoolGroup) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
  onEditGroup?: (group: AssignedSchoolGroup) => void;
  onToggleGroupCourtStatus?: (group: AssignedSchoolGroup) => void;
  extraSection?: React.ReactNode;
}

export const CoachGroupDetail: React.FC<CoachGroupDetailProps> = ({
  group,
  students,
  sessions,
  customers,
  venues,
  onSaveGroupNote,
  onScheduleForGroup,
  onOpenRoute,
  onCopyList,
  onSyncHeader,
  onEditGroup,
  onToggleGroupCourtStatus,
  extraSection,
}) => {
  const groupVenue = useMemo(
    () => (venues && venues.length > 0 ? resolveAcademyVenueForEntity(group, venues) : null),
    [venues, group]
  );
  const groupCourtStatus = useMemo(
    () => (groupVenue ? resolveAcademyCourtStatus(group, groupVenue) : null),
    [group, groupVenue]
  );
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(group.lastNote || '');

  useEffect(() => {
    setNoteDraft(group.lastNote || '');
    setEditingNote(false);
  }, [group.id, group.lastNote]);

  const freeSpots = Math.max(0, group.maxStudents - group.currentStudents);
  const groupSessions = useMemo(
    () =>
      sessions.filter(
        (s) =>
          s.groupId === group.id ||
          s.studentName.toLowerCase().includes(group.name.toLowerCase())
      ),
    [sessions, group.id, group.name]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveGroupNote(group.id, noteDraft.trim());
    setEditingNote(false);
  };

  return (
    <article
      data-coach-detail="group"
      className="max-w-3xl mx-auto space-y-4 sm:space-y-5 pb-6 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={group.name}
        compactTitle={group.name}
        initials={getInitials(group.name)}
        fallbackIcon={GraduationCap}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{group.type === 'course_monthly' ? 'Curso mensual' : 'Clase suelta'}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{group.levelCategory}</span>
          </>
        }
        metaLine={
          <span className="tabular-nums">
            {group.days.join(' y ')} · {group.schedule} · {group.durationLabel}
            {typeof group.monthlyFee === 'number' ? ` · ${group.monthlyFee} €/mes` : ''}
          </span>
        }
        actions={[
          {
            id: 'schedule',
            label: 'Programar clase',
            icon: Plus,
            variant: 'primary',
            onClick: () => onScheduleForGroup(group),
          },
          ...(onEditGroup
            ? [
                {
                  id: 'edit-group',
                  label: 'Editar grupo',
                  icon: Pencil,
                  variant: 'secondary' as const,
                  onClick: () => onEditGroup(group),
                },
              ]
            : []),
        ]}
        menuItems={[
          {
            id: 'edit-note',
            label: group.lastNote ? 'Editar nota del grupo' : 'Añadir nota del grupo',
            icon: FileText,
            onClick: () => setEditingNote(true),
          },
          {
            id: 'copy-list',
            label: 'Copiar lista de alumnos',
            icon: Copy,
            onClick: () => onCopyList(group),
          },
          {
            id: 'go-agenda',
            label: 'Ver agenda de clases',
            icon: Calendar,
            dividerBefore: true,
            onClick: () => onOpenRoute({ view: 'agenda' }),
          },
        ]}
      />

      {/* Resumen marino */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] space-y-4">
        <div className="flex items-start gap-2.5 text-[14px] font-medium text-slate-200">
          <MapPin className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1.5 flex-1">
            {groupVenue && (
              <div className="font-bold text-white leading-snug break-words">
                {groupVenue.name}
              </div>
            )}
            <div className="break-words">{group.courtName}</div>
            {groupVenue && groupCourtStatus && (
              <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                <span className="px-2 py-0.5 rounded-full bg-white/12 text-white font-semibold leading-snug">
                  {academyVenueTypeLabel(groupVenue.type)}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold leading-snug ${
                    groupCourtStatus === 'confirmed'
                      ? 'bg-[#B7F229] text-[#0B1A2D]'
                      : 'bg-amber-300 text-[#0B1A2D]'
                  }`}
                >
                  {academyCourtStatusLabel(groupCourtStatus)}
                </span>
              </div>
            )}
            {groupVenue && (
              <div className="text-xs text-slate-300 break-words">
                {formatAcademyVenueCostSummary(groupVenue)}
              </div>
            )}
            {groupVenue && groupVenue.type === 'external_manual' && onToggleGroupCourtStatus && (
              <button
                type="button"
                onClick={() => onToggleGroupCourtStatus(group)}
                className="mt-1 min-h-[34px] px-3 rounded-full bg-white/14 hover:bg-white/22 text-white text-[11.5px] font-bold transition cursor-pointer"
              >
                {groupCourtStatus === 'confirmed'
                  ? 'Marcar pendiente de pista'
                  : 'Confirmar pista manualmente'}
              </button>
            )}
          </div>
        </div>
        <div className="pt-3 border-t border-white/12 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-xl font-extrabold tabular-nums">{group.currentStudents}</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Inscritos</div>
          </div>
          <div className="border-x border-white/12">
            <div className="text-xl font-extrabold tabular-nums text-[#B7F229]">
              {group.currentStudents}/{group.maxStudents}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Plazas</div>
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">{freeSpots}</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Libres</div>
          </div>
        </div>
      </section>

      {/* Alumnos inscritos (todos abren su ficha) */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
            Alumnos del grupo
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralizeEs(group.students.length, 'alumno', 'alumnos')}
          </span>
        </div>
        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {group.students.map((studentName) => {
            const matched = resolveStudentByNameOrId(studentName, students, customers);
            const targetId = matched?.id || slugifyStudentKey(studentName);
            const avatarUrl = resolvePlayerAvatarUrl(studentName, undefined, customers);
            return (
              <button
                key={studentName}
                type="button"
                onClick={() => onOpenRoute({ view: 'student_detail', id: targetId })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={studentName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-bold flex items-center justify-center shrink-0">
                      {getInitials(studentName)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                      {studentName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      {matched
                        ? `Nivel ${formatCoachLevel(matched.level)} · ${matched.position}`
                        : 'Alumno inscrito'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Nota del grupo */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Última nota técnica
          </h2>
          {!editingNote && (
            <button
              type="button"
              onClick={() => setEditingNote(true)}
              className="min-h-[36px] px-3 rounded-full text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              {group.lastNote ? 'Editar' : 'Añadir nota'}
            </button>
          )}
        </div>
        {editingNote ? (
          <form onSubmit={handleSave} className="space-y-3">
            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Progreso general del grupo, foco de la próxima semana..."
              className={ADMIN_INPUT_CLASS}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(group.lastNote || '');
                  setEditingNote(false);
                }}
                className={`${ADMIN_BTN_SECONDARY} min-h-[42px] px-4 text-xs`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`${ADMIN_BTN_PRIMARY} min-h-[42px] px-4 text-xs`}
              >
                Guardar nota
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed break-words">
            {group.lastNote || 'Todavía no hay nota registrada para este grupo.'}
          </p>
        )}
      </section>

      {/* Clases del grupo en la agenda */}
      {groupSessions.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white px-1">
            Sesiones vinculadas
          </h2>
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {groupSessions.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'session_detail', id: cls.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {formatSessionDate(cls.date)} · {cls.time}
                  </div>
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {cls.focusTopic}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}
      {extraSection}
    </article>
  );
};

/* ============================================================================
   3. DETALLE DE ALUMNO (/profesor/alumnos/:id)
   ============================================================================ */

interface CoachStudentDetailProps {
  student: ClubCoachStudent;
  sessions: ClubCoachSession[];
  groups: AssignedSchoolGroup[];
  customers: CustomerItem[];
  venues?: AcademyVenue[];
  onSaveStudentNote: (student: ClubCoachStudent, note: string) => void;
  onScheduleForStudent: (student: ClubCoachStudent) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
  extraSection?: React.ReactNode;
}

export const CoachStudentDetail: React.FC<CoachStudentDetailProps> = ({
  student,
  sessions,
  groups,
  customers,
  venues,
  onSaveStudentNote,
  onScheduleForStudent,
  onOpenRoute,
  onSyncHeader,
  extraSection,
}) => {
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(student.notes || '');

  useEffect(() => {
    setNoteDraft(student.notes || '');
    setEditingNote(false);
  }, [student.id, student.notes]);

  const avatarUrl = resolvePlayerAvatarUrl(student.name, undefined, customers);
  const cleanPhone = student.phone.replace(/\D/g, '');

  const studentSessions = useMemo(
    () =>
      getSessionsForStudent(student.name, sessions, groups).sort((a, b) =>
        sessionSortKey(a).localeCompare(sessionSortKey(b))
      ),
    [sessions, groups, student.name]
  );
  const completedCount = studentSessions.filter((s) => s.status === 'completed').length;
  const pendingCount = studentSessions.filter((s) => s.status !== 'completed').length;

  const studentGroups = useMemo(
    () =>
      groups.filter((g) =>
        g.students.some((n) => n.toLowerCase() === student.name.toLowerCase())
      ),
    [groups, student.name]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStudentNote(student, noteDraft.trim());
    setEditingNote(false);
  };

  return (
    <article
      data-coach-detail="student"
      className="max-w-3xl mx-auto space-y-4 sm:space-y-5 pb-6 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={student.name}
        compactTitle={student.name}
        avatarUrl={avatarUrl || null}
        initials={getInitials(student.name)}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span className="tabular-nums">Nivel {formatCoachLevel(student.level)}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{student.hand}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{student.position}</span>
          </>
        }
        metaLine={
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            {cleanPhone && (
              <a
                href={`tel:+${cleanPhone}`}
                className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums hover:text-[#0B1A2D] dark:hover:text-white transition"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{student.phone}</span>
              </a>
            )}
            {student.email && (
              <>
                <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
                <a
                  href={`mailto:${student.email}`}
                  className="inline-flex items-center gap-1 break-all hover:text-[#0B1A2D] dark:hover:text-white transition"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{student.email}</span>
                </a>
              </>
            )}
          </div>
        }
        actions={[
          {
            id: 'new-class',
            label: 'Programar clase',
            icon: Plus,
            variant: 'primary',
            onClick: () => onScheduleForStudent(student),
          },
        ]}
        menuItems={[
          {
            id: 'edit-note',
            label: 'Editar nota técnica',
            icon: FileText,
            onClick: () => setEditingNote(true),
          },
          ...(cleanPhone
            ? [
                {
                  id: 'whatsapp',
                  label: 'WhatsApp',
                  icon: MessageCircle,
                  href: `https://wa.me/${cleanPhone}`,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  dividerBefore: true,
                },
                {
                  id: 'call',
                  label: 'Llamar',
                  icon: Phone,
                  href: `tel:+${cleanPhone}`,
                },
              ]
            : []),
        ]}
      />

      {/* Resumen derivado de la lista de sesiones visible */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-xl font-extrabold tabular-nums">{studentSessions.length}</div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">En agenda</div>
        </div>
        <div className="border-x border-white/12">
          <div className="text-xl font-extrabold tabular-nums text-[#B7F229]">{completedCount}</div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">Impartidas</div>
        </div>
        <div>
          <div className="text-xl font-extrabold tabular-nums">{pendingCount}</div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">Pendientes</div>
        </div>
      </section>

      {/* Nota técnica */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Seguimiento técnico
          </h2>
          {!editingNote && (
            <button
              type="button"
              onClick={() => setEditingNote(true)}
              className="min-h-[36px] px-3 rounded-full text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              Editar
            </button>
          )}
        </div>
        {editingNote ? (
          <form onSubmit={handleSave} className="space-y-3">
            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Puntos fuertes, áreas de mejora y objetivos..."
              className={ADMIN_INPUT_CLASS}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(student.notes || '');
                  setEditingNote(false);
                }}
                className={`${ADMIN_BTN_SECONDARY} min-h-[42px] px-4 text-xs`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`${ADMIN_BTN_PRIMARY} min-h-[42px] px-4 text-xs`}
              >
                Guardar nota
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed break-words">
            {student.notes || 'Sin observaciones técnicas todavía.'}
          </p>
        )}
      </section>

      {/* Clases asignadas */}
      <section className="space-y-2.5">
        <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white px-1">
          Clases con {student.name.split(' ')[0]}
        </h2>
        {studentSessions.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-center text-xs text-[#64748B] dark:text-slate-400`}>
            No hay clases registradas en agenda para este alumno.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {studentSessions.map((cls) => {
              const clsVenue =
                venues && venues.length > 0 ? resolveAcademyVenueForEntity(cls, venues) : null;
              const clsStatus = clsVenue ? resolveAcademyCourtStatus(cls, clsVenue) : null;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'session_detail', id: cls.id })}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[62px]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {sessionTypeLabel(cls.type)} · {formatSessionDate(cls.date)} · {cls.time}
                    </div>
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                      {cls.type === 'group_monthly' ? cls.studentName : cls.courtName}
                    </div>
                    {clsVenue && (
                      <div className="text-xs text-[#475569] dark:text-slate-300 break-words">
                        {clsVenue.name}
                        {clsStatus ? ` · ${academyCourtStatusLabel(clsStatus)}` : ''}
                      </div>
                    )}
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                      {cls.type === 'group_monthly' ? `${cls.courtName} · ${cls.focusTopic}` : cls.focusTopic}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11px] font-bold ${
                        cls.status === 'completed'
                          ? 'text-[#3F6212] dark:text-[#B7F229]'
                          : 'text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {cls.status === 'completed' ? 'Impartida' : 'Programada'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Grupos de escuela del alumno */}
      {studentGroups.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white px-1">
            Grupos de escuela
          </h2>
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {studentGroups.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'group_detail', id: grp.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {grp.name}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    {grp.days.join(' y ')} · {grp.schedule}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}
      {extraSection}
    </article>
  );
};

/* ============================================================================
   4. DETALLE DE PARTIDA (/profesor/partidas/:id)
   ============================================================================ */

interface CoachMatchDetailProps {
  match: OpenMatch;
  coachDisplayName: string;
  students: ClubCoachStudent[];
  customers: CustomerItem[];
  onCopyLink: () => void;
  onScheduleSimilar: (courtName: string) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachMatchDetail: React.FC<CoachMatchDetailProps> = ({
  match,
  coachDisplayName,
  students,
  customers,
  onCopyLink,
  onScheduleSimilar,
  onOpenRoute,
  onSyncHeader,
}) => {
  const courtDisplay = cleanCourtDisplayName(match.courtName || 'Pista asignada', 'es');
  const sched = formatCoachMatchSchedule(match);
  const isFull = match.players.length >= 4 || match.status === 'full';
  const freeSlots = Math.max(0, 4 - match.players.length);
  const isCoachPlaying = match.players.some((p) =>
    p.name.toLowerCase().includes(coachDisplayName.toLowerCase())
  );
  const genderLabel =
    match.gender === 'female' ? 'Femenina' : match.gender === 'mixed' ? 'Mixta' : 'Masculina';
  const modeLabel = match.mode === 'competitive' ? 'Competitiva' : 'Amistosa';

  return (
    <article
      data-coach-detail="match"
      className="max-w-3xl mx-auto space-y-4 sm:space-y-5 pb-6 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={courtDisplay}
        compactTitle={sched.timeLabel ? `${courtDisplay} · ${sched.timeLabel}` : courtDisplay}
        initials="P"
        fallbackIcon={Trophy}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span className={isFull ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#0B1A2D] dark:text-white'}>
              {isFull ? 'Completa 4/4' : `Abierta ${match.players.length}/4`}
            </span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{genderLabel}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{modeLabel}</span>
          </>
        }
        metaLine={
          <span className="tabular-nums">
            {sched.dateTimeLine} · {sched.durationMinutes} min
            {isCoachPlaying ? ' · Participas' : ''}
          </span>
        }
        actions={[
          {
            id: 'copy',
            label: 'Copiar enlace',
            icon: Copy,
            variant: 'primary',
            onClick: onCopyLink,
          },
        ]}
        menuItems={[
          {
            id: 'schedule',
            label: 'Programar clase en esta pista',
            icon: Plus,
            onClick: () => onScheduleSimilar(match.courtName || 'Pista 1 — Panorámica WPT'),
          },
          {
            id: 'agenda',
            label: 'Ir a agenda y clases',
            icon: Calendar,
            dividerBefore: true,
            onClick: () => onOpenRoute({ view: 'agenda' }),
          },
        ]}
      />

      {/* Resumen deportivo (sin datos económicos) */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[14.5px] font-bold tabular-nums">
            <Clock className="w-4 h-4 text-[#B7F229] shrink-0" />
            <span>{sched.dateTimeLine}</span>
          </div>
          <div className="text-xs font-bold text-[#B7F229] tabular-nums">
            Nivel {formatCoachLevel(match.minLevel)} – {formatCoachLevel(match.maxLevel)}
          </div>
        </div>
        <div className="pt-3 border-t border-white/12 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-xl font-extrabold tabular-nums">{match.players.length}/4</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Jugadores</div>
          </div>
          <div className="border-x border-white/12">
            <div className="text-xl font-extrabold tabular-nums text-[#B7F229]">{freeSlots}</div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Libres</div>
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">
              {match.durationMinutes || 90}′
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Duración</div>
          </div>
        </div>
      </section>

      {/* Jugadores (grid 2x2 / 4x1 idéntico al diseño maestro de partidas) */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-4`}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Plazas y jugadores
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {isFull ? 'Completa' : `${freeSlots} ${freeSlots === 1 ? 'libre' : 'libres'}`}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-5">
          {match.players.map((pl, idx) => {
            const matched = resolveStudentByNameOrId(pl.name, students, customers);
            const targetId = matched?.id || pl.id || slugifyStudentKey(pl.name);
            const avatar = resolvePlayerAvatarUrl(pl.name, undefined, customers);
            return (
              <button
                key={pl.id || idx}
                type="button"
                onClick={() => onOpenRoute({ view: 'student_detail', id: targetId })}
                className="group flex flex-col items-center text-center min-w-0 cursor-pointer"
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt={pl.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-sm font-bold flex items-center justify-center shrink-0">
                    {getInitials(pl.name)}
                  </div>
                )}
                <span className="mt-2 text-[13.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words group-hover:underline">
                  {pl.name}
                </span>
                <span className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                  Nivel {formatCoachLevel(pl.level)}
                </span>
              </button>
            );
          })}

          {Array.from({ length: freeSlots }).map((_, idx) => (
            <div
              key={`free-${idx}`}
              className="flex flex-col items-center text-center opacity-70"
            >
              <div className="w-14 h-14 rounded-full border border-dashed border-[#CBD5E1] dark:border-[#1A314D] flex items-center justify-center text-[#64748B] dark:text-slate-400">
                <Users className="w-5 h-5" />
              </div>
              <span className="mt-2 text-[13px] font-semibold text-[#64748B] dark:text-slate-400">
                Plaza libre
              </span>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
};

/* ============================================================================
   5. FORMULARIO MAESTRO: CREAR / EDITAR CLASE
   ============================================================================ */

export interface CoachSessionFormValues {
  coachId: string;
  type: ClubCoachSession['type'];
  studentName: string;
  studentPhone: string;
  date: string;
  time: string;
  durationMinutes: number;
  courtName: string;
  venueId?: string;
  courtStatus?: AcademyCourtStatus;
  focusTopic: string;
  groupNote?: string;
  groupId?: string;
}

interface CoachSessionFormPageProps {
  mode: 'create' | 'edit';
  clubName: string;
  scope: CoachScope;
  monitors: CoachMonitor[];
  students: ClubCoachStudent[];
  groups: AssignedSchoolGroup[];
  sessions: ClubCoachSession[];
  defaultCoachId: string;
  courts?: string[];
  venues?: AcademyVenue[];
  initialSession?: ClubCoachSession;
  initialDraft?: Partial<CoachSessionFormValues>;
  onSubmit: (values: CoachSessionFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

const MANUAL_OPTION_VALUE = '__manual__';

export const CoachSessionFormPage: React.FC<CoachSessionFormPageProps> = ({
  mode,
  clubName,
  scope,
  monitors,
  students,
  groups,
  sessions,
  defaultCoachId,
  courts,
  venues,
  initialSession,
  initialDraft,
  onSubmit,
  onCancel,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageTitle = mode === 'edit' ? 'Editar clase' : 'Nueva clase';
  const todayIso = getTodayIso();

  useStickyHeaderCollapse(titleRef, { stickyTitle: pageTitle }, onSyncHeader);

  const initialType: ClubCoachSession['type'] =
    initialSession?.type || initialDraft?.type || 'individual';
  const initialStudent = initialSession?.studentName ?? initialDraft?.studentName ?? '';

  const initialCoachId =
    initialSession?.coachId || initialDraft?.coachId || defaultCoachId || DEFAULT_COACH_ID;
  const initialDate = initialSession
    ? normalizeSessionDateForInput(initialSession.date)
    : initialDraft?.date || todayIso;
  const initialDuration = initialSession?.durationMinutes || initialDraft?.durationMinutes || 60;
  const initialCourtDraft = initialSession?.courtName
    ? normalizeCoachCourtName(initialSession.courtName)
    : initialDraft?.courtName
      ? normalizeCoachCourtName(initialDraft.courtName)
      : undefined;
  const initialTimeDraft = initialSession?.time || initialDraft?.time;

  const defaultFreeSlot = useMemo(() => {
    if (mode === 'edit' && initialSession) {
      return {
        courtName: normalizeCoachCourtName(initialSession.courtName),
        time: initialSession.time,
      };
    }
    return findFirstFreeCourtAndSlot(
      sessions,
      initialDate,
      initialCourtDraft,
      initialTimeDraft,
      initialDuration,
      courts && courts.length > 0 ? courts : CLUB_COACH_COURTS
    );
    // Only compute initial free preload once per mount/draft
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [coachId, setCoachId] = useState(initialCoachId);
  const [type, setType] = useState<ClubCoachSession['type']>(initialType);

  const isKnownStudent = students.some((s) => s.name === initialStudent);
  const isKnownGroup = groups.some((g) => g.name === initialStudent);
  const [selectedEntity, setSelectedEntity] = useState<string>(() => {
    if (!initialStudent) return '';
    if (initialType === 'group_monthly' && isKnownGroup) return initialStudent;
    if (initialType !== 'group_monthly' && isKnownStudent) return initialStudent;
    return MANUAL_OPTION_VALUE;
  });
  const [manualName, setManualName] = useState<string>(() => {
    if (!initialStudent) return '';
    if (initialType === 'group_monthly' && isKnownGroup) return '';
    if (initialType !== 'group_monthly' && isKnownStudent) return '';
    return initialStudent;
  });

  const initialMonitor = monitors.find((m) => m.id === initialCoachId);
  const [studentPhone, setStudentPhone] = useState(
    initialSession?.studentPhone ||
      initialDraft?.studentPhone ||
      (initialType === 'group_monthly' ? initialMonitor?.phone || '' : '')
  );
  const [groupId, setGroupId] = useState<string | undefined>(
    initialSession?.groupId || initialDraft?.groupId
  );
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(defaultFreeSlot.time);
  const [durationMinutes, setDurationMinutes] = useState(initialDuration);
  const [venueId, setVenueId] = useState<string>(() => {
    if (!venues || venues.length === 0) return '';
    const matched = resolveAcademyVenueForEntity(
      {
        venueId: initialSession?.venueId || initialDraft?.venueId,
        courtName: defaultFreeSlot.courtName,
      },
      venues
    );
    return matched?.id || venues[0].id;
  });
  const selectedVenue = useMemo(
    () => (venues && venues.length > 0 ? venues.find((v) => v.id === venueId) || venues[0] : null),
    [venues, venueId]
  );
  const [courtName, setCourtName] = useState(defaultFreeSlot.courtName);
  const [focusTopic, setFocusTopic] = useState(
    initialSession?.focusTopic || initialDraft?.focusTopic || ''
  );
  const [groupNote, setGroupNote] = useState(
    initialSession?.groupNote || initialDraft?.groupNote || ''
  );
  const [studentError, setStudentError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [courtError, setCourtError] = useState<string | null>(null);

  const originalEditDate = initialSession
    ? normalizeSessionDateForInput(initialSession.date)
    : null;

  const selectedMonitor = useMemo(
    () => monitors.find((m) => m.id === coachId) || null,
    [monitors, coachId]
  );

  const monitorGroups = useMemo(
    () => groups.filter((g) => g.coachId === coachId),
    [groups, coachId]
  );

  const ownStudents = useMemo(
    () => students.filter((st) => st.coachIds.includes(coachId)),
    [students, coachId]
  );
  const otherStudents = useMemo(
    () => students.filter((st) => !st.coachIds.includes(coachId)),
    [students, coachId]
  );

  const uniqueCourts = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const sourceCourts =
      selectedVenue && selectedVenue.courts.length > 0
        ? selectedVenue.courts
        : courts && courts.length > 0
          ? courts
          : CLUB_COACH_COURTS;
    for (const raw of sourceCourts) {
      const norm = normalizeCoachCourtName(raw);
      if (!seen.has(norm)) {
        seen.add(norm);
        list.push(norm);
      }
    }
    return list;
  }, [courts, selectedVenue]);

  const courtConflict = useMemo(
    () =>
      date && time && courtName
        ? findCourtConflict(sessions, date, time, durationMinutes, courtName, initialSession?.id)
        : null,
    [sessions, date, time, durationMinutes, courtName, initialSession?.id]
  );

  useEffect(() => {
    if (!courtConflict) setCourtError(null);
  }, [courtConflict]);

  const availableTimeSlots = useMemo(() => {
    if (COACH_TIME_SLOTS.includes(time)) return COACH_TIME_SLOTS;
    return [time, ...COACH_TIME_SLOTS];
  }, [time]);

  const effectiveStudentName =
    selectedEntity === MANUAL_OPTION_VALUE ? manualName.trim() : selectedEntity.trim();

  const handleMonitorChange = (nextCoachId: string) => {
    const prevMonitor = monitors.find((m) => m.id === coachId);
    const nextMonitor = monitors.find((m) => m.id === nextCoachId);
    setCoachId(nextCoachId);
    setStudentError(null);

    if (type === 'group_monthly') {
      const stillValid =
        selectedEntity === MANUAL_OPTION_VALUE ||
        groups.some((g) => g.coachId === nextCoachId && g.name === selectedEntity);
      if (!stillValid) {
        setSelectedEntity('');
        setGroupId(undefined);
      }
      if (nextMonitor) setStudentPhone(nextMonitor.phone);
      return;
    }

    if (
      nextMonitor &&
      (!selectedEntity ||
        !studentPhone.trim() ||
        (prevMonitor && studentPhone.trim() === prevMonitor.phone.trim()))
    ) {
      setStudentPhone(nextMonitor.phone);
    }
  };

  const handleTypeChange = (nextType: ClubCoachSession['type']) => {
    setType(nextType);
    setSelectedEntity('');
    setManualName('');
    setGroupId(undefined);
    setStudentError(null);
    if (nextType === 'group_monthly' && selectedMonitor) {
      setStudentPhone(selectedMonitor.phone);
    }
  };

  const handleEntityChange = (value: string) => {
    setSelectedEntity(value);
    setStudentError(null);
    if (value === '' || value === MANUAL_OPTION_VALUE) {
      if (value === MANUAL_OPTION_VALUE) setGroupId(undefined);
      return;
    }
    if (type === 'group_monthly') {
      const grp = groups.find((g) => g.name === value);
      if (grp) {
        setGroupId(grp.id);
        setCourtName(normalizeCoachCourtName(grp.courtName));
        if (venues && venues.length > 0) {
          const matchedV = resolveAcademyVenueForEntity(grp, venues);
          if (matchedV) setVenueId(matchedV.id);
        }
        if (COACH_TIME_SLOTS.includes(grp.schedule)) {
          setTime(grp.schedule);
        }
        setCoachId(grp.coachId);
        const mon = monitors.find((m) => m.id === grp.coachId);
        if (mon) setStudentPhone(mon.phone);
      }
    } else {
      const st = students.find((s) => s.name === value);
      if (st) {
        setStudentPhone(st.phone);
      }
    }
  };

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (nextDate && nextDate < todayIso && (mode === 'create' || nextDate !== originalEditDate)) {
      setDateError('No se puede programar una clase en una fecha pasada.');
    } else {
      setDateError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    if (!effectiveStudentName) {
      setStudentError(
        type === 'group_monthly'
          ? 'Selecciona un grupo o introduce el nombre manualmente.'
          : 'Selecciona un alumno o introduce el nombre manualmente.'
      );
      hasError = true;
    }

    if (!date) {
      setDateError('Selecciona una fecha para la clase.');
      hasError = true;
    } else if (date < todayIso && (mode === 'create' || date !== originalEditDate)) {
      setDateError('No se puede programar una clase en una fecha pasada.');
      hasError = true;
    }

    if (courtConflict) {
      setCourtError(
        `Esta pista ya está ocupada por «${courtConflict.studentName}» (${courtConflict.time}). Elige otra pista u horario.`
      );
      hasError = true;
    }

    if (hasError) return;

    const resolvedCourtStatus = selectedVenue
      ? initialSession && initialSession.venueId === selectedVenue.id
        ? resolveAcademyCourtStatus(initialSession, selectedVenue)
        : defaultCourtStatusForVenueType(selectedVenue.type)
      : undefined;

    onSubmit({
      coachId,
      type,
      studentName: effectiveStudentName,
      studentPhone: studentPhone.trim() || selectedMonitor?.phone || '+34 600 00 00 00',
      date,
      time,
      durationMinutes,
      courtName: normalizeCoachCourtName(courtName),
      venueId: selectedVenue?.id,
      courtStatus: resolvedCourtStatus,
      focusTopic: focusTopic.trim() || 'Tecnificación general y táctica en pista.',
      groupNote: groupNote.trim() || undefined,
      groupId: type === 'group_monthly' ? groupId : undefined,
    });
  };

  return (
    <section
      data-coach-form={mode}
      className="max-w-2xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <header className="space-y-1">
        <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400">
          {clubName} · Agenda del profesor
        </p>
        <h1
          ref={titleRef}
          className="text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white"
        >
          {pageTitle}
        </h1>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Tipo y participantes</h2>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>Formato de sesión</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'individual' as const, label: 'Individual' },
                { id: 'pair' as const, label: 'Pareja' },
                { id: 'group_monthly' as const, label: 'Grupo' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTypeChange(item.id)}
                  className={`min-h-[44px] px-3 rounded-full text-xs font-bold border transition text-center whitespace-nowrap cursor-pointer ${
                    type === item.id
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {scope === 'director' && (
            <div>
              <label htmlFor="coach-form-monitor" className={ADMIN_FORM_LABEL_CLASS}>
                Monitor asignado
              </label>
              <select
                id="coach-form-monitor"
                value={coachId}
                onChange={(e) => handleMonitorChange(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                {monitors.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.roleTitle}
                  </option>
                ))}
              </select>
              {selectedMonitor && (
                <p
                  data-form-monitor-meta="true"
                  className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums"
                >
                  Tel. {selectedMonitor.phone} · {pluralizeEs(monitorGroups.length, 'grupo', 'grupos')} · {pluralizeEs(ownStudents.length, 'alumno asignado', 'alumnos asignados')}
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="coach-form-student-select" className={ADMIN_FORM_LABEL_CLASS}>
              {type === 'group_monthly' ? 'Grupo de escuela' : 'Alumno'}
            </label>
            <select
              id="coach-form-student-select"
              value={selectedEntity}
              aria-invalid={studentError ? 'true' : undefined}
              onChange={(e) => handleEntityChange(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} ${
                studentError ? 'border-red-500 dark:border-red-400 focus:ring-red-400' : ''
              }`}
            >
              <option value="">
                {type === 'group_monthly' ? 'Selecciona un grupo...' : 'Selecciona un alumno...'}
              </option>
              {type === 'group_monthly' ? (
                monitorGroups.map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name} ({g.currentStudents}/{g.maxStudents})
                  </option>
                ))
              ) : otherStudents.length > 0 ? (
                <>
                  <optgroup label={`Alumnos de ${selectedMonitor?.name || 'este monitor'}`}>
                    {ownStudents.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name} (Nivel {formatCoachLevel(st.level)})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Otros alumnos de la escuela">
                    {otherStudents.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name} (Nivel {formatCoachLevel(st.level)})
                      </option>
                    ))}
                  </optgroup>
                </>
              ) : (
                students.map((st) => (
                  <option key={st.id} value={st.name}>
                    {st.name} (Nivel {formatCoachLevel(st.level)})
                  </option>
                ))
              )}
              <option value={MANUAL_OPTION_VALUE}>
                {type === 'group_monthly'
                  ? 'Otro grupo / escribir manualmente'
                  : 'Otro alumno / escribir manualmente'}
              </option>
            </select>
          </div>

          {selectedEntity === MANUAL_OPTION_VALUE && (
            <div>
              <label htmlFor="coach-form-student-manual" className={ADMIN_FORM_LABEL_CLASS}>
                {type === 'group_monthly' ? 'Nombre del grupo' : 'Nombre del alumno o pareja'}
              </label>
              <input
                id="coach-form-student-manual"
                type="text"
                placeholder={
                  type === 'group_monthly'
                    ? 'Ej. Tecnificación Sábados'
                    : 'Ej. Nombre y apellidos'
                }
                value={manualName}
                onChange={(e) => {
                  setManualName(e.target.value);
                  if (e.target.value.trim()) setStudentError(null);
                }}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          )}

          {studentError && (
            <p
              role="alert"
              data-form-error="student"
              className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{studentError}</span>
            </p>
          )}

          <div>
            <label htmlFor="coach-form-phone" className={ADMIN_FORM_LABEL_CLASS}>
              Teléfono de contacto
            </label>
            <input
              id="coach-form-phone"
              type="tel"
              placeholder="+34 600 00 00 00"
              value={studentPhone}
              onChange={(e) => setStudentPhone(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            />
          </div>
        </section>

        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Horario y pista</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="coach-form-date" className={ADMIN_FORM_LABEL_CLASS}>
                Fecha
              </label>
              <input
                id="coach-form-date"
                type="date"
                min={mode === 'create' ? todayIso : undefined}
                aria-invalid={dateError ? 'true' : undefined}
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} ${
                  dateError ? 'border-red-500 dark:border-red-400 focus:ring-red-400' : ''
                }`}
              />
              {dateError && (
                <p
                  role="alert"
                  data-form-error="date"
                  className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{dateError}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="coach-form-time" className={ADMIN_FORM_LABEL_CLASS}>
                Horario
              </label>
              <select
                id="coach-form-time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              >
                {availableTimeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {venues && venues.length > 0 && (
            <div className="space-y-2">
              <span className={ADMIN_FORM_LABEL_CLASS}>Sede</span>
              <div className="grid grid-cols-1 gap-2">
                {venues.map((v) => {
                  const active = selectedVenue?.id === v.id;
                  const status = defaultCourtStatusForVenueType(v.type);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setVenueId(v.id);
                        setCourtError(null);
                        if (v.courts.length > 0 && !v.courts.includes(courtName)) {
                          setCourtName(normalizeCoachCourtName(v.courts[0]));
                        }
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer space-y-1 ${
                        active
                          ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-[#F5F7F8] dark:bg-[#132A45]'
                          : 'border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {v.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#ECFCCB] dark:bg-[#B7F229]/15 text-[#3F6212] dark:text-[#B7F229] whitespace-normal leading-snug">
                          {academyVenueTypeLabel(v.type)}
                        </span>
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                        {academyCourtStatusLabel(status)} · {formatAcademyVenueCostSummary(v)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="coach-form-duration" className={ADMIN_FORM_LABEL_CLASS}>
                Duración (minutos)
              </label>
              <select
                id="coach-form-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              >
                <option value={45}>45 minutos</option>
                <option value={60}>60 minutos</option>
                <option value={90}>90 minutos</option>
              </select>
            </div>

            <div>
              <label htmlFor="coach-form-court" className={ADMIN_FORM_LABEL_CLASS}>
                Pista asignada
              </label>
              <select
                id="coach-form-court"
                value={courtName}
                aria-invalid={courtConflict ? 'true' : undefined}
                onChange={(e) => {
                  setCourtName(e.target.value);
                  setCourtError(null);
                }}
                className={`${ADMIN_INPUT_CLASS} ${
                  courtConflict ? 'border-red-500 dark:border-red-400 focus:ring-red-400' : ''
                }`}
              >
                {uniqueCourts.map((c) => {
                  const busy = date && time
                    ? findCourtConflict(sessions, date, time, durationMinutes, c, initialSession?.id)
                    : null;
                  return (
                    <option key={c} value={c}>
                      {busy ? `${c} (Ocupada)` : c}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {(courtConflict || courtError) && (
            <div
              role="alert"
              data-form-error="court-conflict"
              className="rounded-[16px] border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {courtError ||
                  (courtConflict
                    ? `Pista ocupada el ${formatSessionDate(courtConflict.date)} de ${courtConflict.time} por «${courtConflict.studentName}» (${getMonitorNameById(courtConflict.coachId, monitors)}). Elige otra pista u horario para guardar.`
                    : '')}
              </span>
            </div>
          )}
        </section>

        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Plan técnico</h2>

          <div>
            <label htmlFor="coach-form-topic" className={ADMIN_FORM_LABEL_CLASS}>
              Objetivo de la sesión
            </label>
            <textarea
              id="coach-form-topic"
              rows={2}
              placeholder="Ej. Salida de pared, colocación en volea de revés..."
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="coach-form-note" className={ADMIN_FORM_LABEL_CLASS}>
              Nota de seguimiento (opcional)
            </label>
            <textarea
              id="coach-form-note"
              rows={2}
              placeholder="Observaciones previas o ejercicios clave..."
              value={groupNote}
              onChange={(e) => setGroupNote(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </section>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-1">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Cancelar
          </button>
          <button
            type="submit"
            disabled={Boolean(courtConflict)}
            aria-disabled={courtConflict ? true : undefined}
            className={`${ADMIN_BTN_PRIMARY} ${
              courtConflict ? 'opacity-50 cursor-not-allowed hover:brightness-100 active:scale-100' : ''
            }`}
          >
            {mode === 'edit' ? 'Guardar cambios' : 'Programar clase'}
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   6. DETALLE DE NÓMINA (/profesor/nominas/:id)
   ============================================================================ */

interface CoachPayrollDetailProps {
  payroll: CoachPayrollRecord;
  clubName: string;
  onCopySummary: (payroll: CoachPayrollRecord) => void;
  onPrint: () => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachPayrollDetail: React.FC<CoachPayrollDetailProps> = ({
  payroll,
  clubName,
  onCopySummary,
  onPrint,
  onOpenRoute,
  onSyncHeader,
}) => {
  const totals = computePayrollTotals(payroll);
  const isPaid = payroll.status === 'paid';

  return (
    <article
      data-coach-detail="payroll"
      className="max-w-3xl mx-auto space-y-4 sm:space-y-5 pb-6 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={`Nómina ${payroll.periodLabel}`}
        compactTitle={payroll.periodLabel}
        initials={getInitials(payroll.coachName)}
        fallbackIcon={Banknote}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{payroll.coachName}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className={isPaid ? 'text-[#3F6212] dark:text-[#B7F229]' : 'text-[#0B1A2D] dark:text-white'}>
              {isPaid ? 'Pagada' : 'Pendiente de abono'}
            </span>
          </>
        }
        metaLine={
          <span className="tabular-nums">
            Ref. {payroll.reference} · Emitida {formatDateDdMmYyyy(payroll.issueDate)}
          </span>
        }
        actions={[
          {
            id: 'copy-payroll',
            label: 'Copiar resumen',
            icon: Copy,
            variant: 'primary',
            onClick: () => onCopySummary(payroll),
          },
        ]}
        menuItems={[
          {
            id: 'print',
            label: 'Imprimir justificante',
            icon: Printer,
            onClick: onPrint,
          },
          {
            id: 'back-list',
            label: 'Ver todas las nóminas',
            icon: Banknote,
            dividerBefore: true,
            onClick: () => onOpenRoute({ view: 'payrolls' }),
          },
        ]}
      />

      {/* Resumen marino con importe neto derivado */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-300">Neto a percibir</div>
            <div
              data-payroll-net="true"
              className="text-[30px] leading-tight font-extrabold tabular-nums text-[#B7F229] mt-0.5"
            >
              {formatEur(totals.net)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-slate-300">Estado</div>
            <div className="text-sm font-bold text-white mt-0.5">
              {isPaid ? 'Abonada' : 'Pendiente'}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/12 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-sm sm:text-base font-extrabold tabular-nums">
              {formatEur(totals.gross)}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Total bruto</div>
          </div>
          <div className="border-x border-white/12">
            <div className="text-sm sm:text-base font-extrabold tabular-nums text-slate-200">
              -{formatEur(totals.deductions)}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Retenciones</div>
          </div>
          <div>
            <div className="text-sm sm:text-base font-extrabold tabular-nums text-[#B7F229]">
              {payroll.sessionsCount}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-0.5">Clases</div>
          </div>
        </div>
      </section>

      {/* Desglose de devengos y deducciones (cuadre exacto) */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-4`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Desglose de conceptos</h2>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#475569] dark:text-slate-300">Salario base fijo</span>
            <span className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEur(payroll.baseSalary)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[#475569] dark:text-slate-300 tabular-nums">
              Clases impartidas ({payroll.sessionsCount} × {formatEur(payroll.hourlyRate)})
            </span>
            <span className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEur(totals.classesAmount)}
            </span>
          </div>

          {payroll.extraBonus > 0 && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#475569] dark:text-slate-300">
                {payroll.bonusConcept || 'Complemento variable'}
              </span>
              <span className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
                {formatEur(payroll.extraBonus)}
              </span>
            </div>
          )}

          <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
            <span className="font-bold text-[#0B1A2D] dark:text-white">Total devengado (bruto)</span>
            <span className="font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {formatEur(totals.gross)}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#475569] dark:text-slate-300">Retención IRPF</span>
            <span className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
              -{formatEur(payroll.irpfRetention)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[#475569] dark:text-slate-300">Cotización Seguridad Social</span>
            <span className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
              -{formatEur(payroll.socialSecurity)}
            </span>
          </div>

          <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
            <span className="font-bold text-[#0B1A2D] dark:text-white">Total deducciones</span>
            <span className="font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              -{formatEur(totals.deductions)}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t-2 border-[#0B1A2D]/15 dark:border-white/15 flex items-center justify-between gap-3">
          <span className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
            Líquido a percibir (neto)
          </span>
          <span className="text-lg font-extrabold text-[#3F6212] dark:text-[#B7F229] tabular-nums">
            {formatEur(totals.net)}
          </span>
        </div>
      </section>

      {/* Datos del pago */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">Datos del abono</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Club pagador</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white mt-0.5">{clubName}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Método de pago</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white mt-0.5">
              {payroll.paymentMethod}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">Cuenta bancaria</div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
              {payroll.ibanMask}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {isPaid ? 'Fecha de pago' : 'Fecha de emisión'}
            </div>
            <div className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums mt-0.5">
              {formatDateDdMmYyyy(isPaid && payroll.paidDate ? payroll.paidDate : payroll.issueDate)}
            </div>
          </div>
        </div>
        {payroll.notes && (
          <p className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
            {payroll.notes}
          </p>
        )}
      </section>
    </article>
  );
};

/* ============================================================================
   7. FICHA DE MONITOR (/director/monitores/:id)
   ============================================================================ */

interface CoachMonitorDetailProps {
  monitor: CoachMonitor;
  clubName: string;
  groups: AssignedSchoolGroup[];
  students: ClubCoachStudent[];
  sessions: ClubCoachSession[];
  payrolls: CoachPayrollRecord[];
  scheduleDays: CoachScheduleDay[];
  customers: CustomerItem[];
  venues?: AcademyVenue[];
  onFilterByMonitor: (monitorId: string, target: 'calendar' | 'availability' | 'payrolls') => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachMonitorDetail: React.FC<CoachMonitorDetailProps> = ({
  monitor,
  clubName,
  groups,
  students,
  sessions,
  payrolls,
  scheduleDays,
  customers,
  venues,
  onFilterByMonitor,
  onOpenRoute,
  onSyncHeader,
}) => {
  const avatarUrl = resolvePlayerAvatarUrl(monitor.name, undefined, customers) || null;
  const monitorGroups = useMemo(
    () => groups.filter((g) => g.coachId === monitor.id),
    [groups, monitor.id]
  );
  const monitorStudents = useMemo(
    () => students.filter((st) => st.coachIds.includes(monitor.id)),
    [students, monitor.id]
  );
  const monitorSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.coachId === monitor.id)
        .sort((a, b) => sessionSortKey(a).localeCompare(sessionSortKey(b))),
    [sessions, monitor.id]
  );
  const monitorPayrolls = useMemo(
    () =>
      payrolls
        .filter((p) => p.coachId === monitor.id)
        .sort((a, b) => b.periodSortKey.localeCompare(a.periodSortKey)),
    [payrolls, monitor.id]
  );
  const netTotal = useMemo(
    () =>
      roundCurrency(
        monitorPayrolls.reduce((acc, rec) => acc + computePayrollTotals(rec).net, 0)
      ),
    [monitorPayrolls]
  );
  const activeDays = useMemo(() => scheduleDays.filter((d) => d.active), [scheduleDays]);
  const completedCount = useMemo(
    () => monitorSessions.filter((s) => s.status === 'completed').length,
    [monitorSessions]
  );

  return (
    <article
      data-coach-detail="monitor"
      className="max-w-3xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={monitor.name}
        compactTitle={monitor.name}
        avatarUrl={avatarUrl}
        initials={getInitials(monitor.name)}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>{monitor.roleTitle}</span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{monitor.specialty}</span>
          </>
        }
        metaLine={
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{monitor.phone}</span>
            </span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 break-all">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{monitor.email}</span>
            </span>
          </div>
        }
        actions={[
          {
            id: 'view-monitor-calendar',
            label: 'Ver sus clases',
            icon: Calendar,
            variant: 'primary',
            onClick: () => onFilterByMonitor(monitor.id, 'calendar'),
          },
          {
            id: 'edit-monitor-schedule',
            label: 'Editar horario',
            icon: Clock,
            variant: 'secondary',
            onClick: () => onFilterByMonitor(monitor.id, 'availability'),
          },
        ]}
        menuItems={[
          {
            id: 'monitor-payrolls',
            label: 'Ver sus nóminas',
            icon: Banknote,
            onClick: () => onFilterByMonitor(monitor.id, 'payrolls'),
          },
          {
            id: 'monitor-call',
            label: 'Llamar al monitor',
            icon: Phone,
            href: `tel:${monitor.phone.replace(/\s+/g, '')}`,
          },
          {
            id: 'monitor-email',
            label: 'Enviar correo',
            icon: Mail,
            href: `mailto:${monitor.email}`,
          },
          {
            id: 'back-monitors',
            label: 'Volver a monitores',
            icon: Users,
            dividerBefore: true,
            onClick: () => onOpenRoute({ view: 'monitors' }),
          },
        ]}
      />

      {/* Resumen derivado */}
      <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#B7F229]">Equipo técnico · {clubName}</div>
            <div className="text-sm font-bold text-white mt-0.5 tabular-nums">
              {activeDays.length > 0
                ? `${pluralizeEs(activeDays.length, 'día activo', 'días activos')}: ${activeDays.map((d) => d.day.slice(0, 3)).join(', ')}`
                : 'Sin días activos configurados'}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] font-medium text-slate-300">Nóminas acumuladas</div>
            <div className="text-base sm:text-lg font-extrabold text-[#B7F229] tabular-nums">
              {formatEur(netTotal)}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/12 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-extrabold tabular-nums text-white leading-none">
              {monitorGroups.length}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-1">
              {monitorGroups.length === 1 ? 'Grupo' : 'Grupos'}
            </div>
          </div>
          <div className="border-x border-white/12">
            <div className="text-lg font-extrabold tabular-nums text-white leading-none">
              {monitorStudents.length}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-1">
              {monitorStudents.length === 1 ? 'Alumno' : 'Alumnos'}
            </div>
          </div>
          <div>
            <div className="text-lg font-extrabold tabular-nums text-[#B7F229] leading-none">
              {monitorSessions.length}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-1">
              {monitorSessions.length === 1 ? 'Clase' : 'Clases'} · {completedCount} imp.
            </div>
          </div>
        </div>
      </section>

      {/* Grupos asignados */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Grupos asignados
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralizeEs(monitorGroups.length, 'grupo', 'grupos')}
          </span>
        </div>

        {monitorGroups.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            Sin grupos asignados actualmente.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {monitorGroups.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'group_detail', id: grp.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {grp.name}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    {grp.days.join(' y ')} · {grp.schedule} · {grp.levelCategory}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                    {grp.currentStudents}/{grp.maxStudents}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Clases del monitor */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Clases en calendario
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralizeEs(monitorSessions.length, 'clase', 'clases')}
          </span>
        </div>

        {monitorSessions.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            Sin clases programadas todavía.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {monitorSessions.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'session_detail', id: cls.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {formatSessionDate(cls.date)} · {cls.time} · {sessionTypeLabel(cls.type)}
                  </div>
                  <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                    {cls.studentName}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {cls.courtName}
                    {venues && venues.length > 0 && (() => {
                      const v = resolveAcademyVenueForEntity(cls, venues);
                      const st = v ? resolveAcademyCourtStatus(cls, v) : null;
                      return v ? ` · ${v.name}${st ? ` · ${academyCourtStatusLabel(st)}` : ''}` : '';
                    })()}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[11px] font-bold ${
                      cls.status === 'completed'
                        ? 'text-[#3F6212] dark:text-[#B7F229]'
                        : 'text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    {cls.status === 'completed' ? 'Impartida' : 'Programada'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Nóminas del monitor */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Nóminas y pagos
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralizeEs(monitorPayrolls.length, 'recibo', 'recibos')}
          </span>
        </div>

        {monitorPayrolls.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} rounded-[20px] p-5 text-sm text-[#64748B] dark:text-slate-400 text-center`}>
            No hay nóminas emitidas para este monitor.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {monitorPayrolls.map((rec) => {
              const totals = computePayrollTotals(rec);
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'payroll_detail', id: rec.id })}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white">
                      {rec.periodLabel}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      {pluralizeEs(rec.sessionsCount, 'clase', 'clases')} · {rec.reference}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                        {formatEur(totals.net)}
                      </div>
                      <div
                        className={`text-[11px] font-bold ${
                          rec.status === 'paid'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      >
                        {rec.status === 'paid' ? 'Pagada' : 'Pendiente'}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </article>
  );
};

/* ============================================================================
   8. MI PERFIL (/profesor/perfil o /director/perfil)
   ============================================================================ */

interface CoachProfilePageProps {
  profile: CoachProfileInfo;
  clubName: string;
  scope: CoachScope;
  isAcademy?: boolean;
  avatarUrl?: string | null;
  monitorFilterBar?: React.ReactNode;
  onSaveProfile: (next: CoachProfileInfo) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachProfilePage: React.FC<CoachProfilePageProps> = ({
  profile,
  clubName,
  scope,
  isAcademy = false,
  avatarUrl,
  monitorFilterBar,
  onSaveProfile,
  onOpenRoute,
  onSyncHeader,
}) => {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [specialty, setSpecialty] = useState(profile.specialty);
  const [certification, setCertification] = useState(profile.certification);
  const [bio, setBio] = useState(profile.bio);

  useEffect(() => {
    setName(profile.name);
    setPhone(profile.phone);
    setEmail(profile.email);
    setSpecialty(profile.specialty);
    setCertification(profile.certification);
    setBio(profile.bio);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: name.trim() || profile.name,
      phone: phone.trim(),
      email: email.trim(),
      specialty: specialty.trim(),
      certification: certification.trim(),
      bio: bio.trim(),
    });
  };

  return (
    <article
      data-coach-detail="profile"
      className="max-w-3xl mx-auto space-y-5 pb-8 animate-in fade-in duration-150 motion-reduce:animate-none"
    >
      <CoachDetailHeader
        title={profile.name}
        compactTitle={profile.name}
        avatarUrl={avatarUrl || null}
        initials={getInitials(profile.name)}
        onSyncHeader={onSyncHeader}
        roleLine={
          <>
            <span>
              {scope === 'director'
                ? 'Director de escuela'
                : isAcademy
                  ? 'Profesor de la escuela'
                  : 'Profesor del club'}
            </span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span>{clubName}</span>
          </>
        }
        metaLine={
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{profile.phone}</span>
            </span>
            <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 break-all">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{profile.email}</span>
            </span>
          </div>
        }
      />

      {/* Información del rol activo (cambio de vista solo desde el menú de usuario) */}
      <section className={`${ADMIN_CARD_CLASS} rounded-[24px] p-5 space-y-3`}>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              {scope === 'director' ? 'Permisos de Director de escuela' : 'Permisos de Profesor'}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              {scope === 'director'
                ? 'Supervisas todos los monitores, clases, grupos, alumnos, horarios y nóminas de la escuela.'
                : 'Acceso privado: ves únicamente tus clases, grupos, alumnos, horarios y nóminas asignadas.'}
            </p>
          </div>
        </div>
        {scope === 'director' && monitorFilterBar}
      </section>

      {/* Accesos rápidos propios */}
      <section className={ADMIN_DIVIDER_LIST_CLASS}>
        <button
          type="button"
          onClick={() => onOpenRoute({ view: 'payrolls' })}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">Nóminas y pagos</div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Consulta recibos y desglose mensual
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenRoute({ view: 'availability' })}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[60px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">Horarios semanales</div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Edita franjas de mañana y tarde
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
        </button>
      </section>

      {/* Formulario maestro editable */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos personales y profesionales</h2>

          <div>
            <label htmlFor="coach-profile-name" className={ADMIN_FORM_LABEL_CLASS}>
              Nombre visible
            </label>
            <input
              id="coach-profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="coach-profile-phone" className={ADMIN_FORM_LABEL_CLASS}>
                Teléfono
              </label>
              <input
                id="coach-profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="coach-profile-email" className={ADMIN_FORM_LABEL_CLASS}>
                Correo electrónico
              </label>
              <input
                id="coach-profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="coach-profile-specialty" className={ADMIN_FORM_LABEL_CLASS}>
              Especialidad
            </label>
            <input
              id="coach-profile-specialty"
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="coach-profile-cert" className={ADMIN_FORM_LABEL_CLASS}>
              Titulación
            </label>
            <input
              id="coach-profile-cert"
              type="text"
              value={certification}
              onChange={(e) => setCertification(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="coach-profile-bio" className={ADMIN_FORM_LABEL_CLASS}>
              Presentación breve
            </label>
            <textarea
              id="coach-profile-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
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

