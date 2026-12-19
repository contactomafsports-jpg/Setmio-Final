import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { adminT, formatAdminNumber } from '../../lib/adminI18n';
import {
  Bell,
  Smartphone,
  MessageCircle,
  Mail,
  CheckCircle2,
  Save,
  Sliders,
  Send,
  Clock,
} from 'lucide-react';
import { ADMIN_BTN_PRIMARY, ADMIN_INPUT_CLASS, AdminCheckbox } from './AdminUI';

interface NotificationTemplate {
  id: string;
  name: string;
  category: 'booking' | 'match' | 'wallet' | 'level';
  description: string;
  enabled: boolean;
  channels: {
    push: boolean;
    whatsapp: boolean;
    email: boolean;
  };
  subject: string;
  message: string;
  timing: string;
}

export const AdminNotificationSettings: React.FC = () => {
  const { currentTenant, triggerDemoToast, adminLanguage } = useApp();

  // Canales Globales
  const [channelsConfig, setChannelsConfig] = useState({
    push: {
      enabled: true,
      provider: 'FCM / Web Push API',
      senderName: currentTenant.name,
      status: 'Activo & En línea',
    },
    whatsapp: {
      enabled: true,
      provider: 'Meta WhatsApp Business API',
      phoneNumber: '+34 981 33 44 55',
      status: 'Conectado (WABA Verificado)',
    },
    email: {
      enabled: true,
      provider: 'SMTP Dedicado / DKIM Válido',
      fromEmail: `avisos@${currentTenant.domains?.find((d) => d.isPrimary)?.hostname || `${currentTenant.slug}.es`}`,
      status: 'Activo (SPF & DMARC 100 %)',
    },
  });

  // Plantillas de Avisos
  const [templates, setTemplates] = useState<NotificationTemplate[]>([
    {
      id: 'tpl-1',
      name: 'Confirmación Instantánea de Reserva',
      category: 'booking',
      description: 'Se dispara cuando un socio o usuario confirma una pista.',
      enabled: true,
      channels: { push: true, whatsapp: true, email: true },
      timing: 'Inmediato tras reserva',
      subject: `🎾 Reserva Confirmada en ${currentTenant.name}: {pista}`,
      message:
        '¡Hola {nombre_jugador}! Tu reserva en {pista} para el {fecha} a las {hora} ha sido confirmada con éxito. Acceso directo: {enlace_reserva}.',
    },
    {
      id: 'tpl-2',
      name: 'Convocatoria de Partida Abierta Play!',
      category: 'match',
      description: 'Lanza aviso a jugadores de nivel cuando se busca completar una partida.',
      enabled: true,
      channels: { push: true, whatsapp: true, email: false },
      timing: 'Manual o cuando falta 1 plaza a 4 h del inicio',
      subject: `🏆 Nueva plaza libre: Partida de nivel {nivel_rango} en {pista}`,
      message:
        '¡Atención {nombre_jugador}! Quedan plazas libres para completar partida en {pista} ({fecha} a las {hora}). Nivel requerido: {nivel_rango}. Únete y paga tu parte a 1/4 aquí: {enlace_partida}',
    },
    {
      id: 'tpl-3',
      name: 'Recordatorio Previo de Partido (2 h antes)',
      category: 'booking',
      description: 'Aviso de cortesía con previsión y recordatorio de pista.',
      enabled: true,
      channels: { push: true, whatsapp: true, email: false },
      timing: '2 horas antes del inicio',
      subject: `⏰ Tu partido en ${currentTenant.name} comienza en 2 horas`,
      message:
        'Hola {nombre_jugador}, recuerda que tu pista {pista} está lista para hoy a las {hora}. ¡Te esperamos en el club!',
    },
    {
      id: 'tpl-4',
      name: 'Cancelación y Reembolso a Monedero',
      category: 'wallet',
      description: 'Notifica al socio del reintegro automático en saldo digital.',
      enabled: true,
      channels: { push: true, whatsapp: false, email: true },
      timing: 'Inmediato tras cancelación dentro de plazo',
      subject: `💳 Reembolso aplicado a tu monedero: {importe} €`,
      message:
        'Estimado/a {nombre_jugador}, se ha procesado la cancelación de tu reserva en {pista}. El importe de {importe} € ha sido acreditado inmediatamente en tu saldo monedero del club.',
    },
    {
      id: 'tpl-5',
      name: 'Aprobación de Nivel Deportivo / ELO',
      category: 'level',
      description: 'Avisa al jugador cuando se recalibra su rating deportivo.',
      enabled: true,
      channels: { push: true, whatsapp: false, email: true },
      timing: 'Al validar resultado de partida o cambio por staff',
      subject: `⭐ ¡Nuevo Nivel Play! asignado: {nuevo_nivel}`,
      message:
        '¡Enhorabuena {nombre_jugador}! Tu nivel oficial en {club} se ha actualizado a {nuevo_nivel}. Ya puedes apuntarte a partidas de tu nuevo rango.',
    },
  ]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tpl-1');
  const [testRecipient, setTestRecipient] = useState('');
  const [isSendingTest, setIsSendingTest] = useState(false);

  const activeTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const handleToggleChannelInTemplate = (
    templateId: string,
    channel: 'push' | 'whatsapp' | 'email'
  ) => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === templateId
          ? {
              ...t,
              channels: {
                ...t.channels,
                [channel]: !t.channels[channel],
              },
            }
          : t
      )
    );
  };

  const handleUpdateTemplateField = (
    templateId: string,
    field: 'subject' | 'message' | 'enabled',
    val: any
  ) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === templateId ? { ...t, [field]: val } : t))
    );
  };

  const handleInsertVariable = (variable: string) => {
    const updated = activeTemplate.message + ` ${variable}`;
    handleUpdateTemplateField(activeTemplate.id, 'message', updated);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDemoToast(
      adminT(adminLanguage, 'settings.notif.toastSavedTitle'),
      adminT(adminLanguage, 'settings.notif.toastSavedDesc'),
      'success'
    );
  };

  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const tplNum = (id: string) => id.replace('tpl-', '');

  const handleSendTest = () => {
    setIsSendingTest(true);
    setTimeout(() => {
      setIsSendingTest(false);
      const tplName = tt(`notif.tpl.${tplNum(activeTemplate.id)}.name`);
      triggerDemoToast(
        adminT(adminLanguage, 'settings.notif.toastTestTitle'),
        tt('notif.testToastDesc', {
          name: tplName,
          channel: activeTemplate.channels.whatsapp
            ? 'WhatsApp'
            : activeTemplate.channels.push
            ? 'Push'
            : 'Email',
          recipient: testRecipient || tt('notif.adminFallback'),
        }),
        'success'
      );
    }, 600);
  };

  return (
    <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] text-[#0B1A2D] dark:text-slate-100">
      {/* Cabecera del Módulo */}
      <div className="pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#B7F229]">
            <Bell className="w-3.5 h-3.5" />
            <span>{adminT(adminLanguage, 'settings.notif.eyebrow')}</span>
          </div>
          <h2 className="text-lg font-extrabold tracking-tight text-[#0B1A2D] dark:text-white">
            {adminT(adminLanguage, 'settings.notif.title')}
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-2xl leading-relaxed">
            {adminT(adminLanguage, 'settings.notif.subtitle', { club: currentTenant.name })}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className={`${ADMIN_BTN_PRIMARY} shrink-0 self-start sm:self-auto`}
        >
          <Save className="w-4 h-4" />
          <span>{adminT(adminLanguage, 'common.saveChanges')}</span>
        </button>
      </div>

      {/* 1. Canales Globales de Comunicación */}
      <div className="py-7 space-y-4">
        <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>{adminT(adminLanguage, 'settings.notif.channelsTitle')}</span>
        </h3>

        <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
          {/* Canal Push */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h4 className="font-bold text-xs text-[#0B1A2D] dark:text-white">Push In-App</h4>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {'·'} {channelsConfig.push.provider}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  {adminT(adminLanguage, 'settings.notif.sender')}: <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{channelsConfig.push.senderName}</span>
                  {' · '}
                  <span className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" /> {tt('notif.ch.pushStatus')}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={channelsConfig.push.enabled}
              aria-label={tt('notif.ch.pushAria')}
              onClick={() =>
                setChannelsConfig({
                  ...channelsConfig,
                  push: { ...channelsConfig.push, enabled: !channelsConfig.push.enabled },
                })
              }
              className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer self-end sm:self-center ${
                channelsConfig.push.enabled
                  ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                  : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                  channelsConfig.push.enabled
                    ? 'translate-x-4 bg-[#B7F229]'
                    : 'translate-x-0 bg-white dark:bg-[#64748B]'
                }`}
              />
            </button>
          </div>

          {/* Canal WhatsApp */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h4 className="font-bold text-xs text-[#0B1A2D] dark:text-white">WhatsApp Business</h4>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {'·'} {channelsConfig.whatsapp.provider}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  {adminT(adminLanguage, 'settings.notif.wabaLine')}: <span className="font-semibold tabular-nums text-[#0B1A2D] dark:text-slate-200">{channelsConfig.whatsapp.phoneNumber}</span>
                  {' · '}
                  <span className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" /> {tt('notif.ch.waStatus')}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={channelsConfig.whatsapp.enabled}
              aria-label={tt('notif.ch.waAria')}
              onClick={() =>
                setChannelsConfig({
                  ...channelsConfig,
                  whatsapp: { ...channelsConfig.whatsapp, enabled: !channelsConfig.whatsapp.enabled },
                })
              }
              className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer self-end sm:self-center ${
                channelsConfig.whatsapp.enabled
                  ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                  : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                  channelsConfig.whatsapp.enabled
                    ? 'translate-x-4 bg-[#B7F229]'
                    : 'translate-x-0 bg-white dark:bg-[#64748B]'
                }`}
              />
            </button>
          </div>

          {/* Canal Email */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#0B1A2D]/10 dark:bg-[#071220] text-[#0B1A2D] dark:text-white flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h4 className="font-bold text-xs text-[#0B1A2D] dark:text-white">{tt('notif.ch.emailTitle')}</h4>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {'·'} {tt('notif.ch.emailProvider')}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 break-words">
                  {adminT(adminLanguage, 'settings.notif.sender')}: <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{channelsConfig.email.fromEmail}</span>
                  {' · '}
                  <span className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" /> {tt('notif.ch.emailStatus')}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={channelsConfig.email.enabled}
              aria-label={tt('notif.ch.emailAria')}
              onClick={() =>
                setChannelsConfig({
                  ...channelsConfig,
                  email: { ...channelsConfig.email, enabled: !channelsConfig.email.enabled },
                })
              }
              className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer self-end sm:self-center ${
                channelsConfig.email.enabled
                  ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                  : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                  channelsConfig.email.enabled
                    ? 'translate-x-4 bg-[#B7F229]'
                    : 'translate-x-0 bg-white dark:bg-[#64748B]'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Gestor de Plantillas */}
      <div className="pt-7 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Selector Izquierdo de Plantillas */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#64748B] dark:text-slate-400 tabular-nums">
              {adminT(adminLanguage, 'settings.notif.eventsTitle', { count: formatAdminNumber(adminLanguage, templates.length) })}
            </h3>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
            {templates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`w-full text-left py-3.5 px-3 -mx-3 transition cursor-pointer flex flex-col gap-1.5 border-l-2 ${
                    isSelected
                      ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-slate-100/70 dark:bg-[#0E2239]/55'
                      : 'border-transparent hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-xs text-[#0B1A2D] dark:text-white truncate">
                      {tt(`notif.tpl.${tplNum(tpl.id)}.name`)}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                        tpl.enabled
                          ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'bg-[#F5F7F8] text-[#64748B] dark:bg-[#071220] dark:text-slate-400'
                      }`}
                    >
                      {tpl.enabled ? adminT(adminLanguage, 'common.activeFem') : adminT(adminLanguage, 'common.inactiveFem')}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 line-clamp-1">
                    {tt(`notif.tpl.${tplNum(tpl.id)}.desc`)}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[10px]">
                    <span className="text-[#64748B] dark:text-slate-400 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" /> {tt(`notif.tpl.${tplNum(tpl.id)}.timing`)}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">{' '}·{' '}</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      {tpl.channels.push && <span className="text-[#0B1A2D] dark:text-slate-200">Push</span>}
                      {tpl.channels.whatsapp && <span className="text-[#0B1A2D] dark:text-[#B7F229]">WhatsApp</span>}
                      {tpl.channels.email && <span className="text-[#64748B] dark:text-slate-300">Email</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editor Derecho de la Plantilla Seleccionada */}
        <div className="lg:col-span-7 border-t border-slate-200/70 dark:border-[#1A314D] pt-6 lg:border-t-0 lg:pt-0 lg:border-l lg:pl-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-[#1A314D]">
            <div>
              <h3 className="font-extrabold text-base text-[#0B1A2D] dark:text-white">
                {tt(`notif.tpl.${tplNum(activeTemplate.id)}.name`)}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                {tt(`notif.tpl.${tplNum(activeTemplate.id)}.desc`)}
              </p>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <AdminCheckbox
                size="sm"
                checked={activeTemplate.enabled}
                onChange={(e) =>
                  handleUpdateTemplateField(activeTemplate.id, 'enabled', e.target.checked)
                }
              />
              <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-300">
                {adminT(adminLanguage, 'settings.notif.templateEnabled')}
              </span>
            </label>
          </div>

          {/* Canales para esta plantilla */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-300">
              {adminT(adminLanguage, 'settings.notif.activeChannels')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleToggleChannelInTemplate(activeTemplate.id, 'push')}
                className={`min-h-[44px] p-2.5 rounded-[16px] border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  activeTemplate.channels.push
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Push</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleChannelInTemplate(activeTemplate.id, 'whatsapp')}
                className={`min-h-[44px] p-2.5 rounded-[16px] border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  activeTemplate.channels.whatsapp
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B]'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleChannelInTemplate(activeTemplate.id, 'email')}
                className={`min-h-[44px] p-2.5 rounded-[16px] border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  activeTemplate.channels.email
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B]'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </button>
            </div>
          </div>

          {/* Asunto */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-300">
              {adminT(adminLanguage, 'settings.notif.subjectLabel')}
            </label>
            <input
              type="text"
              value={activeTemplate.subject}
              onChange={(e) =>
                handleUpdateTemplateField(activeTemplate.id, 'subject', e.target.value)
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          {/* Variables de Inserción Dinámica */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-300">
                {adminT(adminLanguage, 'settings.notif.varsLabel')}
              </label>
              <span className="text-[10px] text-[#64748B]">{adminT(adminLanguage, 'settings.notif.varsHint')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                '{nombre_jugador}',
                '{pista}',
                '{fecha}',
                '{hora}',
                '{nivel_rango}',
                '{importe}',
                '{club}',
                '{enlace_reserva}',
                '{enlace_partida}',
              ].map((variable) => (
                <button
                  key={variable}
                  type="button"
                  onClick={() => handleInsertVariable(variable)}
                  className="min-h-[32px] px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#B7F229]/25 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] text-[#64748B] dark:text-slate-300 text-[10px] font-bold transition cursor-pointer border border-[#E5E7EB] dark:border-[#1A314D]"
                >
                  {variable}
                </button>
              ))}
            </div>
          </div>

          {/* Cuerpo del Mensaje */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-300">
              {adminT(adminLanguage, 'settings.notif.bodyLabel')}
            </label>
            <textarea
              rows={4}
              value={activeTemplate.message}
              onChange={(e) =>
                handleUpdateTemplateField(activeTemplate.id, 'message', e.target.value)
              }
              className={`${ADMIN_INPUT_CLASS} min-h-[96px] leading-relaxed`}
            />
          </div>

          {/* Simulador de Envío de Prueba */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-5 border-t border-slate-200/70 dark:border-[#1A314D]">
            <div className="w-full sm:w-auto flex-1">
              <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-slate-300 block">
                {adminT(adminLanguage, 'settings.notif.testLabel')}
              </span>
              <input
                type="text"
                placeholder={adminT(adminLanguage, 'settings.notif.testPlaceholder')}
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} mt-1 bg-white dark:bg-[#0E2239]`}
              />
            </div>

            <button
              type="button"
              onClick={handleSendTest}
              disabled={isSendingTest}
              className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] hover:opacity-90 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSendingTest ? adminT(adminLanguage, 'settings.notif.sending') : adminT(adminLanguage, 'settings.notif.sendTest')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNotificationSettings;
