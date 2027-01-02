import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
  Target,
  User,
} from 'lucide-react';
import {
  getMakeupOptionsForMissedSession,
  type AcademyMakeupOption,
  type AcademyStudentPreferences,
  type AcademyStudentSessionView,
} from './academyStudentModel';

const EMPHASIS_TEXT = 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
const ACCENT_BTN =
  'bg-[var(--club-accent)] text-[var(--club-accent-ink)] hover:opacity-90 active:scale-[0.98] transition cursor-pointer';
const PRIMARY_BTN =
  'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] hover:opacity-90 active:scale-[0.98] transition cursor-pointer';
const SURFACE_CARD =
  'rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]';
const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-sm font-medium text-[#0B1A2D] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]';

interface AcademyClassDetailViewProps {
  session: AcademyStudentSessionView | null;
  onBack: () => void;
  onNotifyAbsence: (sessionId: string) => void;
  onRequestMakeup: (sessionId: string) => void;
}

export const AcademyClassDetailView: React.FC<AcademyClassDetailViewProps> = ({
  session,
  onBack,
  onNotifyAbsence,
  onRequestMakeup,
}) => {
  if (!session) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Mis clases</span>
        </button>
        <div className={`${SURFACE_CARD} p-8 text-center space-y-2`}>
          <h1 className="text-lg font-extrabold text-[#0B1A2D] dark:text-white">
            Clase no encontrada
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Esta sesión no pertenece a tu calendario actual de grupo.
          </p>
        </div>
      </div>
    );
  }

  const badgeClasses =
    session.attendance === 'attended'
      ? 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] border border-[var(--club-emphasis-light)]/20 dark:border-[var(--club-emphasis-dark)]/30'
      : session.attendance === 'excused_absence'
        ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
        : session.attendance === 'canceled'
          ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
          : 'bg-[#F5F7F8] dark:bg-white/[0.06] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]';

  return (
    <div className="space-y-4 pb-6 lg:pb-8 animate-in fade-in duration-150">
      {/* Detail header bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Mis clases</span>
        </button>

        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${badgeClasses}`}>
          {session.attendanceLabel}
        </span>
      </div>

      {/* Main session card */}
      <section className={`${SURFACE_CARD} p-5 sm:p-6 space-y-5`}>
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 break-words">
            {session.groupName}
          </div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-tight break-words">
            {session.title}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-start gap-3">
            <Calendar className={`w-4 h-4 mt-0.5 shrink-0 ${EMPHASIS_TEXT}`} />
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Fecha y horario
              </div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                {session.dateLabel}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                {session.timeRange} h · {session.durationMinutes} min
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-start gap-3">
            <User className={`w-4 h-4 mt-0.5 shrink-0 ${EMPHASIS_TEXT}`} />
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Monitor
              </div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                {session.coachName}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {session.groupName}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-start gap-3 sm:col-span-2">
            <MapPin className={`w-4 h-4 mt-0.5 shrink-0 ${EMPHASIS_TEXT}`} />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Sede y pista donde se juega
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    session.courtStatus === 'confirmed'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {session.courtStatusLabel}
                </span>
              </div>
              <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                {session.venueName}
              </div>
              <div className="text-xs font-semibold text-[#475569] dark:text-slate-300 break-words leading-snug">
                {session.venueTypeLabel} · {session.courtName}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug">
                {session.venueAddress}
              </div>
              <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] break-words leading-snug">
                Cancelación de pista: {session.courtCancellationHours} h en la sede.{' '}
                {session.courtCostPayer === 'student' && session.courtCostPerSession > 0
                  ? `Coste de pista (${session.courtCostPerSession} €/sesión) a cargo del alumno.`
                  : session.courtCostPayer === 'academy'
                    ? 'Coste de pista asumido por la academia.'
                    : 'Pista incluida en tu cuota mensual.'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Session objective & drills */}
      <section className={`${SURFACE_CARD} p-5 sm:p-6 space-y-4`}>
        <div className="flex items-center gap-2">
          <Target className={`w-4 h-4 shrink-0 ${EMPHASIS_TEXT}`} />
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Objetivo de la sesión
          </h2>
        </div>
        <p className="text-sm text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
          {session.objective}
        </p>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] border-t border-[#E5E7EB] dark:border-[#1A314D]">
          {session.drills.map((drill, idx) => (
            <div key={idx} className="py-3 flex items-start gap-3 text-sm">
              <span className="w-6 h-6 rounded-full bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                {idx + 1}
              </span>
              <span className="text-[#0B1A2D] dark:text-slate-200 leading-snug pt-0.5">
                {drill}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Private monitor notes */}
      <section className={`${SURFACE_CARD} p-5 sm:p-6 space-y-3`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Lock className={`w-4 h-4 shrink-0 ${EMPHASIS_TEXT}`} />
            <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
              Notas de tu monitor
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
            Solo visible para ti
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-sm text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
          {session.coachNotePrivate}
        </div>

        <div className="text-xs text-[#64748B] dark:text-slate-400 pt-1">
          <span className="font-bold text-[#0B1A2D] dark:text-slate-200">Nota del grupo: </span>
          {session.groupNote}
        </div>
      </section>

      {/* Sticky-style bottom action bar matching master detail pattern */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:static bg-white/95 dark:bg-[#0E2239]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] lg:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:opacity-90 transition cursor-pointer shrink-0"
          >
            Volver
          </button>

          {session.isPast && session.attendance === 'excused_absence' && (
            <button
              type="button"
              onClick={() => onRequestMakeup(session.id)}
              className={`flex-1 min-h-[46px] px-5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-2 ${ACCENT_BTN}`}
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>{session.makeupRequested ? 'Ver recuperación solicitada' : 'Recuperar esta clase'}</span>
            </button>
          )}

          {!session.isPast && session.attendance === 'excused_absence' && (
            <div className="flex-1 min-h-[46px] px-4 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center justify-center gap-2 text-center leading-tight">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Ausencia avisada · recuperable tras la clase</span>
            </div>
          )}

          {!session.isPast && session.attendance === 'upcoming' && (
            <button
              type="button"
              onClick={() => onNotifyAbsence(session.id)}
              className={`flex-1 min-h-[46px] px-5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-2 ${PRIMARY_BTN}`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>Avisar ausencia (24 h)</span>
            </button>
          )}

          {session.attendance === 'attended' && (
            <div className="flex-1 min-h-[46px] px-5 rounded-full bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] text-xs font-extrabold inline-flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Asistencia confirmada</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface AcademyMakeupFormViewProps {
  missedSessions: AcademyStudentSessionView[];
  options: AcademyMakeupOption[];
  studentLevel: number;
  initialMissedSessionId?: string | null;
  onBack: () => void;
  onGoToClasses: () => void;
  onSubmit: (missedSessionId: string, option: AcademyMakeupOption, reason: string) => void;
}

export const AcademyMakeupFormView: React.FC<AcademyMakeupFormViewProps> = ({
  missedSessions,
  options,
  studentLevel,
  initialMissedSessionId,
  onBack,
  onGoToClasses,
  onSubmit,
}) => {
  // Strictly no preselection unless a valid past missed session ID was passed via URL query.
  const validInitialMissedId =
    initialMissedSessionId && missedSessions.some((s) => s.id === initialMissedSessionId)
      ? initialMissedSessionId
      : '';

  const [selectedMissedId, setSelectedMissedId] = useState<string>(validInitialMissedId);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [reason, setReason] = useState('');

  const selectedMissedSession =
    missedSessions.find((s) => s.id === selectedMissedId) || null;
  const eligibleOptions = getMakeupOptionsForMissedSession(options, selectedMissedSession);

  const handleSelectMissed = (sessionId: string) => {
    setSelectedMissedId(sessionId);
    const nextMissed = missedSessions.find((s) => s.id === sessionId) || null;
    const validAfter = getMakeupOptionsForMissedSession(options, nextMissed);
    if (!validAfter.some((o) => o.id === selectedOptionId)) {
      setSelectedOptionId('');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = eligibleOptions.find((o) => o.id === selectedOptionId);
    if (!selectedMissedSession || !chosen) return;
    onSubmit(selectedMissedSession.id, chosen, reason.trim());
  };

  const levelLabel = studentLevel.toFixed(1).replace('.', ',');

  if (missedSessions.length === 0) {
    return (
      <div className="space-y-4 pb-6 lg:pb-8 animate-in fade-in duration-150">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Volver</span>
          </button>
        </div>

        <header className="space-y-1">
          <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
            Recuperar clase
          </h1>
          <p className="text-[13px] text-[#64748B] dark:text-slate-400">
            Solo se pueden recuperar clases pasadas con ausencia marcada.
          </p>
        </header>

        <section className={`${SURFACE_CARD} p-6 sm:p-8 text-center space-y-3`}>
          <div className="w-12 h-12 rounded-2xl bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] flex items-center justify-center mx-auto">
            <CheckCircle2 className={`w-6 h-6 ${EMPHASIS_TEXT}`} />
          </div>
          <h2 className="text-base font-extrabold text-[#0B1A2D] dark:text-white">
            No tienes ausencias pendientes de recuperar
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Las clases futuras no pueden seleccionarse como perdidas. Si tienes una clase pasada con ausencia registrada, aparecerá aquí automáticamente.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToClasses}
              className={`min-h-[44px] px-5 rounded-full text-xs font-extrabold ${ACCENT_BTN}`}
            >
              Ver mis clases
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="space-y-4 pb-6 lg:pb-8 animate-in fade-in duration-150"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Volver</span>
        </button>
      </div>

      <header className="space-y-1">
        <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
          Recuperar clase
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-slate-400">
          Elige una clase pasada con ausencia y una plaza libre posterior en un grupo compatible con tu nivel ({levelLabel}).
        </p>
      </header>

      <section className={`${SURFACE_CARD} p-5 space-y-3`}>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          1. ¿Qué clase perdida quieres recuperar?
        </label>
        <div className="space-y-2">
          {missedSessions.map((ses) => {
            const active = selectedMissedId === ses.id;
            return (
              <button
                key={ses.id}
                type="button"
                onClick={() => handleSelectMissed(ses.id)}
                className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] border-[var(--club-primary)] dark:border-[var(--club-accent)]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                    {ses.dateLabel}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug">
                    {ses.title} · {ses.attendanceLabel}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 break-words leading-snug flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      {ses.coachName} · {ses.venueName} · {ses.courtName}
                    </span>
                    <span
                      className={`font-bold ${
                        ses.courtStatus === 'confirmed'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {ses.courtStatusLabel}
                    </span>
                  </div>
                </div>
                {active && <Check className={`w-4 h-4 shrink-0 mt-0.5 ${EMPHASIS_TEXT}`} />}
              </button>
            );
          })}
        </div>
      </section>

      <section className={`${SURFACE_CARD} p-5 space-y-3`}>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          2. Selecciona un horario compatible posterior
        </label>
        {!selectedMissedSession ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Primero selecciona arriba la clase pasada con ausencia que quieres recuperar.
          </p>
        ) : eligibleOptions.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Ahora mismo no hay plazas libres posteriores en grupos compatibles con tu nivel ({levelLabel}).
          </p>
        ) : (
          <div className="space-y-2">
            {eligibleOptions.map((opt) => {
              const active = selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOptionId(opt.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] border-[var(--club-primary)] dark:border-[var(--club-accent)]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                      {opt.dateLabel} · {opt.groupName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug">
                      {opt.levelRange} · {opt.coachName}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 break-words leading-snug flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>
                        {opt.venueName} ({opt.venueTypeLabel}) · {opt.courtName} · {opt.spotsLabel}
                      </span>
                      <span
                        className={`font-bold ${
                          opt.courtStatus === 'confirmed'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {opt.courtStatusLabel}
                      </span>
                    </div>
                  </div>
                  {active && <Check className={`w-4 h-4 shrink-0 mt-0.5 ${EMPHASIS_TEXT}`} />}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className={`${SURFACE_CARD} p-5 space-y-2.5`}>
        <label
          htmlFor="makeup-reason"
          className="block text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400"
        >
          3. Nota para tu monitor (opcional)
        </label>
        <textarea
          id="makeup-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Ej. Motivo laboral o si prefieres que te avisen por WhatsApp..."
          className={INPUT_CLASS}
        />
      </section>

      <div className="fixed bottom-0 inset-x-0 z-40 lg:static bg-white/95 dark:bg-[#0E2239]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] lg:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!selectedMissedSession || !selectedOptionId}
            className={`flex-1 min-h-[46px] px-5 rounded-full text-xs font-extrabold disabled:opacity-50 ${ACCENT_BTN}`}
          >
            Solicitar recuperación
          </button>
        </div>
      </div>
    </form>
  );
};

interface AcademyStudentProfileFormViewProps {
  prefs: AcademyStudentPreferences;
  supportedLanguages: string[];
  activeLanguage: string;
  onChangeLanguage: (lang: string) => void;
  onSave: (next: AcademyStudentPreferences) => void;
  onBack: () => void;
}

const LANGUAGE_LABELS: Record<string, string> = {
  es: 'Español',
  gl: 'Galego',
  en: 'English',
  pt: 'Português',
  it: 'Italiano',
  sv: 'Svenska',
};

export const AcademyStudentProfileFormView: React.FC<AcademyStudentProfileFormViewProps> = ({
  prefs,
  supportedLanguages,
  activeLanguage,
  onChangeLanguage,
  onSave,
  onBack,
}) => {
  const [draft, setDraft] = useState<AcademyStudentPreferences>(prefs);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  const ToggleRow: React.FC<{
    checked: boolean;
    onChange: (val: boolean) => void;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = ({ checked, onChange, title, desc, icon: Icon }) => (
    <label className="py-3.5 flex items-center justify-between gap-3 cursor-pointer">
      <div className="flex items-start gap-3 min-w-0">
        <span className="w-9 h-9 rounded-xl bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] flex items-center justify-center shrink-0 mt-0.5">
          <Icon className={`w-4 h-4 ${EMPHASIS_TEXT}`} />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
            {title}
          </div>
          <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">{desc}</div>
        </div>
      </div>
      <div className="relative shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 rounded-full bg-slate-200 dark:bg-[#1A314D] peer-checked:bg-[var(--club-primary)] dark:peer-checked:bg-[var(--club-accent)] transition-colors" />
        <div className="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-5" />
      </div>
    </label>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 pb-6 lg:pb-8 animate-in fade-in duration-150"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>
      </div>

      <header className="space-y-1">
        <h1 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
          Datos y preferencias
        </h1>
        <p className="text-[13px] text-[#64748B] dark:text-slate-400">
          Actualiza tus datos de alumno, método de pago preferido y avisos de tu escuela.
        </p>
      </header>

      {/* Personal info section */}
      <section className={`${SURFACE_CARD} p-5 space-y-4`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
          Datos del alumno
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Nombre completo
            </span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              className={INPUT_CLASS}
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Teléfono
            </span>
            <input
              type="tel"
              value={draft.phone}
              onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
              className={INPUT_CLASS}
            />
          </label>

          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Correo electrónico
            </span>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
              className={INPUT_CLASS}
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Mano dominante
            </span>
            <select
              value={draft.hand}
              onChange={(e) => setDraft((p) => ({ ...p, hand: e.target.value }))}
              className={INPUT_CLASS}
            >
              <option value="Diestro/a">Diestro/a</option>
              <option value="Zurdo/a">Zurdo/a</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Lado habitual
            </span>
            <select
              value={draft.position}
              onChange={(e) => setDraft((p) => ({ ...p, position: e.target.value }))}
              className={INPUT_CLASS}
            >
              <option value="Revés">Revés</option>
              <option value="Drive">Drive</option>
              <option value="Ambas posiciones">Ambas posiciones</option>
            </select>
          </label>

          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Contacto de emergencia
            </span>
            <input
              type="tel"
              value={draft.emergencyContact}
              onChange={(e) => setDraft((p) => ({ ...p, emergencyContact: e.target.value }))}
              className={INPUT_CLASS}
            />
          </label>

          <label className="space-y-1.5 block sm:col-span-2">
            <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
              Método de pago de cuota
            </span>
            <select
              value={draft.paymentMethod}
              onChange={(e) => setDraft((p) => ({ ...p, paymentMethod: e.target.value }))}
              className={INPUT_CLASS}
            >
              <option value="Domiciliación SEPA · ES42 ···· 3910">
                Domiciliación SEPA · ES42 ···· 3910
              </option>
              <option value="Tarjeta · Visa ···· 4821">
                Tarjeta · Visa ···· 4821
              </option>
              <option value="Bizum · +34 610 24 04 01">
                Bizum · +34 610 24 04 01
              </option>
            </select>
          </label>
        </div>
      </section>

      {/* Academy language selector */}
      {supportedLanguages.length > 1 && (
        <section className={`${SURFACE_CARD} p-5 space-y-3`}>
          <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
            Idioma de la academia
          </h2>
          <div className="flex flex-wrap gap-2">
            {supportedLanguages.map((code) => {
              const active = activeLanguage === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLanguage(code)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] border-[var(--club-primary)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] dark:border-[var(--club-accent)]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {LANGUAGE_LABELS[code] || code.toUpperCase()}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Channels */}
      <section className={`${SURFACE_CARD} px-5 pt-5 pb-1`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white pb-1">
          Canales de aviso
        </h2>
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          <ToggleRow
            icon={Smartphone}
            title="Avisos en la app"
            desc="Cambios de pista, notas del monitor y recordatorios."
            checked={draft.channelPush}
            onChange={(v) => setDraft((p) => ({ ...p, channelPush: v }))}
          />
          <ToggleRow
            icon={MessageCircle}
            title="WhatsApp"
            desc={`Recordatorios de clase en ${draft.phone || 'tu número'}.`}
            checked={draft.channelWhatsapp}
            onChange={(v) => setDraft((p) => ({ ...p, channelWhatsapp: v }))}
          />
          <ToggleRow
            icon={Mail}
            title="Correo electrónico"
            desc="Recibos mensuales de cuota y resúmenes de progreso."
            checked={draft.channelEmail}
            onChange={(v) => setDraft((p) => ({ ...p, channelEmail: v }))}
          />
        </div>
      </section>

      {/* Academy-only notifications */}
      <section className={`${SURFACE_CARD} px-5 pt-5 pb-1`}>
        <h2 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white pb-1">
          Avisos de tu escuela
        </h2>
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          <ToggleRow
            icon={ShieldCheck}
            title="Notas y avisos del monitor"
            desc="Comentarios privados tras tus sesiones y mensajes del grupo."
            checked={draft.notifyCoachNotes}
            onChange={(v) => setDraft((p) => ({ ...p, notifyCoachNotes: v }))}
          />
          <ToggleRow
            icon={Calendar}
            title="Recordatorios de clase"
            desc="Aviso 24 h antes de cada entrenamiento programado."
            checked={draft.notifyClassReminders}
            onChange={(v) => setDraft((p) => ({ ...p, notifyClassReminders: v }))}
          />
          <ToggleRow
            icon={RefreshCw}
            title="Plazas para recuperar clase"
            desc="Te avisamos si se libera hueco en un grupo compatible."
            checked={draft.notifyMakeupSlots}
            onChange={(v) => setDraft((p) => ({ ...p, notifyMakeupSlots: v }))}
          />
          <ToggleRow
            icon={Phone}
            title="Recibos de cuota mensual"
            desc="Confirmación cuando tu cuota del mes queda registrada."
            checked={draft.notifyPaymentReceipts}
            onChange={(v) => setDraft((p) => ({ ...p, notifyPaymentReceipts: v }))}
          />
          <ToggleRow
            icon={Moon}
            title="Horario de silencio"
            desc={`Sin alertas entre ${draft.quietStart} y ${draft.quietEnd}.`}
            checked={draft.quietHoursEnabled}
            onChange={(v) => setDraft((p) => ({ ...p, quietHoursEnabled: v }))}
          />
        </div>
      </section>

      {/* Bottom sticky master form bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:static bg-white/95 dark:bg-[#0E2239]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-t border-[#E5E7EB] dark:border-[#1A314D] lg:border-0 px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:p-0">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={`flex-1 min-h-[46px] px-5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-2 ${ACCENT_BTN}`}
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>Guardar cambios</span>
          </button>
        </div>
      </div>
    </form>
  );
};
