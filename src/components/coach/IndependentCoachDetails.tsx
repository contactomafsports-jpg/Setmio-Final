import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Banknote,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import { getRelativeIsoDate, getTemporalPhase, getTodayIso } from '../../lib/format';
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
import {
  INDEPENDENT_COACH_TIME_SLOTS,
  classModeLabel,
  classSortValue,
  classStatusLabel,
  computePassSummary,
  computeVenueStats,
  courtFeePayerLabel,
  courtStatusLabel,
  detectClassScheduleConflicts,
  formatCoachDateFull,
  formatCoachDateShort,
  formatLevelEs,
  formatMoneyEs,
  formatScheduleSummary,
  getDayKeyFromIsoDate,
  getInitialsFromName,
  getStudentNamesLabel,
  getStudentShareOfClassPrice,
  getVenueById,
  isCoachClassCompleted,
  paymentMethodLabel,
  pluralEs,
  resolveClassCourtStatus,
  resolveCoachClassStatus,
  roundCurrency,
  venueTypeLabel,
  type CoachClassMode,
  type CoachClassPaymentStatus,
  type CoachClassStatus,
  type CoachCourtFeePayer,
  type CoachCourtStatus,
  type CoachPaymentMethod,
  type CoachScheduleDay,
  type CoachVenueType,
  type IndependentCoachClass,
  type IndependentCoachPass,
  type IndependentCoachProfile,
  type IndependentCoachRoute,
  type IndependentCoachSettings,
  type IndependentCoachStudent,
  type IndependentCoachVenue,
  type IndependentCoachWebConfig,
} from './independentCoachData';

export interface IndependentHeaderSyncPayload {
  stickyTitle: string;
  stickyAvatarInitials?: string | null;
  isTitleCollapsed: boolean;
}

function useStickyHeaderCollapse(
  titleRef: React.RefObject<HTMLElement | null>,
  stickyTitle: string,
  stickyAvatarInitials: string | null,
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void
) {
  const onSyncRef = useRef(onSyncHeader);
  onSyncRef.current = onSyncHeader;

  useLayoutEffect(() => {
    const evaluate = () => {
      const el = titleRef.current;
      const collapsed = el ? el.getBoundingClientRect().bottom <= 56 : false;
      onSyncRef.current({
        stickyTitle,
        stickyAvatarInitials,
        isTitleCollapsed: collapsed,
      });
    };

    evaluate();
    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', evaluate);
    return () => {
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, [titleRef, stickyTitle, stickyAvatarInitials]);
}

function sanitizePhoneForWa(phone: string): string {
  return phone.replace(/[^\d+]/g, '').replace(/^\+/, '');
}

const AVATAR_TONES = [
  'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#132A45] dark:text-[#B7F229]',
  'bg-[#8B5CF6]/15 text-[#6D28D9] dark:bg-[#8B5CF6]/25 dark:text-[#DDD6FE]',
  'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/20 dark:text-[#B7F229]',
  'bg-sky-500/15 text-sky-900 dark:bg-sky-500/20 dark:text-sky-200',
];

export function StudentInitialsBadge({
  name,
  indexKey,
  size = 'md',
}: {
  name: string;
  indexKey: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const hash = indexKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tone = AVATAR_TONES[hash % AVATAR_TONES.length];
  const sizeClass =
    size === 'lg'
      ? 'w-14 h-14 text-base'
      : size === 'sm'
      ? 'w-9 h-9 text-xs'
      : 'w-10 h-10 text-xs';
  return (
    <div
      className={`${sizeClass} rounded-full ${tone} font-extrabold flex items-center justify-center shrink-0 select-none tracking-tight`}
    >
      {getInitialsFromName(name)}
    </div>
  );
}

/* ============================================================================
   NOT FOUND CARD
   ============================================================================ */

export const IndepNotFoundCard: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ title, description, actionLabel, onAction, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, title, null, onSyncHeader);

  return (
    <section className="max-w-2xl mx-auto py-8">
      <div className={`${ADMIN_CARD_CLASS} p-6 sm:p-8 text-center space-y-4`}>
        <div className="w-12 h-12 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h1 ref={titleRef} className="text-xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">{description}</p>
        </div>
        <div>
          <button type="button" onClick={onAction} className={ADMIN_BTN_PRIMARY}>
            {actionLabel}
          </button>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   CLASS DETAIL VIEW
   ============================================================================ */

export const IndepClassDetailView: React.FC<{
  cls: IndependentCoachClass;
  allClasses: IndependentCoachClass[];
  venues: IndependentCoachVenue[];
  students: IndependentCoachStudent[];
  passes: IndependentCoachPass[];
  settings: IndependentCoachSettings;
  onToggleStatus: (id: string, nextStatus: CoachClassStatus) => void;
  onToggleCourtStatus: (id: string, nextCourtStatus: CoachCourtStatus) => void;
  onMarkPaid: (id: string, method: CoachPaymentMethod) => void;
  onMarkPending: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenRoute: (route: IndependentCoachRoute) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({
  cls,
  allClasses,
  venues,
  students,
  passes,
  settings,
  onToggleStatus,
  onToggleCourtStatus,
  onMarkPaid,
  onMarkPending,
  onDelete,
  onOpenRoute,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedPayMethod, setSelectedPayMethod] = useState<CoachPaymentMethod>(
    cls.paymentMethod || 'bizum'
  );

  useStickyHeaderCollapse(titleRef, cls.title, null, onSyncHeader);

  const venue = useMemo(() => getVenueById(cls.venueId, venues), [cls.venueId, venues]);
  const courtStatus = resolveClassCourtStatus(cls, venue);

  const enrolledStudents = useMemo(
    () =>
      cls.studentIds
        .map((id) => students.find((s) => s.id === id))
        .filter((s): s is IndependentCoachStudent => Boolean(s)),
    [cls.studentIds, students]
  );

  const linkedPass = cls.passId ? passes.find((p) => p.id === cls.passId) : undefined;
  const linkedPassSummary = useMemo(
    () => (linkedPass ? computePassSummary(linkedPass, allClasses) : undefined),
    [linkedPass, allClasses]
  );
  const primaryPhone = enrolledStudents[0]?.phone;

  const isPastByTime = getTemporalPhase(cls.date, cls.time, cls.durationMinutes || 60) === 'completed';
  const effectiveStatus = resolveCoachClassStatus(cls);
  const statusTone =
    effectiveStatus === 'completed'
      ? 'text-[#3F6212] dark:text-[#B7F229]'
      : effectiveStatus === 'canceled'
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-[#6D28D9] dark:text-[#C4B5FD]';

  const paymentLabel =
    cls.paymentStatus === 'pass'
      ? linkedPassSummary
        ? `Descontada de bono (${linkedPassSummary.remainingSessions} rest.)`
        : 'Incluida en bono'
      : cls.paymentStatus === 'paid'
      ? `Cobrada · ${paymentMethodLabel(cls.paymentMethod)}`
      : 'Pendiente de cobro';

  return (
    <section data-indep-page="class_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2.5">
        <div className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
          {classModeLabel(cls.mode)} · {formatCoachDateShort(cls.date)} · {cls.time}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words"
        >
          {cls.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#64748B] dark:text-slate-300">
          <span className={`font-bold ${statusTone}`}>{classStatusLabel(effectiveStatus)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{cls.durationMinutes} min</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums font-semibold text-[#0B1A2D] dark:text-white">
            {formatMoneyEs(cls.price)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          {effectiveStatus !== 'completed' ? (
            <button
              type="button"
              onClick={() => onToggleStatus(cls.id, 'completed')}
              className={ADMIN_BTN_PRIMARY}
            >
              <Check className="w-4 h-4" />
              <span>Marcar impartida</span>
            </button>
          ) : !isPastByTime && cls.status !== 'canceled' ? (
            <button
              type="button"
              onClick={() => onToggleStatus(cls.id, 'confirmed')}
              className={ADMIN_BTN_SECONDARY}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Volver a programada</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'edit_class', id: cls.id })}
            className={ADMIN_BTN_SECONDARY}
          >
            <Edit3 className="w-4 h-4" />
            <span>Editar</span>
          </button>

          {primaryPhone && (
            <a
              href={`https://wa.me/${sanitizePhoneForWa(primaryPhone)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={ADMIN_BTN_SECONDARY}
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </header>

      {/* Información de la sesión */}
      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
          <Calendar className="w-4.5 h-4.5 text-[#64748B] dark:text-slate-400 shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Fecha y hora</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white capitalize">
              {formatCoachDateFull(cls.date)}
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              {cls.time} · {cls.durationMinutes} min
            </div>
          </div>
        </div>

        <div className="px-4 py-3.5 sm:px-5 space-y-2.5">
          <button
            type="button"
            onClick={() => venue && onOpenRoute({ view: 'venue_detail', id: venue.id })}
            disabled={!venue}
            className="w-full flex items-start justify-between gap-3 text-left cursor-pointer disabled:cursor-default"
          >
            <div className="flex items-start gap-3 min-w-0">
              <MapPin className="w-4.5 h-4.5 text-[#64748B] dark:text-slate-400 shrink-0 mt-0.5" />
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                  Sede y pista
                </div>
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                  {venue ? venue.name : cls.location}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-300 break-words leading-snug">
                  {cls.courtName}
                  {venue ? ` · ${venueTypeLabel(venue.type)}` : ''}
                </div>
                {venue && (
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words tabular-nums">
                    {venue.address}, {venue.city} · Coste pista: {formatMoneyEs(venue.courtCostPerSession)} (
                    {courtFeePayerLabel(venue.courtCostPayer)})
                  </div>
                )}
              </div>
            </div>
            {venue && <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 pl-7.5 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                courtStatus === 'confirmed'
                  ? 'text-[#3F6212] dark:text-[#B7F229]'
                  : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {courtStatus === 'confirmed' ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{courtStatusLabel(courtStatus)}</span>
            </span>

            {venue?.type === 'external_manual' && cls.status !== 'canceled' && (
              <button
                type="button"
                onClick={() =>
                  onToggleCourtStatus(
                    cls.id,
                    courtStatus === 'confirmed' ? 'pending_court' : 'confirmed'
                  )
                }
                className="min-h-[34px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[11.5px] font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
              >
                {courtStatus === 'confirmed' ? 'Marcar pendiente de pista' : 'Confirmar pista'}
              </button>
            )}
          </div>
        </div>

        <div className="px-4 py-3.5 sm:px-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Banknote className="w-4.5 h-4.5 text-[#64748B] dark:text-slate-400 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Cobro</div>
              <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                {paymentLabel}
              </div>
              {cls.paymentStatus !== 'pass' && (
                <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  Importe de la clase: {formatMoneyEs(cls.price)}
                </div>
              )}
            </div>
          </div>

          {linkedPass && (
            <button
              type="button"
              onClick={() => onOpenRoute({ view: 'pass_detail', id: linkedPass.id })}
              className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 shrink-0 min-h-[36px] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Ver bono</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {cls.paymentStatus === 'pending' && cls.status !== 'canceled' && (
          <div className="px-4 py-3.5 sm:px-5 bg-[#F5F7F8]/60 dark:bg-[#071220]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <label htmlFor="cls-pay-method" className="text-xs font-semibold text-[#64748B] dark:text-slate-300 shrink-0">
                Método:
              </label>
              <select
                id="cls-pay-method"
                value={selectedPayMethod}
                onChange={(e) => setSelectedPayMethod(e.target.value as CoachPaymentMethod)}
                className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white"
              >
                <option value="bizum">Bizum</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="tarjeta">Tarjeta</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => onMarkPaid(cls.id, selectedPayMethod)}
              className={ADMIN_BTN_PRIMARY}
            >
              <Check className="w-4 h-4" />
              <span>Registrar cobro</span>
            </button>
          </div>
        )}

        {cls.paymentStatus === 'paid' && cls.status !== 'canceled' && (
          <div className="px-4 py-3 sm:px-5 flex justify-end">
            <button
              type="button"
              onClick={() => onMarkPending(cls.id)}
              className="text-xs font-semibold text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
            >
              Marcar como pendiente de cobro
            </button>
          </div>
        )}
      </div>

      {/* Doble política de cancelación */}
      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-2.5`}>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
          <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Política de cancelación
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3 space-y-0.5">
            <div className="font-bold text-[#0B1A2D] dark:text-white">Cancelación de la clase</div>
            <div>
              Sin coste hasta {settings.cancellationHours} h antes del inicio. Pasado ese plazo se descuenta o abona la sesión.
            </div>
          </div>
          <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3 space-y-0.5">
            <div className="font-bold text-[#0B1A2D] dark:text-white">Cancelación de la pista</div>
            <div>
              {venue
                ? `Según ${venue.name}: ${venue.courtCancellationHours} h de antelación (${
                    venue.type === 'external_manual'
                      ? 'avisar al club manualmente'
                      : venue.type === 'own_court'
                      ? 'pista propia'
                      : 'sincronizada en Setmio'
                  }).`
                : 'Según condiciones de la sede asignada.'}
            </div>
          </div>
        </div>
      </div>

      {/* Enfoque técnico y notas */}
      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <h2 className="text-[16px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
          Objetivo y trabajo de la sesión
        </h2>
        <p className="text-[14px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
          {cls.focusTopic || 'Sin objetivo específico definido todavía.'}
        </p>
        {cls.notes && (
          <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Notas del entrenador
            </div>
            <p className="text-[13.5px] text-[#64748B] dark:text-slate-300 leading-relaxed">
              {cls.notes}
            </p>
          </div>
        )}
      </div>

      {/* Alumnos inscritos */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Alumnos en la clase
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(enrolledStudents.length, 'alumno', 'alumnos')}
          </span>
        </div>

        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {enrolledStudents.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-slate-400">
              No hay alumnos asignados a esta clase.
            </div>
          ) : (
            enrolledStudents.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'student_detail', id: st.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[64px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StudentInitialsBadge name={st.name} indexKey={st.id} />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {st.name}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      Nivel {formatLevelEs(st.level)} · {st.position} · {st.hand}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Cancelar / Eliminar */}
      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3`}>
        {cls.status !== 'canceled' ? (
          <button
            type="button"
            onClick={() => onToggleStatus(cls.id, 'canceled')}
            className="min-h-[42px] px-3.5 rounded-full text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
          >
            Cancelar clase
          </button>
        ) : (
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            Clase cancelada
          </span>
        )}

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-[42px] px-3.5 rounded-full text-xs font-bold text-[#64748B] dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Eliminar clase</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-[38px] px-3 rounded-full text-xs font-semibold text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
            >
              Conservar
            </button>
            <button
              type="button"
              onClick={() => onDelete(cls.id)}
              className="min-h-[38px] px-3.5 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
            >
              Confirmar borrado
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

/* ============================================================================
   CLASS FORM PAGE (NEW / EDIT) — MASTER FORM ARCHETYPE
   ============================================================================ */

export interface IndepClassFormValues {
  title: string;
  mode: CoachClassMode;
  studentIds: string[];
  venueId: string;
  courtName: string;
  courtStatus: CoachCourtStatus;
  location: string;
  date: string;
  time: string;
  durationMinutes: number;
  price: number;
  status: CoachClassStatus;
  paymentStatus: CoachClassPaymentStatus;
  paymentMethod?: CoachPaymentMethod;
  passId?: string;
  focusTopic: string;
  notes?: string;
}

export const IndepClassFormPage: React.FC<{
  mode: 'create' | 'edit';
  initialClass?: IndependentCoachClass;
  presetStudentId?: string;
  allClasses: IndependentCoachClass[];
  venues: IndependentCoachVenue[];
  schedule: CoachScheduleDay[];
  students: IndependentCoachStudent[];
  passes: IndependentCoachPass[];
  settings: IndependentCoachSettings;
  onSubmit: (values: IndepClassFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({
  mode,
  initialClass,
  presetStudentId,
  allClasses,
  venues,
  schedule,
  students,
  passes,
  settings,
  onSubmit,
  onCancel,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageTitle = mode === 'create' ? 'Nueva clase' : 'Editar clase';
  useStickyHeaderCollapse(titleRef, pageTitle, null, onSyncHeader);

  const [title, setTitle] = useState(initialClass?.title || '');
  const [classMode, setClassMode] = useState<CoachClassMode>(initialClass?.mode || 'individual');
  const [studentIds, setStudentIds] = useState<string[]>(() => {
    if (initialClass?.studentIds?.length) return initialClass.studentIds;
    if (presetStudentId) return [presetStudentId];
    return students[0] ? [students[0].id] : [];
  });
  const [venueId, setVenueId] = useState<string>(
    initialClass?.venueId && venues.some((v) => v.id === initialClass.venueId)
      ? initialClass.venueId
      : venues[0]?.id || ''
  );
  const selectedVenue = useMemo(() => getVenueById(venueId, venues), [venueId, venues]);
  const [courtName, setCourtName] = useState<string>(
    initialClass?.courtName || selectedVenue?.courts[0] || ''
  );
  const [manualCourtStatus, setManualCourtStatus] = useState<CoachCourtStatus>(
    initialClass?.courtStatus || 'pending_court'
  );
  const [date, setDate] = useState(initialClass?.date || getTodayIso());
  const [time, setTime] = useState(initialClass?.time || '18:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(initialClass?.durationMinutes || 60);
  const [price, setPrice] = useState<string>(() =>
    String(
      initialClass?.price ??
        (classMode === 'pair'
          ? settings.pairRate
          : classMode === 'group'
          ? settings.groupRate
          : settings.individualRate)
    )
  );
  const [status, setStatus] = useState<CoachClassStatus>(initialClass?.status || 'confirmed');
  const [paymentStatus, setPaymentStatus] = useState<CoachClassPaymentStatus>(
    initialClass?.paymentStatus || 'pending'
  );
  const [paymentMethod, setPaymentMethod] = useState<CoachPaymentMethod>(
    initialClass?.paymentMethod || 'bizum'
  );
  const [passId, setPassId] = useState<string>(initialClass?.passId || '');
  const [focusTopic, setFocusTopic] = useState(initialClass?.focusTopic || '');
  const [notes, setNotes] = useState(initialClass?.notes || '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedVenue) return;
    if (!selectedVenue.courts.includes(courtName)) {
      setCourtName(selectedVenue.courts[0] || 'Pista 1');
    }
  }, [selectedVenue, courtName]);

  const effectiveCourtStatus: CoachCourtStatus = selectedVenue
    ? selectedVenue.type === 'external_manual'
      ? manualCourtStatus
      : 'confirmed'
    : 'pending_court';

  const selectedDayKey = useMemo(() => getDayKeyFromIsoDate(date), [date]);
  const selectedDayObj = useMemo(
    () => (selectedDayKey ? schedule.find((d) => d.dayKey === selectedDayKey) : undefined),
    [schedule, selectedDayKey]
  );
  const venueSlotsForSelectedDay = useMemo(() => {
    if (!selectedDayObj || !selectedDayObj.enabled || !venueId) return [];
    return selectedDayObj.slots.filter((s) => s.venueId === venueId).sort((a, b) => a.time.localeCompare(b.time));
  }, [selectedDayObj, venueId]);

  const venueClassesOnDate = useMemo(
    () =>
      allClasses
        .filter(
          (c) =>
            c.id !== initialClass?.id &&
            c.status !== 'canceled' &&
            c.date === date &&
            c.venueId === venueId
        )
        .sort((a, b) => a.time.localeCompare(b.time)),
    [allClasses, initialClass?.id, date, venueId]
  );

  const scheduleConflicts = useMemo(
    () =>
      venueId
        ? detectClassScheduleConflicts({
            date,
            time,
            durationMinutes,
            venueId,
            excludeClassId: initialClass?.id,
            allClasses,
            venues,
            schedule,
          })
        : [],
    [date, time, durationMinutes, venueId, initialClass?.id, allClasses, venues, schedule]
  );

  const passSummaryMap = useMemo(
    () => new Map(passes.map((p) => [p.id, computePassSummary(p, allClasses)])),
    [passes, allClasses]
  );

  const availablePassesForSelected = useMemo(
    () =>
      passes.filter((p) => {
        if (!studentIds.includes(p.studentId)) return false;
        const summary = passSummaryMap.get(p.id);
        return Boolean((summary && !summary.isExhausted) || p.id === initialClass?.passId);
      }),
    [passes, passSummaryMap, studentIds, initialClass?.passId]
  );

  const handleModeChange = (nextMode: CoachClassMode) => {
    setClassMode(nextMode);
    if (mode === 'create') {
      setPrice(
        String(
          nextMode === 'pair'
            ? settings.pairRate
            : nextMode === 'group'
            ? settings.groupRate
            : settings.individualRate
        )
      );
      setDurationMinutes(nextMode === 'individual' ? 60 : 90);
    }
  };

  const toggleStudent = (id: string) => {
    setStudentIds((prev) => {
      if (classMode === 'individual') return [id];
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      return [...prev, id];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Añade un título breve para identificar la clase.');
      return;
    }
    if (!selectedVenue) {
      setError('Selecciona una sede de tu lista.');
      return;
    }
    if (studentIds.length === 0) {
      setError('Selecciona al menos un alumno.');
      return;
    }
    if (paymentStatus === 'pass' && !passId) {
      setError('Selecciona el bono que se descontará para esta clase.');
      return;
    }
    const parsedPrice = Number(price.replace(',', '.'));
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Introduce un importe válido.');
      return;
    }

    const finalCourt = courtName || selectedVenue.courts[0] || 'Pista 1';
    setError(null);
    onSubmit({
      title: cleanTitle,
      mode: classMode,
      studentIds,
      venueId: selectedVenue.id,
      courtName: finalCourt,
      courtStatus: effectiveCourtStatus,
      location: `${finalCourt} · ${selectedVenue.name}`,
      date,
      time,
      durationMinutes,
      price: Math.round(parsedPrice * 100) / 100,
      status,
      paymentStatus,
      paymentMethod: paymentStatus === 'paid' ? paymentMethod : undefined,
      passId: paymentStatus === 'pass' ? passId : undefined,
      focusTopic: focusTopic.trim(),
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section data-indep-page="class_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Setmio Pro · Agenda personal
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {pageTitle}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Sección 1: Datos principales */}
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos de la clase</h2>

          <div className="space-y-1.5">
            <label htmlFor="indep-cls-title" className={ADMIN_FORM_LABEL_CLASS}>
              Título de la sesión
            </label>
            <input
              id="indep-cls-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Bandeja cruzada y salida de pared"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <span className={ADMIN_FORM_LABEL_CLASS}>Modalidad</span>
            <div className="grid grid-cols-3 gap-2">
              {(['individual', 'pair', 'group'] as CoachClassMode[]).map((m) => {
                const active = classMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleModeChange(m)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-2.5 rounded-[14px] text-xs font-bold transition cursor-pointer border ${
                      active
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {m === 'group' ? 'Grupo' : classModeLabel(m)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-cls-date" className={ADMIN_FORM_LABEL_CLASS}>
                Fecha
              </label>
              <input
                id="indep-cls-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-cls-time" className={ADMIN_FORM_LABEL_CLASS}>
                Hora
              </label>
              <select
                id="indep-cls-time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                {INDEPENDENT_COACH_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-cls-duration" className={ADMIN_FORM_LABEL_CLASS}>
                Duración
              </label>
              <select
                id="indep-cls-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              >
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
                <option value={120}>120 min</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-cls-venue" className={ADMIN_FORM_LABEL_CLASS}>
                Sede
              </label>
              <select
                id="indep-cls-venue"
                value={venueId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setVenueId(nextId);
                  const nextVenue = getVenueById(nextId, venues);
                  if (nextVenue) {
                    setCourtName(nextVenue.courts[0] || 'Pista 1');
                    setManualCourtStatus(
                      nextVenue.type === 'external_manual' ? 'pending_court' : 'confirmed'
                    );
                  }
                }}
                className={ADMIN_INPUT_CLASS}
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({venueTypeLabel(v.type)})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-cls-court" className={ADMIN_FORM_LABEL_CLASS}>
                Pista
              </label>
              <select
                id="indep-cls-court"
                value={courtName}
                onChange={(e) => setCourtName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                {(selectedVenue?.courts || ['Pista 1']).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedVenue && (
            <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold text-[#0B1A2D] dark:text-white break-words">
                    {selectedVenue.name} · {venueTypeLabel(selectedVenue.type)}
                  </div>
                  <div className="text-[#64748B] dark:text-slate-400 break-words">
                    {selectedVenue.address}, {selectedVenue.city} · Pista:{' '}
                    {formatMoneyEs(selectedVenue.courtCostPerSession)} (
                    {courtFeePayerLabel(selectedVenue.courtCostPayer)})
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-bold shrink-0 ${
                    effectiveCourtStatus === 'confirmed'
                      ? 'text-[#3F6212] dark:text-[#B7F229]'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {effectiveCourtStatus === 'confirmed' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  <span>{courtStatusLabel(effectiveCourtStatus)}</span>
                </span>
              </div>

              {selectedVenue.type === 'external_manual' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[#64748B] dark:text-slate-300">
                    Estado de reserva en esta sede externa:
                  </span>
                  <select
                    aria-label="Estado de la pista en sede externa"
                    value={manualCourtStatus}
                    onChange={(e) => setManualCourtStatus(e.target.value as CoachCourtStatus)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white"
                  >
                    <option value="pending_court">Pendiente de pista</option>
                    <option value="confirmed">Pista confirmada</option>
                  </select>
                </div>
              )}

              <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-1.5">
                <div className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                  Bloques de esta sede ({selectedDayObj?.dayLabel || 'día'})
                </div>
                {venueSlotsForSelectedDay.length === 0 ? (
                  <p className="text-[#64748B] dark:text-slate-400">
                    No tienes franjas asignadas en esta sede los {selectedDayObj?.dayLabel?.toLowerCase() || 'este día'}.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {venueSlotsForSelectedDay.map((slot) => {
                      const active = time === slot.time;
                      return (
                        <button
                          key={`${slot.venueId}-${slot.time}`}
                          type="button"
                          onClick={() => setTime(slot.time)}
                          className={`min-h-[32px] px-2.5 rounded-full text-[11.5px] font-bold tabular-nums cursor-pointer border transition ${
                            active
                              ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                              : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>
                )}
                {venueClassesOnDate.length > 0 && (
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 pt-1">
                    Otras clases en esta sede el {formatCoachDateShort(date)}:{' '}
                    {venueClassesOnDate
                      .map((c) => `${c.time} (${c.courtName})`)
                      .join(' · ')}
                  </div>
                )}
              </div>
            </div>
          )}

          {scheduleConflicts.length > 0 && (
            <div
              role="alert"
              data-indep-overlap-warning="true"
              className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1.5"
            >
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>Aviso de solape antes de guardar</span>
              </div>
              <ul className="space-y-1 pl-5.5 list-disc">
                {scheduleConflicts.map((c, idx) => (
                  <li key={`${c.kind}-${idx}`}>{c.message}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sección 2: Alumnos */}
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Alumnos</h2>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
              {pluralEs(studentIds.length, 'seleccionado', 'seleccionados')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {students.map((st) => {
              const selected = studentIds.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => toggleStudent(st.id)}
                  aria-pressed={selected}
                  className={`min-h-[50px] px-3 py-2 rounded-[14px] border flex items-center justify-between gap-2.5 text-left transition cursor-pointer ${
                    selected
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/18 dark:text-white dark:border-[#B7F229]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{st.name}</div>
                    <div
                      className={`text-[11px] tabular-nums ${
                        selected ? 'text-slate-200 dark:text-[#B7F229]' : 'text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      Nivel {formatLevelEs(st.level)}
                    </div>
                  </div>
                  {selected && (
                    <Check className="w-4 h-4 text-[#B7F229] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sección 3: Cobro y bono */}
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Tarifa y cobro</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-cls-price" className={ADMIN_FORM_LABEL_CLASS}>
                Importe (€)
              </label>
              <input
                id="indep-cls-price"
                type="number"
                step="0.5"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-cls-paystatus" className={ADMIN_FORM_LABEL_CLASS}>
                Forma de pago
              </label>
              <select
                id="indep-cls-paystatus"
                value={paymentStatus}
                onChange={(e) => {
                  const next = e.target.value as CoachClassPaymentStatus;
                  setPaymentStatus(next);
                  if (next === 'pass' && !passId && availablePassesForSelected[0]) {
                    setPassId(availablePassesForSelected[0].id);
                  }
                }}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="pending">Pendiente de cobro</option>
                <option value="paid">Ya cobrada</option>
                <option value="pass">Descontar de bono</option>
              </select>
            </div>
          </div>

          {paymentStatus === 'paid' && (
            <div className="space-y-1.5">
              <label htmlFor="indep-cls-method" className={ADMIN_FORM_LABEL_CLASS}>
                Método recibido
              </label>
              <select
                id="indep-cls-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as CoachPaymentMethod)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="bizum">Bizum</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="tarjeta">Tarjeta</option>
              </select>
            </div>
          )}

          {paymentStatus === 'pass' && (
            <div className="space-y-1.5">
              <label htmlFor="indep-cls-pass" className={ADMIN_FORM_LABEL_CLASS}>
                Bono a aplicar
              </label>
              {availablePassesForSelected.length === 0 ? (
                <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2.5">
                  Los alumnos seleccionados no tienen bonos con sesiones disponibles. Cambia a cobro directo o crea un bono primero.
                </p>
              ) : (
                <select
                  id="indep-cls-pass"
                  value={passId}
                  onChange={(e) => setPassId(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="">Selecciona un bono…</option>
                  {availablePassesForSelected.map((p) => {
                    const st = students.find((s) => s.id === p.studentId);
                    const summary = passSummaryMap.get(p.id);
                    const left = summary ? summary.remainingSessions : Math.max(0, p.totalSessions - p.usedSessions);
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} · {st?.name || 'Alumno'} ({left} rest.)
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
          )}

          {mode === 'edit' && (
            <div className="space-y-1.5">
              <label htmlFor="indep-cls-status" className={ADMIN_FORM_LABEL_CLASS}>
                Estado de la clase
              </label>
              <select
                id="indep-cls-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CoachClassStatus)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="confirmed">Programada</option>
                <option value="completed">Impartida</option>
                <option value="canceled">Cancelada</option>
              </select>
            </div>
          )}
        </div>

        {/* Sección 4: Enfoque y notas */}
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Enfoque y notas</h2>

          <div className="space-y-1.5">
            <label htmlFor="indep-cls-focus" className={ADMIN_FORM_LABEL_CLASS}>
              Objetivo técnico o táctico
            </label>
            <textarea
              id="indep-cls-focus"
              rows={2}
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder="Ej. Controlar altura de globo y anticipar bloqueo al medio."
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="indep-cls-notes" className={ADMIN_FORM_LABEL_CLASS}>
              Notas privadas (opcional)
            </label>
            <textarea
              id="indep-cls-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Material a llevar, recordatorios o ajustes."
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        {scheduleConflicts.length > 0 && (
          <div
            role="status"
            className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-3.5 py-2.5 text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Tienes {pluralEs(scheduleConflicts.length, 'aviso de horario', 'avisos de horario')} en esta franja. Revisa la fecha, hora o sede si no es intencionado.
            </span>
          </div>
        )}

        {/* Acciones fijas al pie del formulario */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Cancelar
          </button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>{mode === 'create' ? 'Guardar clase' : 'Guardar cambios'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   STUDENT DETAIL VIEW
   ============================================================================ */

export const IndepStudentDetailView: React.FC<{
  student: IndependentCoachStudent;
  classes: IndependentCoachClass[];
  venues: IndependentCoachVenue[];
  passes: IndependentCoachPass[];
  onSaveNotes: (studentId: string, notes: string) => void;
  onNewClassForStudent: (studentId: string) => void;
  onNewPassForStudent: (studentId: string) => void;
  onOpenRoute: (route: IndependentCoachRoute) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({
  student,
  classes,
  venues,
  passes,
  onSaveNotes,
  onNewClassForStudent,
  onNewPassForStudent,
  onOpenRoute,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [notesDraft, setNotesDraft] = useState(student.notes);
  const [notesSaved, setNotesSaved] = useState(false);

  useEffect(() => {
    setNotesDraft(student.notes);
  }, [student.id, student.notes]);

  useStickyHeaderCollapse(
    titleRef,
    student.name,
    getInitialsFromName(student.name),
    onSyncHeader
  );

  const studentClasses = useMemo(
    () =>
      classes
        .filter((c) => c.studentIds.includes(student.id))
        .sort((a, b) => classSortValue(b).localeCompare(classSortValue(a))),
    [classes, student.id]
  );

  const studentPasses = useMemo(
    () => passes.filter((p) => p.studentId === student.id),
    [passes, student.id]
  );

  const passSummaryMap = useMemo(
    () => new Map(studentPasses.map((p) => [p.id, computePassSummary(p, classes)])),
    [studentPasses, classes]
  );

  const activePass =
    studentPasses.find((p) => {
      const s = passSummaryMap.get(p.id);
      return Boolean(s && !s.isExhausted);
    }) || null;
  const activePassSummary = activePass ? passSummaryMap.get(activePass.id) : undefined;
  const completedClassesCount = studentClasses.filter((c) => isCoachClassCompleted(c)).length;
  const { pendingPassAmount, pendingClassAmount, pendingAmount } = useMemo(() => {
    const passPending = roundCurrency(
      studentPasses.reduce((sum, p) => {
        const s = passSummaryMap.get(p.id);
        return sum + (s ? s.pendingAmount : 0);
      }, 0)
    );
    const clsPending = roundCurrency(
      studentClasses
        .filter((c) => c.status !== 'canceled' && c.paymentStatus === 'pending')
        .reduce((sum, c) => sum + getStudentShareOfClassPrice(c, student.id), 0)
    );
    return {
      pendingPassAmount: passPending,
      pendingClassAmount: clsPending,
      pendingAmount: roundCurrency(passPending + clsPending),
    };
  }, [studentPasses, passSummaryMap, studentClasses, student.id]);

  const handleSaveNotes = () => {
    onSaveNotes(student.id, notesDraft.trim());
    setNotesSaved(true);
    window.setTimeout(() => setNotesSaved(false), 1800);
  };

  return (
    <section data-indep-page="student_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-4">
        <div className="flex items-start gap-3.5">
          <StudentInitialsBadge name={student.name} indexKey={student.id} size="lg" />
          <div className="min-w-0 space-y-1 flex-1">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              {student.status === 'active' ? 'Alumno activo' : 'En pausa'} · Nivel {formatLevelEs(student.level)}
            </div>
            <h1
              ref={titleRef}
              className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words"
            >
              {student.name}
            </h1>
            <div className="text-[13px] font-medium text-[#64748B] dark:text-slate-300">
              {student.position} · {student.hand}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNewClassForStudent(student.id)}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus className="w-4 h-4" />
            <span>Nueva clase</span>
          </button>
          <button
            type="button"
            onClick={() => onNewPassForStudent(student.id)}
            className={ADMIN_BTN_SECONDARY}
          >
            <Ticket className="w-4 h-4" />
            <span>Nuevo bono</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'edit_student', id: student.id })}
            className={ADMIN_BTN_SECONDARY}
          >
            <Edit3 className="w-4 h-4" />
            <span>Editar ficha</span>
          </button>
        </div>
      </header>

      {/* Cifras derivadas de las listas reales */}
      <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
        <div className="grid grid-cols-3 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
          <div className="p-3.5 sm:p-4 text-center space-y-0.5">
            <div className="text-[20px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {completedClassesCount}
            </div>
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              Impartidas
            </div>
          </div>
          <div className="p-3.5 sm:p-4 text-center space-y-0.5">
            <div className="text-[20px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {activePass && activePassSummary
                ? `${activePassSummary.remainingSessions}/${activePass.totalSessions}`
                : '0'}
            </div>
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              Bono disp.
            </div>
          </div>
          <div className="p-3.5 sm:p-4 text-center space-y-0.5">
            <div
              data-student-kpi="pending"
              className={`text-[20px] sm:text-[22px] font-extrabold tabular-nums ${
                pendingAmount > 0
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-[#0B1A2D] dark:text-white'
              }`}
            >
              {formatMoneyEs(pendingAmount)}
            </div>
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              {pendingAmount > 0
                ? `Bono ${formatMoneyEs(pendingPassAmount)} · Clases ${formatMoneyEs(pendingClassAmount)}`
                : 'Pendiente'}
            </div>
          </div>
        </div>
      </div>

      {/* Contacto */}
      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        <a
          href={`tel:${student.phone.replace(/\s+/g, '')}`}
          className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Phone className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Teléfono</div>
              <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {student.phone}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
        </a>

        <a
          href={`mailto:${student.email}`}
          className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Correo</div>
              <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white truncate">
                {student.email}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
        </a>

        <a
          href={`https://wa.me/${sanitizePhoneForWa(student.phone)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <MessageCircle className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
            <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white">
              Escribir por WhatsApp
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-[#64748B] shrink-0" />
        </a>
      </div>

      {/* Bonos del alumno */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Bonos
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(studentPasses.length, 'bono', 'bonos')}
          </span>
        </div>

        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {studentPasses.length === 0 ? (
            <div className="px-4 py-5 text-center space-y-2.5">
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Este alumno aún no tiene bonos registrados.
              </p>
              <button
                type="button"
                onClick={() => onNewPassForStudent(student.id)}
                className={ADMIN_BTN_SECONDARY}
              >
                <Plus className="w-4 h-4" />
                <span>Asignar bono</span>
              </button>
            </div>
          ) : (
            studentPasses.map((pass) => {
              const summary = passSummaryMap.get(pass.id) || computePassSummary(pass, classes);
              return (
                <button
                  key={pass.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'pass_detail', id: pass.id })}
                  className="w-full px-4 py-3.5 sm:px-5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                        {pass.name}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                        {summary.remainingSessions} restantes de {pass.totalSessions} ·{' '}
                        Consumido {formatMoneyEs(summary.consumedAmount)} ·{' '}
                        <span
                          className={
                            summary.status === 'paid'
                              ? 'text-[#3F6212] dark:text-[#B7F229] font-semibold'
                              : 'text-amber-700 dark:text-amber-300 font-semibold'
                          }
                        >
                          {summary.status === 'paid'
                            ? `Pagado ${formatMoneyEs(summary.paidAmount)}`
                            : `Pendiente ${formatMoneyEs(summary.pendingAmount)}`}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-white/12 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        summary.isExhausted ? 'bg-[#64748B]' : 'bg-[#B7F229]'
                      }`}
                      style={{ width: `${summary.usagePct}%` }}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Objetivo y notas editables */}
      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <h2 className="text-[17px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
          Objetivo y seguimiento
        </h2>
        <p className="text-[14px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
          {student.goal || 'Sin objetivo escrito.'}
        </p>
        <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
          <label htmlFor="student-notes-editor" className={ADMIN_FORM_LABEL_CLASS}>
            Notas técnicas del entrenador
          </label>
          <textarea
            id="student-notes-editor"
            rows={3}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            className={`${ADMIN_INPUT_CLASS} resize-none`}
            placeholder="Añade correcciones, sensaciones o ejercicios recomendados…"
          />
          <div className="flex items-center justify-end gap-2">
            {notesSaved && (
              <span className="text-xs font-semibold text-[#3F6212] dark:text-[#B7F229] inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Guardado
              </span>
            )}
            <button type="button" onClick={handleSaveNotes} className={ADMIN_BTN_SECONDARY}>
              Guardar notas
            </button>
          </div>
        </div>
      </div>

      {/* Historial de clases del alumno */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Clases del alumno
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(studentClasses.length, 'clase', 'clases')}
          </span>
        </div>

        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {studentClasses.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-slate-400">
              Aún no hay clases registradas para este alumno.
            </div>
          ) : (
            studentClasses.map((cls) => {
              const effStatus = resolveCoachClassStatus(cls);
              const studentShare =
                cls.status !== 'canceled' && cls.paymentStatus === 'pending'
                  ? getStudentShareOfClassPrice(cls, student.id)
                  : 0;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'class_detail', id: cls.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer min-h-[62px]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {formatCoachDateShort(cls.date)} · {cls.time} · {classModeLabel(cls.mode)}
                    </div>
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {cls.title}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug tabular-nums">
                      {(() => {
                        const v = getVenueById(cls.venueId, venues);
                        const cs = resolveClassCourtStatus(cls, v);
                        return (
                          <>
                            <span>
                              {v ? v.name : cls.location} · {cls.courtName}
                            </span>
                            {' · '}
                            <span
                              className={
                                cs === 'confirmed'
                                  ? 'font-semibold text-[#3F6212] dark:text-[#B7F229]'
                                  : 'font-semibold text-amber-700 dark:text-amber-300'
                              }
                            >
                              {courtStatusLabel(cs)}
                            </span>
                          </>
                        );
                      })()}
                      {studentShare > 0
                        ? ` · Pendiente: ${formatMoneyEs(studentShare)}${
                            cls.studentIds.length > 1 ? ` de ${formatMoneyEs(cls.price)}` : ''
                          }`
                        : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11.5px] font-bold ${
                        effStatus === 'completed'
                          ? 'text-[#3F6212] dark:text-[#B7F229]'
                          : cls.status === 'canceled'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {classStatusLabel(effStatus)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   STUDENT FORM PAGE (CREATE / EDIT)
   ============================================================================ */

export interface IndepStudentFormValues {
  name: string;
  phone: string;
  email: string;
  level: number;
  hand: 'Diestro' | 'Zurdo';
  position: 'Drive' | 'Revés' | 'Polivalente';
  status: 'active' | 'paused';
  goal: string;
  notes: string;
}

export const IndepStudentFormPage: React.FC<{
  mode: 'create' | 'edit';
  initialStudent?: IndependentCoachStudent;
  onSubmit: (values: IndepStudentFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ mode, initialStudent, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageTitle = mode === 'create' ? 'Nuevo alumno' : 'Editar alumno';
  useStickyHeaderCollapse(titleRef, pageTitle, null, onSyncHeader);

  const [name, setName] = useState(initialStudent?.name || '');
  const [phone, setPhone] = useState(initialStudent?.phone || '');
  const [email, setEmail] = useState(initialStudent?.email || '');
  const [level, setLevel] = useState(String(initialStudent?.level ?? 3.0));
  const [hand, setHand] = useState<'Diestro' | 'Zurdo'>(initialStudent?.hand || 'Diestro');
  const [position, setPosition] = useState<'Drive' | 'Revés' | 'Polivalente'>(
    initialStudent?.position || 'Drive'
  );
  const [status, setStatus] = useState<'active' | 'paused'>(initialStudent?.status || 'active');
  const [goal, setGoal] = useState(initialStudent?.goal || '');
  const [notes, setNotes] = useState(initialStudent?.notes || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Introduce el nombre del alumno.');
      return;
    }
    const parsedLevel = Number(level.replace(',', '.'));
    if (!Number.isFinite(parsedLevel) || parsedLevel < 1 || parsedLevel > 7) {
      setError('El nivel debe estar entre 1,00 y 7,00.');
      return;
    }
    setError(null);
    onSubmit({
      name: name.trim(),
      phone: phone.trim() || '+34 600 00 00 00',
      email: email.trim() || 'alumno@mail.es',
      level: Math.round(parsedLevel * 100) / 100,
      hand,
      position,
      status,
      goal: goal.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <section data-indep-page="student_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Setmio Pro · Alumnos
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {pageTitle}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos personales</h2>
          <div className="space-y-1.5">
            <label htmlFor="indep-st-name" className={ADMIN_FORM_LABEL_CLASS}>
              Nombre completo
            </label>
            <input
              id="indep-st-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Irene Vázquez"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-st-phone" className={ADMIN_FORM_LABEL_CLASS}>
                Teléfono
              </label>
              <input
                id="indep-st-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+34 600 00 00 00"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-st-email" className={ADMIN_FORM_LABEL_CLASS}>
                Correo electrónico
              </label>
              <input
                id="indep-st-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alumno@correo.es"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Perfil de juego</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-st-level" className={ADMIN_FORM_LABEL_CLASS}>
                Nivel estimado
              </label>
              <input
                id="indep-st-level"
                type="number"
                step="0.05"
                min="1"
                max="7"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-st-pos" className={ADMIN_FORM_LABEL_CLASS}>
                Posición habitual
              </label>
              <select
                id="indep-st-pos"
                value={position}
                onChange={(e) => setPosition(e.target.value as 'Drive' | 'Revés' | 'Polivalente')}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Drive">Drive</option>
                <option value="Revés">Revés</option>
                <option value="Polivalente">Polivalente</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-st-hand" className={ADMIN_FORM_LABEL_CLASS}>
                Mano dominante
              </label>
              <select
                id="indep-st-hand"
                value={hand}
                onChange={(e) => setHand(e.target.value as 'Diestro' | 'Zurdo')}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Diestro">Diestro</option>
                <option value="Zurdo">Zurdo</option>
              </select>
            </div>
          </div>

          {mode === 'edit' && (
            <div className="space-y-1.5">
              <label htmlFor="indep-st-status" className={ADMIN_FORM_LABEL_CLASS}>
                Estado
              </label>
              <select
                id="indep-st-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'paused')}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="active">Activo</option>
                <option value="paused">En pausa</option>
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="indep-st-goal" className={ADMIN_FORM_LABEL_CLASS}>
              Objetivo principal
            </label>
            <textarea
              id="indep-st-goal"
              rows={2}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Ej. Mejorar bandeja y constancia en el fondo de pista."
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="indep-st-notes" className={ADMIN_FORM_LABEL_CLASS}>
              Notas iniciales
            </label>
            <textarea
              id="indep-st-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Disponibilidad preferida, lesiones previas o comentarios."
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Cancelar
          </button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>{mode === 'create' ? 'Guardar alumno' : 'Guardar cambios'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   PASS (BONO) DETAIL VIEW & FORM
   ============================================================================ */

export const IndepPassDetailView: React.FC<{
  pass: IndependentCoachPass;
  student?: IndependentCoachStudent;
  linkedClasses: IndependentCoachClass[];
  onConsumeSession: (passId: string) => void;
  onRefundSession: (passId: string) => void;
  onTogglePaid: (passId: string) => void;
  onOpenRoute: (route: IndependentCoachRoute) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({
  pass,
  student,
  linkedClasses,
  onConsumeSession,
  onRefundSession,
  onTogglePaid,
  onOpenRoute,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, pass.name, null, onSyncHeader);

  const summary = useMemo(
    () => computePassSummary(pass, linkedClasses),
    [pass, linkedClasses]
  );

  return (
    <section data-indep-page="pass_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-3">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Bono de sesiones · {paymentMethodLabel(pass.paymentMethod)}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words"
        >
          {pass.name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#64748B] dark:text-slate-300">
          <span
            data-pass-detail-status={summary.status}
            className={`font-bold ${
              summary.status === 'paid'
                ? 'text-[#3F6212] dark:text-[#B7F229]'
                : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {summary.status === 'paid'
              ? `Pagado ${formatMoneyEs(summary.paidAmount)}`
              : `Pendiente ${formatMoneyEs(summary.pendingAmount)}`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Consumido {formatMoneyEs(summary.consumedAmount)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Caduca {formatCoachDateShort(pass.expiresAt)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={summary.isExhausted}
            onClick={() => onConsumeSession(pass.id)}
            className={`${ADMIN_BTN_PRIMARY} disabled:opacity-45 disabled:cursor-not-allowed`}
          >
            <Check className="w-4 h-4" />
            <span>Descontar 1 sesión</span>
          </button>
          <button
            type="button"
            disabled={summary.priorUsedSessions === 0}
            onClick={() => onRefundSession(pass.id)}
            className={`${ADMIN_BTN_SECONDARY} disabled:opacity-45 disabled:cursor-not-allowed`}
          >
            <Minus className="w-4 h-4" />
            <span>Devolver sesión</span>
          </button>
          <button type="button" onClick={() => onTogglePaid(pass.id)} className={ADMIN_BTN_SECONDARY}>
            <Banknote className="w-4 h-4" />
            <span>{summary.status === 'paid' ? 'Marcar pendiente' : 'Marcar pagado'}</span>
          </button>
        </div>
      </header>

      {/* Progreso del bono */}
      <div className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Sesiones disponibles
            </div>
            <div className="text-[30px] leading-none font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-1">
              {summary.remainingSessions}{' '}
              <span className="text-base font-semibold text-[#64748B] dark:text-slate-400">
                de {pass.totalSessions}
              </span>
            </div>
          </div>
          <span className="text-xs font-bold text-[#64748B] dark:text-slate-300 tabular-nums">
            {summary.usedSessions} usadas · {formatMoneyEs(summary.unitPrice)}/clase
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#E5E7EB] dark:bg-white/12 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              summary.isExhausted ? 'bg-[#64748B]' : 'bg-[#B7F229]'
            }`}
            style={{ width: `${summary.usagePct}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
          <span>{summary.completedLinkedCount} en clases impartidas</span>
          {summary.priorUsedSessions > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{summary.priorUsedSessions} previas</span>
            </>
          )}
          {summary.scheduledLinkedCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{summary.scheduledLinkedCount} programadas</span>
            </>
          )}
        </div>
        {pass.notes && (
          <p className="text-[13px] text-[#64748B] dark:text-slate-300 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            {pass.notes}
          </p>
        )}
      </div>

      {/* Alumno titular */}
      {student && (
        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'student_detail', id: student.id })}
            className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <StudentInitialsBadge name={student.name} indexKey={student.id} />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  Titular del bono
                </div>
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                  {student.name}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>
        </div>
      )}

      {/* Clases asociadas */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Clases imputadas a este bono
          </h2>
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(linkedClasses.length, 'clase', 'clases')}
          </span>
        </div>

        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {linkedClasses.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-slate-400">
              Aún no se ha vinculado ninguna clase a este bono.
            </div>
          ) : (
            linkedClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => onOpenRoute({ view: 'class_detail', id: cls.id })}
                className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {formatCoachDateShort(cls.date)} · {cls.time}
                  </div>
                  <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                    {cls.title}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export interface IndepPassFormValues {
  studentId: string;
  name: string;
  totalSessions: number;
  price: number;
  paymentStatus: 'paid' | 'pending';
  paymentMethod: CoachPaymentMethod;
  expiresAt: string;
  notes?: string;
}

export const IndepPassFormPage: React.FC<{
  students: IndependentCoachStudent[];
  presetStudentId?: string;
  settings: IndependentCoachSettings;
  onSubmit: (values: IndepPassFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ students, presetStudentId, settings, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, 'Nuevo bono', null, onSyncHeader);

  const [studentId, setStudentId] = useState(presetStudentId || students[0]?.id || '');
  const [name, setName] = useState('Bono 5 clases individuales');
  const [totalSessions, setTotalSessions] = useState('5');
  const [price, setPrice] = useState(String(settings.pass5Rate));
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending'>('paid');
  const [paymentMethod, setPaymentMethod] = useState<CoachPaymentMethod>('bizum');
  const [expiresAt, setExpiresAt] = useState(getRelativeIsoDate(60));
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const applyPreset = (sessions: number) => {
    setTotalSessions(String(sessions));
    setName(`Bono ${sessions} clases individuales`);
    setPrice(String(sessions === 10 ? settings.pass10Rate : settings.pass5Rate));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      setError('Selecciona un alumno para asignar el bono.');
      return;
    }
    const sessionsNum = Math.round(Number(totalSessions));
    const priceNum = Number(price.replace(',', '.'));
    if (!Number.isFinite(sessionsNum) || sessionsNum < 1) {
      setError('El número de sesiones debe ser mayor que cero.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setError('Introduce un precio válido.');
      return;
    }
    setError(null);
    onSubmit({
      studentId,
      name: name.trim() || `Bono ${sessionsNum} sesiones`,
      totalSessions: sessionsNum,
      price: Math.round(priceNum * 100) / 100,
      paymentStatus,
      paymentMethod,
      expiresAt,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section data-indep-page="pass_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Setmio Pro · Bonos y pagos
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[28px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          Nuevo bono
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Plantilla rápida</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => applyPreset(5)}
              className={ADMIN_BTN_SECONDARY}
            >
              5 clases · {formatMoneyEs(settings.pass5Rate)}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(10)}
              className={ADMIN_BTN_SECONDARY}
            >
              10 clases · {formatMoneyEs(settings.pass10Rate)}
            </button>
          </div>

          <div className="space-y-1.5 pt-1">
            <label htmlFor="indep-pass-student" className={ADMIN_FORM_LABEL_CLASS}>
              Alumno
            </label>
            <select
              id="indep-pass-student"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} (Nivel {formatLevelEs(st.level)})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="indep-pass-name" className={ADMIN_FORM_LABEL_CLASS}>
              Nombre del bono
            </label>
            <input
              id="indep-pass-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-pass-sessions" className={ADMIN_FORM_LABEL_CLASS}>
                Sesiones
              </label>
              <input
                id="indep-pass-sessions"
                type="number"
                min="1"
                value={totalSessions}
                onChange={(e) => setTotalSessions(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-pass-price" className={ADMIN_FORM_LABEL_CLASS}>
                Precio total (€)
              </label>
              <input
                id="indep-pass-price"
                type="number"
                step="1"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="indep-pass-status" className={ADMIN_FORM_LABEL_CLASS}>
                Estado de pago
              </label>
              <select
                id="indep-pass-status"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as 'paid' | 'pending')}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="paid">Pagado</option>
                <option value="pending">Pendiente</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-pass-method" className={ADMIN_FORM_LABEL_CLASS}>
                Método
              </label>
              <select
                id="indep-pass-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as CoachPaymentMethod)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="bizum">Bizum</option>
                <option value="transferencia">Transferencia</option>
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta">Tarjeta</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="indep-pass-exp" className={ADMIN_FORM_LABEL_CLASS}>
                Caducidad
              </label>
              <input
                id="indep-pass-exp"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="indep-pass-notes" className={ADMIN_FORM_LABEL_CLASS}>
              Notas (opcional)
            </label>
            <textarea
              id="indep-pass-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} resize-none`}
              placeholder="Ej. Incluye revisión técnica en vídeo."
            />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Cancelar
          </button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Crear bono</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SUBPAGE 1: PERFIL PROFESIONAL (/perfil)
   ============================================================================ */

export const IndepProfilePage: React.FC<{
  profile: IndependentCoachProfile;
  onSave: (next: IndependentCoachProfile) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ profile, onSave, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, 'Perfil profesional', getInitialsFromName(profile.name), onSyncHeader);

  const [draft, setDraft] = useState<IndependentCoachProfile>(profile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section data-indep-page="profile" className="max-w-2xl mx-auto space-y-5">
      <header className="flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-base font-extrabold flex items-center justify-center shrink-0">
          {getInitialsFromName(draft.name)}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
            Setmio Pro · Identidad pública
          </p>
          <h1
            ref={titleRef}
            className="text-[26px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
          >
            Perfil profesional
          </h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos visibles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className={ADMIN_FORM_LABEL_CLASS}>
                Nombre profesional
              </label>
              <input
                id="prof-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prof-title" className={ADMIN_FORM_LABEL_CLASS}>
                Titulación
              </label>
              <input
                id="prof-title"
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="prof-phone" className={ADMIN_FORM_LABEL_CLASS}>
                Teléfono / WhatsApp
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prof-email" className={ADMIN_FORM_LABEL_CLASS}>
                Correo
              </label>
              <input
                id="prof-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="prof-city" className={ADMIN_FORM_LABEL_CLASS}>
                Zona de trabajo
              </label>
              <input
                id="prof-city"
                type="text"
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prof-cert" className={ADMIN_FORM_LABEL_CLASS}>
                Certificación
              </label>
              <input
                id="prof-cert"
                type="text"
                value={draft.certification}
                onChange={(e) => setDraft({ ...draft, certification: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-spec" className={ADMIN_FORM_LABEL_CLASS}>
              Especialidad
            </label>
            <input
              id="prof-spec"
              type="text"
              value={draft.specialty}
              onChange={(e) => setDraft({ ...draft, specialty: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-bio" className={ADMIN_FORM_LABEL_CLASS}>
              Biografía breve
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={draft.bio}
              onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-xs font-bold text-[#3F6212] dark:text-[#B7F229] inline-flex items-center gap-1">
              <Check className="w-4 h-4" />
              Perfil actualizado
            </span>
          )}
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Guardar perfil</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SUBPAGE 2: HORARIOS Y DISPONIBILIDAD (/horarios)
   ============================================================================ */

export const IndepSchedulePage: React.FC<{
  schedule: CoachScheduleDay[];
  venues: IndependentCoachVenue[];
  onSave: (next: CoachScheduleDay[]) => void;
  onOpenRoute: (route: IndependentCoachRoute) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ schedule, venues, onSave, onOpenRoute, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, 'Horarios', null, onSyncHeader);

  const [draft, setDraft] = useState<CoachScheduleDay[]>(schedule);
  const [newSlotByDay, setNewSlotByDay] = useState<Record<string, string>>({});
  const [newVenueByDay, setNewVenueByDay] = useState<Record<string, string>>({});
  const [slotError, setSlotError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(schedule);
  }, [schedule]);

  const summary = formatScheduleSummary(draft);
  const defaultVenueId = venues[0]?.id || '';

  const toggleDay = (dayKey: CoachScheduleDay['dayKey']) => {
    setDraft((prev) =>
      prev.map((d) => (d.dayKey === dayKey ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const removeSlot = (dayKey: CoachScheduleDay['dayKey'], slotTime: string, slotVenueId: string) => {
    setDraft((prev) =>
      prev.map((d) =>
        d.dayKey === dayKey
          ? { ...d, slots: d.slots.filter((s) => !(s.time === slotTime && s.venueId === slotVenueId)) }
          : d
      )
    );
  };

  const addSlot = (dayKey: CoachScheduleDay['dayKey']) => {
    const slotTime = newSlotByDay[dayKey] || '18:00';
    const slotVenueId = newVenueByDay[dayKey] || defaultVenueId;
    if (!slotVenueId || !venues.some((v) => v.id === slotVenueId)) {
      setSlotError('Toda franja horaria necesita una sede asignada. Crea una sede primero.');
      return;
    }
    setSlotError(null);
    setDraft((prev) =>
      prev.map((d) => {
        if (d.dayKey !== dayKey) return d;
        if (d.slots.some((s) => s.time === slotTime && s.venueId === slotVenueId)) return d;
        return {
          ...d,
          enabled: true,
          slots: [...d.slots, { time: slotTime, venueId: slotVenueId }].sort((a, b) =>
            a.time.localeCompare(b.time)
          ),
        };
      })
    );
  };

  const handleSave = () => {
    const hasOrphanSlot = draft.some((d) =>
      d.slots.some((s) => !s.venueId || !venues.some((v) => v.id === s.venueId))
    );
    if (hasOrphanSlot) {
      setSlotError('Todas las franjas deben tener una sede válida asignada.');
      return;
    }
    setSlotError(null);
    onSave(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section data-indep-page="schedule" className="max-w-3xl mx-auto space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(summary.activeDaysCount, 'día activo', 'días activos')} ·{' '}
            {pluralEs(summary.totalSlotsCount, 'franja', 'franjas')} semanales con sede
          </p>
          <h1
            ref={titleRef}
            className="text-[26px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
          >
            Horarios y disponibilidad
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onOpenRoute({ view: 'venues' })}
          className={ADMIN_BTN_SECONDARY}
        >
          <Building2 className="w-4 h-4" />
          <span>Gestionar sedes</span>
        </button>
      </header>

      {slotError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{slotError}</span>
        </div>
      )}

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        {draft.map((day) => (
          <div key={day.dayKey} className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                    day.enabled
                      ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-[#F5F7F8] text-[#64748B] dark:bg-[#071220] dark:text-slate-400'
                  }`}
                >
                  {day.shortLabel}
                </div>
                <div>
                  <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                    {day.dayLabel}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    {day.enabled
                      ? pluralEs(day.slots.length, 'franja con sede', 'franjas con sede')
                      : 'Día libre'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={day.enabled}
                onClick={() => toggleDay(day.dayKey)}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                  day.enabled ? 'bg-[#B7F229]' : 'bg-[#E5E7EB] dark:bg-[#1A314D]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    day.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {day.enabled && (
              <div className="space-y-3 pl-0 sm:pl-12">
                <div className="flex flex-wrap gap-2">
                  {day.slots.length === 0 ? (
                    <span className="text-xs text-[#64748B] dark:text-slate-400">
                      Sin franjas añadidas.
                    </span>
                  ) : (
                    day.slots.map((slot) => {
                      const v = getVenueById(slot.venueId, venues);
                      return (
                        <button
                          key={`${slot.time}-${slot.venueId}`}
                          type="button"
                          onClick={() => removeSlot(day.dayKey, slot.time, slot.venueId)}
                          title={`Quitar ${slot.time} en ${v?.name || 'sede'}`}
                          className="min-h-[36px] px-3 py-1 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1.5 text-left transition cursor-pointer"
                        >
                          <Clock className="w-3 h-3 text-[#64748B] shrink-0" />
                          <span className="tabular-nums shrink-0">{slot.time}</span>
                          <span className="text-[#64748B] font-normal">·</span>
                          <span className="font-semibold text-[#64748B] dark:text-slate-300 break-words">
                            {v?.name || 'Sede'}
                          </span>
                          <span aria-hidden="true" className="text-[#64748B] shrink-0">×</span>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <select
                    aria-label={`Añadir hora para ${day.dayLabel}`}
                    value={newSlotByDay[day.dayKey] || '18:00'}
                    onChange={(e) =>
                      setNewSlotByDay((prev) => ({ ...prev, [day.dayKey]: e.target.value }))
                    }
                    className="min-h-[40px] px-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white shrink-0"
                  >
                    {INDEPENDENT_COACH_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Sede para ${day.dayLabel}`}
                    value={newVenueByDay[day.dayKey] || defaultVenueId}
                    onChange={(e) =>
                      setNewVenueByDay((prev) => ({ ...prev, [day.dayKey]: e.target.value }))
                    }
                    className="min-h-[40px] px-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white flex-1 min-w-0"
                  >
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({venueTypeLabel(v.type)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => addSlot(day.dayKey)}
                    disabled={venues.length === 0}
                    className="min-h-[40px] px-3.5 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir franja</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="text-xs font-bold text-[#3F6212] dark:text-[#B7F229] inline-flex items-center gap-1">
            <Check className="w-4 h-4" />
            Horarios guardados
          </span>
        )}
        <button type="button" onClick={handleSave} className={ADMIN_BTN_PRIMARY}>
          <Check className="w-4 h-4" />
          <span>Guardar disponibilidad</span>
        </button>
      </div>
    </section>
  );
};

/* ============================================================================
   SUBPAGE 3: WEB MARCA BLANCA (/web)
   ============================================================================ */

export const IndepWhiteLabelWebPage: React.FC<{
  webConfig: IndependentCoachWebConfig;
  profileName: string;
  coachSlug: string;
  onSave: (next: IndependentCoachWebConfig) => void;
  onOpenPublicWeb: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ webConfig, profileName, coachSlug, onSave, onOpenPublicWeb, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, 'Web marca blanca', null, onSyncHeader);

  const [draft, setDraft] = useState<IndependentCoachWebConfig>(webConfig);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(webConfig);
  }, [webConfig]);

  const publicUrl = `https://${draft.customDomain || `${coachSlug}.setmio.com`}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      // Clipboard fallback ignored
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section data-indep-page="web" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Setmio Pro · Tu escaparate personal
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          Web marca blanca
        </h1>
      </header>

      {/* Enlace y vista previa */}
      <div className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="text-[11.5px] font-bold text-[#B7F229]">
              {draft.badgeText || 'ENTRENADOR PERSONAL'}
            </div>
            <div className="text-[18px] font-extrabold leading-snug break-words">
              {profileName}
            </div>
            <div className="text-xs text-slate-300 truncate flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
              <span className="truncate">{publicUrl}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenPublicWeb}
            className="min-h-[42px] px-4 rounded-full bg-[#B7F229] text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Abrir web pública</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[42px] px-4 rounded-full bg-white/10 text-white border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-white/15 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#B7F229]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Enlace copiado' : 'Copiar enlace'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Contenido principal</h2>

          <div className="space-y-1.5">
            <label htmlFor="web-domain" className={ADMIN_FORM_LABEL_CLASS}>
              Dominio propio
            </label>
            <input
              id="web-domain"
              type="text"
              value={draft.customDomain}
              onChange={(e) => setDraft({ ...draft, customDomain: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="web-title" className={ADMIN_FORM_LABEL_CLASS}>
              Titular de portada
            </label>
            <input
              id="web-title"
              type="text"
              value={draft.heroTitle}
              onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="web-sub" className={ADMIN_FORM_LABEL_CLASS}>
              Descripción breve
            </label>
            <textarea
              id="web-sub"
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="web-wa" className={ADMIN_FORM_LABEL_CLASS}>
              Saludo de WhatsApp
            </label>
            <input
              id="web-wa"
              type="text"
              value={draft.whatsappGreeting}
              onChange={(e) => setDraft({ ...draft, whatsappGreeting: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="pt-2 divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            {[
              { key: 'showRatesPublic' as const, label: 'Mostrar tarifas por clase' },
              { key: 'showPassesPublic' as const, label: 'Mostrar bonos de 5 y 10 sesiones' },
              { key: 'whatsappEnabled' as const, label: 'Botón directo de WhatsApp' },
            ].map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-3">
                <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white">
                  {item.label}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft[item.key]}
                  onClick={() => setDraft({ ...draft, [item.key]: !draft[item.key] })}
                  className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                    draft[item.key] ? 'bg-[#B7F229]' : 'bg-[#E5E7EB] dark:bg-[#1A314D]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      draft[item.key] ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-xs font-bold text-[#3F6212] dark:text-[#B7F229] inline-flex items-center gap-1">
              <Check className="w-4 h-4" />
              Web actualizada
            </span>
          )}
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Guardar cambios</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SUBPAGE 4: AJUSTES (/ajustes)
   ============================================================================ */

export const IndepSettingsPage: React.FC<{
  settings: IndependentCoachSettings;
  onSave: (next: IndependentCoachSettings) => void;
  onResetDemo: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ settings, onSave, onResetDemo, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, 'Ajustes', null, onSyncHeader);

  const [draft, setDraft] = useState<IndependentCoachSettings>(settings);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section data-indep-page="settings" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Setmio Pro · Tarifas y preferencias
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          Ajustes
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Tarifas por defecto (€)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="set-ind" className={ADMIN_FORM_LABEL_CLASS}>
                Individual
              </label>
              <input
                id="set-ind"
                type="number"
                min="0"
                value={draft.individualRate}
                onChange={(e) => setDraft({ ...draft, individualRate: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="set-pair" className={ADMIN_FORM_LABEL_CLASS}>
                Pareja
              </label>
              <input
                id="set-pair"
                type="number"
                min="0"
                value={draft.pairRate}
                onChange={(e) => setDraft({ ...draft, pairRate: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="set-grp" className={ADMIN_FORM_LABEL_CLASS}>
                Grupo reducido
              </label>
              <input
                id="set-grp"
                type="number"
                min="0"
                value={draft.groupRate}
                onChange={(e) => setDraft({ ...draft, groupRate: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="set-p5" className={ADMIN_FORM_LABEL_CLASS}>
                Bono 5 clases
              </label>
              <input
                id="set-p5"
                type="number"
                min="0"
                value={draft.pass5Rate}
                onChange={(e) => setDraft({ ...draft, pass5Rate: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="set-p10" className={ADMIN_FORM_LABEL_CLASS}>
                Bono 10 clases
              </label>
              <input
                id="set-p10"
                type="number"
                min="0"
                value={draft.pass10Rate}
                onChange={(e) => setDraft({ ...draft, pass10Rate: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Política y recordatorios</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="set-cancel" className={ADMIN_FORM_LABEL_CLASS}>
                Antelación de cancelación (h)
              </label>
              <input
                id="set-cancel"
                type="number"
                min="0"
                value={draft.cancellationHours}
                onChange={(e) => setDraft({ ...draft, cancellationHours: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="set-remind" className={ADMIN_FORM_LABEL_CLASS}>
                Aviso previo al alumno (h)
              </label>
              <input
                id="set-remind"
                type="number"
                min="0"
                value={draft.remindStudentBeforeHours}
                onChange={(e) =>
                  setDraft({ ...draft, remindStudentBeforeHours: Number(e.target.value) || 0 })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            {[
              { key: 'autoConsumePass' as const, label: 'Descontar bono al marcar clase impartida' },
              { key: 'notifyWhatsapp' as const, label: 'Recordatorios por WhatsApp' },
              { key: 'notifyEmail' as const, label: 'Resumen semanal por correo' },
            ].map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-3">
                <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white">
                  {item.label}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft[item.key]}
                  onClick={() => setDraft({ ...draft, [item.key]: !draft[item.key] })}
                  className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                    draft[item.key] ? 'bg-[#B7F229]' : 'bg-[#E5E7EB] dark:bg-[#1A314D]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      draft[item.key] ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-xs font-bold text-[#3F6212] dark:text-[#B7F229] inline-flex items-center gap-1">
              <Check className="w-4 h-4" />
              Ajustes guardados
            </span>
          )}
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Guardar ajustes</span>
          </button>
        </div>
      </form>

      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3`}>
        <div className="space-y-0.5 min-w-0">
          <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white">
            Restablecer datos de ejemplo
          </div>
          <div className="text-xs text-[#64748B] dark:text-slate-400">
            Vuelve al estado inicial de clases, alumnos y bonos.
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className={ADMIN_BTN_SECONDARY}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restablecer</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[38px] px-3 rounded-full text-xs font-semibold text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                setConfirmReset(false);
              }}
              className="min-h-[38px] px-3.5 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
            >
              Sí, restablecer
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

/* ============================================================================
   SUBPAGE 5: SEDES (/sedes, /sedes/nueva, /sedes/:id, /sedes/:id/editar)
   ============================================================================ */

export interface IndepVenueFormValues {
  name: string;
  type: CoachVenueType;
  address: string;
  city: string;
  courts: string[];
  courtCostPerSession: number;
  courtCostPayer: CoachCourtFeePayer;
  courtCancellationHours: number;
  linkedClubSlug?: string;
  contactPhone?: string;
  notes?: string;
}

function venueTypeBadgeClasses(type: CoachVenueType): string {
  switch (type) {
    case 'setmio_club':
      return 'bg-[#B7F229]/25 text-[#3F6212] dark:bg-[#B7F229]/15 dark:text-[#B7F229]';
    case 'own_court':
      return 'bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300';
    case 'external_manual':
      return 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
  }
}

export const IndepVenuesListPage: React.FC<{
  venues: IndependentCoachVenue[];
  classes: IndependentCoachClass[];
  schedule: CoachScheduleDay[];
  onOpenRoute: (route: IndependentCoachRoute) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ venues, classes, schedule, onOpenRoute, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, 'Sedes', null, onSyncHeader);

  const summary = useMemo(() => {
    const linkedCount = venues.filter((v) => v.type === 'setmio_club').length;
    const externalCount = venues.filter((v) => v.type === 'external_manual').length;
    const ownCount = venues.filter((v) => v.type === 'own_court').length;
    const perVenue = venues.map((v) => ({
      venue: v,
      stats: computeVenueStats(v, classes, schedule),
    }));
    const totalActiveClasses = perVenue.reduce((sum, x) => sum + x.stats.activeClassesCount, 0);
    const totalCourtCost = roundCurrency(
      perVenue.reduce((sum, x) => sum + x.stats.totalCourtCost, 0)
    );
    return {
      linkedCount,
      externalCount,
      ownCount,
      totalActiveClasses,
      totalCourtCost,
      perVenue,
    };
  }, [venues, classes, schedule]);

  return (
    <section data-indep-page="venues" className="max-w-4xl mx-auto space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
            {pluralEs(venues.length, 'sede', 'sedes')} · {summary.linkedCount} vinculada
            {summary.linkedCount === 1 ? '' : 's'} · {summary.externalCount} externa
            {summary.externalCount === 1 ? '' : 's'} · {summary.ownCount} propia
            {summary.ownCount === 1 ? '' : 's'}
          </p>
          <h1
            ref={titleRef}
            className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
          >
            Sedes
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onOpenRoute({ view: 'new_venue' })}
          className={ADMIN_BTN_PRIMARY}
        >
          <Plus className="w-4 h-4" />
          <span>Nueva sede</span>
        </button>
      </header>

      <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
        <div className="grid grid-cols-3 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
          <div className="p-3.5 sm:p-4 space-y-0.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Sedes activas
            </div>
            <div
              data-venues-kpi="total"
              className="text-[19px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
            >
              {venues.length}
            </div>
          </div>
          <div className="p-3.5 sm:p-4 space-y-0.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Clases asignadas
            </div>
            <div
              data-venues-kpi="classes"
              className="text-[19px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
            >
              {summary.totalActiveClasses}
            </div>
          </div>
          <div className="p-3.5 sm:p-4 space-y-0.5">
            <div className="text-[11px] sm:text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Coste pistas
            </div>
            <div
              data-venues-kpi="court-cost"
              className="text-[19px] sm:text-[22px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
            >
              {formatMoneyEs(summary.totalCourtCost)}
            </div>
          </div>
        </div>
      </div>

      {summary.perVenue.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-6 text-center space-y-3`}>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Añade tu primera sede para asignarla a tus horarios y clases.
          </p>
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'new_venue' })}
            className={ADMIN_BTN_PRIMARY}
          >
            <Plus className="w-4 h-4" />
            <span>Añadir sede</span>
          </button>
        </div>
      ) : (
        <div className={ADMIN_DIVIDER_LIST_CLASS}>
          {summary.perVenue.map(({ venue, stats }) => (
            <button
              key={venue.id}
              type="button"
              onClick={() => onOpenRoute({ view: 'venue_detail', id: venue.id })}
              className="w-full px-4 py-4 sm:px-5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${venueTypeBadgeClasses(
                      venue.type
                    )}`}
                  >
                    {venueTypeLabel(venue.type)}
                  </span>
                  <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {pluralEs(venue.courts.length, 'pista', 'pistas')} ·{' '}
                    {pluralEs(stats.weeklySlotsCount, 'franja', 'franjas')}
                  </span>
                </div>

                <div className="text-[15.5px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug break-words">
                  {venue.name}
                </div>

                <div className="flex items-start gap-1.5 text-xs text-[#64748B] dark:text-slate-400 break-words">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    {venue.address}, {venue.city}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
                  <span>
                    Coste pista:{' '}
                    {venue.courtCostPerSession > 0
                      ? formatMoneyEs(venue.courtCostPerSession)
                      : '0,00 €'}
                  </span>
                  <span className="text-[#64748B] dark:text-slate-400">
                    {courtFeePayerLabel(venue.courtCostPayer)}
                  </span>
                  <span className="text-[#64748B] dark:text-slate-400">
                    {pluralEs(stats.activeClassesCount, 'clase', 'clases')}
                  </span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export const IndepVenueDetailView: React.FC<{
  venue: IndependentCoachVenue;
  classes: IndependentCoachClass[];
  schedule: CoachScheduleDay[];
  students: IndependentCoachStudent[];
  onDelete: (venueId: string) => void;
  onOpenRoute: (route: IndependentCoachRoute) => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ venue, classes, schedule, students, onDelete, onOpenRoute, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, venue.name, null, onSyncHeader);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const stats = useMemo(
    () => computeVenueStats(venue, classes, schedule),
    [venue, classes, schedule]
  );

  const assignedSchedule = useMemo(
    () =>
      schedule
        .filter((d) => d.enabled)
        .map((d) => ({
          dayKey: d.dayKey,
          dayLabel: d.dayLabel,
          slots: d.slots.filter((s) => s.venueId === venue.id),
        }))
        .filter((d) => d.slots.length > 0),
    [schedule, venue.id]
  );

  const sortedClasses = useMemo(
    () => [...stats.venueClasses].sort((a, b) => classSortValue(b).localeCompare(classSortValue(a))),
    [stats.venueClasses]
  );

  const canDelete = stats.venueClasses.length === 0;

  return (
    <section data-indep-page="venue-detail" className="max-w-3xl mx-auto space-y-5">
      <header className="space-y-3">
        <div className="space-y-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${venueTypeBadgeClasses(
              venue.type
            )}`}
          >
            {venueTypeLabel(venue.type)}
          </span>
          <h1
            ref={titleRef}
            className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words"
          >
            {venue.name}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300 flex items-start gap-1.5 break-words">
            <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#0B1A2D] dark:text-[#B7F229]" />
            <span>
              {venue.address}, {venue.city}
            </span>
          </p>
          {venue.contactPhone && (
            <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 flex items-center gap-1.5 tabular-nums">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{venue.contactPhone}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'edit_venue', id: venue.id })}
            className={ADMIN_BTN_PRIMARY}
          >
            <Edit3 className="w-4 h-4" />
            <span>Editar sede</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'schedule' })}
            className={ADMIN_BTN_SECONDARY}
          >
            <Clock className="w-4 h-4" />
            <span>Ver horarios</span>
          </button>
        </div>
      </header>

      <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
          <div className="p-3.5 sm:p-4 space-y-0.5 text-center">
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              Clases
            </div>
            <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {stats.activeClassesCount}
            </div>
          </div>
          <div className="p-3.5 sm:p-4 space-y-0.5 text-center">
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              Próximas
            </div>
            <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {stats.upcomingClassesCount}
            </div>
          </div>
          <div className="p-3.5 sm:p-4 space-y-0.5 text-center">
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              Coste pista
            </div>
            <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {formatMoneyEs(venue.courtCostPerSession)}
            </div>
          </div>
          <div className="p-3.5 sm:p-4 space-y-0.5 text-center">
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              Total pistas
            </div>
            <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {formatMoneyEs(stats.totalCourtCost)}
            </div>
          </div>
        </div>
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
          Condiciones de pista y cancelación
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#071220] p-3 space-y-1">
            <div className="font-semibold text-[#64748B] dark:text-slate-400">Quién paga la pista</div>
            <div className="font-bold text-[#0B1A2D] dark:text-white">
              {courtFeePayerLabel(venue.courtCostPayer)}
            </div>
          </div>
          <div className="rounded-xl bg-[#F5F7F8] dark:bg-[#071220] p-3 space-y-1">
            <div className="font-semibold text-[#64748B] dark:text-slate-400">
              Cancelación de la pista
            </div>
            <div className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
              Hasta {venue.courtCancellationHours} h antes
            </div>
          </div>
        </div>
        {venue.linkedClubSlug && venue.type === 'setmio_club' && (
          <div className="text-xs text-[#64748B] dark:text-slate-300">
            Club Setmio vinculado: <strong className="text-[#0B1A2D] dark:text-white">{venue.linkedClubSlug}</strong>
          </div>
        )}
        {venue.notes && (
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">{venue.notes}</p>
        )}
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
          Pistas disponibles ({venue.courts.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {venue.courts.map((court) => (
            <span
              key={court}
              className="px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white"
            >
              {court}
            </span>
          ))}
        </div>
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Franjas semanales en esta sede ({stats.weeklySlotsCount})
          </h2>
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'schedule' })}
            className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer"
          >
            Editar horarios
          </button>
        </div>

        {assignedSchedule.length === 0 ? (
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            No hay franjas semanales asignadas a esta sede todavía.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
            {assignedSchedule.map((d) => (
              <div key={d.dayKey} className="py-2.5 flex items-center justify-between gap-3">
                <span className="font-bold text-[#0B1A2D] dark:text-white">{d.dayLabel}</span>
                <span className="text-[#64748B] dark:text-slate-300 tabular-nums text-right">
                  {d.slots.map((s) => s.time).join(' · ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
            Clases en esta sede ({sortedClasses.length})
          </h2>
          {stats.pendingCourtCount > 0 && (
            <span className="text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
              {pluralEs(stats.pendingCourtCount, 'pendiente de pista', 'pendientes de pista')}
            </span>
          )}
        </div>

        {sortedClasses.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} p-5 text-center text-xs text-[#64748B] dark:text-slate-400`}>
            Aún no hay clases programadas en esta sede.
          </div>
        ) : (
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {sortedClasses.map((cls) => {
              const cStatus = resolveClassCourtStatus(cls, venue);
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'class_detail', id: cls.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {formatCoachDateShort(cls.date)} · {cls.time} · {cls.courtName}
                    </div>
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                      {cls.title}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                      {getStudentNamesLabel(cls.studentIds, students)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11px] font-bold whitespace-nowrap ${
                        cStatus === 'confirmed'
                          ? 'text-[#3F6212] dark:text-[#B7F229]'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {courtStatusLabel(cStatus)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">Eliminar sede</div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {canDelete
                ? 'También se retirarán las franjas horarias que apunten a esta sede.'
                : `No puedes eliminar esta sede porque tiene ${pluralEs(
                    stats.venueClasses.length,
                    'clase asociada',
                    'clases asociadas'
                  )}. Reasígnalas antes.`}
            </div>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              disabled={!canDelete}
              onClick={() => setConfirmDelete(true)}
              className="min-h-[40px] px-4 rounded-full border border-rose-300 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              <span>Eliminar</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[38px] px-3 rounded-full text-xs font-semibold text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => onDelete(venue.id)}
                className="min-h-[38px] px-3.5 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export const IndepVenueFormPage: React.FC<{
  mode: 'create' | 'edit';
  initialVenue?: IndependentCoachVenue;
  onSubmit: (values: IndepVenueFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: IndependentHeaderSyncPayload) => void;
}> = ({ mode, initialVenue, onSubmit, onCancel, onSyncHeader }) => {
  const heading = mode === 'create' ? 'Nueva sede' : 'Editar sede';
  const titleRef = useRef<HTMLHeadingElement>(null);
  useStickyHeaderCollapse(titleRef, heading, null, onSyncHeader);

  const [name, setName] = useState(initialVenue?.name || '');
  const [type, setType] = useState<CoachVenueType>(initialVenue?.type || 'external_manual');
  const [address, setAddress] = useState(initialVenue?.address || '');
  const [city, setCity] = useState(initialVenue?.city || '');
  const [courtsText, setCourtsText] = useState(initialVenue?.courts.join('\n') || 'Pista 1');
  const [courtCostPerSession, setCourtCostPerSession] = useState<string>(
    String(initialVenue?.courtCostPerSession ?? 0)
  );
  const [courtCostPayer, setCourtCostPayer] = useState<CoachCourtFeePayer>(
    initialVenue?.courtCostPayer || 'student'
  );
  const [courtCancellationHours, setCourtCancellationHours] = useState<string>(
    String(initialVenue?.courtCancellationHours ?? 24)
  );
  const [linkedClubSlug, setLinkedClubSlug] = useState(initialVenue?.linkedClubSlug || '');
  const [contactPhone, setContactPhone] = useState(initialVenue?.contactPhone || '');
  const [notes, setNotes] = useState(initialVenue?.notes || '');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const trimmedCity = city.trim();
    const parsedCourts = courtsText
      .split(/[\n,]+/)
      .map((c) => c.trim())
      .filter(Boolean);

    if (!trimmedName || !trimmedAddress || !trimmedCity) {
      setFormError('Completa nombre, dirección y localidad de la sede.');
      return;
    }
    if (parsedCourts.length === 0) {
      setFormError('Añade al menos una pista disponible en esta sede.');
      return;
    }

    const numericCost = Math.max(0, Number(courtCostPerSession.replace(',', '.')) || 0);
    const numericCancel = Math.max(0, Math.round(Number(courtCancellationHours) || 0));

    setFormError(null);
    onSubmit({
      name: trimmedName,
      type,
      address: trimmedAddress,
      city: trimmedCity,
      courts: Array.from(new Set(parsedCourts)),
      courtCostPerSession: roundCurrency(numericCost),
      courtCostPayer,
      courtCancellationHours: numericCancel,
      linkedClubSlug: type === 'setmio_club' ? linkedClubSlug.trim() || undefined : undefined,
      contactPhone: contactPhone.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section data-indep-page="venue-form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          {mode === 'create' ? 'Añadir lugar de entrenamiento' : 'Actualizar datos de la sede'}
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {heading}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Tipo de sede</h2>
          <div className="space-y-2">
            {(
              [
                {
                  id: 'setmio_club',
                  title: 'Club Setmio vinculado',
                  desc: 'La pista queda confirmada automáticamente al reservar.',
                },
                {
                  id: 'external_manual',
                  title: 'Sede externa manual',
                  desc: 'Club sin conexión directa: la pista se confirma manualmente.',
                },
                {
                  id: 'own_court',
                  title: 'Pista propia',
                  desc: 'Pista privada gestionada por el entrenador, confirmada al instante.',
                },
              ] as const
            ).map((opt) => {
              const active = type === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setType(opt.id)}
                  aria-pressed={active}
                  className={`w-full text-left rounded-2xl border p-3.5 transition cursor-pointer flex items-start justify-between gap-3 ${
                    active
                      ? 'border-[#0B1A2D] bg-[#0B1A2D]/5 dark:border-[#B7F229] dark:bg-[#B7F229]/10'
                      : 'border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#071220]'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {opt.title}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">{opt.desc}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      active
                        ? 'border-[#0B1A2D] bg-[#0B1A2D] text-[#B7F229] dark:border-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'border-[#CBD5E1] dark:border-[#334155]'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos de la sede</h2>

          <div className="space-y-1">
            <label htmlFor="venue-name" className={ADMIN_FORM_LABEL_CLASS}>
              Nombre de la sede
            </label>
            <input
              id="venue-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Complejo Pádel Ferrolterra"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="venue-address" className={ADMIN_FORM_LABEL_CLASS}>
                Dirección
              </label>
              <input
                id="venue-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej. Rúa da Gándara 42"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="venue-city" className={ADMIN_FORM_LABEL_CLASS}>
                Localidad
              </label>
              <input
                id="venue-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ej. Ferrol"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="venue-phone" className={ADMIN_FORM_LABEL_CLASS}>
                Teléfono de contacto (opcional)
              </label>
              <input
                id="venue-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+34 981 00 00 00"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            {type === 'setmio_club' && (
              <div className="space-y-1">
                <label htmlFor="venue-slug" className={ADMIN_FORM_LABEL_CLASS}>
                  Identificador del club Setmio
                </label>
                <input
                  id="venue-slug"
                  type="text"
                  value={linkedClubSlug}
                  onChange={(e) => setLinkedClubSlug(e.target.value)}
                  placeholder="Ej. padel-ferrolterra"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="venue-courts" className={ADMIN_FORM_LABEL_CLASS}>
              Pistas (una por línea o separadas por coma)
            </label>
            <textarea
              id="venue-courts"
              rows={3}
              required
              value={courtsText}
              onChange={(e) => setCourtsText(e.target.value)}
              placeholder={'Pista 1\nPista 2'}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Coste de pista y cancelación</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="venue-cost" className={ADMIN_FORM_LABEL_CLASS}>
                Coste pista / sesión (€)
              </label>
              <input
                id="venue-cost"
                type="number"
                min={0}
                step="0.5"
                value={courtCostPerSession}
                onChange={(e) => setCourtCostPerSession(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="venue-payer" className={ADMIN_FORM_LABEL_CLASS}>
                Quién paga la pista
              </label>
              <select
                id="venue-payer"
                value={courtCostPayer}
                onChange={(e) => setCourtCostPayer(e.target.value as CoachCourtFeePayer)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="student">La paga el alumno</option>
                <option value="coach">La paga el profesor</option>
                <option value="included">Incluida en la tarifa</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="venue-cancel" className={ADMIN_FORM_LABEL_CLASS}>
                Cancelación pista (h)
              </label>
              <input
                id="venue-cancel"
                type="number"
                min={0}
                max={168}
                step={1}
                value={courtCancellationHours}
                onChange={(e) => setCourtCancellationHours(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="venue-notes" className={ADMIN_FORM_LABEL_CLASS}>
              Notas operativas (opcional)
            </label>
            <textarea
              id="venue-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Confirmar reserva con recepción 24 h antes."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        {formError && (
          <div className="rounded-2xl border border-rose-300 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3.5 flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Cancelar
          </button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>{mode === 'create' ? 'Crear sede' : 'Guardar cambios'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

