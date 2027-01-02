import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getTodayIso } from '../../lib/format';
import orgHeroImg from '../../assets/images/tournament_match_court_1796926785506.jpg';
import orgBannerImg from '../../assets/images/padel_competition_banner_1797432147237.jpg';
import {
  ORGANIZER_STATE_EVENT,
  ORGANIZER_STORAGE_KEY,
  loadOrganizerState,
  competitionStatusLabel,
  computeCircuitRanking,
  computeCompetitionPrizePool,
  computeCompetitionStats,
  computeOrganizerMetrics,
  countCompetitionRegistrations,
  deriveCompetitionStatus,
  formatOrgDateShort,
  formatOrgMoneyEs,
  isRegistrationOpenByDate,
  slugifyCategoryKey,
  type CompetitionStatus,
  type OrganizerState,
} from '../organizer/organizerData';
import {
  CircuitRankingView,
  CompetitionBracketView,
  CompetitionInfoSummaryBlock,
  CompetitionScheduleView,
} from '../organizer/OrganizerBracketsAndSchedule';
import { RolePublicShell, RoleHeroMedia } from './RolePublicShell';
import { MessageCircle, Radio, Send } from 'lucide-react';

type EventFilter = 'all' | CompetitionStatus;

export const OrganizerPublicView: React.FC = () => {
  const { currentTenant, triggerDemoToast } = useApp();
  const [state, setState] = useState<OrganizerState>(() => loadOrganizerState());
  const todayIso = getTodayIso();

  useEffect(() => {
    const sync = () => setState(loadOrganizerState());
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === ORGANIZER_STORAGE_KEY) sync();
    };
    window.addEventListener(ORGANIZER_STATE_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(ORGANIZER_STATE_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const metrics = useMemo(() => computeOrganizerMetrics(state, todayIso), [state, todayIso]);

  const registerableEvents = useMemo(
    () =>
      state.competitions.filter((c) =>
        isRegistrationOpenByDate(c, state.registrations, todayIso)
      ),
    [state.competitions, state.registrations, todayIso]
  );

  const liveEvent = useMemo(
    () => state.competitions.find((c) => deriveCompetitionStatus(c, todayIso) === 'live') || null,
    [state.competitions, todayIso]
  );

  const ranking = useMemo(() => computeCircuitRanking(state, todayIso), [state, todayIso]);

  const initialUrlParams = useMemo(() => {
    if (typeof window === 'undefined') return { prueba: '', vista: '', cat: '' };
    try {
      const p = new URLSearchParams(window.location.search);
      return {
        prueba: p.get('prueba') || '',
        vista: p.get('vista') || '',
        cat: p.get('cat') || '',
      };
    } catch {
      return { prueba: '', vista: '', cat: '' };
    }
  }, []);

  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
  const [selectedEventId, setSelectedEventId] = useState(
    () => registerableEvents[0]?.id || ''
  );
  const [bracketCompId, setBracketCompId] = useState(() => {
    if (initialUrlParams.prueba && state.competitions.some((c) => c.id === initialUrlParams.prueba)) {
      return initialUrlParams.prueba;
    }
    return liveEvent?.id || state.competitions[0]?.id || '';
  });
  const [bracketSectionTab, setBracketSectionTab] = useState<'cuadros' | 'horarios'>(() =>
    initialUrlParams.vista === 'horarios' ? 'horarios' : 'cuadros'
  );
  const [bracketCategory, setBracketCategory] = useState<string>(() => initialUrlParams.cat);

  const syncBracketUrl = (
    compId: string,
    tab: 'cuadros' | 'horarios',
    cat?: string
  ) => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (compId) params.set('prueba', compId);
      params.set('vista', tab);
      if (tab === 'cuadros' && cat) {
        params.set('cat', slugifyCategoryKey(cat));
      } else if (tab !== 'cuadros') {
        params.delete('cat');
      }
      const qs = params.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
      const curUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextUrl !== curUrl) {
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {
      // Ignore history API issues
    }
  };

  useEffect(() => {
    if (registerableEvents.length > 0 && !registerableEvents.some((c) => c.id === selectedEventId)) {
      setSelectedEventId(registerableEvents[0].id);
    }
  }, [registerableEvents, selectedEventId]);

  useEffect(() => {
    if (state.competitions.length > 0 && !state.competitions.some((c) => c.id === bracketCompId)) {
      setBracketCompId(liveEvent?.id || state.competitions[0].id);
    }
  }, [state.competitions, bracketCompId, liveEvent]);

  const [pairNames, setPairNames] = useState('');
  const [category, setCategory] = useState('1ª Masculina');
  const [city, setCity] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const filteredCompetitions = useMemo(() => {
    const sorted = [...state.competitions].sort((a, b) => a.startDate.localeCompare(b.startDate));
    if (eventFilter === 'all') return sorted;
    return sorted.filter((c) => deriveCompetitionStatus(c, todayIso) === eventFilter);
  }, [state.competitions, eventFilter, todayIso]);

  const activeSponsors = useMemo(
    () => state.sponsors.filter((s) => s.status === 'active'),
    [state.sponsors]
  );

  const selectedCompetition = useMemo(
    () => registerableEvents.find((c) => c.id === selectedEventId) || registerableEvents[0],
    [registerableEvents, selectedEventId]
  );

  const selectedBracketComp = useMemo(
    () =>
      state.competitions.find((c) => c.id === bracketCompId) ||
      liveEvent ||
      state.competitions[0],
    [state.competitions, bracketCompId, liveEvent]
  );

  const selectedBracketStats = useMemo(
    () =>
      selectedBracketComp
        ? computeCompetitionStats(
            selectedBracketComp,
            state.registrations,
            state.matchResults,
            todayIso
          )
        : null,
    [selectedBracketComp, state.registrations, state.matchResults, todayIso]
  );

  const scrollToRegister = (competitionId?: string) => {
    if (competitionId && registerableEvents.some((c) => c.id === competitionId)) {
      setSelectedEventId(competitionId);
      setSubmitted(false);
    }
    const el = document.getElementById('inscripciones');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToBrackets = (competitionId: string, tab: 'cuadros' | 'horarios' = 'cuadros') => {
    const nextCat = competitionId === bracketCompId ? bracketCategory : '';
    setBracketCompId(competitionId);
    setBracketSectionTab(tab);
    if (competitionId !== bracketCompId) setBracketCategory('');
    syncBracketUrl(competitionId, tab, nextCat);
    const el = document.getElementById('cuadros');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompetition || !pairNames.trim() || !contactPhone.trim()) return;
    setSubmitted(true);
    triggerDemoToast(
      'Inscripción recibida',
      `Hemos registrado la solicitud de "${pairNames}" en ${selectedCompetition.name}.`,
      'success'
    );
  };

  const whatsappHref = `https://wa.me/${state.profile.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    state.webConfig.whatsappGreeting
  )}`;

  const navLinks = [
    { id: 'eventos', label: 'Eventos' },
    { id: 'cuadros', label: 'Cuadros' },
    { id: 'ranking', label: 'Ranking' },
    { id: 'inscripciones', label: 'Inscripciones' },
    { id: 'patrocinadores', label: 'Patrocinadores' },
  ];

  return (
    <RolePublicShell
      brandName={state.profile.shortName}
      brandSubtitle={state.profile.description}
      navLinks={navLinks}
      ctaLabel={registerableEvents.length > 0 ? 'Inscribirse' : 'Ver cuadros'}
      onCtaClick={() =>
        registerableEvents.length > 0
          ? scrollToRegister(registerableEvents[0].id)
          : selectedBracketComp && scrollToBrackets(selectedBracketComp.id)
      }
      contactEmail={state.profile.email}
      contactPhone={state.profile.phone}
      locationLabel={state.profile.region}
      whatsappNumber={state.profile.phone}
      whatsappMessage={state.webConfig.whatsappGreeting}
    >
      {/* Hero */}
      <section className="bg-white dark:bg-[var(--club-brand-dark)] text-[#0B1A2D] dark:text-white border-b border-slate-200/80 dark:border-[var(--club-brand-border)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tracking-wide">
                {state.profile.name} · {state.profile.region}
              </p>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] text-balance">
                {state.webConfig.heroTitle}
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {state.webConfig.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {registerableEvents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToRegister(registerableEvents[0].id)}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold whitespace-nowrap cursor-pointer"
                  >
                    Inscribir pareja
                  </button>
                )}
                {liveEvent && (
                  <button
                    type="button"
                    onClick={() => scrollToBrackets(liveEvent.id, 'cuadros')}
                    className="min-h-[44px] px-5 py-2.5 rounded-full border border-rose-500/50 text-[#0B1A2D] dark:text-white hover:bg-rose-500/10 text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <Radio className="w-4 h-4 text-rose-500 animate-pulse shrink-0" />
                    <span>Cuadros en directo</span>
                  </button>
                )}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 dark:border-white/20 text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>Secretaría WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <RoleHeroMedia
                src={orgHeroImg}
                alt={`Competición oficial de ${state.profile.name}`}
                captionTitle={metrics.nextCompetition?.name || state.profile.name}
                captionMeta={
                  metrics.nextCompetition
                    ? `${formatOrgDateShort(metrics.nextCompetition.startDate)} – ${formatOrgDateShort(
                        metrics.nextCompetition.endDate
                      )} · ${metrics.nextCompetition.city}`
                    : state.profile.region
                }
              />
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-200/80 dark:border-[var(--club-brand-border)] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                {metrics.activeCompetitionsCount}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Pruebas activas ({metrics.openCompetitionsCount}{' '}
                {metrics.openCompetitionsCount === 1 ? 'abierta' : 'abiertas'})
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {metrics.activeRegsCount}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Parejas inscritas ({metrics.confirmedRegsCount} confirmadas)
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {formatOrgMoneyEs(metrics.prizePoolTotal)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Premios acumulados</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                {activeSponsors.length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Patrocinadores oficiales</div>
            </div>
          </div>
        </div>
      </section>

      {/* Eventos y competiciones */}
      <section id="eventos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 scroll-mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
              Calendario oficial
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
              Eventos y competiciones
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filtrar competiciones"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'live', label: 'En directo' },
                { id: 'open', label: 'Abiertas' },
                { id: 'upcoming', label: 'Próximas' },
                { id: 'finished', label: 'Finalizadas' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEventFilter(tab.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  eventFilter === tab.id
                    ? 'bg-white dark:bg-[#132A45] text-[#0B1A2D] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-[#1A314D] border-t border-b border-slate-200 dark:border-[#1A314D]">
          {filteredCompetitions.map((cmp) => {
            const count = countCompetitionRegistrations(cmp.id, state.registrations);
            const pct = Math.min(100, Math.round((count / Math.max(1, cmp.maxPairs)) * 100));
            const effStatus = deriveCompetitionStatus(cmp, todayIso);
            const canRegister = isRegistrationOpenByDate(cmp, state.registrations, todayIso);
            return (
              <div
                key={cmp.id}
                className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-1.5 min-w-0 max-w-2xl">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span
                      className={
                        effStatus === 'live'
                          ? 'font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1'
                          : effStatus === 'open'
                          ? 'font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                          : ''
                      }
                    >
                      {effStatus === 'live' && <Radio className="w-3 h-3 animate-pulse" />}
                      {competitionStatusLabel(effStatus)}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {formatOrgDateShort(cmp.startDate)} – {formatOrgDateShort(cmp.endDate)}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{cmp.city}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    {cmp.name}
                  </h3>
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    {cmp.venue} · {cmp.category} · {cmp.format}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Premios: {formatOrgMoneyEs(computeCompetitionPrizePool(cmp))} · Cuota:{' '}
                    {formatOrgMoneyEs(cmp.entryFeePerPair)} / pareja
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0 lg:min-w-[320px] lg:justify-end">
                  <div className="space-y-1.5 min-w-[140px]">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">Parejas</span>
                      <span className="font-bold text-[#0B1A2D] dark:text-white">
                        {count}/{cmp.maxPairs}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[#1A314D] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--club-primary)] dark:bg-[var(--club-accent)]"
                        style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>

                  {canRegister ? (
                    <button
                      type="button"
                      onClick={() => scrollToRegister(cmp.id)}
                      className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] text-xs font-bold whitespace-nowrap hover:opacity-90 cursor-pointer"
                    >
                      Inscribirse
                    </button>
                  ) : effStatus === 'live' ? (
                    <button
                      type="button"
                      onClick={() => scrollToBrackets(cmp.id, 'cuadros')}
                      className="min-h-[40px] px-4 py-2 rounded-full border border-rose-500/60 text-rose-600 dark:text-rose-400 text-xs font-bold whitespace-nowrap hover:bg-rose-500/10 cursor-pointer"
                    >
                      Ver en directo
                    </button>
                  ) : effStatus === 'finished' ? (
                    <button
                      type="button"
                      onClick={() => scrollToBrackets(cmp.id, 'cuadros')}
                      className="min-h-[40px] px-4 py-2 rounded-full border border-slate-300 dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-xs font-bold whitespace-nowrap hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      Ver resultados
                    </button>
                  ) : effStatus === 'closed' ? (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap sm:min-w-[118px] sm:text-center">
                      Inscripción cerrada
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap sm:min-w-[118px] sm:text-center tabular-nums">
                      {cmp.registrationOpenDate
                        ? `Abre ${formatOrgDateShort(cmp.registrationOpenDate)}`
                        : 'Próximamente'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cuadros, resultados y reglamento (misma fuente que el panel) */}
      {selectedBracketComp && selectedBracketStats && (
        <section
          id="cuadros"
          className="bg-white dark:bg-[#0B1A2D] border-y border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                  Resultados oficiales
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                  Cuadros y programación
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Vista de resultados"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] self-start sm:self-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={bracketSectionTab === 'cuadros'}
                  onClick={() => {
                    setBracketSectionTab('cuadros');
                    syncBracketUrl(selectedBracketComp.id, 'cuadros', bracketCategory);
                  }}
                  className={`min-h-[36px] px-4 rounded-lg text-xs font-bold cursor-pointer ${
                    bracketSectionTab === 'cuadros'
                      ? 'bg-white dark:bg-[#132A45] text-[#0B1A2D] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Cuadros
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={bracketSectionTab === 'horarios'}
                  onClick={() => {
                    setBracketSectionTab('horarios');
                    syncBracketUrl(selectedBracketComp.id, 'horarios');
                  }}
                  className={`min-h-[36px] px-4 rounded-lg text-xs font-bold cursor-pointer ${
                    bracketSectionTab === 'horarios'
                      ? 'bg-white dark:bg-[#132A45] text-[#0B1A2D] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Horarios y pistas
                </button>
              </div>
            </div>

            {/* Selector de prueba */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {state.competitions.map((cmp) => {
                const effStatus = deriveCompetitionStatus(cmp, todayIso);
                const isSelected = cmp.id === selectedBracketComp.id;
                return (
                  <button
                    key={cmp.id}
                    type="button"
                    onClick={() => {
                      setBracketCompId(cmp.id);
                      const nextCat = cmp.id === selectedBracketComp.id ? bracketCategory : '';
                      if (cmp.id !== selectedBracketComp.id) setBracketCategory('');
                      syncBracketUrl(cmp.id, bracketSectionTab, nextCat);
                    }}
                    className={`min-h-[40px] px-4 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition ${
                      isSelected
                        ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                        : 'bg-[#F5F7F8] dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D]'
                    }`}
                  >
                    {effStatus === 'live' && <Radio className="w-3 h-3 text-rose-500 animate-pulse" />}
                    <span>{cmp.name}</span>
                  </button>
                );
              })}
            </div>

            {bracketSectionTab === 'cuadros' ? (
              <CompetitionBracketView
                brackets={selectedBracketStats.brackets}
                variant="public"
                readOnly
                selectedCategory={bracketCategory}
                onSelectCategory={(cat) => {
                  const slug = slugifyCategoryKey(cat);
                  setBracketCategory(slug);
                  syncBracketUrl(selectedBracketComp.id, 'cuadros', slug);
                }}
              />
            ) : (
              <CompetitionScheduleView
                matches={selectedBracketStats.matches}
                variant="public"
                readOnly
              />
            )}

            {/* Información oficial compartida: Juez árbitro, Premios, Reglamento y Welcome pack */}
            <div className="pt-4 space-y-4">
              <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                Información oficial · {selectedBracketComp.name}
              </h3>
              <CompetitionInfoSummaryBlock competition={selectedBracketComp} variant="public" />
            </div>
          </div>
        </section>
      )}

      {/* Ranking del circuito (derivado de resultados) */}
      <section
        id="ranking"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 scroll-mt-16"
      >
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
            Clasificación oficial
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
            Ranking del circuito
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Calculado automáticamente a partir de los partidos finalizados, sets ganados y títulos en las pruebas oficiales.
          </p>
        </div>
        <CircuitRankingView ranking={ranking} variant="public" />
      </section>

      {/* Inscripciones */}
      <section
        id="inscripciones"
        className="bg-white dark:bg-[#0B1A2D] border-y border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                  Inscripción online
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance">
                  Reserva tu plaza en la próxima prueba
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Selecciona evento y categoría para enviar la preinscripción de tu pareja. El comité confirma horario y validación de cuota por correo.
                </p>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#1A314D] aspect-[4/3] bg-slate-200 dark:bg-[#0E2239]">
                {!bannerImgFailed ? (
                  <img
                    src={orgBannerImg}
                    alt="Ambiente oficial de competición del circuito"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-500">
                    Competición oficial
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              {registerableEvents.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-2">
                  <div className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    Sin pruebas con inscripción abierta hoy
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Consulta en el calendario la fecha de apertura de la próxima parada del circuito o sigue los cuadros en directo.
                  </p>
                </div>
              ) : submitted ? (
                <div className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-4">
                  <div className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    Preinscripción registrada
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    La pareja <strong>{pairNames}</strong> ({category}) ha quedado preinscrita en{' '}
                    <strong>{selectedCompetition?.name}</strong>. Recibirás confirmación de cuadro y pago en{' '}
                    <strong>{contactEmail || contactPhone}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setPairNames('');
                      setCity('');
                      setContactPhone('');
                      setContactEmail('');
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-300 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                  >
                    Registrar otra pareja
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-4"
                >
                  <div className="space-y-1">
                    <label htmlFor="org-cmp" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Competición con inscripción abierta
                    </label>
                    <select
                      id="org-cmp"
                      value={selectedEventId}
                      onChange={(e) => setSelectedEventId(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    >
                      {registerableEvents.map((cmp) => (
                        <option key={cmp.id} value={cmp.id}>
                          {cmp.name} · {cmp.city} ({formatOrgMoneyEs(cmp.entryFeePerPair)} / pareja)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="org-pair" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Nombre de la pareja
                      </label>
                      <input
                        id="org-pair"
                        type="text"
                        required
                        value={pairNames}
                        onChange={(e) => setPairNames(e.target.value)}
                        placeholder="Ej. Carlos Vidal / Roi Méndez"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="org-cat" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Categoría
                      </label>
                      <select
                        id="org-cat"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      >
                        <option>1ª Masculina</option>
                        <option>2ª Masculina</option>
                        <option>1ª Femenina</option>
                        <option>2ª Femenina</option>
                        <option>Mixto A</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="org-city" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Localidad
                      </label>
                      <input
                        id="org-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ej. Vigo"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="org-phone" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Teléfono
                      </label>
                      <input
                        id="org-phone"
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+34 600 00 00 00"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="org-email" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Correo electrónico
                      </label>
                      <input
                        id="org-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="pareja@correo.es"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>Enviar inscripción</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Patrocinadores */}
      <section id="patrocinadores" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 scroll-mt-16">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
            Empresas colaboradoras
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
            Patrocinadores oficiales del circuito
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Organizaciones que hacen posibles las sedes, los cuadros oficiales y la bolsa de premios de la temporada.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeSponsors.map((sponsor) => (
            <article
              key={sponsor.id}
              className="rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 space-y-3"
            >
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Nivel {sponsor.tier} · {sponsor.category}
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                {sponsor.brand}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {sponsor.benefits}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Sobre el circuito */}
      <section
        id="circuito"
        className="bg-white dark:bg-[#0B1A2D] border-t border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-7 space-y-2.5">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Organización
              </p>
              <h2 className="text-2xl font-bold text-[#0B1A2D] dark:text-white">
                {state.profile.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {state.profile.description}
              </p>
            </div>
            <dl className="md:col-span-5 divide-y divide-slate-200 dark:divide-[#1A314D] border-t border-b border-slate-200 dark:border-[#1A314D] text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Director del circuito</dt>
                <dd className="font-semibold text-[#0B1A2D] dark:text-white">{state.profile.directorName}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Ámbito</dt>
                <dd className="font-semibold text-[#0B1A2D] dark:text-white text-right">{state.profile.region}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Comité de competición</dt>
                <dd className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">
                  {currentTenant.settings.openingHours[0]?.hours || '10:00 - 19:00'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </RolePublicShell>
  );
};
