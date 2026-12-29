import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  GraduationCap,
  Landmark,
  Lightbulb,
  LockKeyhole,
  Power,
  Sliders,
  Thermometer,
  Video,
  Wifi,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import { getCorporateCommon, getFeaturesCopy } from '../../locales/corporate';
import { RoleSelectorModal } from '../common/RoleSelectorModal';
import {
  CorporateContainer,
  CorporateDirectAttentionBand,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { CORPORATE_MODULES } from './corporate/corporateData';
import {
  FeaturesCtaBanner,
  FeaturesPrimaryButton,
  FeaturesRevealBlock,
  FeaturesSecondaryButton,
  RelatedModulesCarousel,
  usePrefersReducedMotion,
} from './FeaturesView';

interface ModulosDomoticaPageProps {
  onBack?: () => void;
  onOpenDemo?: () => void;
  onOpenRegister?: () => void;
}

type HardwareCategory = 'all' | 'energy' | 'access' | 'media';

interface DomoticaItem {
  id: string;
  order: string;
  category: Exclude<HardwareCategory, 'all'>;
  categoryLabel: string;
  title: string;
  desc: string;
  specs: string[];
  benefit: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DOMOTICA_ITEMS: DomoticaItem[] = [
  {
    id: 'iluminacion-led',
    order: '01',
    category: 'energy',
    categoryLabel: 'Iluminación y Energía',
    title: 'Control de Iluminación LED por Pista',
    desc: 'Encendido y apagado sincronizado automáticamente con cada reserva confirmada, clase o torneo.',
    specs: [
      'Encendido de cortesía 5 minutos antes del partido',
      'Apagado retardado configurable para salida segura',
      'Memoria horaria local ante cortes puntuales de red',
      'Activación manual puntual desde el cuadrante en recepción',
    ],
    benefit: 'Evita focos encendidos sin partido',
    icon: Lightbulb,
  },
  {
    id: 'accesos-pin',
    order: '02',
    category: 'access',
    categoryLabel: 'Control de Accesos',
    title: 'Cerraduras y Tornos con PIN Dinámico',
    desc: 'Cada jugador recibe un código único válido únicamente durante la franja reservada.',
    specs: [
      'Generación automática al confirmar la reserva o pago dividido',
      'Ventana temporal estricta de acceso previo y salida',
      'Compatible con puertas peatonales, portones y tornos de entrada',
      'Registro auditable de accesos para clubes y ayuntamientos',
    ],
    benefit: 'Operación autónoma sin entrega de llaves',
    icon: LockKeyhole,
  },
  {
    id: 'climatizacion-indoor',
    order: '03',
    category: 'energy',
    categoryLabel: 'Iluminación y Energía',
    title: 'Climatización y Deshumidificación Indoor',
    desc: 'Programación inteligente de extracción y clima en naves cubiertas según ocupación real de pistas.',
    specs: [
      'Arranque vinculado al porcentaje de ocupación de franja',
      'Apagado automático al finalizar la última reserva del día',
      'Prevención de condensación en cristales y moqueta',
      'Control por zonas de pista o vestuarios',
    ],
    benefit: 'Eficiencia térmica en naves indoor',
    icon: Thermometer,
  },
  {
    id: 'lectura-qr',
    order: '04',
    category: 'access',
    categoryLabel: 'Control de Accesos',
    title: 'Lectores QR y Acceso desde Móvil',
    desc: 'Validación instantánea en entrada o recepción mediante el pase de reserva desde el móvil.',
    specs: [
      'Lectura rápida desde pantalla móvil sin aplicaciones adicionales',
      'Validación de bonos de socio y reservas confirmadas',
      'Control diferenciado para socios, abonados o alumnos',
      'Integración directa con el cuadrante del club',
    ],
    benefit: 'Entrada ágil sin colas en horas punta',
    icon: Wifi,
  },
  {
    id: 'grabacion-puntos',
    order: '05',
    category: 'media',
    categoryLabel: 'Pistas y Señalización',
    title: 'Cámaras de Repetición y Marcadores',
    desc: 'Botón en pista o app para guardar mejores puntos y mostrar el marcador en pantalla.',
    specs: [
      'Inicio y cierre automático vinculados al horario del partido',
      'Descarga directa del vídeo para los jugadores participantes',
      'Marcador visible en pantalla de pista sincronizado desde móvil',
      'Sin grabación de sesiones no autorizadas',
    ],
    benefit: 'Valor añadido diferencial para socios',
    icon: Video,
  },
  {
    id: 'pantallas-sede',
    order: '06',
    category: 'media',
    categoryLabel: 'Pistas y Señalización',
    title: 'Pantallas Informativas de Sede',
    desc: 'Monitores en recepción o zona social mostrando próximas pistas, partidos abiertos y cuadros de torneo.',
    specs: [
      'Actualización automática del orden de juego y pistas asignadas',
      'Vista limpia de horarios para torneos y ligas de fin de semana',
      'Modo día y noche acorde a la identidad del club',
      'Funciona en cualquier navegador de Smart TV o monitor',
    ],
    benefit: 'Orientación inmediata en el club',
    icon: Sliders,
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Confirmación en el cuadrante',
    desc: 'El módulo 01 valida una reserva, clase de escuela o partido de torneo con fecha, pista y franja exacta.',
  },
  {
    number: '02',
    title: 'Emisión de PIN o pase QR',
    desc: 'Se genera al instante una credencial única con validez temporal estricta para las puertas autorizadas.',
  },
  {
    number: '03',
    title: 'Encendido LED automático',
    desc: 'El cuadro eléctrico activa los focos de esa pista minutos antes del inicio para que todo esté listo al entrar.',
  },
  {
    number: '04',
    title: 'Cierre temporal y registro',
    desc: 'Al concluir la franja y el margen de cortesía, se apaga la iluminación y queda registrado el histórico de accesos.',
  },
];

const IDEAL_PROFILES: {
  id: 'clubes' | 'administraciones' | 'escuelas';
  path: string;
  pageKey: PublicPage;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'clubes',
    path: '/soluciones/clubes',
    pageKey: 'solution_clubs',
    title: 'Clubes de Pádel',
    desc: 'Opera primeras y últimas franjas del día sin recepción presencial y evita circuitos encendidos sin partido.',
    icon: Building2,
  },
  {
    id: 'administraciones',
    path: '/soluciones/administraciones',
    pageKey: 'solution_councils',
    title: 'Administraciones Públicas',
    desc: 'Controla accesos municipales por PIN temporal, tasas de empadronado y registro completo de aperturas.',
    icon: Landmark,
  },
  {
    id: 'escuelas',
    path: '/soluciones/escuelas',
    pageKey: 'solution_schools',
    title: 'Escuelas',
    desc: 'Sincroniza el encendido eléctrico y acceso de monitores con el calendario fijo de grupos y clases.',
    icon: GraduationCap,
  },
];

export function ModulosDomoticaPage({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister,
}: ModulosDomoticaPageProps) {
  const { setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const common = getCorporateCommon(language);
  const copy = getFeaturesCopy(language);
  const domotica = copy.domotica;
  const reducedMotion = usePrefersReducedMotion();

  const [simCourtLight, setSimCourtLight] = useState<boolean>(true);
  const [simDoorLocked, setSimDoorLocked] = useState<boolean>(true);
  const [simKeyInput, setSimKeyInput] = useState<string>('');
  const [simAccessStatus, setSimAccessStatus] = useState<'idle' | 'granted' | 'denied'>('idle');
  const [selectedCategory, setSelectedCategory] = useState<HardwareCategory>('all');
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);

  void _onBack;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = domotica.pageTitle;
    }
  }, [domotica.pageTitle]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleOpenRegisterClick = () => {
    if (onOpenRegister) {
      onOpenRegister();
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleOpenDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setLocalDemoModalOpen(true);
    }
  };

  const handleTestPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = simKeyInput.replace('#', '').trim();
    if (cleaned === '4829' || cleaned === '1234') {
      setSimAccessStatus('granted');
      setSimDoorLocked(false);
      setTimeout(() => {
        setSimDoorLocked(true);
        setSimAccessStatus('idle');
        setSimKeyInput('');
      }, 3000);
    } else {
      setSimAccessStatus('denied');
      setTimeout(() => setSimAccessStatus('idle'), 2500);
    }
  };

  const categories: { id: HardwareCategory; label: string; count: number }[] = [
    { id: 'all', label: domotica.filters.all, count: DOMOTICA_ITEMS.length },
    {
      id: 'energy',
      label: domotica.filters.energy,
      count: DOMOTICA_ITEMS.filter((i) => i.category === 'energy').length,
    },
    {
      id: 'access',
      label: domotica.filters.access,
      count: DOMOTICA_ITEMS.filter((i) => i.category === 'access').length,
    },
    {
      id: 'media',
      label: domotica.filters.media,
      count: DOMOTICA_ITEMS.filter((i) => i.category === 'media').length,
    },
  ];

  const visibleItems =
    selectedCategory === 'all'
      ? DOMOTICA_ITEMS
      : DOMOTICA_ITEMS.filter((item) => item.category === selectedCategory);

  const domoticaModule = CORPORATE_MODULES.find((m) => m.id === 'domotica-accesos');
  const domoticaModCopy = copy.modules['domotica-accesos'];
  const otherModules = CORPORATE_MODULES.filter((m) => m.id !== 'domotica-accesos').sort(
    (a, b) => Number(a.order) - Number(b.order)
  );

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. BREADCRUMB & HERO SUMMARY (ALIGNED WITH MODULES 01-08) */}
      <section className="border-b border-slate-200/80 dark:border-white/[0.12] py-7 sm:py-11">
        <CorporateContainer className="space-y-6 sm:space-y-8">
          <nav
            aria-label={common.breadcrumbs.ariaLabel}
            className="flex flex-wrap items-center gap-1.5 text-xs min-w-0"
          >
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <button
              type="button"
              onClick={() => navigate('/funcionalidades', 'features')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {copy.breadcrumbFeatures}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/55 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {domotica.breadcrumb}
            </span>
          </nav>

          <FeaturesRevealBlock reducedMotion={reducedMotion}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-8 space-y-4 sm:space-y-5 min-w-0 text-start">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-[#B7F229] inline-flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5" />
                  </span>
                  <CorporateEyebrow accent="lime">
                    {domotica.heroEyebrow}
                  </CorporateEyebrow>
                </div>

                <FeaturesRevealBlock reducedMotion={reducedMotion}>
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                    {domotica.heroTitle}
                  </h1>
                </FeaturesRevealBlock>

                <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed max-w-2xl">
                    {domotica.heroSubtitle}
                  </p>
                </FeaturesRevealBlock>

                <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <FeaturesPrimaryButton onClick={handleOpenRegisterClick}>
                    {common.nav.register}
                  </FeaturesPrimaryButton>
                  <FeaturesSecondaryButton onClick={handleOpenDemoClick}>
                    {copy.ctaSecondary}
                  </FeaturesSecondaryButton>
                </div>
              </div>

              <aside className="lg:col-span-4 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 space-y-3 min-w-0 text-start">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300">
                  {copy.advantageLabel}
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-200">
                  {(domoticaModCopy?.workflowNotes || domoticaModule?.workflowNotes || []).map((note) => (
                    <li key={note} className="flex items-start gap-2 leading-relaxed">
                      <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                      <span>{note}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2 leading-relaxed">
                    <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                    <span>{domotica.advantageExtra}</span>
                  </li>
                </ul>
              </aside>
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 2. HARDWARE SIMULATOR, SYSTEMS, WORKFLOW, IDEAL PROFILES & RELATED CAROUSEL */}
      <section className="py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-slate-200/80 dark:border-white/[0.12]">
        <CorporateContainer className="space-y-10 sm:space-y-12">
          {/* Interactive Minimalist Controller Preview */}
          <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
            <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.15] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-5 sm:p-7 space-y-5 text-start">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-white/[0.12]">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B1A2D] dark:text-[#B7F229]">
                    <Cpu className="w-4 h-4 shrink-0" />
                    <span>{domotica.simTitle}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-200">
                    {domotica.simSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSimKeyInput('4829')}
                  className="self-start sm:self-auto text-[11px] font-mono font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4 transition-colors cursor-pointer shrink-0 tabular-nums"
                >
                  4829#
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* LED Lighting Panel */}
                <div className="p-5 sm:p-6 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex flex-col justify-between space-y-5 min-w-0">
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 motion-reduce:transition-none shrink-0 ${
                          simCourtLight
                            ? 'bg-[#B7F229] text-[#0B1A2D]'
                            : 'bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_18%,#0B1A2D)] text-slate-200'
                        }`}
                      >
                        <Lightbulb className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                          {domotica.simLedTitle} · {domotica.simCourtLabel}
                        </h2>
                        <span className="text-xs text-slate-600 dark:text-slate-200">
                          {simCourtLight ? domotica.simLedOn : domotica.simLedOff}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSimCourtLight((v) => !v)}
                      aria-label={domotica.simLedTitle}
                      className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-bold transition-colors duration-150 motion-reduce:transition-none inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                        simCourtLight
                          ? 'bg-[#0B1A2D] hover:bg-[#0B1A2D]/90 text-white dark:bg-[color-mix(in_srgb,#FFFFFF_18%,#0B1A2D)] dark:hover:bg-[color-mix(in_srgb,#FFFFFF_24%,#0B1A2D)] dark:border dark:border-white/[0.24]'
                          : 'bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D]'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5 shrink-0" />
                      <span>{simCourtLight ? domotica.simLedOn : domotica.simLedOff}</span>
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.14] flex items-center justify-between text-xs text-slate-600 dark:text-slate-200 gap-2">
                    <span>{domotica.simFootnote}</span>
                    <span className="font-mono font-semibold text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                      19:25 — 21:10
                    </span>
                  </div>
                </div>

                {/* PIN Lock Panel */}
                <div className="p-5 sm:p-6 rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex flex-col justify-between space-y-4 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-150 motion-reduce:transition-none shrink-0 ${
                        !simDoorLocked
                          ? 'bg-[#B7F229] text-[#0B1A2D]'
                          : 'bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_18%,#0B1A2D)] text-[#B7F229]'
                      }`}
                    >
                      <LockKeyhole className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-snug">
                        {domotica.simPinTitle}
                      </h2>
                      <span className="text-xs text-slate-600 dark:text-slate-200">
                        {!simDoorLocked ? domotica.simBookingActive : domotica.simBookingPending}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <form onSubmit={handleTestPin} className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        aria-label={domotica.simInputLabel}
                        placeholder="4829#"
                        value={simKeyInput}
                        onChange={(e) => setSimKeyInput(e.target.value)}
                        className="flex-1 min-w-0 min-h-[40px] px-3 py-2 rounded-full bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_17%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white placeholder-slate-500 dark:placeholder:text-white/60 font-mono tabular-nums text-xs focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] text-center"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-5 py-2 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] font-bold text-xs transition-colors duration-150 motion-reduce:transition-none cursor-pointer shrink-0"
                      >
                        {domotica.simSubmit}
                      </button>
                    </form>

                    {simAccessStatus === 'granted' && (
                      <div className="text-xs font-semibold text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-[#B7F229] text-[#0B1A2D] inline-flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                        <span>{domotica.simSuccessMsg}</span>
                      </div>
                    )}
                    {simAccessStatus === 'denied' && (
                      <div className="text-xs font-semibold text-[#0B1A2D] dark:text-white">
                        {domotica.simErrorMsg}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </FeaturesRevealBlock>

          {/* 6 Hardware Systems with Pill Filters */}
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2 max-w-2xl text-start">
                <CorporateEyebrow accent="navy">{domotica.catalogEyebrow}</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight font-display">
                  {domotica.catalogTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-200">
                  {domotica.catalogSubtitle}
                </p>
              </div>

              <div
                role="tablist"
                aria-label={domotica.filterAria}
                className="flex flex-wrap items-center gap-1.5 sm:gap-2"
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                        active
                          ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                          : 'bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-white/[0.15] hover:border-[#0B1A2D]/50 dark:hover:border-[#B7F229]/50 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? 'text-[#0B1A2D]' : 'text-slate-500 dark:text-slate-300'
                        }`}
                      >
                        {String(cat.count).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              key={selectedCategory}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch animate-float-in motion-reduce:animate-none"
            >
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const itemCopy = domotica.items[item.id];
                const itemCat = itemCopy?.categoryLabel || item.categoryLabel;
                const itemTitle = itemCopy?.title || item.title;
                const itemDesc = itemCopy?.desc || item.desc;
                const itemSpecs = itemCopy?.specs || item.specs;
                const itemBenefit = itemCopy?.benefit || item.benefit;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200/90 dark:border-white/[0.15] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/55 p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-[transform,border-color,box-shadow] duration-[180ms] ease-out md:hover:-translate-y-[2px] md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_14px_32px_rgba(3,9,20,0.48)] motion-reduce:transform-none motion-reduce:transition-none min-w-0 text-start"
                  >
                    <div className="space-y-4 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] text-[#B7F229] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300 text-end">
                          <span className="font-mono font-bold tabular-nums me-1.5 text-[#0B1A2D] dark:text-[#B7F229]">
                            {item.order}
                          </span>
                          · {itemCat}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white leading-snug font-display">
                          {itemTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                          {itemDesc}
                        </p>
                      </div>

                      <ul className="space-y-2 pt-3 border-t border-slate-100 dark:border-white/[0.12] text-xs text-slate-700 dark:text-slate-200">
                        {itemSpecs.map((spec) => (
                          <li key={spec} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                            <span className="leading-relaxed">{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-white/[0.12] flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                        {itemBenefit}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* ¿Cómo funciona? */}
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <div className="space-y-4 text-start">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div className="space-y-1.5">
                  <CorporateEyebrow accent="navy">{domotica.workflowEyebrow}</CorporateEyebrow>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
                    {domotica.workflowTitle}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200/90 dark:border-white/[0.15] rounded-2xl divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200/90 dark:divide-white/[0.12] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] overflow-hidden">
                {domotica.workflowSteps.map((step) => (
                  <div key={step.number} className="p-6 sm:p-7 space-y-2.5">
                    <span className="font-mono text-lg font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                      {step.number}
                    </span>
                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white font-display">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </FeaturesRevealBlock>

          {/* Ideal para */}
          <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
            <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-8 space-y-5 text-start">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <CorporateEyebrow accent="lime">{domotica.idealEyebrow}</CorporateEyebrow>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
                    {domotica.idealTitle}
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                  {domotica.idealSub}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {IDEAL_PROFILES.map((profile) => {
                  const ProfileIcon = profile.icon;
                  const pCopy = domotica.idealProfiles.find((x) => x.id === profile.id);
                  return (
                    <a
                      key={profile.id}
                      href={profile.path}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(profile.path, profile.pageKey);
                      }}
                      className="p-5 rounded-xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/80 dark:border-white/[0.20] dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors flex flex-col justify-between gap-4 group"
                    >
                      <div className="space-y-2.5">
                        <div className="w-9 h-9 rounded-lg bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_18%,#0B1A2D)] text-[#B7F229] inline-flex items-center justify-center shrink-0">
                          <ProfileIcon className="w-4 h-4" />
                        </div>
                        <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display group-hover:underline">
                          {pCopy?.title || profile.title}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
                          {pCopy?.desc || profile.desc}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        <span>{pCopy?.cta || profile.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </FeaturesRevealBlock>

          {/* Related Modules Carousel: 01–08 ordered numerically */}
          <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
            <RelatedModulesCarousel
              modules={otherModules}
              onSelectModule={(id) => navigate(`/modulos/${id}`, 'features')}
              onBackToCatalog={() => navigate('/funcionalidades', 'features')}
              reducedMotion={reducedMotion}
            />
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER & DIRECT ATTENTION */}
      <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
        <CorporateContainer className="space-y-5">
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <FeaturesCtaBanner
              eyebrow={domotica.ctaEyebrow}
              title={domotica.ctaTitle}
              subtitle={domotica.ctaSubtitle}
              primaryLabel={common.nav.register}
              onPrimary={handleOpenRegisterClick}
              secondaryLabel={copy.ctaSecondary}
              onSecondary={handleOpenDemoClick}
            />
          </FeaturesRevealBlock>
          <FeaturesRevealBlock delayMs={80} reducedMotion={reducedMotion}>
            <CorporateDirectAttentionBand />
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      <RoleSelectorModal
        isOpen={localDemoModalOpen}
        onClose={() => setLocalDemoModalOpen(false)}
      />
    </div>
  );
}

export default ModulosDomoticaPage;
