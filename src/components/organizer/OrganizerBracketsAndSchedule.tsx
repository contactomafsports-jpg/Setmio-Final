import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Clock,
  FileText,
  Gift,
  MapPin,
  Radio,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import {
  computeCompetitionPrizePool,
  formatMatchScore,
  formatOrgDateShort,
  formatOrgMoneyEs,
  matchStatusLabel,
  pluralizeOrg,
  slugifyCategoryKey,
  validateCompetitionScheduleOverlaps,
  type OrganizerBracketCategory,
  type OrganizerCompetition,
  type OrganizerMatch,
  type OrganizerMatchResultEntry,
  type OrganizerMatchSet,
  type OrganizerRankingEntry,
} from './organizerData';

type UiVariant = 'panel' | 'public';

function surfaceClass(variant: UiVariant) {
  return variant === 'public'
    ? 'rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D]'
    : 'rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]';
}

function activeChipClass(variant: UiVariant) {
  return variant === 'public'
    ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
    : 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]';
}

function inactiveChipClass() {
  return 'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]';
}

function emphasisTextClass(variant: UiVariant) {
  return variant === 'public'
    ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
    : 'text-[#3F6212] dark:text-[#B7F229]';
}

/* ============================================================================
   SHARED INFO SUMMARY: JUEZ ÁRBITRO, REGLAMENTO, PREMIOS & WELCOME PACK
   ============================================================================ */

export const CompetitionInfoSummaryBlock: React.FC<{
  competition: OrganizerCompetition;
  variant?: UiVariant;
}> = ({ competition, variant = 'panel' }) => {
  const prizeBreakdown = competition.prizeBreakdown || [];
  const welcomePack = competition.welcomePack || [];
  const courts = competition.courts || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Juez árbitro y pistas */}
      <div className={`${surfaceClass(variant)} p-4 sm:p-5 space-y-3`}>
        <div className="flex items-center gap-2">
          <ShieldCheck className={`w-4.5 h-4.5 shrink-0 ${emphasisTextClass(variant)}`} />
          <h3 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">
            Juez árbitro y sede
          </h3>
        </div>
        <div className="space-y-1 text-sm">
          <div className="font-bold text-[#0B1A2D] dark:text-white">
            {competition.refereeName || 'Manuel Pardo Vázquez'}
          </div>
          <div className="text-xs text-[#64748B] dark:text-slate-400">
            Licencia {competition.refereeLicense || 'FGP-J-418'}
            {competition.refereePhone ? ` · ${competition.refereePhone}` : ''}
          </div>
        </div>
        {courts.length > 0 && (
          <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
            <div className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
              Pistas asignadas ({courts.length})
            </div>
            <div className="text-xs font-medium text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
              {courts.join(' · ')}
            </div>
          </div>
        )}
      </div>

      {/* Premios */}
      <div className={`${surfaceClass(variant)} p-4 sm:p-5 space-y-3`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className={`w-4.5 h-4.5 shrink-0 ${emphasisTextClass(variant)}`} />
            <h3 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">
              Premios
            </h3>
          </div>
          <span className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
            {formatOrgMoneyEs(computeCompetitionPrizePool(competition))}
          </span>
        </div>
        {prizeBreakdown.length > 0 ? (
          <dl className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-sm">
            {prizeBreakdown.map((item, idx) => (
              <div key={`${item.label}-${idx}`} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <dt className="text-[#64748B] dark:text-slate-300">{item.label}</dt>
                <dd className="font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                  {formatOrgMoneyEs(item.amount)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Reparto oficial según reglamento del circuito.
          </p>
        )}
      </div>

      {/* Reglamento */}
      <div className={`${surfaceClass(variant)} p-4 sm:p-5 space-y-2.5`}>
        <div className="flex items-center gap-2">
          <FileText className={`w-4.5 h-4.5 shrink-0 ${emphasisTextClass(variant)}`} />
          <h3 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">
            Reglamento
          </h3>
        </div>
        <p className="text-[13.5px] text-[#64748B] dark:text-slate-300 leading-relaxed">
          {competition.rulesSummary ||
            'Reglamento oficial FGP/FEP: partidos al mejor de 3 sets con tie-break a 7 en 6-6.'}
        </p>
      </div>

      {/* Welcome pack */}
      <div className={`${surfaceClass(variant)} p-4 sm:p-5 space-y-2.5`}>
        <div className="flex items-center gap-2">
          <Gift className={`w-4.5 h-4.5 shrink-0 ${emphasisTextClass(variant)}`} />
          <h3 className="text-[15.5px] font-bold text-[#0B1A2D] dark:text-white">
            Welcome pack
          </h3>
        </div>
        {welcomePack.length > 0 ? (
          <ul className="space-y-1.5 text-[13.5px] text-[#64748B] dark:text-slate-300">
            {welcomePack.map((item, idx) => (
              <li key={`${item}-${idx}`} className="flex items-start gap-2">
                <Check className={`w-4 h-4 shrink-0 mt-0.5 ${emphasisTextClass(variant)}`} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Confirmación de welcome pack en la apertura de inscripciones.
          </p>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   MATCH RESULT EDITOR MODAL (PANEL ONLY)
   ============================================================================ */

const MatchResultModal: React.FC<{
  match: OrganizerMatch;
  onSave: (matchId: string, result: OrganizerMatchResultEntry) => void;
  onClose: () => void;
}> = ({ match, onSave, onClose }) => {
  const initialSets: OrganizerMatchSet[] =
    match.sets.length > 0
      ? [...match.sets, ...(match.sets.length < 3 ? [{ a: 0, b: 0 }] : [])].slice(0, 3)
      : [
          { a: 6, b: 4 },
          { a: 6, b: 3 },
          { a: 0, b: 0 },
        ];

  const [sets, setSets] = useState<Array<{ a: string; b: string }>>(
    initialSets.map((s) => ({
      a: s.a === 0 && s.b === 0 ? '' : String(s.a),
      b: s.a === 0 && s.b === 0 ? '' : String(s.b),
    }))
  );
  const canToggleLive = match.status === 'live';
  const [isLive, setIsLive] = useState(canToggleLive);
  const [winnerChoice, setWinnerChoice] = useState<'auto' | 'A' | 'B'>(
    match.winnerPairId === match.pairAId
      ? 'A'
      : match.winnerPairId === match.pairBId
      ? 'B'
      : 'auto'
  );
  const [error, setError] = useState<string | null>(null);

  const handleSetChange = (idx: number, side: 'a' | 'b', val: string) => {
    const clean = val.replace(/[^0-9]/g, '').slice(0, 2);
    setSets((prev) => prev.map((row, i) => (i === idx ? { ...row, [side]: clean } : row)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSets: OrganizerMatchSet[] = [];
    for (const row of sets) {
      if (row.a === '' && row.b === '') continue;
      if (row.a === '' || row.b === '') {
        setError('Completa ambos marcadores en cada set introducido.');
        return;
      }
      parsedSets.push({ a: Number(row.a), b: Number(row.b) });
    }

    let winnerPairId: string | null = null;
    if (!isLive && parsedSets.length > 0) {
      if (winnerChoice === 'A') winnerPairId = match.pairAId;
      else if (winnerChoice === 'B') winnerPairId = match.pairBId;
      else {
        let wonA = 0;
        let wonB = 0;
        for (const s of parsedSets) {
          if (s.a > s.b) wonA += 1;
          else if (s.b > s.a) wonB += 1;
        }
        if (wonA > wonB) winnerPairId = match.pairAId;
        else if (wonB > wonA) winnerPairId = match.pairBId;
        else {
          setError('No hay ganador claro por sets. Selecciona la pareja ganadora o marca el partido en directo.');
          return;
        }
      }
    }

    setError(null);
    onSave(match.id, {
      sets: parsedSets,
      winnerPairId,
      isLive: canToggleLive && isLive && !winnerPairId,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1A2D]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-result-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 sm:p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
              {match.category} · {match.roundName}
            </p>
            <h3
              id="match-result-title"
              className="text-lg font-extrabold text-[#0B1A2D] dark:text-white"
            >
              Registrar resultado
            </h3>
            <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              {match.courtName} · {formatOrgDateShort(match.date)} · {match.startTime}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] inline-flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold"
          >
            {error}
          </div>
        )}

        <div className="space-y-3">
          <div className="grid grid-cols-[1fr_repeat(3,56px)] gap-2 items-center text-[11px] font-bold text-[#64748B] dark:text-slate-400">
            <span>Pareja</span>
            <span className="text-center">Set 1</span>
            <span className="text-center">Set 2</span>
            <span className="text-center">Set 3</span>
          </div>

          <div className="grid grid-cols-[1fr_repeat(3,56px)] gap-2 items-center">
            <div className="text-xs font-bold text-[#0B1A2D] dark:text-white leading-snug pr-1">
              {match.seedA ? `CS ${match.seedA} · ` : ''}
              {match.pairANames}
            </div>
            {sets.map((s, idx) => (
              <input
                key={`a-${idx}`}
                type="text"
                inputMode="numeric"
                value={s.a}
                onChange={(e) => handleSetChange(idx, 'a', e.target.value)}
                placeholder="-"
                aria-label={`${match.pairANames} set ${idx + 1}`}
                className="min-h-[42px] w-full text-center rounded-xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
              />
            ))}
          </div>

          <div className="grid grid-cols-[1fr_repeat(3,56px)] gap-2 items-center">
            <div className="text-xs font-bold text-[#0B1A2D] dark:text-white leading-snug pr-1">
              {match.seedB ? `CS ${match.seedB} · ` : ''}
              {match.pairBNames}
            </div>
            {sets.map((s, idx) => (
              <input
                key={`b-${idx}`}
                type="text"
                inputMode="numeric"
                value={s.b}
                onChange={(e) => handleSetChange(idx, 'b', e.target.value)}
                placeholder="-"
                aria-label={`${match.pairBNames} set ${idx + 1}`}
                className="min-h-[42px] w-full text-center rounded-xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white"
              />
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          {canToggleLive && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                Estado: En directo
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isLive}
                onClick={() => setIsLive((prev) => !prev)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  isLive ? 'bg-rose-500' : 'bg-[#E5E7EB] dark:bg-[#1A314D]'
                }`}
              >
                <span
                  className={`block w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${
                    isLive ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          {(!canToggleLive || !isLive) && (
            <div className="space-y-1.5">
              <label htmlFor="match-winner" className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Ganador (avanza automáticamente en el cuadro)
              </label>
              <select
                id="match-winner"
                value={winnerChoice}
                onChange={(e) => setWinnerChoice(e.target.value as 'auto' | 'A' | 'B')}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-xs font-bold text-[#0B1A2D] dark:text-white"
              >
                <option value="auto">Calcular según sets</option>
                <option value="A">{match.pairANames}</option>
                <option value="B">{match.pairBNames}</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#64748B] dark:text-slate-300 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-full bg-[#B7F229] text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Guardar resultado</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* ============================================================================
   BRACKET VIEW (MOBILE-FIRST SCROLLABLE ROUNDS — NO TINY TABLE)
   ============================================================================ */

export const CompetitionBracketView: React.FC<{
  brackets: OrganizerBracketCategory[];
  variant?: UiVariant;
  readOnly?: boolean;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  onSaveResult?: (matchId: string, result: OrganizerMatchResultEntry) => void;
}> = ({
  brackets,
  variant = 'panel',
  readOnly = false,
  selectedCategory: controlledCategory,
  onSelectCategory,
  onSaveResult,
}) => {
  const [internalCategory, setInternalCategory] = useState<string>(brackets[0]?.category || '');
  const [editingMatch, setEditingMatch] = useState<OrganizerMatch | null>(null);

  const rawSelection = controlledCategory !== undefined ? controlledCategory : internalCategory;
  const activeBracket = useMemo(() => {
    if (!rawSelection) return brackets[0];
    const targetSlug = slugifyCategoryKey(rawSelection);
    return (
      brackets.find(
        (b) => b.category === rawSelection || slugifyCategoryKey(b.category) === targetSlug
      ) || brackets[0]
    );
  }, [brackets, rawSelection]);

  const handleSelectCategory = (category: string) => {
    if (onSelectCategory) onSelectCategory(category);
    if (controlledCategory === undefined) setInternalCategory(category);
  };

  if (!activeBracket) {
    return (
      <div className={`${surfaceClass(variant)} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
        Aún no hay parejas inscritas para generar cuadros en esta competición.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Selector de categoría */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {brackets.map((br) => {
          const isActive = br.category === activeBracket.category;
          return (
            <button
              key={br.category}
              type="button"
              onClick={() => handleSelectCategory(br.category)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                isActive ? activeChipClass(variant) : inactiveChipClass()
              }`}
            >
              {br.category} ({br.pairCount})
            </button>
          );
        })}
      </div>

      {/* Resumen de cuadro y campeón si ya existe */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
        <span>
          Cuadro de {activeBracket.totalSlots} plazas ·{' '}
          {pluralizeOrg(activeBracket.pairCount, 'pareja inscrita', 'parejas inscritas')} · Desliza para ver las rondas
        </span>
        {activeBracket.championPairNames && (
          <span className={`font-bold inline-flex items-center gap-1.5 ${emphasisTextClass(variant)}`}>
            <Award className="w-4 h-4 shrink-0" />
            <span>Campeones: {activeBracket.championPairNames}</span>
          </span>
        )}
      </div>

      {/* Rondas deslizables horizontalmente en móvil */}
      <div className="overflow-x-auto -mx-3.5 px-3.5 sm:mx-0 sm:px-0 pb-2 snap-x snap-mandatory">
        <div className="flex items-stretch gap-4 min-w-max">
          {activeBracket.rounds.map((round) => (
            <div
              key={round.roundIndex}
              className="w-[82vw] max-w-[310px] sm:w-[290px] shrink-0 snap-start space-y-3 flex flex-col"
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {round.name}
                </h3>
                <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {pluralizeOrg(
                    round.matches.filter((m) => !m.isBye).length,
                    'partido',
                    'partidos'
                  )}
                </span>
              </div>

              <div className="flex-1 flex flex-col justify-around gap-3">
                {round.matches.map((match) => {
                  const aWon = Boolean(match.winnerPairId && match.winnerPairId === match.pairAId);
                  const bWon = Boolean(match.winnerPairId && match.winnerPairId === match.pairBId);
                  const canEdit =
                    !readOnly &&
                    !match.isBye &&
                    Boolean(match.pairAId && match.pairBId) &&
                    Boolean(onSaveResult) &&
                    (match.status === 'live' || match.status === 'pending_result');

                  return (
                    <div
                      key={match.id}
                      className={`${surfaceClass(variant)} p-3.5 space-y-2.5 ${
                        match.status === 'live'
                          ? 'ring-2 ring-rose-500/80 dark:ring-rose-400/80'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#64748B] dark:text-slate-400 font-semibold tabular-nums truncate">
                          {match.isBye
                            ? 'Exento (BYE)'
                            : `${formatOrgDateShort(match.date)} · ${match.startTime} · ${match.courtName}`}
                        </span>
                        {match.status === 'live' ? (
                          <span className="inline-flex items-center gap-1 font-extrabold text-rose-600 dark:text-rose-400 shrink-0">
                            <Radio className="w-3 h-3 animate-pulse" />
                            <span>En directo</span>
                          </span>
                        ) : (
                          <span
                            className={`font-bold shrink-0 ${
                              match.status === 'finished'
                                ? emphasisTextClass(variant)
                                : match.status === 'pending_result'
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {match.isBye ? 'Avanza' : matchStatusLabel(match.status)}
                          </span>
                        )}
                      </div>

                      <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                        {/* Pareja A */}
                        <div className="py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0 flex items-center gap-1.5">
                            {match.seedA && (
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0 tabular-nums">
                                CS {match.seedA}
                              </span>
                            )}
                            <span
                              className={`text-[13px] leading-snug break-words ${
                                aWon
                                  ? 'font-extrabold text-[#0B1A2D] dark:text-white'
                                  : match.pairAId
                                  ? 'font-semibold text-[#0B1A2D]/85 dark:text-slate-200'
                                  : 'font-medium italic text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {match.pairANames}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                            {match.sets.map((s, idx) => (
                              <span
                                key={`sa-${idx}`}
                                className={`w-5 text-center text-[13px] ${
                                  s.a > s.b
                                    ? 'font-extrabold text-[#0B1A2D] dark:text-white'
                                    : 'font-medium text-[#64748B] dark:text-slate-400'
                                }`}
                              >
                                {s.a}
                              </span>
                            ))}
                            {aWon && <Check className={`w-3.5 h-3.5 ${emphasisTextClass(variant)}`} />}
                          </div>
                        </div>

                        {/* Pareja B */}
                        <div className="py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0 flex items-center gap-1.5">
                            {match.seedB && (
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D] shrink-0 tabular-nums">
                                CS {match.seedB}
                              </span>
                            )}
                            <span
                              className={`text-[13px] leading-snug break-words ${
                                bWon
                                  ? 'font-extrabold text-[#0B1A2D] dark:text-white'
                                  : match.pairBId
                                  ? 'font-semibold text-[#0B1A2D]/85 dark:text-slate-200'
                                  : 'font-medium italic text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {match.pairBNames}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                            {match.sets.map((s, idx) => (
                              <span
                                key={`sb-${idx}`}
                                className={`w-5 text-center text-[13px] ${
                                  s.b > s.a
                                    ? 'font-extrabold text-[#0B1A2D] dark:text-white'
                                    : 'font-medium text-[#64748B] dark:text-slate-400'
                                }`}
                              >
                                {s.b}
                              </span>
                            ))}
                            {bWon && <Check className={`w-3.5 h-3.5 ${emphasisTextClass(variant)}`} />}
                          </div>
                        </div>
                      </div>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => setEditingMatch(match)}
                          className="w-full min-h-[36px] rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-[11.5px] font-bold text-[#0B1A2D] dark:text-white hover:opacity-90 cursor-pointer"
                        >
                          Registrar resultado
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cabezas de serie derivados */}
      {activeBracket.seeds.length > 0 && (
        <div className={`${surfaceClass(variant)} p-4 sm:p-5 space-y-2.5`}>
          <h3 className="text-[14px] font-bold text-[#0B1A2D] dark:text-white">
            Cabezas de serie ({activeBracket.category})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            {activeBracket.seeds.map((s) => (
              <div key={s.pairId} className="flex items-center justify-between gap-2 py-1 border-b border-[#E5E7EB]/60 dark:border-[#1A314D]/60 last:border-b-0">
                <span className="font-semibold text-[#0B1A2D] dark:text-white min-w-0 truncate">
                  <span className="text-[#64748B] dark:text-slate-400 font-bold mr-1.5 tabular-nums">
                    CS {s.seed}
                  </span>
                  {s.pairNames}
                </span>
                <span className="text-[#64748B] dark:text-slate-400 shrink-0">{s.city}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {editingMatch && onSaveResult && (
        <MatchResultModal
          match={editingMatch}
          onSave={onSaveResult}
          onClose={() => setEditingMatch(null)}
        />
      )}
    </div>
  );
};

/* ============================================================================
   SCHEDULE VIEW (BY COURT & TIME, LIVE HIGHLIGHTED, ZERO OVERLAPS)
   ============================================================================ */

export const CompetitionScheduleView: React.FC<{
  matches: OrganizerMatch[];
  variant?: UiVariant;
  readOnly?: boolean;
  onSaveResult?: (matchId: string, result: OrganizerMatchResultEntry) => void;
}> = ({ matches, variant = 'panel', readOnly = false, onSaveResult }) => {
  const [selectedDay, setSelectedDay] = useState<string>('all');
  const [selectedCourt, setSelectedCourt] = useState<string>('all');
  const [editingMatch, setEditingMatch] = useState<OrganizerMatch | null>(null);

  const days = useMemo(
    () => Array.from(new Set(matches.map((m) => m.date))).sort(),
    [matches]
  );
  const courts = useMemo(
    () => Array.from(new Set(matches.map((m) => m.courtName))).sort(),
    [matches]
  );
  const liveMatches = useMemo(() => matches.filter((m) => m.status === 'live'), [matches]);
  const validation = useMemo(() => validateCompetitionScheduleOverlaps(matches), [matches]);
  const hasOverlap =
    validation.courtOverlaps.length > 0 ||
    validation.pairOverlaps.length > 0 ||
    validation.roundOrderIssues.length > 0;

  const filteredMatches = useMemo(
    () =>
      matches
        .filter((m) => (selectedDay === 'all' ? true : m.date === selectedDay))
        .filter((m) => (selectedCourt === 'all' ? true : m.courtName === selectedCourt)),
    [matches, selectedDay, selectedCourt]
  );

  if (matches.length === 0) {
    return (
      <div className={`${surfaceClass(variant)} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
        No hay partidos programados todavía para esta prueba.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Audit banner if overlap detected */}
      {hasOverlap && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-semibold flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Se han detectado incidencias de horario ({validation.courtOverlaps.length} de pista,{' '}
            {validation.pairOverlaps.length} de pareja).
          </span>
        </div>
      )}

      {/* Partidos en directo destacados */}
      {liveMatches.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-500 animate-pulse shrink-0" />
            <h3 className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white">
              En directo ahora ({liveMatches.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {liveMatches.map((m) => (
              <div
                key={`live-${m.id}`}
                className="rounded-2xl bg-[#0B1A2D] dark:bg-[#132A45] border border-rose-500/60 text-white p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-300 truncate">
                    {m.category} · {m.roundName}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-rose-400 shrink-0">
                    <Radio className="w-3 h-3 animate-pulse" />
                    <span>En directo</span>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-extrabold leading-snug">{m.pairANames}</div>
                  <div className="text-xs text-slate-400">vs</div>
                  <div className="text-sm font-extrabold leading-snug">{m.pairBNames}</div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/12 text-xs tabular-nums">
                  <span className="text-slate-300">
                    {m.courtName} · {m.startTime}–{m.endTime}
                  </span>
                  <span className="font-extrabold text-[#B7F229]">
                    {m.sets.length > 0 ? formatMatchScore(m.sets) : 'En juego'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filtros de día y pista */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedDay('all')}
            className={`min-h-[36px] px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              selectedDay === 'all' ? activeChipClass(variant) : inactiveChipClass()
            }`}
          >
            Todos los días
          </button>
          {days.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className={`min-h-[36px] px-3 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                selectedDay === d ? activeChipClass(variant) : inactiveChipClass()
              }`}
            >
              {formatOrgDateShort(d)}
            </button>
          ))}
        </div>

        <select
          aria-label="Filtrar por pista"
          value={selectedCourt}
          onChange={(e) => setSelectedCourt(e.target.value)}
          className="min-h-[38px] px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#0B1A2D] dark:text-white shrink-0"
        >
          <option value="all">Todas las pistas ({courts.length})</option>
          {courts.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Lista cronológica de partidos */}
      <div className={`${surfaceClass(variant)} overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
        {filteredMatches.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#64748B] dark:text-slate-400">
            No hay partidos para el filtro seleccionado.
          </div>
        ) : (
          filteredMatches.map((m) => {
            const canEdit =
              !readOnly &&
              Boolean(m.pairAId && m.pairBId) &&
              Boolean(onSaveResult) &&
              (m.status === 'live' || m.status === 'pending_result');
            return (
              <div
                key={m.id}
                className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  m.status === 'live' ? 'bg-rose-50/50 dark:bg-rose-950/20' : ''
                }`}
              >
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      {formatOrgDateShort(m.date)} · {m.startTime}–{m.endTime}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {m.courtName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {m.category} · {m.roundName}
                    </span>
                  </div>

                  <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                    <span className={m.winnerPairId && m.winnerPairId === m.pairBId ? 'font-medium text-[#64748B] dark:text-slate-400' : ''}>
                      {m.pairANames}
                    </span>
                    <span className="mx-1.5 text-xs font-normal text-[#64748B] dark:text-slate-400">vs</span>
                    <span className={m.winnerPairId && m.winnerPairId === m.pairAId ? 'font-medium text-[#64748B] dark:text-slate-400' : ''}>
                      {m.pairBNames}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    {m.sets.length > 0 && (
                      <div className="text-[13px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                        {formatMatchScore(m.sets)}
                      </div>
                    )}
                    <div
                      className={`text-[11.5px] font-bold inline-flex items-center gap-1 ${
                        m.status === 'live'
                          ? 'text-rose-600 dark:text-rose-400'
                          : m.status === 'pending_result'
                          ? 'text-amber-700 dark:text-amber-300'
                          : m.status === 'finished'
                          ? emphasisTextClass(variant)
                          : 'text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {m.status === 'live' && <Radio className="w-3 h-3 animate-pulse" />}
                      <span>{matchStatusLabel(m.status)}</span>
                    </div>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setEditingMatch(m)}
                      className="min-h-[36px] px-3.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer whitespace-nowrap"
                    >
                      Resultado
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {editingMatch && onSaveResult && (
        <MatchResultModal
          match={editingMatch}
          onSave={onSaveResult}
          onClose={() => setEditingMatch(null)}
        />
      )}
    </div>
  );
};

/* ============================================================================
   DERIVED CIRCUIT RANKING VIEW
   ============================================================================ */

export const CircuitRankingView: React.FC<{
  ranking: OrganizerRankingEntry[];
  variant?: UiVariant;
}> = ({ ranking, variant = 'public' }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const r of ranking) {
      for (const c of r.categories) set.add(c);
    }
    return Array.from(set);
  }, [ranking]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'all'
        ? ranking
        : ranking.filter((r) => r.categories.includes(selectedCategory)),
    [ranking, selectedCategory]
  );

  if (ranking.length === 0) {
    return (
      <div className={`${surfaceClass(variant)} p-6 text-center text-sm text-[#64748B] dark:text-slate-400`}>
        El ranking se calculará automáticamente en cuanto finalicen los primeros partidos oficiales.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {categories.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all' ? activeChipClass(variant) : inactiveChipClass()
            }`}
          >
            General ({ranking.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat ? activeChipClass(variant) : inactiveChipClass()
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className={`${surfaceClass(variant)} overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
        <div className="hidden sm:grid sm:grid-cols-[44px_1fr_72px_80px_76px_84px] gap-3 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          <span>Pos</span>
          <span>Jugador</span>
          <span className="text-right">PJ</span>
          <span className="text-right">PG / PP</span>
          <span className="text-right">Sets</span>
          <span className="text-right">Puntos</span>
        </div>

        {filtered.map((entry, idx) => (
          <div
            key={entry.playerName}
            className="px-4 py-3.5 sm:px-5 grid grid-cols-[32px_1fr_auto] sm:grid-cols-[44px_1fr_72px_80px_76px_84px] gap-3 items-center"
          >
            <div className={`text-sm font-extrabold tabular-nums ${idx < 3 ? emphasisTextClass(variant) : 'text-[#64748B] dark:text-slate-400'}`}>
              #{idx + 1}
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[#0B1A2D] dark:text-white truncate">
                {entry.playerName}
              </div>
              <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 truncate">
                {entry.categories.join(' · ')}
                {entry.titles > 0 ? ` · ${pluralizeOrg(entry.titles, 'título', 'títulos')}` : ''}
              </div>
              <div className="sm:hidden text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                {entry.matchesPlayed} PJ · {entry.matchesWon}G–{entry.matchesLost}P · Sets {entry.setsWon}–{entry.setsLost}
              </div>
            </div>

            <div className="hidden sm:block text-right text-xs font-semibold tabular-nums text-[#64748B] dark:text-slate-300">
              {entry.matchesPlayed}
            </div>
            <div className="hidden sm:block text-right text-xs font-semibold tabular-nums text-[#0B1A2D] dark:text-white">
              {entry.matchesWon}/{entry.matchesLost}
            </div>
            <div className="hidden sm:block text-right text-xs font-semibold tabular-nums text-[#64748B] dark:text-slate-300">
              {entry.setsWon}–{entry.setsLost}
            </div>
            <div className="text-right text-[15px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
              {entry.points}
              <span className="sm:hidden block text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                pts
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
