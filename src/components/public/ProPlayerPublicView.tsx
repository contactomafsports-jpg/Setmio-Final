import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import athleteHeroImg from '../../assets/images/padel_player_action_natural_1797131399139.jpg';
import athleteTeamImg from '../../assets/images/pro_athlete_team_1796926784741.jpg';
import {
  loadProAthleteState,
  computeAthleteMetrics,
  formatRoleDateShort,
  AthleteEventType,
} from '../athlete/proAthleteData';
import { RolePublicShell, RoleHeroMedia } from './RolePublicShell';
import { Download, MessageCircle, Send } from 'lucide-react';

type CalendarFilter = 'all' | AthleteEventType;

const EVENT_TYPE_LABELS: Record<AthleteEventType, string> = {
  tournament: 'Torneo oficial',
  training: 'Entrenamiento',
  exhibition: 'Exhibición',
};

export const ProPlayerPublicView: React.FC = () => {
  const { currentTenant, triggerDemoToast } = useApp();
  const state = useMemo(() => loadProAthleteState(), []);
  const metrics = useMemo(() => computeAthleteMetrics(state), [state]);

  const [calendarFilter, setCalendarFilter] = useState<CalendarFilter>('all');
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryCompany, setInquiryCompany] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryTopic, setInquiryTopic] = useState('Patrocinio de marca');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [teamImgFailed, setTeamImgFailed] = useState(false);

  const upcomingEvents = useMemo(() => {
    const base = state.events
      .filter((e) => e.status === 'upcoming')
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    if (calendarFilter === 'all') return base;
    return base.filter((e) => e.type === calendarFilter);
  }, [state.events, calendarFilter]);

  const activeSponsors = useMemo(
    () => state.sponsors.filter((s) => s.status === 'active'),
    [state.sponsors]
  );

  const sortedResults = useMemo(
    () => [...state.results].sort((a, b) => b.date.localeCompare(a.date)),
    [state.results]
  );

  const scrollToContact = () => {
    const el = document.getElementById('contacto');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim()) return;
    setSubmitted(true);
    triggerDemoToast(
      'Consulta enviada',
      `El equipo de representación de ${state.profile.name} responderá a ${inquiryEmail}.`,
      'success'
    );
  };

  const navLinks = [
    { id: 'temporada', label: 'Temporada' },
    { id: 'resultados', label: 'Resultados' },
    { id: 'patrocinadores', label: 'Patrocinadores' },
    { id: 'equipo', label: 'Equipo' },
  ];

  const whatsappHref = `https://wa.me/${state.profile.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    currentTenant.settings.whatsappGreetingMessage ||
      `Hola, contacto con el equipo de ${state.profile.name} para una propuesta profesional.`
  )}`;

  return (
    <RolePublicShell
      brandName={state.profile.name}
      brandSubtitle={state.webConfig.heroSubtitle}
      navLinks={navLinks}
      ctaLabel="Patrocinios"
      onCtaClick={scrollToContact}
      contactEmail={state.profile.email}
      contactPhone={state.profile.phone}
      locationLabel={state.profile.homeBase}
      whatsappNumber={state.profile.phone}
      whatsappMessage={currentTenant.settings.whatsappGreetingMessage}
      cssVarOverrides={{
        '--club-brand-dark': '#090D16',
        '--club-brand-border': '#1E293B',
        '--club-emphasis-dark': '#FBBF24',
        '--club-emphasis-light': '#B91C1C',
      }}
    >
      {/* Hero */}
      <section className="bg-[var(--club-brand-dark)] text-white border-b border-[var(--club-brand-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[var(--club-emphasis-dark)] tracking-wide">
                {state.profile.tagline} · {state.profile.homeBase}
              </p>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] text-balance">
                {state.webConfig.heroTitle}
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                {state.profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  Contacto patrocinios
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDemoToast(
                      'Media Kit',
                      `Dossier comercial y ficha deportiva de ${state.profile.name} listos para descarga.`,
                      'info'
                    )
                  }
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-white/20 text-white hover:bg-white/10 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4 text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>Media Kit</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <RoleHeroMedia
                src={athleteHeroImg}
                alt={`${state.profile.name} en competición internacional`}
                captionTitle={state.profile.name}
                captionMeta={`Pareja: ${state.profile.partnerName} · ${state.profile.racketModel}`}
              />
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-[var(--club-brand-border)] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-dark)] tabular-nums">
                #{state.profile.fipRanking}
              </div>
              <div className="text-xs text-slate-300 mt-1">Ranking mundial FIP</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {metrics.wins}–{metrics.losses}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                Balance reciente ({metrics.winRate}% victorias)
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {metrics.rankingPoints}
              </div>
              <div className="text-xs text-slate-300 mt-1">Puntos en resultados registrados</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-dark)] tabular-nums">
                {activeSponsors.length}
              </div>
              <div className="text-xs text-slate-300 mt-1">Patrocinadores oficiales activos</div>
            </div>
          </div>
        </div>
      </section>

      {/* Temporada y calendario */}
      <section id="temporada" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 scroll-mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
              Agenda internacional
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
              Temporada y próximos compromisos
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filtrar calendario"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'tournament', label: 'Torneos' },
                { id: 'exhibition', label: 'Exhibiciones' },
                { id: 'training', label: 'Entrenos' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCalendarFilter(tab.id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  calendarFilter === tab.id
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
          {upcomingEvents.length === 0 ? (
            <div className="py-8 text-sm text-slate-500 dark:text-slate-400">
              No hay compromisos programados en esta categoría ahora mismo.
            </div>
          ) : (
            upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{EVENT_TYPE_LABELS[ev.type]}</span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {formatRoleDateShort(ev.startDate)}
                      {ev.endDate ? ` – ${formatRoleDateShort(ev.endDate)}` : ''}
                    </span>
                    {ev.time ? (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{ev.time}</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white">
                    {ev.title}
                  </h3>
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    {ev.city} · {ev.venue}
                    {ev.partner ? ` · con ${ev.partner}` : ''}
                  </div>
                </div>
                {ev.category && (
                  <div className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0">
                    {ev.category}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Resultados */}
      <section
        id="resultados"
        className="bg-white dark:bg-[#0B1A2D] border-y border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Historial reciente
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                Resultados oficiales
              </h2>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              {metrics.wins} victorias · {metrics.losses} derrotas · {metrics.rankingPoints} puntos
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-[#1A314D] border-t border-b border-slate-200 dark:border-[#1A314D]">
            {sortedResults.map((res) => (
              <div
                key={res.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{formatRoleDateShort(res.date)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{res.round}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{res.city}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    {res.tournamentName}
                  </h3>
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    vs. {res.opponents}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                  <div className="sm:text-right">
                    <div className="text-base font-bold font-mono tabular-nums text-[#0B1A2D] dark:text-white">
                      {res.score}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      +{res.rankingPoints} pts
                    </div>
                  </div>
                  <div
                    className={`text-xs font-bold min-w-[68px] text-right ${
                      res.outcome === 'win'
                        ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {res.outcome === 'win' ? 'Victoria' : 'Derrota'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Patrocinadores */}
      <section id="patrocinadores" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 scroll-mt-16">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
            Alianzas oficiales
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
            Patrocinadores de la temporada
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Marcas que acompañan el calendario internacional, las exhibiciones y la preparación de {state.profile.name}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeSponsors.map((sponsor) => (
            <article
              key={sponsor.id}
              className="rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 space-y-3"
            >
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {sponsor.category}
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                {sponsor.brand}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {sponsor.deliverables}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Equipo y contacto comercial */}
      <section
        id="equipo"
        className="bg-white dark:bg-[#0B1A2D] border-t border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Ficha y equipo técnico
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                Estructura profesional
              </h2>
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#1A314D] aspect-[4/3] bg-slate-200 dark:bg-[#0E2239]">
                {!teamImgFailed ? (
                  <img
                    src={athleteTeamImg}
                    alt={`Equipo técnico de ${state.profile.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setTeamImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-500">
                    Equipo técnico oficial
                  </div>
                )}
              </div>
              <dl className="divide-y divide-slate-200 dark:divide-[#1A314D] border-t border-b border-slate-200 dark:border-[#1A314D] text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Posición</dt>
                  <dd className="font-semibold text-[#0B1A2D] dark:text-white">{state.profile.position}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Mano dominante</dt>
                  <dd className="font-semibold text-[#0B1A2D] dark:text-white">{state.profile.dominantHand}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Pala oficial</dt>
                  <dd className="font-semibold text-[#0B1A2D] dark:text-white text-right">{state.profile.racketModel}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Títulos en carrera</dt>
                  <dd className="font-semibold text-[#0B1A2D] dark:text-white tabular-nums">{state.profile.titlesCareer}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-[#1A314D] border-t border-b border-slate-200 dark:border-[#1A314D]">
              {state.team.map((member) => (
                <div key={member.id} className="py-5 space-y-1">
                  <div className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                    {member.role} · {member.location}
                  </div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">{member.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{member.focus}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contacto prensa y patrocinios */}
          <div id="contacto" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 border-t border-slate-200 dark:border-[#1A314D] scroll-mt-16">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Prensa y representación
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                Colaboraciones y patrocinios
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {state.webConfig.pressGreeting}
              </p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-5 py-2.5 rounded-full border border-slate-300 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-[#132A45]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Escribir por WhatsApp</span>
              </a>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-3">
                  <div className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    Propuesta recibida
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Gracias, <strong>{inquiryName}</strong>. El equipo de gestión responderá en{' '}
                    <strong>{inquiryEmail}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setInquiryName('');
                      setInquiryCompany('');
                      setInquiryEmail('');
                      setInquiryMessage('');
                    }}
                    className="min-h-[40px] px-5 py-2 rounded-full border border-slate-300 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                  >
                    Enviar otra consulta
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="ath-name" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Nombre
                      </label>
                      <input
                        id="ath-name"
                        type="text"
                        required
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        placeholder="Ej. Ana López"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="ath-company" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Marca o medio
                      </label>
                      <input
                        id="ath-company"
                        type="text"
                        value={inquiryCompany}
                        onChange={(e) => setInquiryCompany(e.target.value)}
                        placeholder="Ej. Marca deportiva / Prensa"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="ath-email" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Correo electrónico
                      </label>
                      <input
                        id="ath-email"
                        type="email"
                        required
                        value={inquiryEmail}
                        onChange={(e) => setInquiryEmail(e.target.value)}
                        placeholder="contacto@marca.com"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="ath-topic" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Asunto
                      </label>
                      <select
                        id="ath-topic"
                        value={inquiryTopic}
                        onChange={(e) => setInquiryTopic(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      >
                        <option>Patrocinio de marca</option>
                        <option>Exhibición o clinic</option>
                        <option>Entrevista o prensa</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="ath-msg" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Mensaje
                    </label>
                    <textarea
                      id="ath-msg"
                      rows={3}
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Cuéntanos fechas, alcance o propuesta."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>Enviar propuesta</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </RolePublicShell>
  );
};
