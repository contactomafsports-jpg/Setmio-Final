import React from 'react';
import { useApp } from '../../../context/AppContext';
import { AdminDashboard as ClubDashboard } from '../AdminDashboard';
import { ProAthleteDashboard } from './ProAthleteDashboard';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_DIVIDER_LIST_CLASS,
  AdminCollapsibleTitle,
} from '../AdminUI';
import {
  Trophy,
  Users,
  Calendar,
  TrendingUp,
  Zap,
  CreditCard,
} from 'lucide-react';

export const ContextualDashboard: React.FC = () => {
  const { currentTenant, setAdminTab, triggerDemoToast } = useApp();

  // 1. PADEL_CLUB: Use the rich club dashboard
  if (currentTenant.type === 'PADEL_CLUB') {
    return <ClubDashboard />;
  }

  // 2. PRO_PLAYER DASHBOARD
  if (currentTenant.type === 'PRO_PLAYER') {
    return <ProAthleteDashboard />;
  }

  // 3. COACH DASHBOARD
  if (currentTenant.type === 'COACH') {
    const coachStats = currentTenant.coachStats || {
      certifications: ['Entrenador Nacional Nivel 2 FEP'],
      hourlyRate: 45.0,
      activeStudents: 38,
      weeklyLessons: 24,
      rating: 4.96,
    };

    const coachPrivateClasses = [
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
    ];

    const coachDirectReceipts = [
      { id: 'rec-1', concept: 'Bono 4 Clases Individuales · Carlos Méndez', amount: 140.0, date: '02/12/2026', method: 'Transferencia Directa' },
      { id: 'rec-2', concept: 'Clase Particular 60 min · Brais Quintana', amount: 48.0, date: '06/12/2026', method: 'Bizum Entrenador' },
      { id: 'rec-3', concept: 'Clinic de Fin de Semana (4 alumnos)', amount: 240.0, date: '12/12/2026', method: 'Stripe Directo' },
    ];

    return (
      <div className="max-w-7xl mx-auto pb-8 space-y-6 text-[#0B1A2D] dark:text-slate-100">
        <AdminCollapsibleTitle
          variant="principal"
          eyebrow={currentTenant.name}
          title="Panel de entrenador"
          compactTitle="Inicio"
          rightSlot={
            <button
              type="button"
              onClick={() => triggerDemoToast('Nueva Clase Particular', 'Horario reservado para clase particular en demo.', 'success')}
              className={ADMIN_BTN_PRIMARY}
            >
              Añadir clase
            </button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Alumnos activos</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {coachStats.activeStudents}
            </div>
            <span className="text-[11px] font-semibold text-[#8B5CF6]">+4 nuevos este mes</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Horas semanales</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {coachStats.weeklyLessons} h
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400">Capacidad al 92%</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Honorarios directos</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
              2.150 €
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-semibold">100% ingreso directo</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Valoración alumnos</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              {coachStats.rating} / 5.0
            </div>
            <span className="text-[11px] text-[#8B5CF6] font-semibold">48 reseñas</span>
          </div>
        </div>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[18px] font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#8B5CF6]" />
              <span>Próximas clases impartidas</span>
            </h2>
            <button
              type="button"
              onClick={() => setAdminTab('agenda')}
              className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
            >
              Ver agenda →
            </button>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {coachPrivateClasses.map((cls) => (
              <div key={cls.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[11px]">
                      {cls.type}
                    </span>
                    <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">{cls.time}</span>
                  </div>
                  <div className="font-bold text-sm text-[#0B1A2D] dark:text-white">{cls.student}</div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">{cls.topic}</p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                    {cls.fee.toFixed(2)} €
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      cls.status === 'Cobrado'
                        ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'bg-[#8B5CF6]/15 text-[#8B5CF6]'
                    }`}
                  >
                    {cls.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[18px] font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>Cobros directos de alumnos</span>
            </h2>
            <span className="text-xs text-[#64748B] dark:text-slate-400 font-semibold">Liquidación directa</span>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {coachDirectReceipts.map((rec) => (
              <div key={rec.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{rec.concept}</div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                    {rec.date} · {rec.method}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] text-sm tabular-nums">
                    +{rec.amount.toFixed(2)} €
                  </span>
                  <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-medium">Directo a cuenta</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // 4. ONLINE STORE DASHBOARD
  if (currentTenant.type === 'ONLINE_STORE') {
    return (
      <div className="max-w-7xl mx-auto pb-8 space-y-6 text-[#0B1A2D] dark:text-slate-100">
        <AdminCollapsibleTitle
          variant="principal"
          eyebrow={currentTenant.name}
          title="Tienda online"
          compactTitle="Inicio"
          rightSlot={
            <button type="button" onClick={() => setAdminTab('shop')} className={ADMIN_BTN_PRIMARY}>
              Gestionar catálogo
            </button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Ventas mes (GMV)</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
              18.490 €
            </div>
            <span className="text-[11px] text-[#8B5CF6] font-semibold">+18% ventas</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Pedidos enviados</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              112
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">Ticket medio: 165 €</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Pendientes envío</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#8B5CF6] tabular-nums">
              6 pedidos
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400">Recogida 17:00</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Stock bajo</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">
              2 modelos
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400 truncate block">Bullpadel Vertex 04</span>
          </div>
        </div>
      </div>
    );
  }

  // 5. TOURNAMENT_ORGANIZER DASHBOARD
  if (currentTenant.type === 'TOURNAMENT_ORGANIZER') {
    return (
      <div className="max-w-7xl mx-auto pb-8 space-y-6 text-[#0B1A2D] dark:text-slate-100">
        <AdminCollapsibleTitle
          variant="principal"
          eyebrow={currentTenant.name}
          title="Competiciones y ligas"
          compactTitle="Inicio"
          rightSlot={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAdminTab('matches')}
                className={`${ADMIN_BTN_SECONDARY} hidden sm:inline-flex`}
              >
                Ligas y cuadros
              </button>
              <button type="button" onClick={() => setAdminTab('tournaments')} className={ADMIN_BTN_PRIMARY}>
                Competiciones
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Torneos en calendario</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#8B5CF6] tabular-nums">14 pruebas</div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400">Circuito 2026</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Parejas inscritas</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              380 parejas
            </div>
            <span className="text-[11px] text-[#8B5CF6] font-semibold">+45 esta semana</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Bolsa de premios</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
              25.000 €
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400">Premios anuales</span>
          </div>
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-1.5`}>
            <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">Sedes vinculadas</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              6 clubes
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400">Instalaciones oficiales</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { tab: 'tournaments' as const, icon: Trophy, title: 'Competiciones', desc: 'Inscripciones, categorías y premios oficiales.' },
            { tab: 'matches' as const, icon: TrendingUp, title: 'Ligas y cuadros', desc: 'Cuadros eliminatorios y fases de grupos.' },
            { tab: 'customers' as const, icon: Users, title: 'Patrocinadores', desc: 'Marcas colaboradoras y acuerdos comerciales.' },
            { tab: 'courts_management' as const, icon: Zap, title: 'Sedes de evento', desc: 'Clubes colaboradores y asignación de pistas.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => setAdminTab(item.tab)}
                className={`${ADMIN_CARD_CLASS} p-4 text-left space-y-2 hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 transition cursor-pointer group`}
              >
                <div className="w-10 h-10 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-bold text-sm text-[#0B1A2D] dark:text-white">{item.title}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return <ClubDashboard />;
};
