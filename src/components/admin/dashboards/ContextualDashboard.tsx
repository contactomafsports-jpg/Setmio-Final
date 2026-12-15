import React, { useState } from 'react';
import { useApp, type AdminTab } from '../../../context/AppContext';
import { AdminDashboard as ClubDashboard } from '../AdminDashboard';
import { ProAthleteDashboard } from './ProAthleteDashboard';
import { NewShopProductSheet } from '../AdminShopOrders';
import { buildClubAdminPath } from '../../../lib/bookingStatus';
import { formatEuro } from '../../../lib/format';
import { AdminSectionHeader } from '../AdminSectionHeader';
import {
  ADMIN_BTN_ICON,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_INPUT_CLASS,
  AdminFormSheet,
} from '../AdminUI';
import {
  Trophy,
  Users,
  Calendar,
  TrendingUp,
  Zap,
  CreditCard,
  Settings,
  ArrowRight,
  Plus,
  ShoppingBag,
  Package,
  GraduationCap,
  Receipt,
  Globe,
  Building2,
} from 'lucide-react';

export const ContextualDashboard: React.FC = () => {
  const { currentTenant, currentUser, setAdminTab, triggerDemoToast } = useApp();

  const [showAllQuickActions, setShowAllQuickActions] = useState(false);
  const [isCoachClassSheetOpen, setIsCoachClassSheetOpen] = useState(false);
  const [coachPrivateClasses, setCoachPrivateClasses] = useState([
    {
      id: 'cpc-1',
      student: 'Carlos Méndez',
      type: 'Individual 1 vs 1',
      time: 'Hoy · 17:00 - 18:00',
      fee: 38.0,
      status: 'Cobrado',
      topic: 'Transición defensa-ataque y bandeja cruzada con efecto lateral.',
    },
    {
      id: 'cpc-2',
      student: 'Brais Quintana & Marcos Seijo',
      type: 'Pareja Competición',
      time: 'Hoy · 18:30 - 19:30',
      fee: 48.0,
      status: 'Cobrado',
      topic: 'Compenetración en la red y cobertura del centro en juego rápido.',
    },
    {
      id: 'cpc-3',
      student: 'Lucía Casal',
      type: 'Individual 1 vs 1',
      time: 'Mañana · 11:00 - 12:00',
      fee: 38.0,
      status: 'Pendiente',
      topic: 'Corrección de empuñadura continental y volea profunda.',
    },
  ]);
  const [newCoachClassForm, setNewCoachClassForm] = useState({
    student: '',
    type: 'Individual 1 vs 1',
    time: 'Mañana · 18:00 - 19:00',
    fee: 40,
    status: 'Pendiente',
    topic: 'Trabajo técnico de bandeja, volea y transiciones a red.',
  });
  const [isStoreProductSheetOpen, setIsStoreProductSheetOpen] = useState(false);

  // 1. PADEL_CLUB: Benchmark club dashboard
  if (currentTenant.type === 'PADEL_CLUB') {
    return <ClubDashboard />;
  }

  // 2. PRO_PLAYER DASHBOARD
  if (currentTenant.type === 'PRO_PLAYER') {
    return <ProAthleteDashboard />;
  }

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Equipo';

  const navigateAdmin = (tab: AdminTab, subPath: string) => {
    setAdminTab(tab);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subPath, currentTenant.slug));
    }
  };

  const settingsRightButton = (
    <button
      type="button"
      onClick={() => navigateAdmin('settings', '/gestion/ajustes')}
      className={ADMIN_BTN_ICON}
      title="Configuración"
      aria-label="Configuración"
    >
      <Settings className="w-5 h-5" />
    </button>
  );

  // 3. COACH DASHBOARD
  if (currentTenant.type === 'COACH') {
    const coachStats = currentTenant.coachStats || {
      certifications: ['Entrenador Nacional Nivel 2 FEP'],
      hourlyRate: 45.0,
      activeStudents: 38,
      weeklyLessons: 24,
      rating: 4.96,
    };

    const capacityPct = Math.min(100, Math.round((coachStats.weeklyLessons / 26) * 100));

    const handleCreateCoachClass = (e: React.FormEvent) => {
      e.preventDefault();
      const studentName = newCoachClassForm.student.trim();
      if (!studentName) return;
      setCoachPrivateClasses((prev) => [
        {
          id: `cpc-${Date.now()}`,
          student: studentName,
          type: newCoachClassForm.type,
          time: newCoachClassForm.time.trim() || 'Próxima sesión',
          fee: Number(newCoachClassForm.fee) || 40,
          status: newCoachClassForm.status,
          topic: newCoachClassForm.topic.trim() || 'Sesión técnica personalizada.',
        },
        ...prev,
      ]);
      setIsCoachClassSheetOpen(false);
      setNewCoachClassForm({
        student: '',
        type: 'Individual 1 vs 1',
        time: 'Mañana · 18:00 - 19:00',
        fee: coachStats.hourlyRate || 40,
        status: 'Pendiente',
        topic: 'Trabajo técnico de bandeja, volea y transiciones a red.',
      });
      triggerDemoToast(
        'Clase particular añadida',
        `Sesión con ${studentName} programada en tu agenda.`,
        'success'
      );
    };

    const coachDirectReceipts = [
      { id: 'rec-1', concept: 'Bono 4 Clases Individuales · Carlos Méndez', amount: 140.0, date: '02/12/2026', method: 'Transferencia Directa' },
      { id: 'rec-2', concept: 'Clase Particular 60 min · Brais Quintana', amount: 48.0, date: '06/12/2026', method: 'Bizum Entrenador' },
      { id: 'rec-3', concept: 'Clinic de Fin de Semana (4 alumnos)', amount: 240.0, date: '12/12/2026', method: 'Stripe Directo' },
    ];

    return (
      <div className="max-w-7xl mx-auto pb-10 space-y-8 sm:space-y-9 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
        <AdminSectionHeader
          variant="principal"
          eyebrow={currentTenant.name}
          title={`Hola, ${firstName}`}
          compactTitle="Inicio"
          showVenueChip={false}
          rightSlot={settingsRightButton}
        />

        {/* Acciones rápidas 48px + 4 accesos circulares coherentes con Inicio */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Acciones rápidas
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setIsCoachClassSheetOpen(true)}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#a3dd1c] transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-2 shrink-0" />
              <span>Añadir clase</span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 text-[#B7F229] shrink-0" />
              <span>Ver agenda</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3.5 text-center pt-1.5">
            {[
              { tab: 'academy' as const, path: '/gestion/escuela', icon: GraduationCap, label: 'Mis clases' },
              { tab: 'customers' as const, path: '/gestion/socios', icon: Users, label: 'Alumnos' },
              { tab: 'agenda' as const, path: '/gestion/reservas', icon: Calendar, label: 'Calendario' },
              { tab: 'invoicing' as const, path: '/gestion/facturacion', icon: Receipt, label: 'Cobros' },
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
        </section>

        {/* Rendimiento en vivo: jerarquía asimétrica como Inicio */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Rendimiento semanal
            </h2>
            <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
              {coachStats.activeStudents} alumnos activos
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
              className="col-span-2 lg:col-span-6 rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-left text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:bg-[#132A45] transition cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                    Capacidad semanal
                  </span>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-[34px] sm:text-[38px] leading-none font-extrabold tabular-nums text-white">
                      {capacityPct}%
                    </span>
                    <span className="text-[13px] font-semibold text-slate-300 tabular-nums">
                      {coachStats.weeklyLessons} h impartidas esta semana
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold shrink-0">
                  <span>+4 alumnos</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#B7F229] transition-all duration-300"
                    style={{ width: `${capacityPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[12px] text-slate-300">
                  <span>Agenda de clases particulares y grupos</span>
                  <span className="font-bold text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                    <span>Abrir agenda</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('invoicing', '/gestion/facturacion')}
              className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Honorarios mes
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10.5px] font-bold shrink-0">
                  Directo
                </span>
              </div>
              <div>
                <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {formatEuro(2150)}
                </div>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                  Tarifa base {formatEuro(coachStats.hourlyRate)}/h
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('customers', '/gestion/socios')}
              className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Valoración media
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold tabular-nums shrink-0">
                  48 res.
                </span>
              </div>
              <div>
                <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {coachStats.rating} / 5.0
                </div>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                  Feedback alumnos verificados
                </p>
              </div>
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Próximas clases programadas
            </h2>
            <button
              type="button"
              onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Ver agenda</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {coachPrivateClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => navigateAdmin('agenda', '/gestion/reservas')}
                className="w-full text-left p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/40 transition cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[11px]">
                      {cls.type}
                    </span>
                    <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">{cls.time}</span>
                  </div>
                  <div className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">{cls.student}</div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 leading-snug line-clamp-1">{cls.topic}</p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {formatEuro(cls.fee)}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      cls.status === 'Cobrado'
                        ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {cls.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Cobros directos de alumnos
            </h2>
            <span className="text-xs text-[#64748B] dark:text-slate-400 font-semibold">
              Liquidación directa
            </span>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {coachDirectReceipts.map((rec) => (
              <div key={rec.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-snug break-words">{rec.concept}</div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                      {rec.date} · {rec.method}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] text-sm tabular-nums">
                    +{formatEuro(rec.amount)}
                  </span>
                  <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-medium">Directo a cuenta</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <AdminFormSheet
          isOpen={isCoachClassSheetOpen}
          onClose={() => setIsCoachClassSheetOpen(false)}
          title="Añadir clase particular"
          eyebrow="Agenda del profesor"
          formId="coach-new-class-form"
          summaryLeft={newCoachClassForm.student.trim() || 'Nueva clase particular'}
          summaryRight={formatEuro(Number(newCoachClassForm.fee) || 0)}
          submitLabel="Guardar clase"
          maxWidthClass="sm:max-w-lg"
        >
          <form id="coach-new-class-form" onSubmit={handleCreateCoachClass} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Alumno o pareja *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Lucía Casal"
                value={newCoachClassForm.student}
                onChange={(e) => setNewCoachClassForm((prev) => ({ ...prev, student: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Modalidad
                </label>
                <select
                  value={newCoachClassForm.type}
                  onChange={(e) => setNewCoachClassForm((prev) => ({ ...prev, type: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Individual 1 vs 1">Individual 1 vs 1</option>
                  <option value="Pareja Competición">Pareja Competición</option>
                  <option value="Grupo Reducido">Grupo Reducido</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Fecha y franja
                </label>
                <input
                  type="text"
                  value={newCoachClassForm.time}
                  onChange={(e) => setNewCoachClassForm((prev) => ({ ...prev, time: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Tarifa (€)
                </label>
                <input
                  type="number"
                  min={1}
                  step="1"
                  value={newCoachClassForm.fee}
                  onChange={(e) => setNewCoachClassForm((prev) => ({ ...prev, fee: Number(e.target.value) || 0 }))}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>
              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Estado de cobro
                </label>
                <select
                  value={newCoachClassForm.status}
                  onChange={(e) => setNewCoachClassForm((prev) => ({ ...prev, status: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Cobrado">Cobrado</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Objetivo técnico de la sesión
              </label>
              <textarea
                rows={3}
                value={newCoachClassForm.topic}
                onChange={(e) => setNewCoachClassForm((prev) => ({ ...prev, topic: e.target.value }))}
                className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
              />
            </div>
          </form>
        </AdminFormSheet>
      </div>
    );
  }

  // 4. ONLINE STORE DASHBOARD
  if (currentTenant.type === 'ONLINE_STORE') {
    const recentStoreOrders = [
      {
        id: '#SM-4082',
        customer: 'Alejandro Vázquez',
        summary: 'Bullpadel Vertex 04 + Overgrips Pro x3',
        date: 'Hoy · 14:20',
        amount: 264.9,
        status: 'Pendiente envío',
      },
      {
        id: '#SM-4081',
        customer: 'Marta Domínguez',
        summary: 'Paletero Nox AT10 Luxury + Bote Head Pro S',
        date: 'Hoy · 11:05',
        amount: 118.5,
        status: 'En preparación',
      },
      {
        id: '#SM-4079',
        customer: 'Pablo Regueiro',
        summary: 'Zapatillas Asics Gel-Resolution 9 Padel',
        date: 'Ayer · 19:40',
        amount: 139.0,
        status: 'Enviado',
      },
    ];

    const catalogHighlights = [
      {
        id: 'st-prod-1',
        name: 'Bullpadel Vertex 04 2026',
        sku: 'PAL-BP-V04',
        stock: 3,
        price: 249.0,
        salesMonth: 28,
        lowStock: true,
      },
      {
        id: 'st-prod-2',
        name: 'Babolat Technical Viper',
        sku: 'PAL-BB-VIP',
        stock: 4,
        price: 235.0,
        salesMonth: 19,
        lowStock: true,
      },
      {
        id: 'st-prod-3',
        name: 'Cajón 24 Botes Head Padel Pro S',
        sku: 'PEL-HD-24',
        stock: 34,
        price: 124.0,
        salesMonth: 41,
        lowStock: false,
      },
    ];

    return (
      <div className="max-w-7xl mx-auto pb-10 space-y-8 sm:space-y-9 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
        <AdminSectionHeader
          variant="principal"
          eyebrow={currentTenant.name}
          title={`Hola, ${firstName}`}
          compactTitle="Inicio"
          showVenueChip={false}
          rightSlot={settingsRightButton}
        />

        {/* Acciones rápidas 48px + 4 accesos circulares coherentes con Inicio */}
        <section className="space-y-5">
          <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
            Acciones rápidas
          </h2>

          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setIsStoreProductSheetOpen(true)}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#a3dd1c] transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-2 shrink-0" />
              <span>Nuevo producto</span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('shop', '/gestion/tienda/pedidos')}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-[#B7F229] shrink-0" />
              <span>Ver pedidos</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3.5 text-center pt-1.5">
            {[
              { tab: 'shop' as const, path: '/gestion/tienda/pedidos', icon: ShoppingBag, label: 'Pedidos' },
              { tab: 'shop' as const, path: '/gestion/tienda', icon: Package, label: 'Catálogo', keyId: 'catalog' },
              { tab: 'customers' as const, path: '/gestion/socios', icon: Users, label: 'Clientes' },
              { tab: 'invoicing' as const, path: '/gestion/facturacion', icon: Receipt, label: 'Facturas' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.keyId || item.tab}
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
        </section>

        {/* KPIs con tarjeta protagonista #0B1A2D + tarjetas secundarias */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Rendimiento tienda
            </h2>
            <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
              112 pedidos enviados este mes
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => navigateAdmin('shop', '/gestion/tienda/pedidos')}
              className="col-span-2 lg:col-span-6 rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-left text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:bg-[#132A45] transition cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                    Ventas del mes (GMV)
                  </span>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-[34px] sm:text-[38px] leading-none font-extrabold tabular-nums text-white">
                      {formatEuro(18490)}
                    </span>
                    <span className="text-[13px] font-semibold text-slate-300 tabular-nums">
                      Ticket medio {formatEuro(165)}
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums shrink-0">
                  <span>+18% mes</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                  <div className="h-full rounded-full bg-[#B7F229]" style={{ width: '84%' }} />
                </div>
                <div className="flex items-center justify-between text-[12px] text-slate-300">
                  <span>84% del objetivo mensual alcanzado</span>
                  <span className="font-bold text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                    <span>Tienda y pedidos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('shop', '/gestion/tienda/pedidos')}
              className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Pendientes envío
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold shrink-0">
                  Hoy
                </span>
              </div>
              <div>
                <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  6 pedidos
                </div>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                  Recogida MRW 17:00
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('shop', '/gestion/tienda')}
              className="col-span-1 lg:col-span-3 rounded-[20px] bg-white dark:bg-[#0E2239] border border-rose-300 dark:border-rose-500/45 hover:border-rose-400 p-5 sm:p-6 text-left transition cursor-pointer flex flex-col justify-between gap-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Stock bajo
                </span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/12 text-rose-600 dark:text-rose-400 text-[10.5px] font-bold shrink-0">
                  Aviso
                </span>
              </div>
              <div>
                <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                  2 modelos
                </div>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1 break-words">
                  Bullpadel Vertex 04 · 3 uds
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Lista coherente: Últimos pedidos online */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Últimos pedidos online
            </h2>
            <button
              type="button"
              onClick={() => navigateAdmin('shop', '/gestion/tienda/pedidos')}
              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Todos los pedidos</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {recentStoreOrders.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => navigateAdmin('shop', '/gestion/tienda/pedidos')}
                className="w-full text-left p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/40 transition cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-extrabold text-[#0B1A2D] dark:text-white">
                      {order.id}
                    </span>
                    <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      {order.date}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">
                    {order.customer}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                    {order.summary}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {formatEuro(order.amount)}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      order.status === 'Enviado'
                        ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                        : order.status === 'Pendiente envío'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Lista coherente: Top catálogo y alertas de stock */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Productos destacados y stock
            </h2>
            <button
              type="button"
              onClick={() => navigateAdmin('shop', '/gestion/tienda')}
              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Ver catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {catalogHighlights.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateAdmin('shop', '/gestion/tienda')}
                className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/40 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                      {item.sku} · {item.salesMonth} ventas este mes
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 space-y-1">
                  <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {formatEuro(item.price)}
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-bold tabular-nums ${
                      item.lowStock
                        ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                        : 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229]'
                    }`}
                  >
                    {item.stock} uds.
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <NewShopProductSheet
          isOpen={isStoreProductSheetOpen}
          onClose={() => setIsStoreProductSheetOpen(false)}
        />
      </div>
    );
  }

  // 5. TOURNAMENT_ORGANIZER DASHBOARD
  if (currentTenant.type === 'TOURNAMENT_ORGANIZER') {
    const activeCircuitEvents = [
      {
        id: 'org-ev-1',
        name: 'Open Galicia Estrella 2026',
        venue: 'C.P. San Mateo · 8 pistas',
        dates: '18 – 21 Dic 2026',
        pairs: '64 / 64 parejas',
        status: 'Cuadro completo',
      },
      {
        id: 'org-ev-2',
        name: 'Copa Invierno Rías Altas',
        venue: 'A Coruña Padel Club',
        dates: '09 – 11 Ene 2027',
        pairs: '42 / 48 parejas',
        status: 'Inscripciones abiertas',
      },
      {
        id: 'org-ev-3',
        name: 'Liga Territorial Invierno',
        venue: '6 sedes oficiales',
        dates: 'Jornada 5 en curso',
        pairs: '128 equipos',
        status: 'En juego',
      },
    ];

    return (
      <div className="max-w-7xl mx-auto pb-10 space-y-8 sm:space-y-9 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
        <AdminSectionHeader
          variant="principal"
          eyebrow={currentTenant.name}
          title={`Hola, ${firstName}`}
          compactTitle="Inicio"
          showVenueChip={false}
          rightSlot={settingsRightButton}
        />

        {/* Acciones rápidas 48px + accesos circulares coherentes con Inicio */}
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
              onClick={() => navigateAdmin('tournaments', '/gestion/torneos')}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] active:scale-[0.98] text-[#0B1A2D] font-bold text-[14px] shadow-2xs border border-[#a3dd1c] transition cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span>Competiciones</span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('matches', '/gestion/partidas')}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#0E2239] dark:hover:bg-[#132A45] active:scale-[0.98] text-white font-bold text-[14px] shadow-2xs border border-[#0B1A2D] dark:border-[#1A314D] transition cursor-pointer whitespace-nowrap"
            >
              <TrendingUp className="w-4 h-4 text-[#B7F229] shrink-0" />
              <span>Ligas y cuadros</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3.5 text-center pt-1.5">
            {[
              { tab: 'tournaments' as const, path: '/gestion/torneos', icon: Trophy, label: 'Torneos' },
              { tab: 'matches' as const, path: '/gestion/partidas', icon: TrendingUp, label: 'Cuadros' },
              { tab: 'customers' as const, path: '/gestion/socios', icon: Users, label: 'Marcas' },
              { tab: 'courts_management' as const, path: '/gestion/pistas', icon: Building2, label: 'Sedes' },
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
                { tab: 'agenda' as const, path: '/gestion/reservas', icon: Calendar, label: 'Calendario' },
                { tab: 'invoicing' as const, path: '/gestion/facturacion', icon: Receipt, label: 'Premios' },
                { tab: 'web_editor' as const, path: '/gestion/web', icon: Globe, label: 'Mi Web' },
                { tab: 'settings' as const, path: '/gestion/ajustes', icon: Zap, label: 'Ajustes' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => navigateAdmin(item.tab, item.path)}
                    className="flex flex-col items-center group cursor-pointer select-none"
                  >
                    <div className="w-14 h-14 rounded-full bg-white dark:bg-[#0E2239] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D] group-active:scale-95 transition-all duration-200">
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

        {/* Rendimiento circuito: jerarquía protagonista + secundarios */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Estado del circuito
            </h2>
            <span className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
              14 pruebas · Temporada 2026
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => navigateAdmin('tournaments', '/gestion/torneos')}
              className="col-span-2 lg:col-span-6 rounded-[20px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 sm:p-6 text-left text-white shadow-[0_12px_28px_rgba(11,26,45,0.16)] hover:bg-[#132A45] transition cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                    Ocupación de cuadros
                  </span>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-[34px] sm:text-[38px] leading-none font-extrabold tabular-nums text-white">
                      89%
                    </span>
                    <span className="text-[13px] font-semibold text-slate-300 tabular-nums">
                      380 / 428 parejas inscritas
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums shrink-0">
                  <span>+45 semana</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="h-2 w-full rounded-full bg-white/12 overflow-hidden">
                  <div className="h-full rounded-full bg-[#B7F229]" style={{ width: '89%' }} />
                </div>
                <div className="flex items-center justify-between text-[12px] text-slate-300">
                  <span>Inscripciones y cierre de categorías</span>
                  <span className="font-bold text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                    <span>Ver torneos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('invoicing', '/gestion/facturacion')}
              className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Bolsa premios
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10.5px] font-bold shrink-0">
                  Anual
                </span>
              </div>
              <div>
                <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {formatEuro(25000)}
                </div>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                  Distribuida en 14 pruebas
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('courts_management', '/gestion/pistas')}
              className={`${ADMIN_CARD_CLASS} col-span-1 lg:col-span-3 p-5 sm:p-6 text-left hover:border-[#0B1A2D]/30 dark:hover:border-[#244369] transition cursor-pointer flex flex-col justify-between gap-3.5`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Sedes activas
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold shrink-0">
                  Oficial
                </span>
              </div>
              <div>
                <div className="text-[22px] sm:text-[26px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  6 clubes
                </div>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                  42 pistas homologadas
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Lista coherente de pruebas y ligas */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
              Próximas pruebas y ligas
            </h2>
            <button
              type="button"
              onClick={() => navigateAdmin('tournaments', '/gestion/torneos')}
              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Ver calendario</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {activeCircuitEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => navigateAdmin('tournaments', '/gestion/torneos')}
                className="w-full text-left p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/40 transition cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-bold text-sm text-[#0B1A2D] dark:text-white">{ev.name}</div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    {ev.venue} · {ev.dates}
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {ev.pairs}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      ev.status === 'En juego' || ev.status === 'Cuadro completo'
                        ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                    }`}
                  >
                    {ev.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return <ClubDashboard />;
};
