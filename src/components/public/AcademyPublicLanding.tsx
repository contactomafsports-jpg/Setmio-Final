import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import academyHeroImg from '../../assets/images/academy_group_lesson_1796926783605.jpg';
import academyIndoorImg from '../../assets/images/padel_indoor_green_1797854926670.jpg';
import { RolePublicShell, RoleHeroMedia } from './RolePublicShell';
import { Check, MapPin, MessageCircle, Send } from 'lucide-react';
import {
  ACADEMY_ELITE_MONITORS,
  ACADEMY_ELITE_VENUES,
  ACADEMY_STATE_EVENT,
  ACADEMY_STORAGE_KEY,
  academyPublicCourtStatusLabel,
  academyVenueTypeLabel,
  buildAcademyMonitorNameById,
  buildAcademyPrograms,
  computeAcademyMetrics,
  formatAcademyDoubleCancellationPolicy,
  formatAcademyVenueCostSummary,
  loadPersistedAcademyState,
  resolveAcademyCourtStatus,
  resolveAcademyRecoveryNoticeHours,
  resolveAcademyVenueForEntity,
  type AcademyGroupCategory,
} from '../../data/academyEliteData';
import { ACADEMY_DIRECTOR_EXTRAS_EVENT } from '../coach/academyDirectorModel';

type GroupCategory = 'all' | AcademyGroupCategory;

function formatMonitorCountPhrase(count: number): string {
  const words: Record<number, string> = {
    1: 'Un entrenador',
    2: 'Dos entrenadores',
    3: 'Tres entrenadores',
    4: 'Cuatro entrenadores',
    5: 'Cinco entrenadores',
    6: 'Seis entrenadores',
  };
  return words[count] || `${count} entrenadores`;
}

export const AcademyPublicLanding: React.FC = () => {
  const { currentTenant, triggerDemoToast } = useApp();
  const [academyState, setAcademyState] = useState(() => loadPersistedAcademyState());
  const [recoveryNoticeHours, setRecoveryNoticeHours] = useState(() =>
    resolveAcademyRecoveryNoticeHours()
  );
  const [groupFilter, setGroupFilter] = useState<GroupCategory>('all');
  const [selectedGroupLabel, setSelectedGroupLabel] = useState<string>('Prueba de nivel gratuita');
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('Tardes (17:30 – 20:45)');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [secondaryImgFailed, setSecondaryImgFailed] = useState(false);

  useEffect(() => {
    const sync = () => {
      setAcademyState(loadPersistedAcademyState());
      setRecoveryNoticeHours(resolveAcademyRecoveryNoticeHours());
    };
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === ACADEMY_STORAGE_KEY) sync();
    };
    window.addEventListener(ACADEMY_STATE_EVENT, sync);
    window.addEventListener(ACADEMY_DIRECTOR_EXTRAS_EVENT, sync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(ACADEMY_STATE_EVENT, sync);
      window.removeEventListener(ACADEMY_DIRECTOR_EXTRAS_EVENT, sync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const academyVenues = useMemo(
    () => (academyState.venues?.length ? academyState.venues : ACADEMY_ELITE_VENUES),
    [academyState.venues]
  );

  const academyGroups = useMemo(
    () =>
      academyState.groups.map((g) => {
        const venue = resolveAcademyVenueForEntity(g, academyVenues) || null;
        const courtStatus = resolveAcademyCourtStatus(g, venue);
        const policy = formatAcademyDoubleCancellationPolicy(
          recoveryNoticeHours,
          venue || ACADEMY_ELITE_VENUES[0]
        );
        return {
          id: g.id,
          name: g.name,
          category: g.category,
          categoryLabel: g.categoryLabel,
          coachName: buildAcademyMonitorNameById(g.coachId, ACADEMY_ELITE_MONITORS),
          days: g.daysLabel,
          hours: g.hoursLabel,
          courtName: g.courtName,
          venue,
          venueName: venue?.name || 'Sede de la academia',
          venueTypeLabel: venue ? academyVenueTypeLabel(venue.type) : 'Pista propia',
          venueAddress: venue
            ? `${venue.address}${venue.city ? `, ${venue.city}` : ''}`
            : currentTenant.address,
          courtStatus,
          courtStatusLabel: academyPublicCourtStatusLabel(courtStatus),
          costSummary: venue ? formatAcademyVenueCostSummary(venue) : 'Incluida en la cuota',
          cancellationPolicy: policy,
          levelRange: g.levelRange,
          enrolled: g.students.length,
          capacity: g.maxStudents,
          monthlyFee: g.monthlyFee,
        };
      }),
    [academyState.groups, academyVenues, recoveryNoticeHours, currentTenant.address]
  );

  const selectedGroup = useMemo(
    () => academyGroups.find((g) => g.name === selectedGroupLabel) || null,
    [academyGroups, selectedGroupLabel]
  );
  const selectedGroupIsFull = selectedGroup
    ? selectedGroup.enrolled >= selectedGroup.capacity
    : false;
  const generalPolicy = useMemo(
    () =>
      formatAcademyDoubleCancellationPolicy(
        recoveryNoticeHours,
        academyVenues[0] || ACADEMY_ELITE_VENUES[0]
      ),
    [academyVenues, recoveryNoticeHours]
  );

  const academyPrograms = useMemo(
    () => buildAcademyPrograms(academyState.groups),
    [academyState.groups]
  );

  const metrics = useMemo(
    () => computeAcademyMetrics(academyState.groups, ACADEMY_ELITE_MONITORS),
    [academyState.groups]
  );

  const filteredGroups = useMemo(() => {
    if (groupFilter === 'all') return academyGroups;
    return academyGroups.filter((g) => g.category === groupFilter);
  }, [academyGroups, groupFilter]);

  const scrollToAdmission = (label?: string) => {
    if (label) {
      setSelectedGroupLabel(label);
      setSubmitted(false);
    }
    const el = document.getElementById('admision');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentPhone.trim()) return;
    setSubmitted(true);
    if (selectedGroup && selectedGroupIsFull) {
      triggerDemoToast(
        'Añadido a lista de espera',
        `Hemos registrado tu solicitud de lista de espera para "${selectedGroup.name}" (${selectedGroup.venueName}). Te avisaremos si queda una plaza libre.`,
        'info'
      );
      return;
    }
    triggerDemoToast(
      'Solicitud registrada',
      `Hemos recibido tu consulta para "${selectedGroupLabel}". El equipo técnico de ${currentTenant.shortName} contactará contigo.`,
      'success'
    );
  };

  const whatsappHref = `https://wa.me/${currentTenant.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    currentTenant.settings.whatsappGreetingMessage ||
      `Hola, me gustaría recibir información sobre grupos y prueba de nivel en ${currentTenant.shortName}.`
  )}`;

  const navLinks = [
    { id: 'escuela', label: 'Escuela' },
    { id: 'grupos', label: 'Grupos' },
    { id: 'monitores', label: 'Monitores' },
    { id: 'admision', label: 'Inscripción' },
  ];

  return (
    <RolePublicShell
      brandName={currentTenant.shortName || 'Academia Pádel Élite'}
      brandSubtitle="Escuela formativa de pádel con grupos reducidos, monitores titulados y seguimiento continuo en Galicia."
      navLinks={navLinks}
      ctaLabel="Solicitar prueba"
      onCtaClick={() => scrollToAdmission('Prueba de nivel gratuita')}
      contactEmail={currentTenant.contactEmail}
      contactPhone={currentTenant.contactPhone}
      locationLabel={currentTenant.address}
      whatsappNumber={currentTenant.whatsappNumber}
      whatsappMessage={currentTenant.settings.whatsappGreetingMessage}
    >
      {/* Hero */}
      <section className="bg-white dark:bg-[var(--club-brand-dark)] text-[#0B1A2D] dark:text-white border-b border-slate-200/80 dark:border-[var(--club-brand-border)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tracking-wide">
                Academia de pádel · {currentTenant.city}
              </p>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] text-balance">
                {currentTenant.branding.heroTitle ||
                  'Formación técnica y grupos por niveles para todas las edades'}
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {currentTenant.branding.heroSubtitle ||
                  'Escuela estructurada desde iniciación infantil hasta tecnificación de competición, con monitores titulados y ratios reducidos.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToAdmission('Prueba de nivel gratuita')}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  Solicitar prueba de nivel
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 dark:border-white/20 text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>WhatsApp directo</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <RoleHeroMedia
                src={academyHeroImg}
                alt={`Entrenamiento grupal en ${currentTenant.shortName}`}
                captionTitle={currentTenant.shortName}
                captionMeta={`Lunes a sábado · ${currentTenant.city}`}
              />
            </div>
          </div>

          {/* Full-width derived KPI strip */}
          <div className="mt-10 pt-8 border-t border-slate-200/80 dark:border-[var(--club-brand-border)] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                {metrics.totalEnrolled}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Alumnos inscritos en grupos</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {metrics.groupsCount}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Grupos activos por nivel</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {metrics.openSpots}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Plazas disponibles ahora</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                {metrics.monitorsCount}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Monitores titulados</div>
            </div>
          </div>
        </div>
      </section>

      {/* Escuela y programas */}
      <section id="escuela" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 scroll-mt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Metodología y programas
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance">
                Itinerarios claros desde base hasta competición
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Cada alumno entrena en un grupo acorde a su nivel y edad, con sesiones planificadas por objetivos técnicos y tácticos.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#1A314D] bg-slate-200 dark:bg-[#0E2239] aspect-[4/3]">
              {!secondaryImgFailed ? (
                <img
                  src={academyIndoorImg}
                  alt="Zona de entrenamiento cubierto de la academia"
                  referrerPolicy="no-referrer"
                  onError={() => setSecondaryImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Centro de tecnificación cubierto
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-[#1A314D] border-t border-b border-slate-200 dark:border-[#1A314D]">
            {academyPrograms.map((program) => (
              <div key={program.index} className="py-7 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold text-[#0B1A2D] dark:text-white">
                    {program.index} {program.title}
                  </h3>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {program.meta}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {program.description}
                </p>
                <ul className="space-y-1.5 pt-1 text-sm text-slate-700 dark:text-slate-200">
                  {program.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Grupos y horarios */}
      <section
        id="grupos"
        className="bg-white dark:bg-[#0B1A2D] border-y border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Temporada en curso
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
                Grupos y horarios
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filtrar grupos por categoría"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] overflow-x-auto max-w-full"
            >
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'menores', label: 'Menores' },
                  { id: 'adultos', label: 'Adultos' },
                  { id: 'competicion', label: 'Competición' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGroupFilter(tab.id)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    groupFilter === tab.id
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
            {filteredGroups.map((group) => {
              const available = group.capacity - group.enrolled;
              return (
                <div
                  key={group.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span>{group.categoryLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{group.levelRange}</span>
                      <span aria-hidden="true"> · </span>
                      <span>Monitor: {group.coachName}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                      {group.name}
                    </h3>
                    <div className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                      {group.days} · {group.hours}
                    </div>
                    <div className="flex flex-wrap items-start gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-300 pt-0.5">
                      <span className="inline-flex items-start gap-1.5 break-words leading-snug">
                        <MapPin className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0 mt-0.5" />
                        <span className="break-words">
                          <strong className="text-[#0B1A2D] dark:text-white">{group.venueName}</strong>
                          {' · '}
                          {group.venueTypeLabel}
                          {' · '}
                          {group.courtName}
                        </span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          group.courtStatus === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                        }`}
                      >
                        {group.courtStatusLabel}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 break-words leading-snug">
                      {group.venueAddress} · Pista: {group.costSummary}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="text-base font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                        {group.monthlyFee} €/mes
                      </div>
                      <div
                        className={`text-xs font-medium tabular-nums ${
                          available > 0
                            ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {available > 0
                          ? `${available} ${available === 1 ? 'plaza libre' : 'plazas libres'} (${group.enrolled}/${group.capacity})`
                          : `Completo (${group.enrolled}/${group.capacity})`}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToAdmission(group.name)}
                      className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-opacity ${
                        available > 0
                          ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] hover:opacity-90'
                          : 'border border-slate-300 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45]'
                      }`}
                    >
                      {available > 0 ? 'Solicitar plaza' : 'Lista de espera'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Monitores */}
      <section id="monitores" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8 scroll-mt-16">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
            Equipo docente
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
            Monitores titulados de la academia
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {formatMonitorCountPhrase(ACADEMY_ELITE_MONITORS.length)} con formación reglada y experiencia directa en formación base y competición autonómica.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ACADEMY_ELITE_MONITORS.map((monitor) => (
            <article
              key={monitor.id}
              className="rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-extrabold"
                  style={{
                    backgroundColor: 'var(--club-primary)',
                    color: 'var(--club-primary-ink)',
                  }}
                >
                  {monitor.initials}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">{monitor.name}</h3>
                  <p className="text-xs font-medium text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] mt-0.5">
                    {monitor.roleTitle}
                  </p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {monitor.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] text-xs text-slate-500 dark:text-slate-400">
                <span>{monitor.certification}</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{monitor.experienceYears} años exp.</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Admisión y contacto */}
      <section
        id="admision"
        className="bg-white dark:bg-[#0B1A2D] border-t border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                Inscripción y prueba de nivel
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance">
                Encuentra tu grupo ideal en menos de 24 horas
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Déjanos tus datos y coordinamos una prueba de nivel gratuita de 20 minutos para ubicarte con compañeros de ritmo similar.
              </p>
              <div className="pt-3 border-t border-slate-200 dark:border-[#1A314D] space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <div className="font-semibold text-[#0B1A2D] dark:text-white">Horarios de secretaría</div>
                <div>Lunes a sábado · 09:00 – 22:00</div>
                <div>{currentTenant.address}</div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-4">
                  <div className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    {selectedGroup && selectedGroupIsFull
                      ? 'Anotado en lista de espera'
                      : 'Solicitud recibida correctamente'}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedGroup && selectedGroupIsFull ? (
                      <>
                        El grupo <strong>{selectedGroup.name}</strong> ({selectedGroup.venueName}) está completo ({selectedGroup.enrolled}/{selectedGroup.capacity}). Hemos guardado a <strong>{studentName}</strong> en la lista de espera y te avisaremos al{' '}
                        <span className="tabular-nums font-medium">{studentPhone}</span> si se libera una plaza.
                      </>
                    ) : (
                      <>
                        Hemos anotado la solicitud de <strong>{studentName}</strong> para{' '}
                        <strong>{selectedGroupLabel}</strong>
                        {selectedGroup ? (
                          <>
                            {' '}en <strong>{selectedGroup.venueName}</strong> ({selectedGroup.courtName} · {selectedGroup.courtStatusLabel})
                          </>
                        ) : null}
                        . Te llamaremos al{' '}
                        <span className="tabular-nums font-medium">{studentPhone}</span> para confirmar horario de prueba.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setStudentName('');
                      setStudentPhone('');
                      setStudentEmail('');
                      setNotes('');
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-300 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer hover:bg-white dark:hover:bg-[#132A45]"
                  >
                    Enviar otra consulta
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#0E2239] p-6 sm:p-8 space-y-4"
                >
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Programa o grupo de interés (sede, horario y estado de pista)
                    </span>
                    <div role="radiogroup" aria-label="Programa o grupo de interés" className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selectedGroupLabel === 'Prueba de nivel gratuita'}
                        onClick={() => setSelectedGroupLabel('Prueba de nivel gratuita')}
                        className={`w-full p-3.5 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                          selectedGroupLabel === 'Prueba de nivel gratuita'
                            ? 'bg-white dark:bg-[#132A45] border-[var(--club-primary)] dark:border-[var(--club-accent)] ring-1 ring-[var(--club-primary)]/20 dark:ring-[var(--club-accent)]/30'
                            : 'bg-white/70 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                            Prueba de nivel gratuita
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 break-words leading-snug">
                            Sesión orientativa de 20 min para asignarte grupo y sede adecuados.
                          </div>
                        </div>
                        {selectedGroupLabel === 'Prueba de nivel gratuita' && (
                          <Check className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0 mt-0.5" />
                        )}
                      </button>

                      {academyGroups.map((g) => {
                        const isSelected = selectedGroupLabel === g.name;
                        const free = Math.max(0, g.capacity - g.enrolled);
                        return (
                          <button
                            key={g.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setSelectedGroupLabel(g.name)}
                            className={`w-full p-3.5 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                              isSelected
                                ? 'bg-white dark:bg-[#132A45] border-[var(--club-primary)] dark:border-[var(--club-accent)] ring-1 ring-[var(--club-primary)]/20 dark:ring-[var(--club-accent)]/30'
                                : 'bg-white/70 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] hover:border-slate-300'
                            }`}
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                                <span className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                                  {g.name}
                                </span>
                                <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                                  {g.monthlyFee} €/mes
                                </span>
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-300 break-words leading-snug">
                                {g.venueName} ({g.venueTypeLabel}) · {g.courtName}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px]">
                                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                                  {g.days} · {g.hours}
                                </span>
                                <span
                                  className={`font-bold ${
                                    g.courtStatus === 'confirmed'
                                      ? 'text-emerald-700 dark:text-emerald-300'
                                      : 'text-amber-800 dark:text-amber-300'
                                  }`}
                                >
                                  {g.courtStatusLabel}
                                </span>
                                <span
                                  className={`font-semibold tabular-nums ${
                                    free > 0
                                      ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {free > 0 ? `${free} ${free === 1 ? 'plaza libre' : 'plazas libres'}` : `Completo (${g.enrolled}/${g.capacity})`}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="acad-name" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Nombre y apellidos
                      </label>
                      <input
                        id="acad-name"
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Ej. Marta García"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="acad-phone" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Teléfono de contacto
                      </label>
                      <input
                        id="acad-phone"
                        type="tel"
                        required
                        value={studentPhone}
                        onChange={(e) => setStudentPhone(e.target.value)}
                        placeholder="+34 600 00 00 00"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="acad-email" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Correo electrónico (opcional)
                      </label>
                      <input
                        id="acad-email"
                        type="email"
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        placeholder="nombre@correo.es"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="acad-slot" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Franja preferente
                      </label>
                      <select
                        id="acad-slot"
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                      >
                        <option>Mañanas (10:00 – 12:00)</option>
                        <option>Tardes (17:30 – 20:45)</option>
                        <option>Viernes tarde</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="acad-notes" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Experiencia previa o comentarios (opcional)
                    </label>
                    <textarea
                      id="acad-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Indica edad si es escuela de menores o nivel aproximado."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    />
                  </div>

                  {/* Resumen previo a la inscripción y doble política de cancelación */}
                  <div className="rounded-xl bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Resumen antes de enviar
                      </div>
                      {selectedGroup && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            selectedGroup.courtStatus === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                          }`}
                        >
                          {selectedGroup.courtStatusLabel}
                        </span>
                      )}
                    </div>

                    {selectedGroup ? (
                      <div className="space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-snug">
                        <div className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">
                          {selectedGroup.name} · {selectedGroup.monthlyFee} €/mes
                        </div>
                        <div className="break-words">
                          <strong>Sede:</strong> {selectedGroup.venueName} ({selectedGroup.venueTypeLabel}) · {selectedGroup.courtName}
                        </div>
                        <div className="break-words text-slate-600 dark:text-slate-300">
                          {selectedGroup.venueAddress}
                        </div>
                        <div className="tabular-nums">
                          <strong>Horario:</strong> {selectedGroup.days} · {selectedGroup.hours} · <strong>Plazas:</strong>{' '}
                          {selectedGroupIsFull
                            ? `Completo (${selectedGroup.enrolled}/${selectedGroup.capacity}) — inscripción en lista de espera`
                            : `${selectedGroup.capacity - selectedGroup.enrolled} libre(s) (${selectedGroup.enrolled}/${selectedGroup.capacity})`}
                        </div>
                        <div className="break-words">
                          <strong>Coste de pista:</strong> {selectedGroup.costSummary}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-snug">
                        <div className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                          Prueba de nivel gratuita
                        </div>
                        <div className="break-words text-slate-600 dark:text-slate-300">
                          Sedes activas de la academia: {academyVenues.map((v) => `${v.name} (${academyVenueTypeLabel(v.type)})`).join(' · ')}.
                        </div>
                      </div>
                    )}

                    <div className="pt-2.5 border-t border-slate-200 dark:border-[#1A314D] space-y-1 text-[11.5px] text-slate-600 dark:text-slate-300 leading-snug">
                      <div className="font-bold text-[#0B1A2D] dark:text-white">
                        Doble política de cancelación
                      </div>
                      <p className="break-words">
                        {(selectedGroup?.cancellationPolicy || generalPolicy).classPolicy}
                      </p>
                      <p className="break-words">
                        {(selectedGroup?.cancellationPolicy || generalPolicy).courtPolicy}
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      selectedGroupIsFull
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-white border border-slate-300 dark:border-[#1A314D] hover:opacity-90'
                        : 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                    }`}
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {selectedGroupIsFull
                        ? 'Unirme a lista de espera'
                        : 'Enviar solicitud de inscripción'}
                    </span>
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
