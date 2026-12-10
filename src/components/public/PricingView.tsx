import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  Layers,
  Minus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { RoleSelectorModal } from '../common/RoleSelectorModal';
import {
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  FeaturesCtaBanner,
  FeaturesRevealBlock,
  usePrefersReducedMotion,
} from './FeaturesView';

interface PricingViewProps {
  onBack?: () => void;
  onOpenDemo?: () => void;
  onOpenRegister?: () => void;
}

interface PricingTier {
  id: string;
  order: string;
  param: string;
  badge: string;
  name: string;
  profiles: string;
  modulesSummary: string;
  priceMonthly: number;
  priceYearly: number;
  desc: string;
  includedModules: { label: string; isAi?: boolean; domoticaHref?: string }[];
  cta: string;
  featured: boolean;
}

const PRICING_CYCLE_STORAGE_KEY = 'setmio_pricing_billing_cycle';

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'esencial',
    order: '01',
    param: 'esencial',
    badge: 'Inicio Modular',
    name: 'Esencial',
    profiles: 'Entrenadores, Equipos independientes y Jugador Profesional',
    modulesSummary: '3 módulos base',
    priceMonthly: 79,
    priceYearly: 63,
    desc: 'Para profesionales técnicos, equipos de liga y atletas que gestionan su agenda, convocatorias o presencia digital propia.',
    includedModules: [
      { label: 'Agenda de clases, convocatorias o calendario oficial' },
      { label: 'Gestión de bonos, cuotas de plantilla y cobros online' },
      { label: 'Constructor de alineaciones, seguimiento y marca propia' },
      { label: 'Conexión directa con Setmio Player para alumnos o equipo' },
      { label: 'Soporte técnico directo y actualizaciones incluidas' },
    ],
    cta: 'Solicitar alta',
    featured: false,
  },
  {
    id: 'club',
    order: '02',
    param: 'club',
    badge: 'Más habitual',
    name: 'Club & Academia',
    profiles: 'Clubes de Pádel y Academias o Escuelas deportivas',
    modulesSummary: '6 módulos conectados',
    priceMonthly: 149,
    priceYearly: 119,
    desc: 'Operación integral para centros deportivos con cuadrante de pistas, escuela por niveles, competición social y cobro directo.',
    includedModules: [
      { label: 'Cuadrante Inteligente de Reservas y Partidos Abiertos' },
      { label: 'Escuelas, Grupos por Nivel, Asistencia y Evaluaciones' },
      { label: 'Torneos, Ligas y Cuadros Automáticos en vivo' },
      { label: 'Pagos Divididos 1/4, Monedero de Club y Remesas SEPA' },
      { label: 'Gestión de Equipos del club y 0 % comisiones por pista' },
    ],
    cta: 'Solicitar alta',
    featured: true,
  },
  {
    id: 'pro_360',
    order: '03',
    param: 'pro',
    badge: 'Marca Blanca + Control de Pistas',
    name: 'Pro 360',
    profiles: 'Clubes grandes, Cadenas multi-sede y Academias Pro',
    modulesSummary: 'Ecosistema completo (9 módulos)',
    priceMonthly: 249,
    priceYearly: 199,
    desc: 'Para instalaciones que operan bajo dominio propio, automatización 24/7 sin recepción, TPV completo y atención inteligente.',
    includedModules: [
      { label: 'Todos los módulos de Club & Academia sin límite de pistas' },
      { label: 'Marca Blanca completa, Dominio Propio seguro y App móvil instalable' },
      { label: 'TPV Bar, Tienda Pro-Shop, Test de Palas y Facturación AEAT (solo España)' },
      { label: 'Asistente IA 24/7 conectado a web, cuadrante y WhatsApp', isAi: true },
      {
        label: 'Módulo 09 · Domótica y Accesos (focos LED y acceso PIN por pista)',
        domoticaHref: '/domotica',
      },
    ],
    cta: 'Solicitar alta',
    featured: false,
  },
];

const INSTITUTIONAL_MODULES = [
  'Reglas de empadronamiento, tasas públicas y cesión a clubes locales',
  'Censo de licencias federativas, circuitos oficiales, rankings y actas arbitrales',
  'Apertura autónoma por PIN, control eléctrico LED y reporting para auditoría',
  'Despliegue multi-sede o red de clubes con documentación técnica de contratación',
];

const COMPARISON_ROWS: {
  feature: string;
  domoticaLink?: boolean;
  esencial: string | boolean;
  club: string | boolean;
  pro: string | boolean;
  custom: string | boolean;
}[] = [
  {
    feature: 'Módulos incluidos',
    esencial: '3 módulos base',
    club: '6 módulos conectados',
    pro: '9 módulos (ecosistema completo)',
    custom: 'Configuración a medida',
  },
  {
    feature: 'Perfiles recomendados',
    esencial: 'Entrenadores, Equipos y Jugador Pro',
    club: 'Clubes y Academias / Escuelas',
    pro: 'Clubes grandes, Cadenas y Academias Pro',
    custom: 'Ayuntamientos y Federaciones',
  },
  {
    feature: 'Agenda de clases, convocatorias y alineaciones',
    esencial: true,
    club: true,
    pro: true,
    custom: true,
  },
  {
    feature: 'Cuadrante Inteligente de Reservas y Partidos Abiertos',
    esencial: false,
    club: true,
    pro: 'Sin límite de pistas',
    custom: 'Multi-sede / red de clubes',
  },
  {
    feature: 'Escuelas, Grupos por Nivel, Asistencia y Evaluaciones',
    esencial: false,
    club: true,
    pro: true,
    custom: 'Según configuración',
  },
  {
    feature: 'Torneos, Ligas y Cuadros Automáticos en vivo',
    esencial: false,
    club: true,
    pro: true,
    custom: 'Circuitos oficiales, rankings y actas',
  },
  {
    feature: 'Pagos Divididos 1/4, Monedero de Club y Remesas SEPA',
    esencial: 'Bonos y cobros online',
    club: true,
    pro: true,
    custom: 'Tasas públicas y liquidación directa',
  },
  {
    feature: '0 % comisiones por pista ni retenciones por jugador',
    esencial: true,
    club: true,
    pro: true,
    custom: true,
  },
  {
    feature: 'Marca Blanca completa, Dominio Propio y App instalable',
    esencial: 'Marca propia (según perfil)',
    club: false,
    pro: true,
    custom: 'Despliegue multi-sede / red',
  },
  {
    feature: 'TPV Bar, Tienda Pro-Shop, Test de Palas y Facturación AEAT (solo España)',
    esencial: false,
    club: false,
    pro: true,
    custom: 'Según proyecto',
  },
  {
    feature: 'Asistente IA 24/7 conectado a web, cuadrante y WhatsApp',
    esencial: false,
    club: false,
    pro: true,
    custom: 'Según proyecto',
  },
  {
    feature: 'Módulo 09 · Domótica y Accesos',
    domoticaLink: true,
    esencial: false,
    club: false,
    pro: true,
    custom: 'Apertura PIN, luces LED y auditoría',
  },
  {
    feature: 'Conexión directa con Setmio Player (app independiente del jugador)',
    esencial: 'Para alumnos o equipo',
    club: 'Compatible vía enlace',
    pro: 'Compatible vía enlace',
    custom: 'Compatible vía enlace',
  },
  {
    feature: 'Soporte técnico directo y actualizaciones',
    esencial: true,
    club: true,
    pro: true,
    custom: 'Incluye estudio técnico',
  },
];

const PRICING_FAQS: { q: string; a: string; hasDomoticaLink?: boolean }[] = [
  {
    q: '¿Cuál es el coste único de instalación y qué incluye?',
    a: 'Coste único de instalación: a consultar según tu caso. Incluye la configuración de tus pistas, tarifas, dominio propio seguro, pasarela de cobro directo e importación ordenada de socios y bonos activos.',
  },
  {
    q: '¿Cómo se realiza la migración de socios, reservas y bonos?',
    a: 'Durante la implantación asistida, nuestro equipo técnico importa tu base de socios, saldos de monedero, grupos de escuela y reservas futuras en 24 horas sin detener la operativa diaria del centro.',
  },
  {
    q: '¿Qué requiere activar la domótica de luces y cerraduras por PIN?',
    a: 'Preparamos el esquema eléctrico del Módulo 09 · Domótica y Accesos para el control automático de luces LED y cerraduras electrónicas compatibles. Un electricista autorizado realiza la conexión en el cuadro sin obra civil.',
    hasDomoticaLink: true,
  },
  {
    q: '¿Existen comisiones por reserva o por jugador?',
    a: 'No. Setmio Pro funciona mediante suscripción modular fija mensual o anual tras la instalación inicial. El 100 % de las reservas y cuotas llega directamente a la cuenta bancaria de tu organización, sin comisiones por pista ni retenciones por jugador.',
  },
  {
    q: '¿Cómo funciona la marca blanca en web pública y app?',
    a: 'Toda tu web pública y tu app instalable operan bajo tu marca blanca y dominio propio. Setmio no incluye directorios de clubes competidores ni desvía tráfico a terceros. Tu app de marca blanca es distinta de Setmio Player, la app independiente del jugador.',
  },
];

function getInitialBillingCycle(): 'monthly' | 'yearly' {
  if (typeof window === 'undefined') return 'monthly';
  try {
    const saved = window.localStorage.getItem(PRICING_CYCLE_STORAGE_KEY);
    if (saved === 'yearly' || saved === 'monthly') return saved;
  } catch {
    // Ignore storage read restrictions
  }
  return 'monthly';
}

export const PricingView: React.FC<PricingViewProps> = ({
  onBack: _onBack,
  onOpenDemo,
  onOpenRegister,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(getInitialBillingCycle);
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(0);
  const reducedMotion = usePrefersReducedMotion();
  const { setPublicPage, t } = useApp();

  void _onBack;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = 'Precios — Setmio';
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(PRICING_CYCLE_STORAGE_KEY, billingCycle);
    } catch {
      // Ignore storage write restrictions
    }
  }, [billingCycle]);

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleSelectPlan = (tier: PricingTier) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({ plan: tier.param }, '', `/registro?plan=${tier.param}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const handleRegisterCta = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const handleOpenDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setLocalDemoModalOpen(true);
    }
  };

  const renderComparisonCell = (val: string | boolean) => {
    if (val === true) {
      return (
        <span
          className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]"
          aria-label="Incluido"
        >
          <Check className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (val === false) {
      return (
        <span className="inline-flex items-center justify-center text-slate-400 dark:text-slate-500" aria-label="No incluido">
          <Minus className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span className="text-xs font-medium text-[#0B1A2D] dark:text-slate-200 leading-snug">
        {val}
      </span>
    );
  };

  const mockupActiveModules = [
    { order: '01', name: 'Cuadrante y Reservas', tier: 'Club & Academia / Pro 360' },
    { order: '02', name: 'Escuelas y Niveles', tier: 'Club & Academia / Pro 360' },
    { order: '03', name: 'Torneos y Ligas', tier: 'Club & Academia / Pro 360' },
    { order: '04', name: 'Gestión de Equipos', tier: 'Esencial / Club & Academia' },
    { order: '05', name: 'Pagos Divididos 1/4', tier: 'Club & Academia / Pro 360' },
    { order: '06', name: 'TPV y Facturación', tier: 'Pro 360' },
    { order: '07', name: 'Asistente IA 24/7', tier: 'Pro 360' },
    { order: '08', name: 'Marca Blanca y Dominio', tier: 'Pro 360' },
    { order: '09', name: 'Domótica y Accesos', tier: 'Pro 360' },
  ];

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. COMPACT HERO & PERIOD TOGGLE */}
      <section className="border-b border-[#E5E7EB] dark:border-[#1A314D] py-7 sm:py-11">
        <CorporateContainer className="space-y-6 sm:space-y-8">
          <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs whitespace-nowrap">
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition-colors cursor-pointer"
            >
              Inicio
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/60 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              Precios
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 animate-float-in motion-reduce:animate-none">
            <div className="max-w-2xl space-y-3.5">
              <CorporateEyebrow accent="lime">Setmio Pro · Suscripción Modular</CorporateEyebrow>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                Planes escalonados según los módulos de tu organización.
              </h1>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
                El 100 % de las reservas y cuotas va directamente a tu cuenta bancaria, sin comisiones por pista ni retenciones por jugador.
              </p>
            </div>

            {/* Clean Mensual / Anual Pill Switcher with localStorage persistence */}
            <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
              <div
                role="group"
                aria-label="Periodo de suscripción"
                className="inline-flex items-center gap-1.5 p-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#0E2239]"
              >
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  aria-pressed={billingCycle === 'monthly'}
                  className={`min-h-[38px] px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                    billingCycle === 'monthly'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                  }`}
                >
                  Mensual
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('yearly')}
                  aria-pressed={billingCycle === 'yearly'}
                  className={`min-h-[38px] px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors duration-150 motion-reduce:transition-none cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
                    billingCycle === 'yearly'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                  }`}
                >
                  <span>Anual</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      billingCycle === 'yearly'
                        ? 'text-[#B7F229] dark:text-[#0B1A2D]/80'
                        : 'text-[#64748B] dark:text-slate-300'
                    }`}
                  >
                    −20%
                  </span>
                </button>
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-slate-300">
                Coste único de instalación: a consultar según tu caso.
              </span>
            </div>
          </div>

          {/* 1.5 CRISP HTML/CSS MANAGEMENT MOCKUP (PLANS & MODULES) */}
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#081424] p-4 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Left: Active Modules Matrix */}
                <div className="lg:col-span-8 rounded-2xl bg-white text-[#0B1A2D] p-4 sm:p-5 space-y-4 border border-[#E5E7EB]">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                    <div>
                      <div className="text-[11px] font-semibold text-[#64748B]">
                        Setmio Pro · Configuración modular
                      </div>
                      <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#0B1A2D] font-display">
                        Módulos y planes conectados
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F229] px-3 py-1 text-[11px] font-bold text-[#0B1A2D] whitespace-nowrap">
                      <span>0 % comisión por pista</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                    {mockupActiveModules.map((mod) => (
                      <div
                        key={mod.order}
                        className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E5E7EB] flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#0B1A2D] tabular-nums">
                            {mod.order}
                          </span>
                          <span className="w-5 h-5 rounded-full bg-[#B7F229] text-[#0B1A2D] inline-flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        </div>
                        <div className="font-bold text-[#0B1A2D] leading-snug">{mod.name}</div>
                        <div className="text-[11px] text-[#64748B] truncate">{mod.tier}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Active Billing Cycle Summary */}
                <div className="lg:col-span-4 rounded-2xl bg-[#0B1A2D] border border-white/[0.14] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs pb-2.5 border-b border-white/[0.12]">
                      <span className="font-bold text-white">Resumen de suscripción</span>
                      <span className="font-mono text-[11px] text-[#B7F229] tabular-nums">
                        {billingCycle === 'yearly' ? 'Anual −20%' : 'Mensual'}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      {PRICING_TIERS.map((tier) => {
                        const displayed =
                          billingCycle === 'yearly' ? tier.priceYearly : tier.priceMonthly;
                        return (
                          <div
                            key={tier.id}
                            className={`p-3 rounded-xl flex items-center justify-between gap-2 border ${
                              tier.featured
                                ? 'bg-white text-[#0B1A2D] border-[#B7F229]'
                                : 'bg-[#132A45] text-white border-white/[0.1]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold truncate">{tier.name}</div>
                              <div
                                className={`text-[11px] truncate ${
                                  tier.featured ? 'text-[#64748B]' : 'text-slate-300'
                                }`}
                              >
                                {tier.modulesSummary}
                              </div>
                            </div>
                            <span className="font-mono font-extrabold tabular-nums text-sm shrink-0">
                              {displayed}€
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-white/[0.12] flex items-center justify-between text-[11px] text-slate-300">
                    <span>Liquidación directa</span>
                    <span className="font-mono font-semibold text-[#B7F229]">100 % a tu banco</span>
                  </div>
                </div>
              </div>
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 2. 3 ESCALATED MODULAR PLANS + CUSTOM INSTITUTIONAL + COMPARISON + STRIP */}
      <section className="py-12 sm:py-16 bg-[#F7F9FC] dark:bg-[#081424] border-b border-[#E5E7EB] dark:border-[#1A314D]">
        <CorporateContainer className="space-y-10 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier, idx) => {
              const price = billingCycle === 'yearly' ? tier.priceYearly : tier.priceMonthly;

              return (
                <FeaturesRevealBlock
                  key={tier.id}
                  delayMs={idx * 70}
                  reducedMotion={reducedMotion}
                  className="flex"
                >
                  <article
                    className={`w-full rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none min-w-0 ${
                      tier.featured
                        ? 'bg-[#0B1A2D] dark:bg-[#0E2239] text-white border-2 border-[#B7F229] shadow-lg shadow-[#0B1A2D]/10 dark:shadow-black/30'
                        : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-black/25'
                    }`}
                  >
                    <div className="space-y-5 min-w-0">
                      {/* Tier Header */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`font-bold uppercase tracking-[0.14em] ${
                              tier.featured ? 'text-[#B7F229]' : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {tier.badge}
                          </span>
                          <span
                            className={`font-mono font-bold tabular-nums ${
                              tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {tier.order}
                          </span>
                        </div>

                        <h2
                          className={`text-2xl font-extrabold font-display tracking-tight ${
                            tier.featured ? 'text-white' : 'text-[#0B1A2D] dark:text-white'
                          }`}
                        >
                          {tier.name}
                        </h2>

                        <p
                          className={`text-xs leading-relaxed ${
                            tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {tier.desc}
                        </p>
                      </div>

                      {/* Price & Setup Notice */}
                      <div
                        className={`py-4 border-y space-y-1.5 ${
                          tier.featured ? 'border-[#1A314D]' : 'border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`text-4xl font-extrabold font-mono tabular-nums tracking-tight ${
                              tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-white'
                            }`}
                          >
                            {price}€
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            / mes · {billingCycle === 'yearly' ? 'pago anual' : 'pago mensual'}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] font-medium ${
                            tier.featured ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          Coste único de instalación: a consultar según tu caso
                        </div>
                      </div>

                      {/* Fit Profiles & Module Summary */}
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div
                            className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                              tier.featured ? 'text-[#B7F229]' : 'text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            Perfiles recomendados
                          </div>
                          <p
                            className={`text-xs font-semibold leading-snug ${
                              tier.featured ? 'text-white' : 'text-[#0B1A2D] dark:text-slate-200'
                            }`}
                          >
                            {tier.profiles}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <Layers
                            className={`w-3.5 h-3.5 shrink-0 ${
                              tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                            }`}
                          />
                          <span>{tier.modulesSummary}</span>
                        </div>
                      </div>

                      {/* Included Modules List */}
                      <ul className="space-y-2.5 pt-1">
                        {tier.includedModules.map((mod) => (
                          <li
                            key={mod.label}
                            className={`text-xs flex items-start gap-2.5 leading-relaxed ${
                              tier.featured ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {mod.isAi ? (
                              <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8B5CF6]" />
                            ) : mod.domoticaHref ? (
                              <Cpu
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                                }`}
                              />
                            ) : (
                              <Check
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  tier.featured ? 'text-[#B7F229]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
                                }`}
                              />
                            )}
                            {mod.domoticaHref ? (
                              <a
                                href={mod.domoticaHref}
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate(mod.domoticaHref!, 'modules');
                                }}
                                className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                              >
                                {mod.label}
                              </a>
                            ) : (
                              <span>{mod.label}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Unified Pill Card CTA */}
                    <div
                      className={`pt-6 mt-6 border-t ${
                        tier.featured ? 'border-[#1A314D]' : 'border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectPlan(tier)}
                        className={`w-full min-h-[44px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold transition-colors duration-150 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer ${
                          tier.featured
                            ? 'bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D]'
                            : 'bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#132A45] dark:hover:bg-[#1B385C] dark:border dark:border-[#2A4A70]'
                        }`}
                      >
                        <span>{t('nav.register', tier.cta)}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  </article>
                </FeaturesRevealBlock>
              );
            })}
          </div>

          {/* 4. CUSTOM / INSTITUTIONAL INQUIRY PATH */}
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <article className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                <div className="lg:col-span-8 space-y-4 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B] dark:text-slate-300">
                    <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span>04 · A medida · Administraciones Públicas y Federaciones</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                      A medida
                    </h2>
                    <p className="text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
                      Ayuntamientos, Federaciones y Configuraciones Especiales
                    </p>
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
                      Presupuesto modular adaptado al número de instalaciones municipales, red de clubes afiliados o requerimientos específicos de integración e infraestructura.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {INSTITUTIONAL_MODULES.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                      >
                        <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 lg:border-l border-[#E5E7EB] dark:border-[#1A314D] lg:pl-8 flex flex-col justify-between gap-4 min-w-0">
                  <div className="space-y-1">
                    <div className="text-lg font-extrabold text-[#0B1A2D] dark:text-white font-display">
                      Según proyecto
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                      Incluye estudio técnico de implantación. Coste único de instalación: a consultar según tu caso.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/contacto', 'contact')}
                    className="w-full min-h-[44px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#132A45] dark:hover:bg-[#1B385C] dark:border dark:border-[#2A4A70] font-bold text-sm transition-colors duration-150 motion-reduce:transition-none flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Solicitar consulta</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </article>
          </FeaturesRevealBlock>

          {/* 4-PLAN COMPARISON TABLE */}
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <CorporateEyebrow accent="navy">Comparativa por plan</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                  Alcance de módulos en los 4 planes
                </h2>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#142A45]">
                        <th className="py-4 px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-300 w-[32%]">
                          Funcionalidad / Alcance
                        </th>
                        <th className="py-4 px-4 text-xs font-bold text-[#0B1A2D] dark:text-white text-center w-[17%]">
                          <div>Esencial</div>
                          <div className="font-mono font-extrabold text-sm tabular-nums mt-0.5">
                            {billingCycle === 'yearly' ? '63€/mes' : '79€/mes'}
                          </div>
                        </th>
                        <th className="py-4 px-4 text-xs font-bold text-white bg-[#0B1A2D] dark:bg-[#193352] text-center w-[17%]">
                          <div className="text-[#B7F229]">Club & Academia</div>
                          <div className="font-mono font-extrabold text-sm tabular-nums mt-0.5 text-white">
                            {billingCycle === 'yearly' ? '119€/mes' : '149€/mes'}
                          </div>
                        </th>
                        <th className="py-4 px-4 text-xs font-bold text-[#0B1A2D] dark:text-white text-center w-[17%]">
                          <div>Pro 360</div>
                          <div className="font-mono font-extrabold text-sm tabular-nums mt-0.5">
                            {billingCycle === 'yearly' ? '199€/mes' : '249€/mes'}
                          </div>
                        </th>
                        <th className="py-4 px-4 text-xs font-bold text-[#0B1A2D] dark:text-white text-center w-[17%]">
                          <div>A medida</div>
                          <div className="font-semibold text-[11px] text-[#64748B] dark:text-slate-300 mt-0.5">
                            Según proyecto
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-xs">
                      {COMPARISON_ROWS.map((row) => (
                        <tr
                          key={row.feature}
                          className="hover:bg-[#F7F9FC]/70 dark:hover:bg-[#132A45]/40 transition-colors"
                        >
                          <th
                            scope="row"
                            className="py-3.5 px-5 font-semibold text-[#0B1A2D] dark:text-white align-middle"
                          >
                            {row.domoticaLink ? (
                              <a
                                href="/domotica"
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate('/domotica', 'modules');
                                }}
                                className="inline-flex items-center gap-1.5 font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                              >
                                <span>{row.feature}</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            ) : (
                              <span>{row.feature}</span>
                            )}
                          </th>
                          <td className="py-3.5 px-4 text-center align-middle">
                            {renderComparisonCell(row.esencial)}
                          </td>
                          <td className="py-3.5 px-4 text-center align-middle bg-[#0B1A2D]/[0.03] dark:bg-white/[0.03]">
                            {renderComparisonCell(row.club)}
                          </td>
                          <td className="py-3.5 px-4 text-center align-middle">
                            {renderComparisonCell(row.pro)}
                          </td>
                          <td className="py-3.5 px-4 text-center align-middle">
                            {renderComparisonCell(row.custom)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </FeaturesRevealBlock>

          {/* Transparency Strip: Installation & Independent Setmio Player */}
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-7 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                  <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>Instalación y puesta en marcha asistida</span>
                </div>
                <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                  Coste único de instalación: a consultar según tu caso. Incluye la configuración de tus pistas, tarifas, dominio seguro, pasarela de pagos e importación ordenada de socios y bonos activos.
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#8B5CF6]">
                    Producto independiente
                  </div>
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                    Setmio Player, la app independiente del jugador, disponible para tus jugadores.
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    Tus jugadores pueden consultar sus estadísticas personales, análisis de parejas y acceder a tus clubes sin sustituir tu app de marca blanca.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigate('/para-jugadores', 'players_app')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-xs px-5 py-2.5 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                  >
                    <span>Conocer Setmio Player</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 2.5 PRICING FAQ */}
      <section className="py-12 sm:py-16 border-b border-[#E5E7EB] dark:border-[#1A314D]">
        <CorporateContainer className="space-y-6 sm:space-y-8">
          <FeaturesRevealBlock delayMs={50} reducedMotion={reducedMotion}>
            <div className="max-w-2xl space-y-2.5">
              <CorporateEyebrow accent="lime">Preguntas frecuentes de precios</CorporateEyebrow>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                Dudas habituales sobre suscripción, instalación y cobros
              </h2>
            </div>
          </FeaturesRevealBlock>

          <FeaturesRevealBlock delayMs={70} reducedMotion={reducedMotion}>
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F7F9FC] dark:bg-[#0E2239] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
              {PRICING_FAQS.map((faq, idx) => {
                const isOpen = activeFAQ === idx;
                const panelId = `pricing-faq-panel-${idx}`;
                const triggerId = `pricing-faq-trigger-${idx}`;

                return (
                  <div key={faq.q}>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setActiveFAQ(isOpen ? null : idx)}
                      className="w-full min-h-[56px] px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#0B1A2D] dark:text-white hover:bg-white/70 dark:hover:bg-[#132A45]/60 transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <span className="leading-snug">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                          isOpen
                            ? 'rotate-180 text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      />
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-3xl space-y-2">
                          <p>{faq.a}</p>
                          {faq.hasDomoticaLink && (
                            <p>
                              <a
                                href="/domotica"
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate('/domotica', 'modules');
                                }}
                                className="inline-flex items-center gap-1.5 font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline underline-offset-4"
                              >
                                <span>Ver Módulo 09 · Domótica y Accesos</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER */}
      <section id="cta-final" className="pt-16 sm:pt-20 pb-14 sm:pb-18 scroll-mt-24">
        <CorporateContainer>
          <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
            <FeaturesCtaBanner
              eyebrow="Setmio Pro · Suscripción modular con instalación guiada"
              title="Activa Setmio Pro en tu organización"
              subtitle="Configuramos tu plataforma con puesta en marcha asistida, migración inicial de datos y sin comisiones por pista."
              primaryLabel={t('nav.register', 'Solicitar alta')}
              onPrimary={handleRegisterCta}
              secondaryLabel="Explorar demo por perfil"
              onSecondary={handleOpenDemoClick}
              tertiaryLabel="Hablar con nuestro equipo →"
              onTertiary={() => navigate('/contacto', 'contact')}
            />
          </FeaturesRevealBlock>
        </CorporateContainer>
      </section>

      <RoleSelectorModal
        isOpen={localDemoModalOpen}
        onClose={() => setLocalDemoModalOpen(false)}
      />
    </div>
  );
};

export default PricingView;
