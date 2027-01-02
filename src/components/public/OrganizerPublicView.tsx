import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import orgHeroImg from '../../assets/images/tournament_match_court_1796926785506.jpg';
import orgBannerImg from '../../assets/images/padel_competition_banner_1797432147237.jpg';
import {
  loadOrganizerState,
  computeOrganizerMetrics,
  countCompetitionRegistrations,
  formatOrgDateShort,
  formatOrgMoneyEs,
  CompetitionStatus,
} from '../organizer/organizerData';
import { RolePublicShell, RoleHeroMedia } from './RolePublicShell';
import { MessageCircle, Send } from 'lucide-react';

type EventFilter = 'all' | CompetitionStatus;

const COMP_STATUS_LABELS: Record<CompetitionStatus, string> = {
  open: 'Inscripción abierta',
  upcoming: 'Próxima',
  finished: 'Finalizada',
};

export const OrganizerPublicView: React.FC = () => {
  const { currentTenant, triggerDemoToast } = useApp();
  const state = useMemo(() => loadOrganizerState(), []);
  const metrics = useMemo(() => computeOrganizerMetrics(state), [state]);

  const registerableEvents = useMemo(
    () => state.competitions.filter((c) => c.status !== 'finished'),
    [state.competitions]
  );

  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
  const [selectedEventId, setSelectedEventId] = useState(
    registerableEvents[0]?.id || state.competitions[0]?.id || ''
  );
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
    return sorted.filter((c) => c.status === eventFilter);
  }, [state.competitions, eventFilter]);

  const activeSponsors = useMemo(
    () => state.sponsors.filter((s) => s.status === 'active'),
    [state.sponsors]
  );

  const selectedCompetition = useMemo(
    () => state.competitions.find((c) => c.id === selectedEventId) || registerableEvents[0],
    [state.competitions, selectedEventId, registerableEvents]
  );

  const scrollToRegister = (competitionId?: string) => {
    if (competitionId) {
      setSelectedEventId(competitionId);
      setSubmitted(false);
    }
    const el = document.getElementById('inscripciones');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pairNames.trim() || !contactPhone.trim()) return;
    setSubmitted(true);
    triggerDemoToast(
      'Inscripción recibida',
      `Hemos registrado la solicitud de "${pairNames}" en ${selectedCompetition?.name || state.profile.name}.`,
      'success'
    );
  };

  const whatsappHref = `https://wa.me/${state.profile.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    state.webConfig.whatsappGreeting
  )}`;

  const navLinks = [
    { id: 'eventos', label: 'Eventos' },
    { id: 'inscripciones', label: 'Inscripciones' },
    { id: 'patrocinadores', label: 'Patrocinadores' },
    { id: 'circuito', label: 'El circuito' },
  ];

  return (
    <RolePublicShell
      brandName={state.profile.shortName}
      brandSubtitle={state.profile.description}
      navLinks={navLinks}
      ctaLabel="Inscribirse"
      onCtaClick={() => scrollToRegister(registerableEvents[0]?.id)}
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
                <button
                  type="button"
                  onClick={() => scrollToRegister(registerableEvents[0]?.id)}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  Inscribir pareja
                </button>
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
            return (
              <div
                key={cmp.id}
                className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-1.5 min-w-0 max-w-2xl">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span
                      className={
                        cmp.status === 'open'
                          ? 'font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                          : ''
                      }
                    >
                      {COMP_STATUS_LABELS[cmp.status]}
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
                    Premios: {formatOrgMoneyEs(cmp.prizePool)} · Cuota: {formatOrgMoneyEs(cmp.entryFeePerPair)} / pareja
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0 lg:min-w-[290px] lg:justify-end">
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

                  {cmp.status !== 'finished' ? (
                    <button
                      type="button"
                      onClick={() => scrollToRegister(cmp.id)}
                      className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] text-xs font-bold whitespace-nowrap hover:opacity-90 cursor-pointer"
                    >
                      Inscribirse
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap sm:min-w-[96px] sm:text-center">
                      Completada
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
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
              {submitted ? (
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
                      Competición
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
