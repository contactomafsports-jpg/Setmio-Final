import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Smartphone,
  MessageCircle,
  Mail,
  Save,
  Moon,
  Trophy,
  Calendar,
  Wallet,
  Tag,
  GraduationCap,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';

interface PlayerNotificationPreferencesProps {
  onBack?: () => void;
}

export const PlayerNotificationPreferences: React.FC<PlayerNotificationPreferencesProps> = ({
  onBack,
}) => {
  const { currentUser, currentTenant, triggerDemoToast, isWhiteLabelPlayerPreview } = useApp();

  const [channels, setChannels] = useState({
    push: true,
    whatsapp: true,
    email: false,
  });

  const [preferences, setPreferences] = useState({
    levelMatches: true,
    bookingReminders: true,
    tournaments: true,
    academyMessages: true,
    walletAlerts: true,
    shopPromos: false,
  });

  const [quietHoursEnabled, setQuietHoursEnabled] = useState(true);
  const [quietStart, setQuietStart] = useState('23:00');
  const [quietEnd, setQuietEnd] = useState('08:30');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDemoToast(
      'Preferencias guardadas',
      'Tus canales y avisos han quedado actualizados.',
      'success'
    );
  };

  const accentBtnClass = isWhiteLabelPlayerPreview
    ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)] hover:opacity-90'
    : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white';

  const emphasisTextClass = isWhiteLabelPlayerPreview
    ? 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
    : 'text-[#7C3AED] dark:text-[#B7F229]';

  const iconBoxClass = isWhiteLabelPlayerPreview
    ? 'bg-[var(--club-tint)] dark:bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#7C3AED] dark:text-[#B7F229]';

  const toggleCheckedClass = isWhiteLabelPlayerPreview
    ? 'peer-checked:bg-[var(--club-primary)] dark:peer-checked:bg-[var(--club-accent)]'
    : 'peer-checked:bg-[#7C3AED] dark:peer-checked:bg-[#B7F229]';

  const channelItems = [
    {
      key: 'push' as const,
      icon: Smartphone,
      title: 'Avisos en la app',
      desc: 'Alertas al momento en tu móvil o navegador.',
      status: channels.push ? 'Activo' : 'Desactivado',
    },
    {
      key: 'whatsapp' as const,
      icon: MessageCircle,
      title: 'WhatsApp',
      desc: 'Recordatorios de reservas y partidas en tu número.',
      status: channels.whatsapp ? 'Activo · +34 611 22 33 44' : 'Desactivado',
    },
    {
      key: 'email' as const,
      icon: Mail,
      title: 'Correo electrónico',
      desc: 'Confirmaciones y resúmenes de tus reservas.',
      status: channels.email ? currentUser.email || 'Activo' : 'Desactivado',
    },
  ];

  const alertRows = [
    {
      key: 'levelMatches' as const,
      icon: Trophy,
      title: 'Partidas abiertas de tu nivel',
      desc: 'Te avisamos cuando queda una plaza libre para tu nivel.',
    },
    {
      key: 'bookingReminders' as const,
      icon: Calendar,
      title: 'Recordatorios de reserva',
      desc: 'Aviso 2 horas antes con tu pista y acceso.',
    },
    {
      key: 'tournaments' as const,
      icon: ShieldCheck,
      title: 'Torneos y ligas',
      desc: 'Apertura de inscripciones y horarios de tus partidos.',
    },
    {
      key: 'academyMessages' as const,
      icon: GraduationCap,
      title: 'Escuela y clases',
      desc: 'Cambios de horario y avisos de tu entrenador.',
    },
    {
      key: 'walletAlerts' as const,
      icon: Wallet,
      title: 'Saldo y devoluciones',
      desc: 'Avisos cuando se actualiza tu saldo en el club.',
    },
    {
      key: 'shopPromos' as const,
      icon: Tag,
      title: 'Novedades de la tienda',
      desc: 'Promociones y descuentos exclusivos para socios.',
    },
  ];

  return (
    <form
      onSubmit={handleSave}
      className={`max-w-3xl mx-auto text-[#0B1A2D] dark:text-slate-100 animate-in fade-in duration-150 ${
        isWhiteLabelPlayerPreview ? 'space-y-4 pb-4' : 'space-y-5 pb-10'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 min-w-[40px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
              aria-label="Volver"
            >
              <ArrowLeft className="w-4 h-4 text-[#0B1A2D] dark:text-white" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-[22px] sm:text-2xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-snug">
              Preferencias de avisos
            </h1>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-snug">
              {currentTenant.shortName || currentTenant.name} · Elige cómo y qué quieres recibir
            </p>
          </div>
        </div>

        {!isWhiteLabelPlayerPreview && (
          <button
            type="submit"
            className={`min-h-[42px] px-5 rounded-full font-bold text-xs transition inline-flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-[0.98] ${accentBtnClass}`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar</span>
          </button>
        )}
      </div>

      {/* Canales */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-bold text-[#64748B] dark:text-slate-400 px-1">
          Canales
        </h2>
        <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
          {channelItems.map((item) => {
            const Icon = item.icon;
            const enabled = channels[item.key];
            return (
              <div key={item.key} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}>
                    <Icon className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[14px] text-[#0B1A2D] dark:text-white leading-snug">
                      {item.title}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-snug">
                      {item.desc}
                    </p>
                    <span className={`text-[11px] font-semibold mt-0.5 block ${enabled ? emphasisTextClass : 'text-slate-400'}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setChannels({ ...channels, [item.key]: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div
                    className={`w-10 h-6 bg-slate-200 dark:bg-[#071220] border border-transparent dark:border-[#1A314D] rounded-full peer after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-xs after:transition-transform peer-checked:after:translate-x-4 ${toggleCheckedClass}`}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tipos de avisos */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-bold text-[#64748B] dark:text-slate-400 px-1">
          Qué avisos recibir
        </h2>
        <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden">
          {alertRows.map((row) => {
            const Icon = row.icon;
            const enabled = preferences[row.key];
            return (
              <div key={row.key} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}>
                    <Icon className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-[14px] text-[#0B1A2D] dark:text-white leading-snug">
                      {row.title}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-snug">
                      {row.desc}
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setPreferences({ ...preferences, [row.key]: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div
                    className={`w-10 h-6 bg-slate-200 dark:bg-[#071220] border border-transparent dark:border-[#1A314D] rounded-full peer after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-xs after:transition-transform peer-checked:after:translate-x-4 ${toggleCheckedClass}`}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>

      {/* Horario silencioso */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-bold text-[#64748B] dark:text-slate-400 px-1">
          Descanso
        </h2>
        <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}>
                <Moon className="w-[18px] h-[18px]" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[14px] text-[#0B1A2D] dark:text-white leading-snug">
                  Horario no molestar
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-400 leading-snug">
                  Pausa los avisos durante la noche.
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={quietHoursEnabled}
                onChange={(e) => setQuietHoursEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className={`w-10 h-6 bg-slate-200 dark:bg-[#071220] border border-transparent dark:border-[#1A314D] rounded-full peer after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-xs after:transition-transform peer-checked:after:translate-x-4 ${toggleCheckedClass}`}
              />
            </label>
          </div>

          {quietHoursEnabled && (
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs">
              <label className="flex items-center gap-2">
                <span className="text-[#64748B] dark:text-slate-400 font-semibold">Desde</span>
                <input
                  type="time"
                  value={quietStart}
                  onChange={(e) => setQuietStart(e.target.value)}
                  className="min-h-[40px] px-3 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-xl text-xs font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-white"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="text-[#64748B] dark:text-slate-400 font-semibold">Hasta</span>
                <input
                  type="time"
                  value={quietEnd}
                  onChange={(e) => setQuietEnd(e.target.value)}
                  className="min-h-[40px] px-3 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-xl text-xs font-mono font-bold tabular-nums text-[#0B1A2D] dark:text-white"
                />
              </label>
            </div>
          )}
        </div>
      </section>

      <div className="pt-1 flex justify-end">
        <button
          type="submit"
          className={`w-full sm:w-auto min-h-[46px] px-6 rounded-full font-bold text-sm transition inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${
            isWhiteLabelPlayerPreview
              ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border border-[var(--club-accent)] hover:brightness-95'
              : accentBtnClass
          }`}
        >
          <Save className="w-4 h-4" />
          <span>Guardar preferencias</span>
        </button>
      </div>
    </form>
  );
};

export default PlayerNotificationPreferences;
