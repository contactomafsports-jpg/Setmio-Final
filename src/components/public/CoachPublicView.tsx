import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import coachHeroImg from '../../assets/images/coach_private_session_1796926784415.jpg';
import coachBonosImg from '../../assets/images/cap_coach_bonos_1796928674820.jpg';
import { loadIndependentCoachState } from '../coach/independentCoachData';
import { RolePublicShell, RoleHeroMedia } from './RolePublicShell';
import { Check, MessageCircle, Send } from 'lucide-react';

function formatMoney(amount: number): string {
  return `${Math.round(amount).toLocaleString('es-ES')}\u00A0€`;
}

export const CoachPublicView: React.FC = () => {
  const { currentTenant, triggerDemoToast } = useApp();
  const coachState = useMemo(() => loadIndependentCoachState(), []);

  const [selectedOption, setSelectedOption] = useState('Clase individual (60 min)');
  const [selectedDay, setSelectedDay] = useState('Lunes');
  const [selectedSlot, setSelectedSlot] = useState('17:30');
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentLevel, setStudentLevel] = useState('Intermedio (3.0 – 4.0)');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [bonoImgFailed, setBonoImgFailed] = useState(false);

  const metrics = useMemo(() => {
    const activeStudents = coachState.students.filter((s) => s.status === 'active').length;
    const enabledDays = coachState.schedule.filter((d) => d.enabled);
    const totalWeeklySlots = enabledDays.reduce((sum, d) => sum + d.slots.length, 0);
    return {
      activeStudents,
      enabledDaysCount: enabledDays.length,
      totalWeeklySlots,
      individualRate: coachState.settings.individualRate,
    };
  }, [coachState]);

  const classFormats = useMemo(
    () => [
      {
        id: 'individual',
        label: 'Individual · 60 min',
        title: 'Clase individual',
        price: `${formatMoney(coachState.settings.individualRate)} / sesión`,
        description:
          'Trabajo técnico personalizado con foco en tu golpe más débil, corrección postural y lectura de puntos en directo.',
        points: [
          'Plan de trabajo individual según objetivo',
          'Bolas nuevas y material técnico incluidos',
          'Resumen escrito con tareas tras la sesión',
        ],
      },
      {
        id: 'pair',
        label: 'Pareja · 60 min',
        title: 'Clase en pareja',
        price: `${formatMoney(coachState.settings.pairRate)} / sesión`,
        description:
          'Coordinación entre drive y revés, cobertura central, saque y resto, y subidas sincronizadas a la red.',
        points: [
          `${formatMoney(coachState.settings.pairRate / 2)} por jugador`,
          'Situaciones reales de partido y tie-break',
          'Estrategia adaptada a rivales habituales',
        ],
      },
      {
        id: 'group',
        label: 'Grupo reducido · 60 min',
        title: 'Grupo de 3 o 4 alumnos',
        price: `${formatMoney(coachState.settings.groupRate)} / grupo`,
        description:
          'Dinámica intensa con ejercicios rotativos y puntos condicionados para mejorar consistencia y ritmo competitivo.',
        points: [
          'Máximo 4 jugadores por sesión',
          'Trabajo táctico ofensivo y defensivo',
          'Horarios entre semana y sábados por la mañana',
        ],
      },
    ],
    [coachState.settings]
  );

  const passes = useMemo(() => {
    const base5 = coachState.settings.individualRate * 5;
    const base10 = coachState.settings.individualRate * 10;
    const saving5 = Math.max(0, base5 - coachState.settings.pass5Rate);
    const saving10 = Math.max(0, base10 - coachState.settings.pass10Rate);
    return [
      {
        id: 'pass-5',
        title: 'Bono 5 clases individuales',
        price: formatMoney(coachState.settings.pass5Rate),
        perSession: `${formatMoney(coachState.settings.pass5Rate / 5)} / clase`,
        saving: saving5 > 0 ? `Ahorras ${formatMoney(saving5)}` : 'Tarifa flexible',
        validity: 'Validez de 2 meses',
        features: [
          '5 sesiones de 60 minutos',
          `Cancelación sin coste hasta ${coachState.settings.cancellationHours} h antes`,
          'Reserva prioritaria en horarios disponibles',
        ],
        featured: false,
      },
      {
        id: 'pass-10',
        title: 'Bono 10 clases individuales',
        price: formatMoney(coachState.settings.pass10Rate),
        perSession: `${formatMoney(coachState.settings.pass10Rate / 10)} / clase`,
        saving: saving10 > 0 ? `Ahorras ${formatMoney(saving10)}` : 'Máxima continuidad',
        validity: 'Validez de 4 meses',
        features: [
          '10 sesiones de 60 minutos',
          'Revisión en vídeo al inicio y cierre del bloque',
          'Seguimiento directo de objetivos por WhatsApp',
        ],
        featured: true,
      },
    ];
  }, [coachState.settings]);

  const enabledDays = useMemo(
    () => coachState.schedule.filter((d) => d.enabled && d.slots.length > 0),
    [coachState.schedule]
  );

  const activeDaySlots = useMemo(() => {
    const found = enabledDays.find((d) => d.dayLabel === selectedDay) || enabledDays[0];
    return found ? found.slots : [];
  }, [enabledDays, selectedDay]);

  const scrollToReserve = (option?: string) => {
    if (option) {
      setSelectedOption(option);
      setSubmitted(false);
    }
    const target = document.getElementById('reservar');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentPhone.trim()) return;
    setSubmitted(true);
    triggerDemoToast(
      'Solicitud de clase enviada',
      `${coachState.profile.name} confirmará disponibilidad para "${selectedOption}" (${selectedDay} · ${selectedSlot}).`,
      'success'
    );
  };

  const whatsappHref = `https://wa.me/${coachState.profile.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    coachState.webConfig.whatsappGreeting
  )}`;

  const navLinks = [
    { id: 'perfil', label: 'Perfil' },
    { id: 'clases', label: 'Clases' },
    { id: 'bonos', label: 'Bonos' },
    { id: 'reservar', label: 'Reservar' },
  ];

  return (
    <RolePublicShell
      brandName={coachState.profile.name}
      brandSubtitle={`${coachState.profile.title} · ${coachState.profile.specialty}`}
      navLinks={navLinks}
      ctaLabel="Reservar clase"
      onCtaClick={() => scrollToReserve('Clase individual (60 min)')}
      contactEmail={coachState.profile.email}
      contactPhone={coachState.profile.phone}
      locationLabel={coachState.profile.city}
      whatsappNumber={coachState.profile.phone}
      whatsappMessage={coachState.webConfig.whatsappGreeting}
    >
      {/* Hero */}
      <section id="perfil" className="bg-white dark:bg-[var(--club-brand-dark)] text-[#0B1A2D] dark:text-white border-b border-slate-200/80 dark:border-[var(--club-brand-border)] scroll-mt-16 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tracking-wide">
                {coachState.profile.certification} · {coachState.profile.city}
              </p>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] text-balance">
                {coachState.webConfig.heroTitle}
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {coachState.profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToReserve('Clase individual (60 min)')}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  Reservar clase
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 dark:border-white/20 text-[#0B1A2D] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>Consultar disponibilidad</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <RoleHeroMedia
                src={coachHeroImg}
                alt={`Sesión privada con ${coachState.profile.name}`}
                captionTitle={coachState.profile.name}
                captionMeta={coachState.profile.title}
              />
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-200/80 dark:border-[var(--club-brand-border)] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                {metrics.activeStudents}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Alumnos activos</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {formatMoney(metrics.individualRate)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Clase individual / 60 min</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {metrics.totalWeeklySlots}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Franjas semanales abiertas</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums">
                {metrics.enabledDaysCount} días
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Disponibilidad por semana</div>
            </div>
          </div>
        </div>
      </section>

      {/* Clases */}
      <section id="clases" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10 scroll-mt-16">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
            Formatos de entrenamiento
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white">
            Clases individuales, en pareja y grupos reducidos
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Elige el formato que mejor encaje con tu calendario y tu objetivo técnico actual.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {classFormats.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.label}
                  </div>
                  <h3 className="text-xl font-bold text-[#0B1A2D] dark:text-white mt-1">
                    {item.title}
                  </h3>
                  <div className="text-2xl font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums mt-2">
                    {item.price}
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>

                <ul className="space-y-2 pt-3 border-t border-slate-100 dark:border-[#1A314D] text-sm text-slate-700 dark:text-slate-200">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => scrollToReserve(`${item.title} (${item.price})`)}
                className="w-full min-h-[42px] px-5 py-2.5 rounded-full bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] text-xs font-bold hover:opacity-90 cursor-pointer"
              >
                Solicitar horario
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Bonos */}
      <section
        id="bonos"
        className="bg-white dark:bg-[#0B1A2D] border-y border-slate-200/80 dark:border-[#1A314D] scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                  Bonos de sesiones
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance">
                  Entrena con continuidad y mejor tarifa por sesión
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Control directo de tus sesiones consumidas y restantes en cada reserva, sin permanencias ni recargos.
                </p>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#1A314D] aspect-[4/3] bg-slate-200 dark:bg-[#0E2239]">
                {!bonoImgFailed ? (
                  <img
                    src={coachBonosImg}
                    alt="Planificación de bonos y sesiones personalizadas"
                    referrerPolicy="no-referrer"
                    onError={() => setBonoImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-500">
                    Bonos de entrenamiento
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {passes.map((pass) => (
                <article
                  key={pass.id}
                  className={`rounded-2xl p-6 sm:p-7 space-y-4 ${
                    pass.featured
                      ? 'bg-[var(--club-brand-dark)] text-white border border-[var(--club-accent)]'
                      : 'bg-[#F5F7F8] dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div>
                      <div
                        className={`text-xs font-semibold ${
                          pass.featured
                            ? 'text-[var(--club-emphasis-dark)]'
                            : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                        }`}
                      >
                        {pass.validity} · {pass.saving}
                      </div>
                      <h3 className={`text-xl font-bold mt-1 ${pass.featured ? 'text-white' : 'text-[#0B1A2D] dark:text-white'}`}>
                        {pass.title}
                      </h3>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <div className={`text-2xl sm:text-3xl font-bold tabular-nums ${pass.featured ? 'text-[var(--club-emphasis-dark)]' : 'text-[#0B1A2D] dark:text-white'}`}>
                        {pass.price}
                      </div>
                      <div className={`text-xs tabular-nums ${pass.featured ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                        {pass.perSession}
                      </div>
                    </div>
                  </div>

                  <ul
                    className={`space-y-2 pt-3 border-t text-sm ${
                      pass.featured
                        ? 'border-[var(--club-brand-border)] text-slate-200'
                        : 'border-slate-200/80 dark:border-[#1A314D] text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {pass.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            pass.featured
                              ? 'text-[var(--club-emphasis-dark)]'
                              : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => scrollToReserve(`${pass.title} (${pass.price})`)}
                      className={`min-h-[42px] px-6 py-2.5 rounded-full text-xs font-bold cursor-pointer hover:opacity-90 ${
                        pass.featured
                          ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                          : 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-white/10 dark:text-white'
                      }`}
                    >
                      Solicitar bono
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Opiniones de alumnos + disponibilidad */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-slate-200 dark:border-[#1A314D] pb-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
              Testimonios
            </p>
            <h2 className="text-2xl font-bold text-[#0B1A2D] dark:text-white">
              Progreso real de alumnos
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              Opiniones de jugadores que entrenan de forma regular con {coachState.profile.name} en {coachState.profile.city}.
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-[#1A314D]">
            <blockquote className="pb-5 space-y-1.5">
              <p className="text-sm text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
                "En cuatro semanas gané seguridad en la salida de doble pared y reduje mucho los errores en bolas rápidas."
              </p>
              <footer className="text-xs text-slate-500 dark:text-slate-400">
                Lucía Fernández · Nivel 3.45 · Alumna individual
              </footer>
            </blockquote>
            <blockquote className="pt-5 space-y-1.5">
              <p className="text-sm text-[#0B1A2D] dark:text-slate-200 leading-relaxed">
                "Las sesiones en pareja van directas al grano: menos charla y más repeticiones con correcciones fáciles de aplicar en partido."
              </p>
              <footer className="text-xs text-slate-500 dark:text-slate-400">
                Diego Pardo · Nivel 3.65 · Alumno en pareja
              </footer>
            </blockquote>
          </div>
        </div>

        {/* Reserva de clase */}
        <div id="reservar" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start scroll-mt-16">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
              Reserva directa
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-white text-balance">
              Solicita tu clase o bono
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Escoge el día y la franja orientativa que prefieras. Te confirmamos directamente por teléfono o WhatsApp.
            </p>
            <div className="pt-3 border-t border-slate-200 dark:border-[#1A314D] divide-y divide-slate-200/70 dark:divide-[#1A314D] text-xs">
              {enabledDays.map((day) => (
                <div key={day.dayKey} className="py-2 flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0B1A2D] dark:text-white">{day.dayLabel}</span>
                  <span className="text-slate-600 dark:text-slate-300 tabular-nums">{day.slots.join(' · ')}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#0E2239] p-6 sm:p-8 space-y-4">
                <div className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                  Reserva solicitada
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Hemos registrado la petición de <strong>{studentName}</strong> para{' '}
                  <strong>{selectedOption}</strong> el <strong>{selectedDay}</strong> a las{' '}
                  <strong className="tabular-nums">{selectedSlot}</strong>. Te confirmaremos en el{' '}
                  <span className="tabular-nums font-medium">{studentPhone}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setStudentName('');
                    setStudentPhone('');
                    setNotes('');
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-full border border-slate-300 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white cursor-pointer"
                >
                  Solicitar otra clase
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#0E2239] p-6 sm:p-8 space-y-4"
              >
                <div className="space-y-1">
                  <label htmlFor="coach-opt" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Modalidad o bono
                  </label>
                  <select
                    id="coach-opt"
                    value={selectedOption}
                    onChange={(e) => setSelectedOption(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                  >
                    <option value="Clase individual (60 min)">Clase individual ({formatMoney(coachState.settings.individualRate)})</option>
                    <option value="Clase en pareja (60 min)">Clase en pareja ({formatMoney(coachState.settings.pairRate)})</option>
                    <option value="Grupo de 3 o 4 alumnos">Grupo reducido ({formatMoney(coachState.settings.groupRate)})</option>
                    <option value="Bono 5 clases individuales">Bono 5 clases ({formatMoney(coachState.settings.pass5Rate)})</option>
                    <option value="Bono 10 clases individuales">Bono 10 clases ({formatMoney(coachState.settings.pass10Rate)})</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="coach-day" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Día preferido
                    </label>
                    <select
                      id="coach-day"
                      value={selectedDay}
                      onChange={(e) => {
                        const nextDay = e.target.value;
                        setSelectedDay(nextDay);
                        const match = enabledDays.find((d) => d.dayLabel === nextDay);
                        if (match?.slots[0]) setSelectedSlot(match.slots[0]);
                      }}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    >
                      {enabledDays.map((d) => (
                        <option key={d.dayKey} value={d.dayLabel}>
                          {d.dayLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="coach-slot" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Hora orientativa
                    </label>
                    <select
                      id="coach-slot"
                      value={selectedSlot}
                      onChange={(e) => setSelectedSlot(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    >
                      {activeDaySlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="coach-name" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Nombre completo
                    </label>
                    <input
                      id="coach-name"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Ej. Javier Morales"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="coach-phone" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="coach-phone"
                      type="tel"
                      required
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="+34 600 00 00 00"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="coach-level" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Nivel actual
                  </label>
                  <select
                    id="coach-level"
                    value={studentLevel}
                    onChange={(e) => setStudentLevel(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                  >
                    <option>Iniciación (1.5 – 2.5)</option>
                    <option>Intermedio (3.0 – 4.0)</option>
                    <option>Competición (4.25+)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="coach-notes" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Objetivo o golpe a mejorar (opcional)
                  </label>
                  <textarea
                    id="coach-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Bandeja cruzada, defensa de doble pared o juego en red."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] text-sm text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--club-accent)]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>Confirmar solicitud de clase</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </RolePublicShell>
  );
};
