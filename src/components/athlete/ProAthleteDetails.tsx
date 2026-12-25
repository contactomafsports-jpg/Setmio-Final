import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Edit3,
  ExternalLink,
  Globe,
  Handshake,
  Mail,
  MapPin,
  Phone,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { getRelativeIsoDate, getTodayIso } from '../../lib/format';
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
  athleteEventStatusLabel,
  athleteEventTypeLabel,
  formatRoleDateFull,
  formatRoleDateShort,
  formatRoleMoneyEs,
  sponsorStatusLabel,
  type AthleteCalendarEvent,
  type AthleteEventStatus,
  type AthleteEventType,
  type AthleteMatchResult,
  type AthleteProfile,
  type AthleteSponsor,
  type AthleteTeamMember,
  type AthleteWebConfig,
  type SponsorStatus,
} from './proAthleteData';

export interface AthleteHeaderSync {
  stickyTitle: string;
  isTitleCollapsed: boolean;
}

function useCollapseHeader(
  titleRef: React.RefObject<HTMLElement | null>,
  stickyTitle: string,
  onSyncHeader: (next: AthleteHeaderSync) => void
) {
  const ref = useRef(onSyncHeader);
  ref.current = onSyncHeader;
  useLayoutEffect(() => {
    const evaluate = () => {
      const el = titleRef.current;
      const collapsed = el ? el.getBoundingClientRect().bottom <= 56 : false;
      ref.current({ stickyTitle, isTitleCollapsed: collapsed });
    };
    evaluate();
    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', evaluate);
    return () => {
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, [titleRef, stickyTitle]);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AutoGrowTextarea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
> = ({ value, className = '', rows = 2, ...rest }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const sync = () => {
      const el = ref.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={rows}
      value={value}
      className={`${ADMIN_INPUT_CLASS} resize-none overflow-hidden leading-relaxed ${className}`}
      {...rest}
    />
  );
};

export const AthleteNotFound: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ title, description, actionLabel, onAction, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, title, onSyncHeader);
  return (
    <section className="max-w-2xl mx-auto py-8">
      <div className={`${ADMIN_CARD_CLASS} p-6 sm:p-8 text-center space-y-4`}>
        <AlertCircle className="w-6 h-6 text-[#64748B] mx-auto" />
        <h1 ref={titleRef} className="text-xl font-extrabold text-[#0B1A2D] dark:text-white">
          {title}
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">{description}</p>
        <button type="button" onClick={onAction} className={ADMIN_BTN_PRIMARY}>
          {actionLabel}
        </button>
      </div>
    </section>
  );
};

/* ============================================================================
   EVENT DETAIL & FORM
   ============================================================================ */

export const AthleteEventDetail: React.FC<{
  event: AthleteCalendarEvent;
  onToggleStatus: (id: string, next: AthleteEventStatus) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ event, onToggleStatus, onEdit, onDelete, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useCollapseHeader(titleRef, event.title, onSyncHeader);

  return (
    <section data-athlete-page="event_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2.5">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
          {athleteEventTypeLabel(event.type)} · {formatRoleDateShort(event.startDate)}
          {event.endDate ? ` – ${formatRoleDateShort(event.endDate)}` : ''}
          {event.time ? ` · ${event.time}` : ''}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words"
        >
          {event.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#64748B] dark:text-slate-300">
          <span
            className={`font-bold ${
              event.status === 'completed'
                ? 'text-[#3F6212] dark:text-[#B7F229]'
                : event.status === 'canceled'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#6D28D9] dark:text-[#C4B5FD]'
            }`}
          >
            {athleteEventStatusLabel(event.status)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{event.city}</span>
          {event.partner && (
            <>
              <span aria-hidden="true">·</span>
              <span>Con {event.partner}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() =>
              onToggleStatus(event.id, event.status === 'completed' ? 'upcoming' : 'completed')
            }
            className={ADMIN_BTN_PRIMARY}
          >
            <Check className="w-4 h-4" />
            <span>{event.status === 'completed' ? 'Marcar próximo' : 'Marcar completado'}</span>
          </button>
          <button type="button" onClick={() => onEdit(event.id)} className={ADMIN_BTN_SECONDARY}>
            <Edit3 className="w-4 h-4" />
            <span>Editar</span>
          </button>
        </div>
      </header>

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
          <Calendar className="w-4.5 h-4.5 text-[#64748B] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Fechas</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white first-letter:uppercase">
              {formatRoleDateFull(event.startDate)}
              {event.endDate ? ` — ${formatRoleDateShort(event.endDate)}` : ''}
            </div>
            {event.time && (
              <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                Inicio: {event.time}
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
          <MapPin className="w-4.5 h-4.5 text-[#64748B] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Sede</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">{event.venue}</div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">{event.city}</div>
          </div>
        </div>

        {(event.category || event.partner) && (
          <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
            <Trophy className="w-4.5 h-4.5 text-[#64748B] shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Categoría y pareja
              </div>
              <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                {event.category || athleteEventTypeLabel(event.type)}
              </div>
              {event.partner && (
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  Pareja: {event.partner}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {(event.goal || event.notes) && (
        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
          {event.goal && (
            <div className="space-y-1">
              <h2 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">Objetivo</h2>
              <p className="text-[14px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
                {event.goal}
              </p>
            </div>
          )}
          {event.notes && (
            <div
              className={`space-y-1 ${
                event.goal ? 'pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]' : ''
              }`}
            >
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Notas de preparación
              </div>
              <p className="text-[13.5px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                {event.notes}
              </p>
            </div>
          )}
        </div>
      )}

      <div className={`${ADMIN_CARD_CLASS} p-4 flex items-center justify-between gap-3`}>
        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Gestión del calendario
        </span>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-[40px] px-3 rounded-full text-xs font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Eliminar evento</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-[38px] px-3 rounded-full text-xs font-semibold border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onDelete(event.id)}
              className="min-h-[38px] px-3.5 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export interface AthleteEventFormValues {
  title: string;
  type: AthleteEventType;
  status: AthleteEventStatus;
  startDate: string;
  endDate?: string;
  time?: string;
  city: string;
  venue: string;
  category?: string;
  partner?: string;
  goal?: string;
  notes?: string;
}

export const AthleteEventForm: React.FC<{
  mode: 'create' | 'edit';
  initialEvent?: AthleteCalendarEvent;
  defaultPartner: string;
  onSubmit: (values: AthleteEventFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ mode, initialEvent, defaultPartner, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageTitle = mode === 'create' ? 'Nuevo evento' : 'Editar evento';
  useCollapseHeader(titleRef, pageTitle, onSyncHeader);

  const [title, setTitle] = useState(initialEvent?.title || '');
  const [type, setType] = useState<AthleteEventType>(initialEvent?.type || 'tournament');
  const [status, setStatus] = useState<AthleteEventStatus>(initialEvent?.status || 'upcoming');
  const [startDate, setStartDate] = useState(initialEvent?.startDate || getRelativeIsoDate(7));
  const [endDate, setEndDate] = useState(initialEvent?.endDate || '');
  const [time, setTime] = useState(initialEvent?.time || '10:30');
  const [city, setCity] = useState(initialEvent?.city || 'Madrid');
  const [venue, setVenue] = useState(initialEvent?.venue || '');
  const [category, setCategory] = useState(initialEvent?.category || '');
  const [partner, setPartner] = useState(initialEvent?.partner || defaultPartner);
  const [goal, setGoal] = useState(initialEvent?.goal || '');
  const [notes, setNotes] = useState(initialEvent?.notes || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Añade un nombre para el torneo o entrenamiento.');
      return;
    }
    if (!venue.trim()) {
      setError('Indica la sede o instalación.');
      return;
    }
    setError(null);
    onSubmit({
      title: title.trim(),
      type,
      status,
      startDate,
      endDate: type === 'tournament' && endDate ? endDate : undefined,
      time: type !== 'tournament' ? time : undefined,
      city: city.trim() || 'Madrid',
      venue: venue.trim(),
      category: category.trim() || undefined,
      partner: partner.trim() || undefined,
      goal: goal.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section data-athlete-page="event_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Temporada · Calendario deportivo
        </p>
        <h1
          ref={titleRef}
          className="text-[26px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {pageTitle}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos principales</h2>

          <div className="space-y-1.5">
            <label htmlFor="ath-ev-title" className={ADMIN_FORM_LABEL_CLASS}>Nombre</label>
            <input
              id="ath-ev-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. FIP Platinum Valencia"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['tournament', 'training', 'exhibition'] as AthleteEventType[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setType(item)}
                className={`min-h-[44px] px-2 rounded-[14px] text-xs font-bold border transition cursor-pointer ${
                  type === item
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {athleteEventTypeLabel(item)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ath-ev-start" className={ADMIN_FORM_LABEL_CLASS}>Fecha inicio</label>
              <input id="ath-ev-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            {type === 'tournament' ? (
              <div className="space-y-1.5">
                <label htmlFor="ath-ev-end" className={ADMIN_FORM_LABEL_CLASS}>Fecha fin</label>
                <input id="ath-ev-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="ath-ev-time" className={ADMIN_FORM_LABEL_CLASS}>Hora</label>
                <input id="ath-ev-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={ADMIN_INPUT_CLASS} />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ath-ev-city" className={ADMIN_FORM_LABEL_CLASS}>Ciudad</label>
              <input id="ath-ev-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ath-ev-venue" className={ADMIN_FORM_LABEL_CLASS}>Sede / estadio</label>
              <input id="ath-ev-venue" type="text" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Ej. Allianz Cloud" className={ADMIN_INPUT_CLASS} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ath-ev-partner" className={ADMIN_FORM_LABEL_CLASS}>Pareja</label>
              <input id="ath-ev-partner" type="text" value={partner} onChange={(e) => setPartner(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ath-ev-cat" className={ADMIN_FORM_LABEL_CLASS}>Categoría / fase</label>
              <input id="ath-ev-cat" type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Cuadro principal" className={ADMIN_INPUT_CLASS} />
            </div>
          </div>

          {mode === 'edit' && (
            <div className="space-y-1.5">
              <label htmlFor="ath-ev-status" className={ADMIN_FORM_LABEL_CLASS}>Estado</label>
              <select id="ath-ev-status" value={status} onChange={(e) => setStatus(e.target.value as AthleteEventStatus)} className={ADMIN_INPUT_CLASS}>
                <option value="upcoming">Próximo</option>
                <option value="completed">Completado</option>
                <option value="canceled">Cancelado</option>
              </select>
            </div>
          )}
        </div>

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Objetivos y notas</h2>
          <div className="space-y-1.5">
            <label htmlFor="ath-ev-goal" className={ADMIN_FORM_LABEL_CLASS}>Objetivo deportivo</label>
            <AutoGrowTextarea id="ath-ev-goal" rows={2} value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ath-ev-notes" className={ADMIN_FORM_LABEL_CLASS}>Logística y notas</label>
            <AutoGrowTextarea id="ath-ev-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>{mode === 'create' ? 'Guardar evento' : 'Guardar cambios'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   RESULT DETAIL & FORM
   ============================================================================ */

export const AthleteResultDetail: React.FC<{
  result: AthleteMatchResult;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ result, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, result.tournamentName, onSyncHeader);

  return (
    <section data-athlete-page="result_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
          {result.round} · {formatRoleDateShort(result.date)} · {result.city}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {result.tournamentName}
        </h1>
        <div className="flex items-center gap-3 text-[13.5px] font-bold">
          <span
            className={
              result.outcome === 'win'
                ? 'text-[#3F6212] dark:text-[#B7F229]'
                : 'text-rose-600 dark:text-rose-400'
            }
          >
            {result.outcome === 'win' ? 'Victoria' : 'Derrota'}
          </span>
          <span className="text-[#64748B]">·</span>
          <span className="tabular-nums text-[#0B1A2D] dark:text-white">{result.score}</span>
          <span className="text-[#64748B]">·</span>
          <span className="tabular-nums text-[#64748B] dark:text-slate-300">
            +{result.rankingPoints} pts
          </span>
        </div>
      </header>

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Pareja rival</div>
          <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">{result.opponents}</div>
        </div>
        <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Compañero</div>
          <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">{result.partner}</div>
        </div>
        <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Fecha</div>
          <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white first-letter:uppercase">
            {formatRoleDateFull(result.date)}
          </div>
        </div>
      </div>

      {result.notes && (
        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-1.5`}>
          <h2 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">Lectura táctica</h2>
          <p className="text-[14px] text-[#64748B] dark:text-slate-300 leading-relaxed">{result.notes}</p>
        </div>
      )}
    </section>
  );
};

export interface AthleteResultFormValues {
  tournamentName: string;
  round: string;
  date: string;
  city: string;
  partner: string;
  opponents: string;
  score: string;
  outcome: 'win' | 'loss';
  rankingPoints: number;
  notes?: string;
}

export const AthleteResultForm: React.FC<{
  defaultPartner: string;
  onSubmit: (values: AthleteResultFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ defaultPartner, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Nuevo resultado', onSyncHeader);

  const [tournamentName, setTournamentName] = useState('');
  const [round, setRound] = useState('Octavos de final');
  const [date, setDate] = useState(getTodayIso());
  const [city, setCity] = useState('Madrid');
  const [partner, setPartner] = useState(defaultPartner);
  const [opponents, setOpponents] = useState('');
  const [score, setScore] = useState('');
  const [outcome, setOutcome] = useState<'win' | 'loss'>('win');
  const [rankingPoints, setRankingPoints] = useState('90');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tournamentName.trim() || !opponents.trim() || !score.trim()) {
      setError('Completa torneo, rivales y marcador.');
      return;
    }
    setError(null);
    onSubmit({
      tournamentName: tournamentName.trim(),
      round: round.trim() || 'Cuadro principal',
      date,
      city: city.trim() || 'Madrid',
      partner: partner.trim() || defaultPartner,
      opponents: opponents.trim(),
      score: score.trim(),
      outcome,
      rankingPoints: Math.max(0, Number(rankingPoints) || 0),
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section data-athlete-page="result_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Temporada · Resultados</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Registrar resultado
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <div className="space-y-1.5">
            <label htmlFor="res-tourn" className={ADMIN_FORM_LABEL_CLASS}>Torneo</label>
            <input id="res-tourn" type="text" value={tournamentName} onChange={(e) => setTournamentName(e.target.value)} placeholder="Ej. FIP Platinum Milano" className={ADMIN_INPUT_CLASS} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['win', 'loss'] as const).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOutcome(o)}
                className={`min-h-[44px] rounded-[14px] text-xs font-bold border transition cursor-pointer ${
                  outcome === o
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {o === 'win' ? 'Victoria' : 'Derrota'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="res-opp" className={ADMIN_FORM_LABEL_CLASS}>Rivales</label>
              <input id="res-opp" type="text" value={opponents} onChange={(e) => setOpponents(e.target.value)} placeholder="Ej. A. Ruiz / M. Arroyo" className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="res-score" className={ADMIN_FORM_LABEL_CLASS}>Marcador</label>
              <input id="res-score" type="text" value={score} onChange={(e) => setScore(e.target.value)} placeholder="6-4, 7-5" className={ADMIN_INPUT_CLASS} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="res-round" className={ADMIN_FORM_LABEL_CLASS}>Ronda</label>
              <input id="res-round" type="text" value={round} onChange={(e) => setRound(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="res-date" className={ADMIN_FORM_LABEL_CLASS}>Fecha</label>
              <input id="res-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="res-pts" className={ADMIN_FORM_LABEL_CLASS}>Puntos ranking</label>
              <input id="res-pts" type="number" min="0" value={rankingPoints} onChange={(e) => setRankingPoints(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="res-city" className={ADMIN_FORM_LABEL_CLASS}>Ciudad</label>
              <input id="res-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="res-partner" className={ADMIN_FORM_LABEL_CLASS}>Compañero</label>
              <input id="res-partner" type="text" value={partner} onChange={(e) => setPartner(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="res-notes" className={ADMIN_FORM_LABEL_CLASS}>Notas del partido</label>
            <AutoGrowTextarea id="res-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Guardar resultado</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SPONSOR DETAIL & FORM
   ============================================================================ */

export const AthleteSponsorDetail: React.FC<{
  sponsor: AthleteSponsor;
  onToggleStatus: (id: string, next: SponsorStatus) => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ sponsor, onToggleStatus, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, sponsor.brand, onSyncHeader);

  return (
    <section data-athlete-page="sponsor_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2.5">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          {sponsor.category}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {sponsor.brand}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-[13.5px] font-medium text-[#64748B] dark:text-slate-300">
          <span
            className={`font-bold ${
              sponsor.status === 'active'
                ? 'text-[#3F6212] dark:text-[#B7F229]'
                : sponsor.status === 'negotiation'
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-[#64748B]'
            }`}
          >
            {sponsorStatusLabel(sponsor.status)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
            {formatRoleMoneyEs(sponsor.annualValue)} / año
          </span>
          <span aria-hidden="true">·</span>
          <span>Renovación {formatRoleDateShort(sponsor.renewalDate)}</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {sponsor.status !== 'active' && (
            <button
              type="button"
              onClick={() => onToggleStatus(sponsor.id, 'active')}
              className={ADMIN_BTN_PRIMARY}
            >
              <Check className="w-4 h-4" />
              <span>Marcar activo</span>
            </button>
          )}
          {sponsor.status === 'active' && (
            <button
              type="button"
              onClick={() => onToggleStatus(sponsor.id, 'negotiation')}
              className={ADMIN_BTN_SECONDARY}
            >
              Pasar a negociación
            </button>
          )}
        </div>
      </header>

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Compromisos acordados</div>
          <div className="text-[14px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
            {sponsor.deliverables}
          </div>
        </div>
        {sponsor.nextMilestone && (
          <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Próximo hito</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
              {sponsor.nextMilestone}
            </div>
          </div>
        )}
        <div className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Contacto de marca</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
              {sponsor.contactName}
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
              {sponsor.contactEmail}
            </div>
          </div>
          <Handshake className="w-4.5 h-4.5 text-[#64748B] shrink-0" />
        </div>
      </div>
    </section>
  );
};

export interface AthleteSponsorFormValues {
  brand: string;
  category: string;
  status: SponsorStatus;
  annualValue: number;
  renewalDate: string;
  contactName: string;
  contactEmail: string;
  deliverables: string;
  nextMilestone?: string;
}

export const AthleteSponsorForm: React.FC<{
  onSubmit: (values: AthleteSponsorFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Nuevo patrocinador', onSyncHeader);

  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<SponsorStatus>('negotiation');
  const [annualValue, setAnnualValue] = useState('15000');
  const [renewalDate, setRenewalDate] = useState(getRelativeIsoDate(180));
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [nextMilestone, setNextMilestone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand.trim()) {
      setError('Indica el nombre de la marca.');
      return;
    }
    setError(null);
    onSubmit({
      brand: brand.trim(),
      category: category.trim() || 'Patrocinio oficial',
      status,
      annualValue: Math.max(0, Number(annualValue) || 0),
      renewalDate,
      contactName: contactName.trim() || 'Dirección comercial',
      contactEmail: contactEmail.trim() || 'partners@marca.example',
      deliverables: deliverables.trim() || 'Activaciones y visibilidad en torneos oficiales.',
      nextMilestone: nextMilestone.trim() || undefined,
    });
  };

  return (
    <section data-athlete-page="sponsor_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Área comercial</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Nuevo patrocinador
        </h1>
      </header>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {error}
          </div>
        )}
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="asp-brand" className={ADMIN_FORM_LABEL_CLASS}>Marca</label>
              <input id="asp-brand" type="text" value={brand} onChange={(e) => setBrand(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="asp-cat" className={ADMIN_FORM_LABEL_CLASS}>Categoría</label>
              <input id="asp-cat" type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Equipamiento, nutrición…" className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="asp-status" className={ADMIN_FORM_LABEL_CLASS}>Estado</label>
              <select id="asp-status" value={status} onChange={(e) => setStatus(e.target.value as SponsorStatus)} className={ADMIN_INPUT_CLASS}>
                <option value="negotiation">En negociación</option>
                <option value="active">Activo</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="asp-val" className={ADMIN_FORM_LABEL_CLASS}>Valor anual (€)</label>
              <input id="asp-val" type="number" min="0" value={annualValue} onChange={(e) => setAnnualValue(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="asp-date" className={ADMIN_FORM_LABEL_CLASS}>Renovación</label>
              <input id="asp-date" type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="asp-cn" className={ADMIN_FORM_LABEL_CLASS}>Contacto</label>
              <input id="asp-cn" type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="asp-ce" className={ADMIN_FORM_LABEL_CLASS}>Correo</label>
              <input id="asp-ce" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asp-del" className={ADMIN_FORM_LABEL_CLASS}>Compromisos</label>
            <AutoGrowTextarea id="asp-del" rows={2} value={deliverables} onChange={(e) => setDeliverables(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asp-ms" className={ADMIN_FORM_LABEL_CLASS}>Próximo hito (opcional)</label>
            <input id="asp-ms" type="text" value={nextMilestone} onChange={(e) => setNextMilestone(e.target.value)} className={ADMIN_INPUT_CLASS} />
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Guardar acuerdo</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SUBPAGES: PERFIL, EQUIPO, WEB MARCA BLANCA
   ============================================================================ */

export const AthleteProfileSubPage: React.FC<{
  profile: AthleteProfile;
  onSave: (next: AthleteProfile) => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ profile, onSave, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Perfil deportivo', onSyncHeader);
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  return (
    <section data-athlete-page="profile" className="max-w-2xl mx-auto space-y-5">
      <header className="flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] font-extrabold flex items-center justify-center shrink-0">
          {getInitials(draft.name)}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
            Ranking FIP #{draft.fipRanking} · Premier #{draft.premierRanking}
          </p>
          <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
            Perfil deportivo
          </h1>
        </div>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(draft);
          setSaved(true);
          window.setTimeout(() => setSaved(false), 1800);
        }}
        className="space-y-4"
      >
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ap-name" className={ADMIN_FORM_LABEL_CLASS}>Nombre</label>
              <input id="ap-name" type="text" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ap-partner" className={ADMIN_FORM_LABEL_CLASS}>Compañero actual</label>
              <input id="ap-partner" type="text" value={draft.partnerName} onChange={(e) => setDraft({ ...draft, partnerName: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ap-fip" className={ADMIN_FORM_LABEL_CLASS}>Ranking FIP</label>
              <input id="ap-fip" type="number" min="1" value={draft.fipRanking} onChange={(e) => setDraft({ ...draft, fipRanking: Number(e.target.value) || 1 })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ap-pos" className={ADMIN_FORM_LABEL_CLASS}>Posición</label>
              <input id="ap-pos" type="text" value={draft.position} onChange={(e) => setDraft({ ...draft, position: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <label htmlFor="ap-racket" className={ADMIN_FORM_LABEL_CLASS}>Pala oficial</label>
              <input id="ap-racket" type="text" value={draft.racketModel} onChange={(e) => setDraft({ ...draft, racketModel: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ap-email" className={ADMIN_FORM_LABEL_CLASS}>Correo de gestión</label>
              <input id="ap-email" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ap-phone" className={ADMIN_FORM_LABEL_CLASS}>Teléfono</label>
              <input id="ap-phone" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ap-bio" className={ADMIN_FORM_LABEL_CLASS}>Biografía</label>
            <AutoGrowTextarea id="ap-bio" rows={3} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-xs font-bold text-[#3F6212] dark:text-[#B7F229] inline-flex items-center gap-1">
              <Check className="w-4 h-4" />
              Guardado
            </span>
          )}
          <button type="submit" className={ADMIN_BTN_PRIMARY}>Guardar perfil</button>
        </div>
      </form>
    </section>
  );
};

export const AthleteTeamSubPage: React.FC<{
  team: AthleteTeamMember[];
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ team, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Equipo técnico', onSyncHeader);

  return (
    <section data-athlete-page="team" className="max-w-3xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          {team.length} integrantes en el equipo
        </p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Equipo técnico
        </h1>
      </header>

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        {team.map((member) => (
          <div key={member.id} className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] text-xs font-extrabold flex items-center justify-center shrink-0">
                {getInitials(member.name)}
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                  {member.name}
                </div>
                <div className="text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                  {member.role} · {member.location}
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-0.5">
                  {member.focus}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pl-[52px] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200">
              <a href={`tel:${member.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 hover:opacity-80">
                <Phone className="w-3.5 h-3.5 text-[#64748B]" />
                <span className="tabular-nums">{member.phone}</span>
              </a>
              <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1.5 hover:opacity-80">
                <Mail className="w-3.5 h-3.5 text-[#64748B]" />
                <span className="truncate">{member.email}</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const AthleteWebSubPage: React.FC<{
  webConfig: AthleteWebConfig;
  profileName: string;
  onSave: (next: AthleteWebConfig) => void;
  onOpenPublicWeb: () => void;
  onSyncHeader: (next: AthleteHeaderSync) => void;
}> = ({ webConfig, profileName, onSave, onOpenPublicWeb, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Web marca blanca', onSyncHeader);
  const [draft, setDraft] = useState(webConfig);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(webConfig);
  }, [webConfig]);

  const url = `https://${draft.hostname}`;

  return (
    <section data-athlete-page="web" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Portfolio oficial</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Web marca blanca
        </h1>
      </header>

      <div className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-4">
        <div className="space-y-1">
          <div className="text-[11.5px] font-bold text-[#B7F229]">{draft.badgeText}</div>
          <div className="text-[19px] font-extrabold">{profileName}</div>
          <div className="text-xs text-slate-300 flex items-center gap-1.5 min-w-0">
            <Globe className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
            <span className="break-all">{url}</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenPublicWeb}
            className="w-full sm:w-auto min-h-[42px] px-4 rounded-full bg-[#B7F229] text-[#0B1A2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Abrir web pública</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
              } catch {
                // ignore
              }
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
            className="w-full sm:w-auto min-h-[42px] px-4 rounded-full bg-white/10 text-white border border-white/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
            <span>{copied ? 'Enlace copiado' : 'Copiar enlace'}</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(draft);
          setSaved(true);
          window.setTimeout(() => setSaved(false), 1800);
        }}
        className="space-y-4"
      >
        <div className={ADMIN_FORM_SECTION_CLASS}>
          <div className="space-y-1.5">
            <label htmlFor="aw-host" className={ADMIN_FORM_LABEL_CLASS}>Dominio</label>
            <input id="aw-host" type="text" value={draft.hostname} onChange={(e) => setDraft({ ...draft, hostname: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="aw-title" className={ADMIN_FORM_LABEL_CLASS}>Titular</label>
            <input id="aw-title" type="text" value={draft.heroTitle} onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="aw-sub" className={ADMIN_FORM_LABEL_CLASS}>Descripción</label>
            <AutoGrowTextarea id="aw-sub" rows={2} value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} />
          </div>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            {[
              { key: 'showRanking' as const, label: 'Mostrar ranking y palmarés' },
              { key: 'showCalendar' as const, label: 'Publicar próximos torneos' },
              { key: 'showSponsors' as const, label: 'Mostrar patrocinadores oficiales' },
            ].map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-3">
                <span className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white">{item.label}</span>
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
              Web guardada
            </span>
          )}
          <button type="submit" className={ADMIN_BTN_PRIMARY}>Guardar cambios</button>
        </div>
      </form>
    </section>
  );
};

export { Users, ChevronRight };
