import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { adminT, formatAdminNumber } from '../../lib/adminI18n';
import {
  Bell,
  Smartphone,
  MessageCircle,
  Mail,
  Send,
  Clock,
  Sliders,
} from 'lucide-react';
import { ADMIN_FORM_LABEL_CLASS, ADMIN_INPUT_CLASS } from './AdminUI';
import {
  SETTINGS_BTN_SECONDARY,
  SETTINGS_CARD_CLASS,
  SettingsCardHeader,
  SettingsIconBox,
  SettingsRow,
  SettingsSaveBar,
  SettingsStatusBadge,
  SettingsSwitch,
} from './SettingsUI';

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

  const initialChannels = {
    push: {
      enabled: true,
      provider: 'Avisos en la app',
      senderName: currentTenant.name,
      status: 'Activo',
    },
    whatsapp: {
      enabled: true,
      provider: 'WhatsApp Business',
      phoneNumber: '+34 981 33 44 55',
      status: 'Conectado',
    },
    email: {
      enabled: true,
      provider: 'Correo del club verificado',
      fromEmail: `avisos@${currentTenant.domains?.find((d) => d.isPrimary)?.hostname || `${currentTenant.slug}.es`}`,
      status: 'Activo',
    },
  };

  const initialTemplates: NotificationTemplate[] = [
    {
      id: 'tpl-1',
      name: 'Confirmación instantánea de reserva',
      category: 'booking',
      description: 'Se envía cuando un socio o jugador confirma una pista.',
      enabled: true,
      channels: { push: true, whatsapp: true, email: true },
      timing: 'Inmediato tras reserva',
      subject: `Reserva confirmada en ${currentTenant.name}: {pista}`,
      message:
        '¡Hola {nombre_jugador}! Tu reserva en {pista} para el {fecha} a las {hora} ha sido confirmada con éxito. Acceso directo: {enlace_reserva}.',
    },
    {
      id: 'tpl-2',
      name: 'Convocatoria de partida abierta',
      category: 'match',
      description: 'Avisa a jugadores de nivel cuando falta gente para completar partida.',
      enabled: true,
      channels: { push: true, whatsapp: true, email: false },
      timing: 'Manual o cuando falta 1 plaza a 4 h del inicio',
      subject: `Nueva plaza libre: partida de nivel {nivel_rango} en {pista}`,
      message:
        '¡Atención {nombre_jugador}! Quedan plazas libres para completar partida en {pista} ({fecha} a las {hora}). Nivel requerido: {nivel_rango}. Únete y paga tu parte aquí: {enlace_partida}',
    },
    {
      id: 'tpl-3',
      name: 'Recordatorio previo de partido (2 h antes)',
      category: 'booking',
      description: 'Aviso de cortesía con la pista asignada.',
      enabled: true,
      channels: { push: true, whatsapp: true, email: false },
      timing: '2 horas antes del inicio',
      subject: `Tu partido en ${currentTenant.name} empieza en 2 horas`,
      message:
        'Hola {nombre_jugador}, recuerda que tu pista {pista} está lista para hoy a las {hora}. ¡Te esperamos en el club!',
    },
    {
      id: 'tpl-4',
      name: 'Cancelación y reembolso al monedero',
      category: 'wallet',
      description: 'Notifica al socio del reintegro automático en saldo.',
      enabled: true,
      channels: { push: true, whatsapp: false, email: true },
      timing: 'Inmediato tras cancelación dentro de plazo',
      subject: `Reembolso aplicado a tu monedero: {importe} €`,
      message:
        'Hola {nombre_jugador}, hemos procesado la cancelación de tu reserva en {pista}. El importe de {importe} € ya está disponible en tu monedero del club.',
    },
    {
      id: 'tpl-5',
      name: 'Actualización de nivel deportivo',
      category: 'level',
      description: 'Avisa al jugador cuando se actualiza su nivel en el club.',
      enabled: true,
      channels: { push: true, whatsapp: false, email: true },
      timing: 'Al validar un partido o ajuste del club',
      subject: `Nuevo nivel asignado: {nuevo_nivel}`,
      message:
        '¡Enhorabuena {nombre_jugador}! Tu nivel en {club} se ha actualizado a {nuevo_nivel}. Ya puedes apuntarte a partidas de tu nuevo rango.',
    },
  ];

  const [channelsConfig, setChannelsConfig] = useState(initialChannels);
  const [templates, setTemplates] = useState<NotificationTemplate[]>(initialTemplates);

  const currentSnapshot = JSON.stringify({ channelsConfig, templates });
  const [savedSnapshot, setSavedSnapshot] = useState(currentSnapshot);
  const [savedState, setSavedState] = useState({
    channelsConfig: initialChannels,
    templates: initialTemplates,
  });
  const isDirty = currentSnapshot !== savedSnapshot;

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tpl-1');
  const [testRecipient, setTestRecipient] = useState('');
  const [isSendingTest, setIsSendingTest] = useState(false);

  const activeTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const tplNum = (id: string) => id.replace('tpl-', '');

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
    val: string | boolean
  ) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === templateId ? { ...t, [field]: val } : t))
    );
  };

  const handleInsertVariable = (variable: string) => {
    const updated = activeTemplate.message + ` ${variable}`;
    handleUpdateTemplateField(activeTemplate.id, 'message', updated);
  };

  const handleSaveAll = () => {
    const nextState = { channelsConfig, templates };
    setSavedState(nextState);
    setSavedSnapshot(JSON.stringify(nextState));
    triggerDemoToast(
      adminT(adminLanguage, 'settings.notif.toastSavedTitle'),
      adminT(adminLanguage, 'settings.notif.toastSavedDesc'),
      'success'
    );
  };

  const handleDiscard = () => {
    setChannelsConfig(savedState.channelsConfig);
    setTemplates(savedState.templates);
  };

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
    <div className="space-y-4 text-[#0B1A2D] dark:text-slate-100">
      {/* 1. Canales de envío */}
      <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
        <SettingsCardHeader
          icon={<Sliders className="w-4 h-4" />}
          title={adminT(adminLanguage, 'settings.notif.channelsTitle')}
          description={adminT(adminLanguage, 'settings.notif.subtitle', { club: currentTenant.name })}
        />

        <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
          <SettingsRow
            icon={
              <SettingsIconBox>
                <Smartphone className="w-4 h-4" />
              </SettingsIconBox>
            }
            title={
              <span className="flex flex-wrap items-center gap-2">
                <span>Avisos en la app</span>
                <SettingsStatusBadge tone={channelsConfig.push.enabled ? 'active' : 'neutral'}>
                  {channelsConfig.push.enabled ? tt('set.pay.active') : tt('set.pay.inactive')}
                </SettingsStatusBadge>
              </span>
            }
            description={`${adminT(adminLanguage, 'settings.notif.sender')}: ${channelsConfig.push.senderName}`}
            control={
              <SettingsSwitch
                checked={channelsConfig.push.enabled}
                ariaLabel={tt('notif.ch.pushAria')}
                onChange={() =>
                  setChannelsConfig({
                    ...channelsConfig,
                    push: { ...channelsConfig.push, enabled: !channelsConfig.push.enabled },
                  })
                }
              />
            }
          />

          <SettingsRow
            icon={
              <SettingsIconBox>
                <MessageCircle className="w-4 h-4" />
              </SettingsIconBox>
            }
            title={
              <span className="flex flex-wrap items-center gap-2">
                <span>WhatsApp Business</span>
                <SettingsStatusBadge tone={channelsConfig.whatsapp.enabled ? 'active' : 'neutral'}>
                  {channelsConfig.whatsapp.enabled ? tt('set.pay.active') : tt('set.pay.inactive')}
                </SettingsStatusBadge>
              </span>
            }
            description={
              <span className="tabular-nums">
                {adminT(adminLanguage, 'settings.notif.wabaLine')}: {channelsConfig.whatsapp.phoneNumber}
              </span>
            }
            control={
              <SettingsSwitch
                checked={channelsConfig.whatsapp.enabled}
                ariaLabel={tt('notif.ch.waAria')}
                onChange={() =>
                  setChannelsConfig({
                    ...channelsConfig,
                    whatsapp: { ...channelsConfig.whatsapp, enabled: !channelsConfig.whatsapp.enabled },
                  })
                }
              />
            }
          />

          <SettingsRow
            icon={
              <SettingsIconBox>
                <Mail className="w-4 h-4" />
              </SettingsIconBox>
            }
            title={
              <span className="flex flex-wrap items-center gap-2">
                <span>{tt('notif.ch.emailTitle')}</span>
                <SettingsStatusBadge tone={channelsConfig.email.enabled ? 'active' : 'neutral'}>
                  {channelsConfig.email.enabled ? tt('set.pay.active') : tt('set.pay.inactive')}
                </SettingsStatusBadge>
              </span>
            }
            description={
              <span className="break-all">
                {adminT(adminLanguage, 'settings.notif.sender')}: {channelsConfig.email.fromEmail}
              </span>
            }
            control={
              <SettingsSwitch
                checked={channelsConfig.email.enabled}
                ariaLabel={tt('notif.ch.emailAria')}
                onChange={() =>
                  setChannelsConfig({
                    ...channelsConfig,
                    email: { ...channelsConfig.email, enabled: !channelsConfig.email.enabled },
                  })
                }
              />
            }
          />
        </div>
      </section>

      {/* 2. Eventos y Plantilla en tarjetas separadas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Lista de eventos */}
        <section className={`${SETTINGS_CARD_CLASS} p-5 lg:col-span-5 space-y-4`}>
          <SettingsCardHeader
            icon={<Bell className="w-4 h-4" />}
            title={adminT(adminLanguage, 'settings.notif.eventsTitle', {
              count: formatAdminNumber(adminLanguage, templates.length),
            })}
            description="Elige un aviso para editar su mensaje y canales."
          />

          <div className="space-y-2">
            {templates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`w-full text-left p-3.5 rounded-[16px] border transition cursor-pointer flex flex-col gap-1.5 ${
                    isSelected
                      ? 'border-[#0B1A2D] bg-[#0B1A2D]/[0.03] dark:border-[#B7F229]/70 dark:bg-[#071220]'
                      : 'border-[#E5E7EB] dark:border-[#1A314D] bg-[#F8FAFC]/60 dark:bg-[#071220]/40 hover:border-slate-300 dark:hover:border-[#24456C]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[13px] text-[#0B1A2D] dark:text-white leading-snug">
                      {tt(`notif.tpl.${tplNum(tpl.id)}.name`)}
                    </span>
                    <SettingsStatusBadge tone={tpl.enabled ? 'active' : 'neutral'}>
                      {tpl.enabled
                        ? adminT(adminLanguage, 'common.activeFem')
                        : adminT(adminLanguage, 'common.inactiveFem')}
                    </SettingsStatusBadge>
                  </div>

                  <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">
                    {tt(`notif.tpl.${tplNum(tpl.id)}.desc`)}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#64748B] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" />
                      {tt(`notif.tpl.${tplNum(tpl.id)}.timing`)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Editor de plantilla + variables + prueba */}
        <div className="lg:col-span-7 space-y-4">
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-[#1A314D]">
              <div className="min-w-0">
                <h3 className="font-bold text-[15px] text-[#0B1A2D] dark:text-white leading-snug">
                  {tt(`notif.tpl.${tplNum(activeTemplate.id)}.name`)}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  {tt(`notif.tpl.${tplNum(activeTemplate.id)}.desc`)}
                </p>
              </div>
              <SettingsSwitch
                checked={activeTemplate.enabled}
                ariaLabel={adminT(adminLanguage, 'settings.notif.templateEnabled')}
                onChange={() =>
                  handleUpdateTemplateField(
                    activeTemplate.id,
                    'enabled',
                    !activeTemplate.enabled
                  )
                }
              />
            </div>

            {/* Canales activos para esta plantilla */}
            <div className="space-y-2">
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {adminT(adminLanguage, 'settings.notif.activeChannels')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'push' as const, label: 'App', Icon: Smartphone },
                  { id: 'whatsapp' as const, label: 'WhatsApp', Icon: MessageCircle },
                  { id: 'email' as const, label: 'Correo', Icon: Mail },
                ].map(({ id, label, Icon }) => {
                  const active = activeTemplate.channels[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleToggleChannelInTemplate(activeTemplate.id, id)}
                      className={`min-h-[42px] px-2.5 py-2 rounded-[14px] border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#132A45] dark:border-[#B7F229]/60 dark:text-[#B7F229]'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asunto */}
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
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

            {/* Variables dinámicas */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className={`${ADMIN_FORM_LABEL_CLASS} mb-0`}>
                  {adminT(adminLanguage, 'settings.notif.varsLabel')}
                </label>
                <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                  {adminT(adminLanguage, 'settings.notif.varsHint')}
                </span>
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
                    className="min-h-[30px] px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#0B1A2D]/8 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-300 text-[11px] font-medium transition cursor-pointer border border-[#E5E7EB] dark:border-[#1A314D]"
                  >
                    {variable}
                  </button>
                ))}
              </div>
            </div>

            {/* Cuerpo */}
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {adminT(adminLanguage, 'settings.notif.bodyLabel')}
              </label>
              <textarea
                rows={4}
                value={activeTemplate.message}
                onChange={(e) =>
                  handleUpdateTemplateField(activeTemplate.id, 'message', e.target.value)
                }
                className={`${ADMIN_INPUT_CLASS} min-h-[104px] leading-relaxed`}
              />
            </div>
          </section>

          {/* Tarjeta de envío de prueba */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-3`}>
            <h4 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              {adminT(adminLanguage, 'settings.notif.testLabel')}
            </h4>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder={adminT(adminLanguage, 'settings.notif.testPlaceholder')}
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
              <button
                type="button"
                onClick={handleSendTest}
                disabled={isSendingTest}
                className={`${SETTINGS_BTN_SECONDARY} min-h-[44px] px-4 shrink-0`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSendingTest
                    ? adminT(adminLanguage, 'settings.notif.sending')
                    : adminT(adminLanguage, 'settings.notif.sendTest')}
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Barra integrada de guardado */}
      <SettingsSaveBar
        dirty={isDirty}
        label={adminT(adminLanguage, 'common.saveChanges')}
        onDiscard={handleDiscard}
        submitType="button"
        onSubmit={handleSaveAll}
      />
    </div>
  );
};

export default AdminNotificationSettings;
