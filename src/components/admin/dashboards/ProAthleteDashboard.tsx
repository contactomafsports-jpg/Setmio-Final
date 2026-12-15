import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { buildClubAdminPath } from '../../../lib/bookingStatus';
import { AdminSectionHeader } from '../AdminSectionHeader';
import {
  Trophy,
  Calendar,
  Clock,
  ShoppingBag,
  CheckCircle2,
  Download,
  Plus,
  MapPin,
  Sparkles,
  ExternalLink,
  Instagram,
  ArrowRight,
  Eye,
  Briefcase,
  Settings,
} from 'lucide-react';
import {
  ADMIN_BTN_ICON,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_INPUT_CLASS,
  AdminFormSheet,
  AdminHorizontalScroll,
} from '../AdminUI';

export const ProAthleteDashboard: React.FC = () => {
  const { currentTenant, currentUser, viewEntityWeb, triggerDemoToast, setAdminTab } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'branding' | 'matches' | 'sponsors' | 'agenda' | 'services'>('all');

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Martín';

  const navigateAdmin = (tab: Parameters<typeof setAdminTab>[0], subPath: string) => {
    setAdminTab(tab);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subPath, currentTenant.slug));
    }
  };

  const stats = currentTenant.proPlayerStats || {
    fipRanking: 18,
    premierRanking: 14,
    titlesCount: 4,
    matchesWon: 142,
    matchesPlayed: 186,
    partnerName: 'Juan Tello Jr.',
    dominantHand: 'Diestro',
    position: 'Revés',
    racketModel: 'Bullpadel Vertex 04 Custom',
  };

  const [sponsorsList, setSponsorsList] = useState([
    {
      id: 'sp-1',
      brand: 'Bullpadel',
      category: 'Pala oficial, textil y calzado',
      annualValue: 45000,
      contractEnd: 'Diciembre 2027',
      deliverables: [
        { text: '2 publicaciones / reels mensuales en Instagram con pala Vertex 04', completed: true },
        { text: 'Logo oficial visible en manga derecha y pecho en partidos oficiales', completed: true },
      ],
      logoBg: 'from-[#0B1A2D] to-[#132A45]',
    },
    {
      id: 'sp-2',
      brand: 'Red Bull',
      category: 'Bebida energética oficial y rendimiento',
      annualValue: 30000,
      contractEnd: 'Diciembre 2026',
      deliverables: [
        { text: 'Clinic de tecnificación con jóvenes promesas (19 Diciembre 2026)', completed: false },
        { text: 'Gorra oficial Red Bull en ruedas de prensa y entrevistas post-partido', completed: true },
      ],
      logoBg: 'from-[#0B1A2D] to-[#1A314D]',
    },
    {
      id: 'sp-3',
      brand: 'Audi España',
      category: 'Vehículo oficial de alta gama (Cesión Q8 e-tron)',
      annualValue: 20000,
      contractEnd: 'Junio 2027',
      deliverables: [
        { text: 'Presencia en evento anual de embajadores de marca en Madrid', completed: true },
        { text: 'Mención en redes sociales durante desplazamientos a torneos', completed: false },
      ],
      logoBg: 'from-slate-700 to-slate-900',
    },
    {
      id: 'sp-4',
      brand: 'Sanitas Deporte',
      category: 'Servicio médico oficial y cobertura fisioterapia',
      annualValue: 15000,
      contractEnd: 'Diciembre 2026',
      deliverables: [
        { text: 'Reconocimiento médico semestral en centro de alto rendimiento', completed: true },
      ],
      logoBg: 'from-[#0B1A2D] to-[#132A45]',
    },
  ]);

  const [exhibitionsList, setExhibitionsList] = useState([
    {
      id: 'ex-1',
      title: 'Gran Exhibición Solidaria Vigo Padel Master',
      host: 'Pabellón Municipal As Travesas, Vigo',
      date: '27 Diciembre 2026 · 18:30',
      fee: 3500,
      format: 'Partido a 3 sets vs Paquito Navarro & Juan Lebrón + Clinic infantil',
      status: 'Confirmado',
      statusColor: 'lime',
    },
    {
      id: 'ex-2',
      title: 'Clinic VIP & Masterclass Bullpadel Experience',
      host: 'Club Deportivo La Finca, Madrid',
      date: '19 Diciembre 2026 · 10:00 - 13:00',
      fee: 1800,
      format: 'Masterclass de bandeja y remate por tres para 16 clientes VIP',
      status: 'En Agenda',
      statusColor: 'dark',
    },
    {
      id: 'ex-3',
      title: 'Desafío Pro All-Stars Barcelona',
      host: 'Palau Sant Jordi, Barcelona',
      date: '16 Enero 2027 · 19:00',
      fee: 4000,
      format: 'Reto de exhibición previo al arranque de temporada',
      status: 'Pendiente Confirmación',
      statusColor: 'neutral',
    },
  ]);

  const [agendaEvents, setAgendaEvents] = useState([
    {
      id: 'ag-1',
      title: 'Tour Finals Barcelona 2026',
      category: 'Torneo Oficial Fin de Temporada',
      date: '12 - 17 Diciembre 2026',
      location: 'Palau Sant Jordi, Barcelona',
      stage: 'Clasificado Top 16 Parejas Mundiales',
      travelStatus: 'Reserva hotel organización',
      badge: 'FIP Final',
    },
    {
      id: 'ag-2',
      title: 'Clinic Tecnificación Red Bull',
      category: 'Compromiso Patrocinador',
      date: '19 Diciembre 2026',
      location: 'Madrid',
      stage: 'Masterclass formativa',
      travelStatus: 'Traslados locales coordinados',
      badge: 'Sponsor',
    },
    {
      id: 'ag-3',
      title: 'Partido Exhibición Vigo Master',
      category: 'Exhibición Profesional',
      date: '27 Diciembre 2026',
      location: 'Vigo, Galicia',
      stage: 'Partido estelar con afición local',
      travelStatus: 'Alojamiento en hotel oficial',
      badge: 'Exhibición',
    },
    {
      id: 'ag-4',
      title: 'Pretemporada Alto Rendimiento M3',
      category: 'Bloque Físico y Táctico',
      date: '11 - 24 Enero 2027',
      location: 'Madrid',
      stage: 'Preparación inicio circuito 2027',
      travelStatus: 'Plan médico y físico confirmado',
      badge: 'Pretemporada',
    },
    {
      id: 'ag-5',
      title: 'Riyadh Season Premier Padel P1',
      category: 'Torneo Oficial Premier Padel',
      date: '08 - 14 Febrero 2027',
      location: 'Riad (Arabia Saudí)',
      stage: 'Cuadro Principal (Pareja: Juan Tello Jr.)',
      travelStatus: 'Vuelos y hotel 5* en gestión',
      badge: 'FIP Oficial',
    },
  ]);

  const [servicesList, setServicesList] = useState([
    {
      id: 'srv-1',
      name: 'Clinic Magistral de Tecnificación (2h)',
      description: 'Sesión técnica en pista para grupos reducidos (máx 8 jugadores). Corrección en vídeo y patrones de juego.',
      price: 1200,
      activeBookingsCount: 3,
      status: 'Disponible',
    },
    {
      id: 'srv-2',
      name: 'Partido de Exhibición Pro + Meet & Greet',
      description: 'Presencia en evento o torneo privado, partido de exhibición a 3 sets y firma de autógrafos.',
      price: 3500,
      activeBookingsCount: 1,
      status: 'Disponible',
    },
    {
      id: 'srv-3',
      name: 'Conferencia Motivacional & Team Building',
      description: 'Charla de 60 min para empresas sobre alta competición, resiliencia y trabajo en pareja.',
      price: 2000,
      activeBookingsCount: 2,
      status: 'Disponible',
    },
    {
      id: 'srv-4',
      name: 'Pala Bullpadel Vertex 04 Custom (Firmada)',
      description: 'Edición exclusiva con balance y peso oficial de competición de Martín Sánchez, numerada y dedicada.',
      price: 380,
      activeBookingsCount: 18,
      status: 'En Catálogo',
    },
  ]);

  const toggleDeliverable = (sponsorId: string, index: number) => {
    setSponsorsList((prev) =>
      prev.map((sp) => {
        if (sp.id !== sponsorId) return sp;
        const updated = [...sp.deliverables];
        updated[index] = { ...updated[index], completed: !updated[index].completed };
        return { ...sp, deliverables: updated };
      })
    );
    triggerDemoToast('Entregable de Patrocinio', 'Estado de la activación publicitaria actualizado correctamente.', 'success');
  };

  const [activeSheet, setActiveSheet] = useState<'exhibition' | 'sponsor' | 'agenda' | 'service' | null>(null);
  const [exhibitionForm, setExhibitionForm] = useState({
    title: '',
    host: '',
    date: '25 Enero 2027 · 18:30',
    fee: 2500,
    format: 'Partido de exhibición a 3 sets + Meet & Greet',
  });
  const [sponsorForm, setSponsorForm] = useState({
    brand: '',
    category: '',
    annualValue: 18000,
    contractEnd: 'Diciembre 2027',
    deliverable: '2 activaciones mensuales en redes y visibilidad en equipación',
  });
  const [agendaForm, setAgendaForm] = useState({
    title: '',
    category: 'Torneo Oficial Premier Padel',
    date: '02 - 08 Marzo 2027',
    location: '',
    stage: 'Cuadro Principal',
    badge: 'FIP Oficial',
  });
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    price: 1500,
    status: 'Disponible',
  });

  const handleDownloadMediaKit = () => {
    triggerDemoToast(
      'Media Kit Oficial 2026',
      'Generando dossier comercial actualizado con métricas de audiencia e impacto para marcas.',
      'info'
    );
  };

  const handleCreateExhibition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitionForm.title.trim()) return;
    setExhibitionsList((prev) => [
      {
        id: `ex-${Date.now()}`,
        title: exhibitionForm.title.trim(),
        host: exhibitionForm.host.trim() || 'Sede por confirmar',
        date: exhibitionForm.date.trim() || 'Fecha por confirmar',
        fee: Number(exhibitionForm.fee) || 0,
        format: exhibitionForm.format.trim() || 'Exhibición oficial',
        status: 'En Agenda',
        statusColor: 'dark',
      },
      ...prev,
    ]);
    setActiveSheet(null);
    setExhibitionForm({
      title: '',
      host: '',
      date: '25 Enero 2027 · 18:30',
      fee: 2500,
      format: 'Partido de exhibición a 3 sets + Meet & Greet',
    });
    triggerDemoToast('Exhibición añadida', 'Propuesta registrada en tu calendario de exhibiciones.', 'success');
  };

  const handleCreateSponsor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsorForm.brand.trim()) return;
    setSponsorsList((prev) => [
      {
        id: `sp-${Date.now()}`,
        brand: sponsorForm.brand.trim(),
        category: sponsorForm.category.trim() || 'Acuerdo comercial oficial',
        annualValue: Number(sponsorForm.annualValue) || 0,
        contractEnd: sponsorForm.contractEnd.trim() || 'Diciembre 2027',
        deliverables: [{ text: sponsorForm.deliverable.trim() || 'Activación oficial de marca', completed: false }],
        logoBg: 'from-[#0B1A2D] to-[#132A45]',
      },
      ...prev,
    ]);
    setActiveSheet(null);
    setSponsorForm({
      brand: '',
      category: '',
      annualValue: 18000,
      contractEnd: 'Diciembre 2027',
      deliverable: '2 activaciones mensuales en redes y visibilidad en equipación',
    });
    triggerDemoToast('Patrocinador añadido', 'Acuerdo comercial añadido al listado de patrocinios.', 'success');
  };

  const handleCreateAgendaEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaForm.title.trim()) return;
    setAgendaEvents((prev) => [
      {
        id: `ag-${Date.now()}`,
        title: agendaForm.title.trim(),
        category: agendaForm.category,
        date: agendaForm.date.trim() || 'Por definir',
        location: agendaForm.location.trim() || 'Sede oficial',
        stage: agendaForm.stage.trim() || 'Inscrito',
        travelStatus: 'Logística en preparación',
        badge: agendaForm.badge,
      },
      ...prev,
    ]);
    setActiveSheet(null);
    setAgendaForm({
      title: '',
      category: 'Torneo Oficial Premier Padel',
      date: '02 - 08 Marzo 2027',
      location: '',
      stage: 'Cuadro Principal',
      badge: 'FIP Oficial',
    });
    triggerDemoToast('Evento añadido', 'Nueva fecha añadida a tu agenda de competición.', 'success');
  };

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) return;
    setServicesList((prev) => [
      {
        id: `srv-${Date.now()}`,
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim() || 'Servicio profesional disponible bajo reserva.',
        price: Number(serviceForm.price) || 0,
        activeBookingsCount: 0,
        status: serviceForm.status,
      },
      ...prev,
    ]);
    setActiveSheet(null);
    setServiceForm({
      name: '',
      description: '',
      price: 1500,
      status: 'Disponible',
    });
    triggerDemoToast('Servicio publicado', 'Nuevo servicio añadido al catálogo profesional.', 'success');
  };

  const winRatePct = stats.matchesPlayed > 0 ? Math.round((stats.matchesWon / stats.matchesPlayed) * 100) : 76;

  return (
    <div className="max-w-7xl mx-auto pb-10 space-y-8 sm:space-y-9 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      <AdminSectionHeader
        variant="principal"
        eyebrow={currentTenant.name}
        title={`Hola, ${firstName}`}
        compactTitle="Inicio"
        showVenueChip={false}
        rightSlot={
          <button
            type="button"
            onClick={() => navigateAdmin('settings', '/gestion/ajustes')}
            className={ADMIN_BTN_ICON}
            title="Configuración"
            aria-label="Configuración"
          >
            <Settings className="w-5 h-5" />
          </button>
        }
      />

      {/* Acciones rápidas 48px */}
      <div className="grid grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={handleDownloadMediaKit}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#a3dd1c] transition cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Media Kit 2026</span>
        </button>

        <button
          type="button"
          onClick={() => viewEntityWeb(currentTenant.slug)}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
        >
          <Eye className="w-4 h-4 text-[#B7F229] shrink-0" />
          <span>Ver web oficial</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-300 shrink-0 hidden sm:inline" />
        </button>
      </div>

      {/* Athlete identity banner */}
      <div className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-white space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <img
                src={currentTenant.branding.heroImageUrl || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'}
                alt={currentTenant.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/20"
              />
              <span className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-extrabold text-[11px] tabular-nums">
                #{stats.fipRanking} FIP
              </span>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/12 text-[#B7F229] font-bold text-[11px] border border-white/15">
                  Premier Padel Tour
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 max-w-xl">
                {currentTenant.branding.heroSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10">
          <AdminHorizontalScroll fadeSurface="deep" trackClassName="flex items-center gap-1.5 text-xs font-bold">
            {[
              { id: 'all', label: 'Vista general' },
              { id: 'branding', label: 'Marca y palmarés' },
              { id: 'matches', label: 'Exhibiciones' },
              { id: 'sponsors', label: 'Patrocinadores' },
              { id: 'agenda', label: 'Agenda FIP' },
              { id: 'services', label: 'Servicios' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#B7F229] text-[#0B1A2D]'
                    : 'bg-white/8 hover:bg-white/15 text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </AdminHorizontalScroll>
        </div>
      </div>

      {/* 2. TOP METRICS & KPIS (Jerarquía Inicio: protagonista #0B1A2D + secundarias) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Rendimiento temporada
          </h2>
          <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
            Pareja oficial · {stats.partnerName}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => setActiveTab('agenda')}
            className="col-span-2 lg:col-span-6 rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-left text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:bg-[#132A45] transition cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                  FIP World Ranking
                </span>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-[34px] sm:text-[38px] leading-none font-extrabold tabular-nums text-white">
                    #{stats.fipRanking}
                  </span>
                  <span className="text-[13px] font-semibold text-slate-300 tabular-nums">
                    3.480 pts oficiales · {winRatePct}% victorias
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums shrink-0">
                <span>+2 pos. mes</span>
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                <div className="h-full rounded-full bg-[#B7F229]" style={{ width: `${winRatePct}%` }} />
              </div>
              <div className="flex items-center justify-between text-[12px] text-slate-300">
                <span className="tabular-nums">{stats.matchesWon}/{stats.matchesPlayed} partidos ganados</span>
                <span className="font-bold text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                  <span>Agenda FIP</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sponsors')}
            className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Patrocinios
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10.5px] font-bold shrink-0">
                Activos
              </span>
            </div>
            <div>
              <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                4 marcas
              </div>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                110.000 € / año
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('matches')}
            className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Exhibiciones
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold tabular-nums shrink-0">
                60 días
              </span>
            </div>
            <div>
              <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                5 eventos
              </div>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                Clínics y partidos VIP
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 3. SECCIÓN 1: MARCA PERSONAL Y PALMARÉS */}
      {(activeTab === 'all' || activeTab === 'branding') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Marca personal y palmarés</span>
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Identidad digital, estadísticas de circuito y dossier de patrocinio.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadMediaKit}
              className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                Palmarés y perfil
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[#64748B] dark:text-slate-400">Títulos internacionales</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">{stats.titlesCount} trofeos FIP</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[#64748B] dark:text-slate-400">Partidos ganados</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                    {stats.matchesWon} / {stats.matchesPlayed} ({((stats.matchesWon / Math.max(1, stats.matchesPlayed)) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[#64748B] dark:text-slate-400">Pareja oficial</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-white">{stats.partnerName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[#64748B] dark:text-slate-400">Posición y mano</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-white">{stats.position} · {stats.dominantHand}</span>
                </div>
                <div className="flex justify-between items-start gap-3 py-1">
                  <span className="text-[#64748B] dark:text-slate-400 shrink-0">Pala oficial</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] text-right break-words">{stats.racketModel}</span>
                </div>
              </div>
            </div>

            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                Audiencia digital
              </span>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#0B1A2D] text-[#B7F229] flex items-center justify-center">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-[#0B1A2D] dark:text-white">@martinsanchezpadel</div>
                      <div className="text-[10px] text-[#64748B] dark:text-slate-400">Instagram oficial</div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-extrabold text-[#0B1A2D] dark:text-white">145K</div>
                    <div className="text-[10px] text-[#0B1A2D] dark:text-[#B7F229] font-bold">8.4% engagement</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#0B1A2D] text-white flex items-center justify-center font-extrabold text-xs">
                      TT
                    </div>
                    <div>
                      <div className="font-bold text-[#0B1A2D] dark:text-white">@martinsanchezpro</div>
                      <div className="text-[10px] text-[#64748B] dark:text-slate-400">TikTok highlights</div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-extrabold text-[#0B1A2D] dark:text-white">88K</div>
                    <div className="text-[10px] text-[#0B1A2D] dark:text-[#B7F229] font-bold">1.2M vistas</div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-3 flex flex-col justify-between`}>
              <div>
                <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                  Web marca blanca
                </span>
                <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-1">martinsanchez.com</h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                  Portal personal con palmarés, venta de servicios, media kit y formulario para patrocinadores.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => viewEntityWeb(currentTenant.slug)}
                  className={`${ADMIN_BTN_PRIMARY} w-full`}
                >
                  <Eye className="w-4 h-4" />
                  <span>Ver portal web público</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('web_editor')}
                  className={`${ADMIN_BTN_SECONDARY} w-full`}
                >
                  <span>Personalizar diseño</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. SECCIÓN 2: PARTIDOS DE EXHIBICIÓN */}
      {(activeTab === 'all' || activeTab === 'matches') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Exhibiciones y clínics VIP</span>
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Agenda de exhibiciones, eventos con marcas y clinics para clubes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet('exhibition')}
              className="min-h-[48px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Proponer exhibición</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {exhibitionsList.map((ex) => (
              <div
                key={ex.id}
                className={`${ADMIN_CARD_CLASS} p-5 flex flex-col justify-between space-y-3`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        ex.statusColor === 'lime'
                          ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                          : ex.statusColor === 'dark'
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      {ex.status}
                    </span>
                    <span className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] text-xs tabular-nums">
                      {ex.fee.toLocaleString()} € caché
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white leading-tight">
                    {ex.title}
                  </h3>

                  <div className="space-y-1 text-xs text-[#64748B] dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{ex.date}</span>
                    </div>
                    <div className="flex items-start gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="break-words">{ex.host}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed bg-[#F5F7F8] dark:bg-[#071220] p-2.5 rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D]">
                    {ex.format}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => triggerDemoToast('Exhibición Seleccionada', `Detalles y contrato de ${ex.title} consultados en demo.`, 'info')}
                  className={`${ADMIN_BTN_SECONDARY} w-full`}
                >
                  Gestionar logística
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. SECCIÓN 3: PATROCINADORES */}
      {(activeTab === 'all' || activeTab === 'sponsors') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Patrocinadores y contratos</span>
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Marcas comerciales, compromisos del mes y estado de contratos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet('sponsor')}
              className="min-h-[48px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir patrocinador</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sponsorsList.map((sponsor) => (
              <div key={sponsor.id} className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#B7F229] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {sponsor.brand.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-snug break-words">{sponsor.brand}</h3>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400 break-words">{sponsor.category}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] text-sm">
                      {sponsor.annualValue.toLocaleString()} € / año
                    </div>
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400">Hasta {sponsor.contractEnd}</div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#E5E7EB] dark:border-[#1A314D] pt-3">
                  <div className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                    Entregables publicitarios
                  </div>
                  {sponsor.deliverables.map((deliv, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleDeliverable(sponsor.id, idx)}
                      className="w-full text-left p-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-start gap-2.5 text-xs transition hover:border-[#0B1A2D]/40 cursor-pointer"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          deliv.completed ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-[#64748B]/40'
                        }`}
                      />
                      <span className={deliv.completed ? 'text-[#0B1A2D] dark:text-white font-medium' : 'text-[#64748B]'}>
                        {deliv.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. SECCIÓN 4: AGENDA Y CALENDARIO FIP */}
      {(activeTab === 'all' || activeTab === 'agenda') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Agenda y calendario FIP</span>
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Calendario de torneos Premier Padel, cuadros, vuelos y hoteles.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet('agenda')}
              className="min-h-[48px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir evento</span>
            </button>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {agendaEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7F8]/60 dark:hover:bg-[#132A45]/40 transition"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0 text-[#0B1A2D] dark:text-[#B7F229]">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300">
                        {evt.badge}
                      </span>
                      <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">{evt.date}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {evt.title}
                    </h3>
                    <div className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-2 mt-0.5 flex-wrap">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{evt.location}</span>
                      <span>·</span>
                      <span className="font-medium text-[#0B1A2D] dark:text-slate-300">{evt.stage}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <span className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/22 px-3 py-1 rounded-full border border-[#B7F229]/50">
                    {evt.travelStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. SECCIÓN 5: SERVICIOS PROFESIONALES */}
      {(activeTab === 'all' || activeTab === 'services') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Servicios profesionales y tienda</span>
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Catálogo de clinics magistrales, exhibiciones y productos oficiales.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet('service')}
              className="min-h-[48px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir servicio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {servicesList.map((srv) => (
              <div
                key={srv.id}
                className={`${ADMIN_CARD_CLASS} p-5 flex flex-col justify-between space-y-3`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        srv.status === 'Disponible'
                          ? 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                      }`}
                    >
                      {srv.status}
                    </span>
                    <span className="font-extrabold text-[#0B1A2D] dark:text-white text-base tabular-nums">
                      {srv.price} €
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-tight">
                    {srv.name}
                  </h3>

                  <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div className="border-t border-[#E5E7EB] dark:border-[#1A314D] pt-2.5 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#64748B] dark:text-slate-400">{srv.activeBookingsCount} contrataciones</span>
                  <button
                    type="button"
                    onClick={() => triggerDemoToast('Gestión de Servicio', `Modificando disponibilidad y tarifas de ${srv.name}.`, 'info')}
                    className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                  >
                    Editar tarifa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FORM SHEETS (NUEVO / +) */}
      <AdminFormSheet
        isOpen={activeSheet === 'exhibition'}
        onClose={() => setActiveSheet(null)}
        title="Proponer exhibición o clínic"
        eyebrow="Atleta Pro · Exhibiciones"
        formId="pro-exhibition-form"
        summaryLeft={exhibitionForm.title.trim() || 'Nueva exhibición'}
        summaryRight={`${Number(exhibitionForm.fee || 0).toLocaleString()} €`}
        submitLabel="Registrar exhibición"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="pro-exhibition-form" onSubmit={handleCreateExhibition} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Título del evento *</label>
            <input
              type="text"
              required
              placeholder="Ej. Exhibición Apertura Málaga"
              value={exhibitionForm.title}
              onChange={(e) => setExhibitionForm((prev) => ({ ...prev, title: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Sede / Club</label>
              <input
                type="text"
                placeholder="Club o recinto"
                value={exhibitionForm.host}
                onChange={(e) => setExhibitionForm((prev) => ({ ...prev, host: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Fecha y hora</label>
              <input
                type="text"
                value={exhibitionForm.date}
                onChange={(e) => setExhibitionForm((prev) => ({ ...prev, date: e.target.value }))}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Caché (€)</label>
            <input
              type="number"
              min={0}
              value={exhibitionForm.fee}
              onChange={(e) => setExhibitionForm((prev) => ({ ...prev, fee: Number(e.target.value) || 0 }))}
              className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
            />
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Formato</label>
            <textarea
              rows={3}
              value={exhibitionForm.format}
              onChange={(e) => setExhibitionForm((prev) => ({ ...prev, format: e.target.value }))}
              className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
            />
          </div>
        </form>
      </AdminFormSheet>

      <AdminFormSheet
        isOpen={activeSheet === 'sponsor'}
        onClose={() => setActiveSheet(null)}
        title="Añadir patrocinador"
        eyebrow="Atleta Pro · Patrocinios"
        formId="pro-sponsor-form"
        summaryLeft={sponsorForm.brand.trim() || 'Nuevo patrocinador'}
        summaryRight={`${Number(sponsorForm.annualValue || 0).toLocaleString()} € / año`}
        submitLabel="Añadir patrocinador"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="pro-sponsor-form" onSubmit={handleCreateSponsor} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Marca *</label>
              <input
                type="text"
                required
                placeholder="Ej. Cupra España"
                value={sponsorForm.brand}
                onChange={(e) => setSponsorForm((prev) => ({ ...prev, brand: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Categoría</label>
              <input
                type="text"
                placeholder="Ej. Movilidad oficial"
                value={sponsorForm.category}
                onChange={(e) => setSponsorForm((prev) => ({ ...prev, category: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Valor anual (€)</label>
              <input
                type="number"
                min={0}
                value={sponsorForm.annualValue}
                onChange={(e) => setSponsorForm((prev) => ({ ...prev, annualValue: Number(e.target.value) || 0 }))}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Vigencia</label>
              <input
                type="text"
                value={sponsorForm.contractEnd}
                onChange={(e) => setSponsorForm((prev) => ({ ...prev, contractEnd: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Entregable principal</label>
            <input
              type="text"
              value={sponsorForm.deliverable}
              onChange={(e) => setSponsorForm((prev) => ({ ...prev, deliverable: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </form>
      </AdminFormSheet>

      <AdminFormSheet
        isOpen={activeSheet === 'agenda'}
        onClose={() => setActiveSheet(null)}
        title="Añadir evento FIP o torneo"
        eyebrow="Atleta Pro · Agenda"
        formId="pro-agenda-form"
        summaryLeft={agendaForm.title.trim() || 'Nuevo evento'}
        summaryRight={agendaForm.date}
        submitLabel="Añadir a agenda"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="pro-agenda-form" onSubmit={handleCreateAgendaEvent} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Torneo o compromiso *</label>
            <input
              type="text"
              required
              placeholder="Ej. Qatar Major Premier Padel"
              value={agendaForm.title}
              onChange={(e) => setAgendaForm((prev) => ({ ...prev, title: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Ciudad / País</label>
              <input
                type="text"
                placeholder="Ej. Doha, Catar"
                value={agendaForm.location}
                onChange={(e) => setAgendaForm((prev) => ({ ...prev, location: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Fechas</label>
              <input
                type="text"
                value={agendaForm.date}
                onChange={(e) => setAgendaForm((prev) => ({ ...prev, date: e.target.value }))}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Categoría</label>
              <select
                value={agendaForm.badge}
                onChange={(e) => setAgendaForm((prev) => ({ ...prev, badge: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="FIP Oficial">FIP Oficial</option>
                <option value="Exhibición">Exhibición</option>
                <option value="Sponsor">Sponsor</option>
                <option value="Pretemporada">Pretemporada</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Fase / Estado</label>
              <input
                type="text"
                value={agendaForm.stage}
                onChange={(e) => setAgendaForm((prev) => ({ ...prev, stage: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </form>
      </AdminFormSheet>

      <AdminFormSheet
        isOpen={activeSheet === 'service'}
        onClose={() => setActiveSheet(null)}
        title="Añadir servicio profesional"
        eyebrow="Atleta Pro · Servicios"
        formId="pro-service-form"
        summaryLeft={serviceForm.name.trim() || 'Nuevo servicio'}
        summaryRight={`${Number(serviceForm.price || 0).toLocaleString()} €`}
        submitLabel="Publicar servicio"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="pro-service-form" onSubmit={handleCreateService} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Nombre del servicio *</label>
            <input
              type="text"
              required
              placeholder="Ej. Masterclass Privada para Empresas"
              value={serviceForm.name}
              onChange={(e) => setServiceForm((prev) => ({ ...prev, name: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Tarifa (€)</label>
              <input
                type="number"
                min={0}
                value={serviceForm.price}
                onChange={(e) => setServiceForm((prev) => ({ ...prev, price: Number(e.target.value) || 0 }))}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Estado</label>
              <select
                value={serviceForm.status}
                onChange={(e) => setServiceForm((prev) => ({ ...prev, status: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Disponible">Disponible</option>
                <option value="En Catálogo">En Catálogo</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Descripción</label>
            <textarea
              rows={3}
              value={serviceForm.description}
              onChange={(e) => setServiceForm((prev) => ({ ...prev, description: e.target.value }))}
              className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
            />
          </div>
        </form>
      </AdminFormSheet>
    </div>
  );
};
