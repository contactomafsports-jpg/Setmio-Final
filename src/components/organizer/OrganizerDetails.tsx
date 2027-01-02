import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Banknote,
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
  Plus,
  Radio,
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
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
} from '../admin/AdminUI';
import {
  competitionStatusLabel,
  computeCompetitionPrizePool,
  computeCompetitionStats,
  countCompetitionRegistrations,
  deriveCompetitionStatus,
  formatMatchScore,
  formatOrgDateShort,
  formatOrgMoneyEs,
  isRegistrationOpenByDate,
  orgSponsorStatusLabel,
  pluralizeOrg,
  registrationStatusLabel,
  type CompetitionDetailTab,
  type CompetitionPrizeItem,
  type CompetitionStatus,
  type OrgSponsorStatus,
  type OrganizerCompetition,
  type OrganizerMatchResultEntry,
  type OrganizerProfile,
  type OrganizerRegistration,
  type OrganizerRoute,
  type OrganizerSponsor,
  type OrganizerWebConfig,
  type RegistrationStatus,
} from './organizerData';
import {
  CompetitionBracketView,
  CompetitionInfoSummaryBlock,
  CompetitionScheduleView,
} from './OrganizerBracketsAndSchedule';

export interface OrganizerHeaderSync {
  stickyTitle: string;
  isTitleCollapsed: boolean;
}

function useCollapseHeader(
  titleRef: React.RefObject<HTMLElement | null>,
  stickyTitle: string,
  onSyncHeader: (next: OrganizerHeaderSync) => void
) {
  const ref = useRef(onSyncHeader);
  ref.current = onSyncHeader;
  useLayoutEffect(() => {
    const evaluate = () => {
      const el = titleRef.current;
      ref.current({
        stickyTitle,
        isTitleCollapsed: el ? el.getBoundingClientRect().bottom <= 56 : false,
      });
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

export const OrganizerNotFound: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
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
   COMPETITION DETAIL & FORM
   ============================================================================ */

export const OrganizerCompetitionDetail: React.FC<{
  competition: OrganizerCompetition;
  registrations: OrganizerRegistration[];
  matchResults: Record<string, OrganizerMatchResultEntry>;
  activeTab: CompetitionDetailTab;
  selectedCategory?: string;
  onTabChange: (tab: CompetitionDetailTab) => void;
  onSelectCategory?: (category: string) => void;
  onSaveMatchResult: (matchId: string, result: OrganizerMatchResultEntry) => void;
  onEdit: (id: string) => void;
  onChangeStatus: (id: string, next: CompetitionStatus) => void;
  onDelete: (id: string) => void;
  onNewRegistration: (compId: string) => void;
  onOpenRoute: (route: OrganizerRoute) => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({
  competition,
  registrations,
  matchResults,
  activeTab,
  selectedCategory,
  onTabChange,
  onSelectCategory,
  onSaveMatchResult,
  onEdit,
  onChangeStatus,
  onDelete,
  onNewRegistration,
  onOpenRoute,
  onSyncHeader,
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [regCategoryFilter, setRegCategoryFilter] = useState<string>('all');
  useCollapseHeader(titleRef, competition.name, onSyncHeader);

  const todayIso = getTodayIso();
  const effectiveStatus = deriveCompetitionStatus(competition, todayIso);
  const canRegister = isRegistrationOpenByDate(competition, registrations, todayIso);

  const compRegs = registrations.filter((r) => r.competitionId === competition.id);
  const activeCount = countCompetitionRegistrations(competition.id, registrations);
  const confirmedCount = compRegs.filter((r) => r.status === 'confirmed').length;
  const collected = compRegs
    .filter((r) => r.status !== 'withdrawn' && r.feePaid)
    .reduce((sum, r) => sum + r.amount, 0);
  const pct = competition.maxPairs > 0 ? Math.min(100, (activeCount / competition.maxPairs) * 100) : 0;

  const stats = React.useMemo(
    () => computeCompetitionStats(competition, registrations, matchResults, todayIso),
    [competition, registrations, matchResults, todayIso]
  );

  const liveMatches = stats.matches.filter((m) => m.status === 'live');
  const regCategories = Array.from(new Set(compRegs.map((r) => r.category)));
  const visibleRegs =
    regCategoryFilter === 'all'
      ? compRegs
      : compRegs.filter((r) => r.category === regCategoryFilter);

  const detailTabs: Array<{ id: CompetitionDetailTab; label: string; count?: number }> = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'inscritos', label: 'Inscritos', count: activeCount },
    { id: 'cuadros', label: 'Cuadros', count: stats.categoriesCount },
    { id: 'partidos', label: 'Partidos', count: stats.totalMatches },
  ];

  const statusTextColor =
    effectiveStatus === 'live'
      ? 'text-rose-600 dark:text-rose-400'
      : effectiveStatus === 'open'
      ? 'text-[#3F6212] dark:text-[#B7F229]'
      : effectiveStatus === 'finished' || effectiveStatus === 'closed'
      ? 'text-[#64748B] dark:text-slate-400'
      : 'text-[#6D28D9] dark:text-[#C4B5FD]';

  return (
    <section data-org-page="competition_detail" className="max-w-5xl mx-auto space-y-5">
      <header className="space-y-2.5">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
          {formatOrgDateShort(competition.startDate)} – {formatOrgDateShort(competition.endDate)} · {competition.city}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words"
        >
          {competition.name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#64748B] dark:text-slate-300">
          <span className={`font-bold inline-flex items-center gap-1 ${statusTextColor}`}>
            {effectiveStatus === 'live' && <Radio className="w-3.5 h-3.5 animate-pulse" />}
            {competitionStatusLabel(effectiveStatus)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {formatOrgMoneyEs(computeCompetitionPrizePool(competition))} premios
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatOrgMoneyEs(competition.entryFeePerPair)} / pareja</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          {canRegister && (
            <button
              type="button"
              onClick={() => onNewRegistration(competition.id)}
              className={ADMIN_BTN_PRIMARY}
            >
              <Plus className="w-4 h-4" />
              <span>Inscribir pareja</span>
            </button>
          )}
          <button type="button" onClick={() => onEdit(competition.id)} className={ADMIN_BTN_SECONDARY}>
            <Edit3 className="w-4 h-4" />
            <span>Editar prueba</span>
          </button>
          {effectiveStatus !== 'open' && effectiveStatus !== 'finished' && effectiveStatus !== 'live' && (
            <button
              type="button"
              onClick={() => onChangeStatus(competition.id, 'open')}
              className={ADMIN_BTN_SECONDARY}
            >
              Abrir inscripción
            </button>
          )}
        </div>
      </header>

      {/* Pestañas: Resumen | Inscritos | Cuadros | Partidos */}
      <div role="tablist" aria-label="Secciones de la competición" className={`${ADMIN_TABS_TRACK} w-full sm:w-auto overflow-x-auto`}>
        {detailTabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(t.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 cursor-pointer transition inline-flex items-center gap-1.5 ${
                isActive ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              <span>{t.label}</span>
              {typeof t.count === 'number' && (
                <span className="tabular-nums opacity-80">{t.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: RESUMEN */}
      {activeTab === 'resumen' && (
        <div className="space-y-5">
          {/* Cifras derivadas */}
          <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 divide-x divide-[#E5E7EB] dark:divide-[#1A314D]">
              <div className="pr-3 space-y-0.5">
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Parejas</div>
                <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {activeCount}/{competition.maxPairs}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  {confirmedCount} confirmadas
                </div>
              </div>
              <div className="px-3 space-y-0.5">
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Jugadores</div>
                <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stats.uniquePlayersCount}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeOrg(stats.categoriesCount, 'categoría', 'categorías')}
                </div>
              </div>
              <div className="pr-3 sm:px-3 space-y-0.5">
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Partidos</div>
                <div className="text-[20px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stats.playedMatches}/{stats.totalMatches}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  {stats.liveMatches > 0
                    ? `${stats.liveMatches} en directo`
                    : stats.pendingResultMatches > 0
                    ? `${stats.pendingResultMatches} pend. resultado`
                    : 'jugados'}
                </div>
              </div>
              <div className="pl-3 space-y-0.5">
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Recaudado</div>
                <div className="text-[20px] font-extrabold tabular-nums text-[#3F6212] dark:text-[#B7F229]">
                  {formatOrgMoneyEs(collected)}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-slate-400">cuotas pagadas</div>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-white/12 overflow-hidden">
              <div className="h-full rounded-full bg-[#B7F229]" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {/* En directo destacado */}
          {liveMatches.length > 0 && (
            <button
              type="button"
              onClick={() => onTabChange('partidos')}
              className="w-full text-left rounded-[24px] bg-[#0B1A2D] dark:bg-[#132A45] border border-rose-500/60 text-white p-4 sm:p-5 space-y-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-rose-400">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>{pluralizeOrg(liveMatches.length, 'partido en directo', 'partidos en directo')}</span>
                </span>
                <span className="font-bold text-[#B7F229] inline-flex items-center gap-1">
                  <span>Ver partidos</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
              <div className="text-sm font-bold leading-snug">
                {liveMatches[0].pairANames} <span className="text-slate-400 font-normal">vs</span> {liveMatches[0].pairBNames}
              </div>
              <div className="text-xs text-slate-300 tabular-nums">
                {liveMatches[0].category} · {liveMatches[0].courtName}
                {liveMatches[0].sets.length > 0 ? ` · ${formatMatchScore(liveMatches[0].sets)}` : ''}
              </div>
            </button>
          )}

          {/* Información general */}
          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
              <Calendar className="w-4.5 h-4.5 text-[#64748B] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Fechas</div>
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">
                  {formatOrgDateShort(competition.startDate)} – {formatOrgDateShort(competition.endDate)}
                </div>
                {(competition.registrationOpenDate || competition.registrationDeadline) && (
                  <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                    Inscripción:{' '}
                    {competition.registrationOpenDate ? formatOrgDateShort(competition.registrationOpenDate) : 'abierta'}
                    {' – '}
                    {competition.registrationDeadline ? formatOrgDateShort(competition.registrationDeadline) : formatOrgDateShort(competition.startDate)}
                  </div>
                )}
              </div>
            </div>
            <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
              <MapPin className="w-4.5 h-4.5 text-[#64748B] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Sede del evento</div>
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">{competition.venue}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">{competition.city}</div>
              </div>
            </div>
            <div className="px-4 py-3.5 sm:px-5 flex items-start gap-3">
              <Trophy className="w-4.5 h-4.5 text-[#64748B] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Formato y categorías</div>
                <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">{competition.category}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">{competition.format}</div>
              </div>
            </div>
          </div>

          {/* Juez árbitro, Premios, Reglamento y Welcome pack (mismo bloque que la web) */}
          <CompetitionInfoSummaryBlock competition={competition} variant="panel" />

          {competition.description && (
            <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-1.5`}>
              <h2 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">Descripción</h2>
              <p className="text-[14px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                {competition.description}
              </p>
            </div>
          )}

          {/* Eliminar */}
          <div className={`${ADMIN_CARD_CLASS} p-4 flex items-center justify-between gap-3`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              Gestión de la competición
            </span>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[40px] px-3 rounded-full text-xs font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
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
                  onClick={() => onDelete(competition.id)}
                  className="min-h-[38px] px-3.5 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
                >
                  Confirmar
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INSCRITOS */}
      {activeTab === 'inscritos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setRegCategoryFilter('all')}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  regCategoryFilter === 'all'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                Todas ({compRegs.length})
              </button>
              {regCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setRegCategoryFilter(cat)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    regCategoryFilter === cat
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
              {pluralizeOrg(stats.uniquePlayersCount, 'jugador', 'jugadores')} · {pluralizeOrg(visibleRegs.length, 'pareja', 'parejas')}
            </span>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {visibleRegs.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-[#64748B] dark:text-slate-400">
                Aún no hay parejas inscritas en esta categoría.
              </div>
            ) : (
              visibleRegs.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onOpenRoute({ view: 'registration_detail', id: reg.id })}
                  className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                      {reg.pairNames}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                      {reg.category} · {reg.city}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-right">
                    <div>
                      <div className="text-[13px] font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                        {reg.feePaid ? 'Pagada' : formatOrgMoneyEs(reg.amount)}
                      </div>
                      <div
                        className={`text-[11px] font-bold ${
                          reg.status === 'confirmed'
                            ? 'text-[#3F6212] dark:text-[#B7F229]'
                            : reg.status === 'pending'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {registrationStatusLabel(reg.status)}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CUADROS */}
      {activeTab === 'cuadros' && (
        <CompetitionBracketView
          brackets={stats.brackets}
          variant="panel"
          readOnly={false}
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
          onSaveResult={onSaveMatchResult}
        />
      )}

      {/* TAB 4: PARTIDOS */}
      {activeTab === 'partidos' && (
        <CompetitionScheduleView
          matches={stats.matches}
          variant="panel"
          readOnly={false}
          onSaveResult={onSaveMatchResult}
        />
      )}
    </section>
  );
};

export interface OrganizerCompetitionFormValues {
  name: string;
  category: string;
  city: string;
  venue: string;
  startDate: string;
  endDate: string;
  registrationOpenDate?: string;
  registrationDeadline?: string;
  maxPairs: number;
  entryFeePerPair: number;
  prizePool: number;
  prizeBreakdown?: CompetitionPrizeItem[];
  status: CompetitionStatus;
  format: string;
  description: string;
  refereeName?: string;
  refereeLicense?: string;
  rulesSummary?: string;
  welcomePack?: string[];
}

export const OrganizerCompetitionForm: React.FC<{
  mode: 'create' | 'edit';
  initialCompetition?: OrganizerCompetition;
  onSubmit: (values: OrganizerCompetitionFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ mode, initialCompetition, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pageTitle = mode === 'create' ? 'Nueva competición' : 'Editar competición';
  useCollapseHeader(titleRef, pageTitle, onSyncHeader);

  const [name, setName] = useState(initialCompetition?.name || '');
  const [category, setCategory] = useState(initialCompetition?.category || 'Masculino / Femenino / Mixto');
  const [city, setCity] = useState(initialCompetition?.city || 'Vigo');
  const [venue, setVenue] = useState(initialCompetition?.venue || '');
  const [startDate, setStartDate] = useState(initialCompetition?.startDate || getRelativeIsoDate(30));
  const [endDate, setEndDate] = useState(initialCompetition?.endDate || getRelativeIsoDate(33));
  const [registrationOpenDate, setRegistrationOpenDate] = useState(
    initialCompetition?.registrationOpenDate || getRelativeIsoDate(-1)
  );
  const [registrationDeadline, setRegistrationDeadline] = useState(
    initialCompetition?.registrationDeadline || getRelativeIsoDate(26)
  );
  const [maxPairs, setMaxPairs] = useState(String(initialCompetition?.maxPairs ?? 48));
  const [entryFeePerPair, setEntryFeePerPair] = useState(String(initialCompetition?.entryFeePerPair ?? 50));
  const [prizePool, setPrizePool] = useState(String(initialCompetition?.prizePool ?? 3000));
  const [prizeBreakdown, setPrizeBreakdown] = useState<Array<{ label: string; amount: string }>>(
    () =>
      (initialCompetition?.prizeBreakdown || []).map((item) => ({
        label: item.label,
        amount: String(item.amount),
      }))
  );
  const derivedPrizePool =
    prizeBreakdown.length > 0
      ? prizeBreakdown.reduce((sum, item) => sum + Math.max(0, Number(item.amount) || 0), 0)
      : Math.max(0, Number(prizePool) || 0);
  const [status, setStatus] = useState<CompetitionStatus>(initialCompetition?.status || 'open');
  const [format, setFormat] = useState(initialCompetition?.format || 'Eliminación directa + consolación');
  const [description, setDescription] = useState(initialCompetition?.description || '');
  const [refereeName, setRefereeName] = useState(initialCompetition?.refereeName || '');
  const [refereeLicense, setRefereeLicense] = useState(initialCompetition?.refereeLicense || '');
  const [rulesSummary, setRulesSummary] = useState(initialCompetition?.rulesSummary || '');
  const [welcomePackText, setWelcomePackText] = useState(
    (initialCompetition?.welcomePack || []).join('\n')
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !venue.trim()) {
      setError('Indica el nombre de la prueba y la sede.');
      return;
    }
    setError(null);
    const welcomePack = welcomePackText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const normalizedBreakdown: CompetitionPrizeItem[] | undefined =
      prizeBreakdown.length > 0
        ? prizeBreakdown.map((item) => ({
            label: item.label.trim() || 'Premio',
            amount: Math.max(0, Number(item.amount) || 0),
          }))
        : undefined;
    onSubmit({
      name: name.trim(),
      category: category.trim() || 'Absoluta',
      city: city.trim() || 'Vigo',
      venue: venue.trim(),
      startDate,
      endDate: endDate >= startDate ? endDate : startDate,
      registrationOpenDate: registrationOpenDate || undefined,
      registrationDeadline: registrationDeadline || undefined,
      maxPairs: Math.max(4, Number(maxPairs) || 32),
      entryFeePerPair: Math.max(0, Number(entryFeePerPair) || 0),
      prizePool: derivedPrizePool,
      prizeBreakdown: normalizedBreakdown,
      status,
      format: format.trim() || 'Cuadro eliminatorio',
      description: description.trim(),
      refereeName: refereeName.trim() || undefined,
      refereeLicense: refereeLicense.trim() || undefined,
      rulesSummary: rulesSummary.trim() || undefined,
      welcomePack: welcomePack.length > 0 ? welcomePack : undefined,
    });
  };

  return (
    <section data-org-page="competition_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Circuito oficial</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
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
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos de la prueba</h2>
          <div className="space-y-1.5">
            <label htmlFor="cmp-name" className={ADMIN_FORM_LABEL_CLASS}>Nombre oficial</label>
            <input id="cmp-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Open Costa da Morte" className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cmp-city" className={ADMIN_FORM_LABEL_CLASS}>Ciudad</label>
              <input id="cmp-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-venue" className={ADMIN_FORM_LABEL_CLASS}>Sede / recinto</label>
              <input id="cmp-venue" type="text" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Ej. Recinto Ferial" className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cmp-start" className={ADMIN_FORM_LABEL_CLASS}>Inicio</label>
              <input id="cmp-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-end" className={ADMIN_FORM_LABEL_CLASS}>Fin</label>
              <input id="cmp-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cmp-reg-open" className={ADMIN_FORM_LABEL_CLASS}>Apertura inscripción</label>
              <input id="cmp-reg-open" type="date" value={registrationOpenDate} onChange={(e) => setRegistrationOpenDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-reg-close" className={ADMIN_FORM_LABEL_CLASS}>Cierre inscripción</label>
              <input id="cmp-reg-close" type="date" value={registrationDeadline} onChange={(e) => setRegistrationDeadline(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cmp-max" className={ADMIN_FORM_LABEL_CLASS}>Máx. parejas</label>
              <input id="cmp-max" type="number" min="4" value={maxPairs} onChange={(e) => setMaxPairs(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-fee" className={ADMIN_FORM_LABEL_CLASS}>Cuota (€)</label>
              <input id="cmp-fee" type="number" min="0" value={entryFeePerPair} onChange={(e) => setEntryFeePerPair(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-prize" className={ADMIN_FORM_LABEL_CLASS}>Premios (€)</label>
              {prizeBreakdown.length > 0 ? (
                <div id="cmp-prize" className={`${ADMIN_INPUT_CLASS} flex items-center font-extrabold tabular-nums opacity-85`}>
                  {formatOrgMoneyEs(derivedPrizePool)}
                </div>
              ) : (
                <input id="cmp-prize" type="number" min="0" value={prizePool} onChange={(e) => setPrizePool(e.target.value)} className={ADMIN_INPUT_CLASS} />
              )}
            </div>
          </div>
          {prizeBreakdown.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                Desglose de premios (la suma determina la bolsa total)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {prizeBreakdown.map((item, idx) => (
                  <div key={`${item.label}-${idx}`} className="space-y-1">
                    <label htmlFor={`cmp-prize-${idx}`} className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 block truncate">
                      {item.label} (€)
                    </label>
                    <input
                      id={`cmp-prize-${idx}`}
                      type="number"
                      min="0"
                      value={item.amount}
                      onChange={(e) =>
                        setPrizeBreakdown((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, amount: e.target.value } : row))
                        )
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cmp-cat" className={ADMIN_FORM_LABEL_CLASS}>Categorías</label>
              <input id="cmp-cat" type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-status" className={ADMIN_FORM_LABEL_CLASS}>Estado</label>
              <select id="cmp-status" value={status} onChange={(e) => setStatus(e.target.value as CompetitionStatus)} className={ADMIN_INPUT_CLASS}>
                <option value="open">Inscripción abierta</option>
                <option value="upcoming">Próxima</option>
                <option value="live">En directo</option>
                <option value="closed">Inscripción cerrada</option>
                <option value="finished">Finalizada</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cmp-fmt" className={ADMIN_FORM_LABEL_CLASS}>Formato</label>
            <input id="cmp-fmt" type="text" value={format} onChange={(e) => setFormat(e.target.value)} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cmp-desc" className={ADMIN_FORM_LABEL_CLASS}>Descripción</label>
            <AutoGrowTextarea id="cmp-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>

        <div className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Arbitraje, reglamento y welcome pack</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cmp-ref" className={ADMIN_FORM_LABEL_CLASS}>Juez árbitro</label>
              <input id="cmp-ref" type="text" value={refereeName} onChange={(e) => setRefereeName(e.target.value)} placeholder="Ej. Beatriz Salgado Ríos" className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cmp-ref-lic" className={ADMIN_FORM_LABEL_CLASS}>Licencia</label>
              <input id="cmp-ref-lic" type="text" value={refereeLicense} onChange={(e) => setRefereeLicense(e.target.value)} placeholder="Ej. FGP-J-302" className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cmp-rules" className={ADMIN_FORM_LABEL_CLASS}>Reglamento</label>
            <AutoGrowTextarea id="cmp-rules" rows={2} value={rulesSummary} onChange={(e) => setRulesSummary(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cmp-pack" className={ADMIN_FORM_LABEL_CLASS}>Welcome pack (un elemento por línea)</label>
            <AutoGrowTextarea id="cmp-pack" rows={2} value={welcomePackText} onChange={(e) => setWelcomePackText(e.target.value)} placeholder="Camiseta técnica oficial&#10;Bote de bolas nuevas" />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>{mode === 'create' ? 'Crear competición' : 'Guardar cambios'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   REGISTRATION DETAIL & FORM
   ============================================================================ */

export const OrganizerRegistrationDetail: React.FC<{
  registration: OrganizerRegistration;
  competition?: OrganizerCompetition;
  onUpdateStatus: (id: string, status: RegistrationStatus) => void;
  onTogglePaid: (id: string) => void;
  onOpenRoute: (route: OrganizerRoute) => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ registration, competition, onUpdateStatus, onTogglePaid, onOpenRoute, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, registration.pairNames, onSyncHeader);

  return (
    <section data-org-page="registration_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2.5">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          {registration.category} · {registration.city}
        </div>
        <h1
          ref={titleRef}
          className="text-[26px] sm:text-[30px] leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight"
        >
          {registration.pairNames}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-[13px] font-medium text-[#64748B] dark:text-slate-300">
          <span
            className={`font-bold ${
              registration.status === 'confirmed'
                ? 'text-[#3F6212] dark:text-[#B7F229]'
                : registration.status === 'pending'
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {registrationStatusLabel(registration.status)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
            {formatOrgMoneyEs(registration.amount)} ({registration.feePaid ? 'Pagada' : 'Pendiente'})
          </span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {registration.status !== 'confirmed' && (
            <button
              type="button"
              onClick={() => onUpdateStatus(registration.id, 'confirmed')}
              className={ADMIN_BTN_PRIMARY}
            >
              <Check className="w-4 h-4" />
              <span>Confirmar pareja</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onTogglePaid(registration.id)}
            className={ADMIN_BTN_SECONDARY}
          >
            <Banknote className="w-4 h-4" />
            <span>{registration.feePaid ? 'Marcar pendiente de pago' : 'Marcar cuota pagada'}</span>
          </button>
          {registration.status !== 'withdrawn' && (
            <button
              type="button"
              onClick={() => onUpdateStatus(registration.id, 'withdrawn')}
              className="min-h-[44px] px-3.5 rounded-full text-xs font-bold text-rose-600 dark:text-rose-400 cursor-pointer"
            >
              Dar de baja
            </button>
          )}
        </div>
      </header>

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        {competition && (
          <button
            type="button"
            onClick={() => onOpenRoute({ view: 'competition_detail', id: competition.id })}
            className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Competición</div>
              <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
                {competition.name}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {formatOrgDateShort(competition.startDate)} · {competition.city}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>
        )}
        <div className="px-4 py-3.5 sm:px-5 flex items-center gap-3">
          <Phone className="w-4 h-4 text-[#64748B] shrink-0" />
          <div>
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Teléfono</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white tabular-nums">
              {registration.contactPhone}
            </div>
          </div>
        </div>
        <div className="px-4 py-3.5 sm:px-5 flex items-center gap-3">
          <Mail className="w-4 h-4 text-[#64748B] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Correo</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white truncate">
              {registration.contactEmail}
            </div>
          </div>
        </div>
        {registration.notes && (
          <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Notas</div>
            <div className="text-[14px] text-[#0B1A2D] dark:text-slate-200">{registration.notes}</div>
          </div>
        )}
      </div>
    </section>
  );
};

export interface OrganizerRegistrationFormValues {
  competitionId: string;
  pairNames: string;
  category: string;
  city: string;
  contactPhone: string;
  contactEmail: string;
  feePaid: boolean;
  amount: number;
  status: RegistrationStatus;
  notes?: string;
}

export const OrganizerRegistrationForm: React.FC<{
  competitions: OrganizerCompetition[];
  presetCompetitionId?: string;
  onSubmit: (values: OrganizerRegistrationFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ competitions, presetCompetitionId, onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Nueva inscripción', onSyncHeader);

  const initialComp =
    competitions.find((c) => c.id === presetCompetitionId) ||
    competitions.find((c) => c.status === 'open') ||
    competitions[0];

  const [competitionId, setCompetitionId] = useState(initialComp?.id || '');
  const [pairNames, setPairNames] = useState('');
  const [category, setCategory] = useState('1ª Masculina');
  const [city, setCity] = useState(initialComp?.city || 'Pontevedra');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [feePaid, setFeePaid] = useState(true);
  const [amount, setAmount] = useState(String(initialComp?.entryFeePerPair ?? 50));
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitionId || !pairNames.trim()) {
      setError('Selecciona una competición e indica los nombres de la pareja.');
      return;
    }
    setError(null);
    onSubmit({
      competitionId,
      pairNames: pairNames.trim(),
      category: category.trim() || 'Absoluta',
      city: city.trim() || 'Galicia',
      contactPhone: contactPhone.trim() || '+34 600 00 00 00',
      contactEmail: contactEmail.trim() || 'pareja@mail.es',
      feePaid,
      amount: Math.max(0, Number(amount) || 0),
      status: feePaid ? 'confirmed' : 'pending',
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section data-org-page="registration_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Inscripciones</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Nueva inscripción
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
            <label htmlFor="reg-cmp" className={ADMIN_FORM_LABEL_CLASS}>Competición</label>
            <select
              id="reg-cmp"
              value={competitionId}
              onChange={(e) => {
                setCompetitionId(e.target.value);
                const c = competitions.find((item) => item.id === e.target.value);
                if (c) {
                  setAmount(String(c.entryFeePerPair));
                  setCity(c.city);
                }
              }}
              className={ADMIN_INPUT_CLASS}
            >
              {competitions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="reg-pair" className={ADMIN_FORM_LABEL_CLASS}>Nombres de la pareja</label>
            <input id="reg-pair" type="text" value={pairNames} onChange={(e) => setPairNames(e.target.value)} placeholder="Ej. Javier Soto / Marcos Paz" className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="reg-cat" className={ADMIN_FORM_LABEL_CLASS}>Categoría</label>
              <input id="reg-cat" type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-city" className={ADMIN_FORM_LABEL_CLASS}>Procedencia</label>
              <input id="reg-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="reg-phone" className={ADMIN_FORM_LABEL_CLASS}>Teléfono</label>
              <input id="reg-phone" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className={ADMIN_FORM_LABEL_CLASS}>Correo</label>
              <input id="reg-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="reg-amount" className={ADMIN_FORM_LABEL_CLASS}>Cuota (€)</label>
              <input id="reg-amount" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-paid" className={ADMIN_FORM_LABEL_CLASS}>Estado de pago</label>
              <select id="reg-paid" value={feePaid ? 'paid' : 'pending'} onChange={(e) => setFeePaid(e.target.value === 'paid')} className={ADMIN_INPUT_CLASS}>
                <option value="paid">Pagada (confirmar)</option>
                <option value="pending">Pendiente de pago</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="reg-notes" className={ADMIN_FORM_LABEL_CLASS}>Notas</label>
            <AutoGrowTextarea id="reg-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Registrar pareja</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SPONSOR DETAIL & FORM
   ============================================================================ */

export const OrganizerSponsorDetail: React.FC<{
  sponsor: OrganizerSponsor;
  onChangeStatus: (id: string, next: OrgSponsorStatus) => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ sponsor, onChangeStatus, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, sponsor.brand, onSyncHeader);

  return (
    <section data-org-page="sponsor_detail" className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2.5">
        <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          Patrocinador {sponsor.tier} · {sponsor.category}
        </div>
        <h1 ref={titleRef} className="text-[26px] sm:text-[30px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          {sponsor.brand}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-[13.5px] font-medium text-[#64748B] dark:text-slate-300">
          <span className={sponsor.status === 'active' ? 'font-bold text-[#3F6212] dark:text-[#B7F229]' : 'font-bold text-amber-700 dark:text-amber-300'}>
            {orgSponsorStatusLabel(sponsor.status)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
            {formatOrgMoneyEs(sponsor.contribution)}
          </span>
          <span aria-hidden="true">·</span>
          <span>Renovación {formatOrgDateShort(sponsor.renewalDate)}</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {sponsor.status !== 'active' && (
            <button type="button" onClick={() => onChangeStatus(sponsor.id, 'active')} className={ADMIN_BTN_PRIMARY}>
              <Check className="w-4 h-4" />
              <span>Activar acuerdo</span>
            </button>
          )}
          {sponsor.status === 'active' && (
            <button type="button" onClick={() => onChangeStatus(sponsor.id, 'negotiation')} className={ADMIN_BTN_SECONDARY}>
              Pasar a negociación
            </button>
          )}
        </div>
      </header>

      <div className={ADMIN_DIVIDER_LIST_CLASS}>
        <div className="px-4 py-3.5 sm:px-5 space-y-0.5">
          <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Contraprestaciones</div>
          <div className="text-[14px] text-[#0B1A2D] dark:text-slate-200 leading-relaxed">{sponsor.benefits}</div>
        </div>
        <div className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Contacto</div>
            <div className="text-[14.5px] font-bold text-[#0B1A2D] dark:text-white">{sponsor.contactName}</div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">{sponsor.contactEmail}</div>
          </div>
          <Handshake className="w-4.5 h-4.5 text-[#64748B] shrink-0" />
        </div>
      </div>
    </section>
  );
};

export interface OrganizerSponsorFormValues {
  brand: string;
  tier: 'Principal' | 'Oro' | 'Oficial';
  category: string;
  status: OrgSponsorStatus;
  contribution: number;
  renewalDate: string;
  contactName: string;
  contactEmail: string;
  benefits: string;
}

export const OrganizerSponsorForm: React.FC<{
  onSubmit: (values: OrganizerSponsorFormValues) => void;
  onCancel: () => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ onSubmit, onCancel, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Nuevo patrocinador', onSyncHeader);

  const [brand, setBrand] = useState('');
  const [tier, setTier] = useState<'Principal' | 'Oro' | 'Oficial'>('Oficial');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<OrgSponsorStatus>('negotiation');
  const [contribution, setContribution] = useState('5000');
  const [renewalDate, setRenewalDate] = useState(getRelativeIsoDate(180));
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [benefits, setBenefits] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand.trim()) {
      setError('Indica el nombre de la marca patrocinadora.');
      return;
    }
    setError(null);
    onSubmit({
      brand: brand.trim(),
      tier,
      category: category.trim() || 'Patrocinador oficial',
      status,
      contribution: Math.max(0, Number(contribution) || 0),
      renewalDate,
      contactName: contactName.trim() || 'Responsable de marca',
      contactEmail: contactEmail.trim() || 'patrocinios@marca.example',
      benefits: benefits.trim() || 'Presencia en cartelería, cuadros y redes del circuito.',
    });
  };

  return (
    <section data-org-page="sponsor_form" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Patrocinadores del circuito</p>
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
              <label htmlFor="osp-brand" className={ADMIN_FORM_LABEL_CLASS}>Marca</label>
              <input id="osp-brand" type="text" value={brand} onChange={(e) => setBrand(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="osp-tier" className={ADMIN_FORM_LABEL_CLASS}>Nivel</label>
              <select id="osp-tier" value={tier} onChange={(e) => setTier(e.target.value as 'Principal' | 'Oro' | 'Oficial')} className={ADMIN_INPUT_CLASS}>
                <option value="Principal">Principal</option>
                <option value="Oro">Oro</option>
                <option value="Oficial">Oficial</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="osp-cat" className={ADMIN_FORM_LABEL_CLASS}>Sector</label>
              <input id="osp-cat" type="text" value={category} onChange={(e) => setCategory(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="osp-val" className={ADMIN_FORM_LABEL_CLASS}>Aportación (€)</label>
              <input id="osp-val" type="number" min="0" value={contribution} onChange={(e) => setContribution(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="osp-status" className={ADMIN_FORM_LABEL_CLASS}>Estado</label>
              <select id="osp-status" value={status} onChange={(e) => setStatus(e.target.value as OrgSponsorStatus)} className={ADMIN_INPUT_CLASS}>
                <option value="negotiation">En negociación</option>
                <option value="active">Activo</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="osp-cn" className={ADMIN_FORM_LABEL_CLASS}>Contacto</label>
              <input id="osp-cn" type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="osp-ce" className={ADMIN_FORM_LABEL_CLASS}>Correo</label>
              <input id="osp-ce" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="osp-date" className={ADMIN_FORM_LABEL_CLASS}>Renovación</label>
            <input id="osp-date" type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="osp-ben" className={ADMIN_FORM_LABEL_CLASS}>Contraprestaciones</label>
            <AutoGrowTextarea id="osp-ben" rows={2} value={benefits} onChange={(e) => setBenefits(e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Cancelar</button>
          <button type="submit" className={ADMIN_BTN_PRIMARY}>
            <Check className="w-4 h-4" />
            <span>Guardar patrocinador</span>
          </button>
        </div>
      </form>
    </section>
  );
};

/* ============================================================================
   SUBPAGES: PERFIL DEL CIRCUITO & WEB MARCA BLANCA
   ============================================================================ */

export const OrganizerProfileSubPage: React.FC<{
  profile: OrganizerProfile;
  onSave: (next: OrganizerProfile) => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ profile, onSave, onSyncHeader }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useCollapseHeader(titleRef, 'Perfil del circuito', onSyncHeader);
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  return (
    <section data-org-page="profile" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Identidad del organizador</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Perfil del circuito
        </h1>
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
              <label htmlFor="op-name" className={ADMIN_FORM_LABEL_CLASS}>Nombre oficial</label>
              <input id="op-name" type="text" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="op-dir" className={ADMIN_FORM_LABEL_CLASS}>Dirección / responsable</label>
              <input id="op-dir" type="text" value={draft.directorName} onChange={(e) => setDraft({ ...draft, directorName: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="op-email" className={ADMIN_FORM_LABEL_CLASS}>Correo</label>
              <input id="op-email" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="op-phone" className={ADMIN_FORM_LABEL_CLASS}>Teléfono</label>
              <input id="op-phone" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="op-region" className={ADMIN_FORM_LABEL_CLASS}>Ámbito geográfico</label>
            <input id="op-region" type="text" value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="op-desc" className={ADMIN_FORM_LABEL_CLASS}>Descripción</label>
            <AutoGrowTextarea id="op-desc" rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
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

export const OrganizerWebSubPage: React.FC<{
  webConfig: OrganizerWebConfig;
  orgName: string;
  onSave: (next: OrganizerWebConfig) => void;
  onOpenPublicWeb: () => void;
  onSyncHeader: (next: OrganizerHeaderSync) => void;
}> = ({ webConfig, orgName, onSave, onOpenPublicWeb, onSyncHeader }) => {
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
    <section data-org-page="web" className="max-w-2xl mx-auto space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Portal público del circuito</p>
        <h1 ref={titleRef} className="text-[26px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
          Web marca blanca
        </h1>
      </header>

      <div className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] text-white p-5 space-y-4">
        <div className="space-y-1">
          <div className="text-[11.5px] font-bold text-[#B7F229]">{draft.badgeText}</div>
          <div className="text-[19px] font-extrabold">{orgName}</div>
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
            <label htmlFor="ow-host" className={ADMIN_FORM_LABEL_CLASS}>Dominio propio</label>
            <input id="ow-host" type="text" value={draft.hostname} onChange={(e) => setDraft({ ...draft, hostname: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ow-title" className={ADMIN_FORM_LABEL_CLASS}>Titular</label>
            <input id="ow-title" type="text" value={draft.heroTitle} onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })} className={ADMIN_INPUT_CLASS} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ow-sub" className={ADMIN_FORM_LABEL_CLASS}>Descripción</label>
            <AutoGrowTextarea id="ow-sub" rows={2} value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} />
          </div>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            {[
              { key: 'showPrizePool' as const, label: 'Mostrar bolsa de premios' },
              { key: 'showRegistrationsOpen' as const, label: 'Destacar pruebas con inscripción abierta' },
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

export { Users };
