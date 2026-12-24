import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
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
  Phone,
  Plus,
  RotateCcw,
  Trophy,
  User,
  Users,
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
  formatCoachLevel,
  formatSessionDate,
  normalizeSessionDateForInput,
  resolveStudentByNameOrId,
  sessionTypeLabel,
  slugifyStudentKey,
  type AssignedSchoolGroup,
  type ClubCoachRoute,
  type ClubCoachSession,
  type ClubCoachStudent,
} from './clubCoachData';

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
        className="mt-3.5 text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center break-words max-w-full"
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
              <button key={act.id} type="button" onClick={act.onClick} className={pillClass}>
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
  onToggleCompleted: (s: ClubCoachSession) => void;
  onSaveNote: (sessionId: string, note: string) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachSessionDetail: React.FC<CoachSessionDetailProps> = ({
  session,
  students,
  groups,
  customers,
  onToggleCompleted,
  onSaveNote,
  onOpenRoute,
  onSyncHeader,
}) => {
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(session.groupNote || '');

  useEffect(() => {
    setNoteDraft(session.groupNote || '');
    setEditingNote(false);
  }, [session.id, session.groupNote]);

  const isCompleted = session.status === 'completed';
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
          </span>
        }
        actions={[
          {
            id: 'attendance',
            label: isCompleted ? 'Reabrir clase' : 'Pasar asistencia',
            icon: isCompleted ? RotateCcw : Check,
            variant: 'primary',
            onClick: () => onToggleCompleted(session),
          },
        ]}
        menuItems={menuItems}
      />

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
          <span className="break-words">{session.courtName}</span>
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
                    {relatedGroup.currentStudents}/{relatedGroup.maxStudents} plazas · {relatedGroup.schedule}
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
  onSaveGroupNote: (groupId: string, note: string) => void;
  onScheduleForGroup: (group: AssignedSchoolGroup) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onCopyList: (group: AssignedSchoolGroup) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachGroupDetail: React.FC<CoachGroupDetailProps> = ({
  group,
  students,
  sessions,
  customers,
  onSaveGroupNote,
  onScheduleForGroup,
  onOpenRoute,
  onCopyList,
  onSyncHeader,
}) => {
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
          <span className="break-words">{group.courtName}</span>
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
            {group.students.length} alumnos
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
  onSaveStudentNote: (student: ClubCoachStudent, note: string) => void;
  onScheduleForStudent: (student: ClubCoachStudent) => void;
  onOpenRoute: (route: ClubCoachRoute) => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachStudentDetail: React.FC<CoachStudentDetailProps> = ({
  student,
  sessions,
  groups,
  customers,
  onSaveStudentNote,
  onScheduleForStudent,
  onOpenRoute,
  onSyncHeader,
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
      sessions.filter((s) =>
        s.studentName.toLowerCase().includes(student.name.toLowerCase())
      ),
    [sessions, student.name]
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
            {studentSessions.map((cls) => (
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
                    {cls.courtName}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {cls.focusTopic}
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
            ))}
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
  const mDate = match.startTime.includes('T')
    ? match.startTime.split('T')[0]
    : match.startTime.slice(0, 10);
  const mTime = match.startTime.includes('T')
    ? match.startTime.replace('Z', '').split('T')[1]?.slice(0, 5)
    : '';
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
        compactTitle={mTime ? `${courtDisplay} · ${mTime}` : courtDisplay}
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
            {formatDateDdMmYyyy(mDate)}
            {mTime ? ` · ${mTime}` : ''} · {match.durationMinutes || 90} min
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
            <span>
              {formatDateDdMmYyyy(mDate)}
              {mTime ? ` · ${mTime}` : ''}
            </span>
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
  type: ClubCoachSession['type'];
  studentName: string;
  studentPhone: string;
  date: string;
  time: string;
  durationMinutes: number;
  courtName: string;
  focusTopic: string;
  groupNote?: string;
  groupId?: string;
}

interface CoachSessionFormPageProps {
  mode: 'create' | 'edit';
  clubName: string;
  initialSession?: ClubCoachSession;
  initialDraft?: Partial<CoachSessionFormValues>;
  onSubmit: (values: CoachSessionFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: CoachHeaderSyncPayload) => void;
}

export const CoachSessionFormPage: React.FC<CoachSessionFormPageProps> = ({
  mode,
  clubName,
  initialSession,
  initialDraft,
  onSubmit,
  onCancel,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageTitle = mode === 'edit' ? 'Editar clase' : 'Nueva clase';

  useStickyHeaderCollapse(titleRef, { stickyTitle: pageTitle }, onSyncHeader);

  const [type, setType] = useState<ClubCoachSession['type']>(
    initialSession?.type || initialDraft?.type || 'individual'
  );
  const [studentName, setStudentName] = useState(
    initialSession?.studentName || initialDraft?.studentName || ''
  );
  const [studentPhone, setStudentPhone] = useState(
    initialSession?.studentPhone || initialDraft?.studentPhone || ''
  );
  const [date, setDate] = useState(
    initialSession
      ? normalizeSessionDateForInput(initialSession.date)
      : initialDraft?.date || getTodayIso()
  );
  const [time, setTime] = useState(initialSession?.time || initialDraft?.time || '16:00 - 17:00');
  const [durationMinutes, setDurationMinutes] = useState(
    initialSession?.durationMinutes || initialDraft?.durationMinutes || 60
  );
  const [courtName, setCourtName] = useState(
    initialSession?.courtName || initialDraft?.courtName || CLUB_COACH_COURTS[0]
  );
  const [focusTopic, setFocusTopic] = useState(
    initialSession?.focusTopic || initialDraft?.focusTopic || ''
  );
  const [groupNote, setGroupNote] = useState(
    initialSession?.groupNote || initialDraft?.groupNote || ''
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    onSubmit({
      type,
      studentName: studentName.trim(),
      studentPhone: studentPhone.trim() || '+34 600 00 00 00',
      date,
      time: time.trim() || '16:00 - 17:00',
      durationMinutes,
      courtName,
      focusTopic: focusTopic.trim() || 'Tecnificación general y táctica en pista.',
      groupNote: groupNote.trim() || undefined,
      groupId: initialSession?.groupId || initialDraft?.groupId,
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

      <form onSubmit={handleSubmit} className="space-y-4">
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
                  onClick={() => setType(item.id)}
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

          <div>
            <label htmlFor="coach-form-student" className={ADMIN_FORM_LABEL_CLASS}>
              Alumno o grupo
            </label>
            <input
              id="coach-form-student"
              required
              type="text"
              placeholder="Ej. Carlos Méndez o Grupo Iniciación"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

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
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="coach-form-time" className={ADMIN_FORM_LABEL_CLASS}>
                Horario
              </label>
              <input
                id="coach-form-time"
                type="text"
                required
                placeholder="17:00 - 18:00"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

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
                onChange={(e) => setCourtName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                {CLUB_COACH_COURTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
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
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            {mode === 'edit' ? 'Guardar cambios' : 'Programar clase'}
          </button>
        </div>
      </form>
    </section>
  );
};
