import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { buildClubAdminPath } from '../../../lib/bookingStatus';
import { formatEuro, getRelativeMonthMeta } from '../../../lib/format';
import capProAthleteImg from '../../../assets/images/cap_pro_athlete_1796928676372.jpg';
import { AdminSectionHeader } from '../AdminSectionHeader';
import {
  Trophy,
  Calendar,
  CheckCircle2,
  Plus,
  MapPin,
  Sparkles,
  ArrowRight,
  Briefcase,
  Settings,
  Receipt,
  Globe,
  Bot,
  Award,
} from 'lucide-react';
import {
  ADMIN_BTN_ICON,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  AdminFormSheet,
  AdminHorizontalScroll,
} from '../AdminUI';

export const ProAthleteDashboard: React.FC = () => {
  const { currentTenant, currentUser, triggerDemoToast, setAdminTab } = useApp();

  const [showAllQuickActions, setShowAllQuickActions] = useState(false);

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
      contractEnd: 'diciembre 2027',
      deliverable: '2 publicaciones / reels mensuales con pala Vertex 04',
      completed: true,
    },
    {
      id: 'sp-2',
      brand: 'Red Bull',
      category: 'Bebida energética oficial y rendimiento',
      annualValue: 30000,
      contractEnd: 'diciembre 2027',
      deliverable: 'Clinic de tecnificación con promesas (19 dic 2026)',
      completed: false,
    },
    {
      id: 'sp-3',
      brand: 'Audi España',
      category: 'Vehículo oficial (Cesión Q8 e-tron)',
      annualValue: 20000,
      contractEnd: `${getRelativeMonthMeta(6).monthNameEs} ${getRelativeMonthMeta(6).year}`,
      deliverable: 'Mención en desplazamientos a torneos oficiales',
      completed: false,
    },
    {
      id: 'sp-4',
      brand: 'Sanitas Deporte',
      category: 'Servicio médico oficial y fisioterapia',
      annualValue: 15000,
      contractEnd: `${getRelativeMonthMeta(11).monthNameEs} ${getRelativeMonthMeta(11).year}`,
      deliverable: 'Reconocimiento médico semestral CAR',
      completed: true,
    },
  ]);

  const [exhibitionsList, setExhibitionsList] = useState([
    {
      id: 'ex-1',
      title: 'Exhibición Solidaria Vigo Master',
      host: 'Pabellón As Travesas, Vigo',
      date: '27 dic · 18:30',
      fee: 3500,
      status: 'Confirmado',
      statusColor: 'lime',
    },
    {
      id: 'ex-2',
      title: 'Clinic VIP Bullpadel Experience',
      host: 'Club La Finca, Madrid',
      date: '19 Dic · 10:00',
      fee: 1800,
      status: 'En agenda',
      statusColor: 'dark',
    },
    {
      id: 'ex-3',
      title: 'Desafío Pro All-Stars Barcelona',
      host: 'Palau Sant Jordi, Barcelona',
      date: '16 Ene · 19:00',
      fee: 4000,
      status: 'Pendiente',
      statusColor: 'neutral',
    },
  ]);

  const [agendaEvents, setAgendaEvents] = useState([
    {
      id: 'ag-1',
      title: 'Tour Finals Barcelona 2026',
      date: '12 – 17 Dic 2026',
      location: 'Palau Sant Jordi, Barcelona',
      stage: 'Top 16 Parejas Mundiales',
      travelStatus: 'Hotel confirmado',
      badge: 'FIP Final',
    },
    {
      id: 'ag-2',
      title: 'Clinic Tecnificación Red Bull',
      date: '19 Dic 2026',
      location: 'Madrid',
      stage: 'Compromiso patrocinador',
      travelStatus: 'Traslados listos',
      badge: 'Sponsor',
    },
    {
      id: 'ag-3',
      title: 'Riyadh Season Premier Padel P1',
      date: '08 – 14 Feb 2027',
      location: 'Riad, Arabia Saudí',
      stage: `Cuadro Principal · ${stats.partnerName}`,
      travelStatus: 'Vuelos en gestión',
      badge: 'FIP Oficial',
    },
  ]);

  const toggleDeliverable = (sponsorId: string) => {
    setSponsorsList((prev) =>
      prev.map((sp) => (sp.id === sponsorId ? { ...sp, completed: !sp.completed } : sp))
    );
    triggerDemoToast('Entregable actualizado', 'Estado de activación comercial guardado.', 'success');
  };

  const [activeSheet, setActiveSheet] = useState<'exhibition' | 'agenda' | null>(null);
  const [exhibitionForm, setExhibitionForm] = useState({
    title: '',
    host: '',
    date: '25 Ene · 18:30',
    fee: 2500,
  });
  const [agendaForm, setAgendaForm] = useState({
    title: '',
    date: '02 – 08 Mar 2027',
    location: '',
    stage: 'Cuadro Principal',
    badge: 'FIP Oficial',
  });

  const handleCreateExhibition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exhibitionForm.title.trim()) return;
    setExhibitionsList((prev) => [
      {
        id: `ex-${Date.now()}`,
        title: exhibitionForm.title.trim(),
        host: exhibitionForm.host.trim() || 'Sede por confirmar',
        date: exhibitionForm.date.trim() || 'Por confirmar',
        fee: Number(exhibitionForm.fee) || 0,
        status: 'En agenda',
        statusColor: 'dark',
      },
      ...prev,
    ]);
    setActiveSheet(null);
    setExhibitionForm({ title: '', host: '', date: '25 Ene · 18:30', fee: 2500 });
    triggerDemoToast('Exhibición añadida', 'Propuesta registrada en tu calendario.', 'success');
  };

  const handleCreateAgendaEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaForm.title.trim()) return;
    setAgendaEvents((prev) => [
      {
        id: `ag-${Date.now()}`,
        title: agendaForm.title.trim(),
        date: agendaForm.date.trim() || 'Por definir',
        location: agendaForm.location.trim() || 'Sede oficial',
        stage: agendaForm.stage.trim() || 'Inscrito',
        travelStatus: 'En preparación',
        badge: agendaForm.badge,
      },
      ...prev,
    ]);
    setActiveSheet(null);
    setAgendaForm({
      title: '',
      date: '02 – 08 Mar 2027',
      location: '',
      stage: 'Cuadro Principal',
      badge: 'FIP Oficial',
    });
    triggerDemoToast('Evento añadido', 'Nueva fecha añadida a tu agenda FIP.', 'success');
  };

  const winRatePct =
    stats.matchesPlayed > 0 ? Math.round((stats.matchesWon / stats.matchesPlayed) * 100) : 76;
  const totalSponsorAnnual = sponsorsList.reduce((acc, s) => acc + s.annualValue, 0);

  return (
    <div className="max-w-7xl mx-auto pb-10 space-y-8 sm:space-y-9 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          1. CABECERA PRINCIPAL (COHERENTE CON INICIO)
          ====================================================================== */}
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

      {/* ======================================================================
          2. ACCIONES RÁPIDAS (BOTONES 48PX + 4 ACCESOS CIRCULARES A MÓDULOS EXISTENTES)
          ====================================================================== */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Acciones rápidas
          </h2>
          <button
            type="button"
            onClick={() => setShowAllQuickActions((prev) => !prev)}
            className="text-[13px] font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <span>{showAllQuickActions ? 'Ver menos' : 'Ver más'}</span>
            <ArrowRight
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showAllQuickActions ? 'rotate-90' : ''
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setActiveSheet('exhibition')}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:brightness-95 active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#B7F229] transition cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-2 shrink-0" />
            <span>Nueva exhibición</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('agenda')}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 text-[#B7F229] shrink-0" />
            <span>Añadir torneo FIP</span>
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3.5 text-center pt-1.5">
          {[
            { tab: 'agenda' as const, path: '/gestion/reservas', icon: Calendar, label: 'Calendario' },
            { tab: 'customers' as const, path: '/gestion/socios', icon: Briefcase, label: 'Marcas' },
            { tab: 'matches' as const, path: '/gestion/partidas', icon: Trophy, label: 'Ranking FIP' },
            { tab: 'academy' as const, path: '/gestion/escuela', icon: Sparkles, label: 'Clínics' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => navigateAdmin(item.tab, item.path)}
                className="flex flex-col items-center group cursor-pointer select-none"
              >
                <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-100 transition-transform duration-200 motion-reduce:transition-none group-active:scale-95 group-hover:-translate-y-0.5 shadow-2xs">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[12.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-2 tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {showAllQuickActions && (
          <div className="grid grid-cols-4 gap-3.5 text-center mt-3 pt-4 border-t border-slate-200/80 dark:border-[#1A314D] animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
            {[
              { tab: 'invoicing' as const, path: '/gestion/facturacion', icon: Receipt, label: 'Viajes' },
              { tab: 'web_editor' as const, path: '/gestion/web', icon: Globe, label: 'Mi Web' },
              { tab: 'ai_agent' as const, path: '/gestion/agente-ia', icon: Bot, label: 'Agente IA' },
              { tab: 'subscription' as const, path: '/gestion/suscripcion', icon: Award, label: 'Plan Elite' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => navigateAdmin(item.tab, item.path)}
                  className="flex flex-col items-center group cursor-pointer select-none"
                >
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mt-2 tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ======================================================================
          3. RENDIMIENTO TEMPORADA (MISMA JERARQUÍA PROPORCIONAL QUE INICIO)
          ====================================================================== */}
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
          {/* Tarjeta protagonista #0B1A2D con identidad del atleta integrada */}
          <button
            type="button"
            onClick={() => navigateAdmin('matches', '/gestion/partidas')}
            className="col-span-2 lg:col-span-6 rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-left text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:bg-[#132A45] transition cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={currentTenant.branding.heroImageUrl || capProAthleteImg}
                  alt={currentTenant.name}
                  onError={(e) => {
                    e.currentTarget.src = capProAthleteImg;
                  }}
                  className="w-12 h-12 rounded-2xl object-cover border border-white/20 shrink-0"
                />
                <div className="space-y-1 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                    FIP World Ranking
                  </span>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-[32px] sm:text-[36px] leading-none font-extrabold tabular-nums text-white">
                      #{stats.fipRanking}
                    </span>
                    <span className="text-[13px] font-semibold text-slate-300 tabular-nums">
                      {winRatePct}% victorias
                    </span>
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums shrink-0">
                <span>+2 pos.</span>
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                <div className="h-full rounded-full bg-[#B7F229]" style={{ width: `${winRatePct}%` }} />
              </div>
              <div className="flex items-center justify-between text-[12px] text-slate-300">
                <span className="tabular-nums">
                  {stats.matchesWon}/{stats.matchesPlayed} partidos · {stats.titlesCount} títulos FIP
                </span>
                <span className="font-bold text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                  <span>Estadísticas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('customers', '/gestion/socios')}
            className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-white/25 transition cursor-pointer flex flex-col justify-between gap-3.5`}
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
                {sponsorsList.length} marcas
              </div>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {formatEuro(totalSponsorAnnual)} / año
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('academy', '/gestion/escuela')}
            className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-white/25 transition cursor-pointer flex flex-col justify-between gap-3.5`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Exhibiciones
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold tabular-nums shrink-0">
                Agenda
              </span>
            </div>
            <div>
              <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                {exhibitionsList.length} eventos
              </div>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                Clínics y partidos VIP
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* ======================================================================
          4. EXHIBICIONES Y CLÍNICS (CARRUSEL HORIZONTAL COMPACTO COMO PARTIDAS EN INICIO)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Exhibiciones y clínics
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-extrabold tabular-nums shrink-0">
              {exhibitionsList.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigateAdmin('academy', '/gestion/escuela')}
            className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity whitespace-nowrap shrink-0"
          >
            <span>Ver todos</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <AdminHorizontalScroll bleedOnMobile fadeSurface="page" trackClassName="flex gap-4 pb-1">
          {exhibitionsList.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => navigateAdmin('academy', '/gestion/escuela')}
              className="w-[78vw] min-w-[264px] max-w-[304px] snap-start shrink-0 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/50 p-4 sm:p-5 text-left transition cursor-pointer space-y-3.5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {ex.date}
                  </div>
                  <div className="text-[15px] font-extrabold text-[#0B1A2D] dark:text-white leading-snug line-clamp-2 mt-0.5">
                    {ex.title}
                  </div>
                  <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                    {ex.host}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold shrink-0 whitespace-nowrap ${
                    ex.statusColor === 'lime'
                      ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                      : ex.statusColor === 'dark'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  {ex.status}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] text-[11.5px]">
                <span className="text-[#64748B] dark:text-slate-400 font-medium">
                  Caché{' '}
                  <strong className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                    {formatEuro(ex.fee)}
                  </strong>
                </span>
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                  <span>Ver evento</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          ))}
        </AdminHorizontalScroll>
      </section>

      {/* ======================================================================
          5. PRÓXIMA AGENDA FIP (TARJETAS 3 COLS COHERENTES CON INICIO)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Próxima agenda FIP
            </h2>
            <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5">
              Torneos oficiales y compromisos · {agendaEvents.length} fechas
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
            className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Ver calendario</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          {agendaEvents.map((evt) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
              className="w-full min-w-0 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs cursor-pointer transition hover:border-[#0B1A2D]/35 dark:hover:border-white/30 text-left active:scale-[0.99] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3 min-w-0">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[12px] font-bold tracking-tight shrink-0 whitespace-nowrap tabular-nums">
                      <Calendar className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                      <span>{evt.date}</span>
                    </span>
                    <span className="text-[11px] font-bold uppercase text-[#64748B] dark:text-slate-300">
                      {evt.badge}
                    </span>
                  </div>
                  <h4 className="text-[15.5px] sm:text-[16px] font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                    {evt.title}
                  </h4>
                  <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-300 truncate leading-snug inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{evt.location}</span>
                  </p>
                </div>

                <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold shrink-0 whitespace-nowrap">
                  {evt.travelStatus}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D] text-[12px]">
                <span className="font-medium text-[#64748B] dark:text-slate-400 truncate">
                  {evt.stage}
                </span>
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                  <span>Agenda</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ======================================================================
          6. PATROCINADORES Y ENTREGABLES (TARJETAS EQUILIBRADAS)
          ====================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Patrocinadores y entregables
            </h2>
            <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5">
              Pulsa un entregable para marcarlo como completado
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateAdmin('customers', '/gestion/socios')}
            className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Ver marcas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sponsorsList.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => toggleDeliverable(sp.id)}
              className="w-full min-w-0 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs cursor-pointer transition hover:border-[#0B1A2D]/35 dark:hover:border-white/30 text-left active:scale-[0.99] px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#B7F229] font-extrabold text-xs flex items-center justify-center shrink-0">
                  {sp.brand.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[15px] text-[#0B1A2D] dark:text-white">
                      {sp.brand}
                    </span>
                    <span className="text-[11.5px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                      {formatEuro(sp.annualValue)} / año
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#64748B] dark:text-slate-300 line-clamp-1">
                    {sp.deliverable}
                  </p>
                </div>
              </div>
              <CheckCircle2
                className={`w-5 h-5 shrink-0 ${
                  sp.completed ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-[#64748B]/40 dark:text-slate-500'
                }`}
              />
            </button>
          ))}
        </div>
      </section>

      {/* ======================================================================
          FORM SHEETS (CREAR EXHIBICIÓN O EVENTO FIP)
          ====================================================================== */}
      <AdminFormSheet
        isOpen={activeSheet === 'exhibition'}
        onClose={() => setActiveSheet(null)}
        title="Proponer exhibición o clínic"
        eyebrow="Atleta Pro · Exhibiciones"
        formId="pro-exhibition-form"
        summaryLeft={exhibitionForm.title.trim() || 'Nueva exhibición'}
        summaryRight={formatEuro(Number(exhibitionForm.fee) || 0)}
        submitLabel="Registrar exhibición"
        maxWidthClass="sm:max-w-lg"
      >
        <form id="pro-exhibition-form" onSubmit={handleCreateExhibition} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Título del evento *
            </label>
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
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Sede / Club
              </label>
              <input
                type="text"
                placeholder="Club o recinto"
                value={exhibitionForm.host}
                onChange={(e) => setExhibitionForm((prev) => ({ ...prev, host: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Fecha y hora
              </label>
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
              onChange={(e) =>
                setExhibitionForm((prev) => ({ ...prev, fee: Number(e.target.value) || 0 }))
              }
              className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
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
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Torneo o compromiso *
            </label>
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
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Ciudad / País
              </label>
              <input
                type="text"
                placeholder="Ej. Doha, Catar"
                value={agendaForm.location}
                onChange={(e) => setAgendaForm((prev) => ({ ...prev, location: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Fechas
              </label>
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
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Categoría
              </label>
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
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Fase / Estado
              </label>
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
    </div>
  );
};
