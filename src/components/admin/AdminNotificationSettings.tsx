import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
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
import { ADMIN_BTN_PRIMARY, ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS, AdminCheckbox } from './AdminUI';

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
  const { currentTenant, triggerDemoToast } = useApp();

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
      status: 'Activo (SPF & DMARC 100%)',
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
      timing: 'Manual o cuando falta 1 plaza a 4h del inicio',
      subject: `🏆 Nueva plaza libre: Partida de nivel {nivel_rango} en {pista}`,
      message:
        '¡Atención {nombre_jugador}! Quedan plazas libres para completar partida en {pista} ({fecha} a las {hora}). Nivel requerido: {nivel_rango}. Únete y paga tu parte a 1/4 aquí: {enlace_partida}',
    },
    {
      id: 'tpl-3',
      name: 'Recordatorio Previo de Partido (2h antes)',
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
      'Configuración de Avisos Guardada',
      'Las plantillas, canales y automatizaciones de notificación del club están actualizadas y en producción.',
      'success'
    );
  };

  const handleSendTest = () => {
    setIsSendingTest(true);
    setTimeout(() => {
      setIsSendingTest(false);
      triggerDemoToast(
        'Prueba Enviada',
        `Plantilla "${activeTemplate.name}" simulada con éxito vía ${
          activeTemplate.channels.whatsapp
            ? 'WhatsApp'
            : activeTemplate.channels.push
            ? 'Push'
            : 'Email'
        } a ${testRecipient || 'administración'}.`,
        'success'
      );
    }, 600);
  };

  return (
    <div className="space-y-6 text-[#0B1A2D] dark:text-slate-100">
      {/* Cabecera del Módulo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-[20px] border bg-[#0B1A2D] dark:bg-[#0E2239] border-[#0B1A2D] dark:border-[#1A314D] text-white shadow-xs">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B7F229]/20 text-[#B7F229] text-[10px] font-bold uppercase tracking-wider">
            <Bell className="w-3.5 h-3.5" />
            <span>Módulo Oficial de Notificaciones</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            Canales Automáticos & Plantillas del Club
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Configura las vías de envío (Notificaciones Push In-App, WhatsApp Business API y Email) y personaliza los avisos transaccionales para socios de {currentTenant.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className={`${ADMIN_BTN_PRIMARY} shrink-0`}
        >
          <Save className="w-4 h-4" />
          <span>Guardar Cambios</span>
        </button>
      </div>

      {/* 1. Canales Globales de Comunicación */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>Canales de Envío Habilitados en el Club</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Canal Push */}
          <div className={`p-4 ${ADMIN_CARD_CLASS} shadow-2xs space-y-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-[#B7F229]">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#0B1A2D] dark:text-white">Push In-App</h4>
                  <span className="text-[10px] text-[#64748B]">{channelsConfig.push.provider}</span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={channelsConfig.push.enabled}
                aria-label="Activar Push In-App"
                onClick={() =>
                  setChannelsConfig({
                    ...channelsConfig,
                    push: { ...channelsConfig.push, enabled: !channelsConfig.push.enabled },
                  })
                }
                className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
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
            <div className="text-[11px] text-[#64748B] dark:text-slate-400 space-y-1 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex justify-between gap-2">
                <span>Remitente:</span>{' '}
                <span className="font-bold text-[#0B1A2D] dark:text-slate-200 truncate">{channelsConfig.push.senderName}</span>
              </div>
              <div className="flex justify-between items-center text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                <span>Estado:</span>{' '}
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {channelsConfig.push.status}
                </span>
              </div>
            </div>
          </div>

          {/* Canal WhatsApp */}
          <div className={`p-4 ${ADMIN_CARD_CLASS} shadow-2xs space-y-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#0B1A2D] dark:text-white">WhatsApp Business</h4>
                  <span className="text-[10px] text-[#64748B]">{channelsConfig.whatsapp.provider}</span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={channelsConfig.whatsapp.enabled}
                aria-label="Activar WhatsApp Business"
                onClick={() =>
                  setChannelsConfig({
                    ...channelsConfig,
                    whatsapp: { ...channelsConfig.whatsapp, enabled: !channelsConfig.whatsapp.enabled },
                  })
                }
                className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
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
            <div className="text-[11px] text-[#64748B] dark:text-slate-400 space-y-1 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex justify-between gap-2">
                <span>Línea WABA:</span>{' '}
                <span className="font-bold tabular-nums text-[#0B1A2D] dark:text-slate-200">{channelsConfig.whatsapp.phoneNumber}</span>
              </div>
              <div className="flex justify-between items-center text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                <span>Estado:</span>{' '}
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {channelsConfig.whatsapp.status}
                </span>
              </div>
            </div>
          </div>

          {/* Canal Email */}
          <div className={`p-4 ${ADMIN_CARD_CLASS} shadow-2xs space-y-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#0B1A2D]/10 dark:bg-[#071220] text-[#0B1A2D] dark:text-white">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#0B1A2D] dark:text-white">Email Transaccional</h4>
                  <span className="text-[10px] text-[#64748B]">{channelsConfig.email.provider}</span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={channelsConfig.email.enabled}
                aria-label="Activar Email Transaccional"
                onClick={() =>
                  setChannelsConfig({
                    ...channelsConfig,
                    email: { ...channelsConfig.email, enabled: !channelsConfig.email.enabled },
                  })
                }
                className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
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
            <div className="text-[11px] text-[#64748B] dark:text-slate-400 space-y-1 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="flex justify-between gap-2">
                <span>Remitente:</span>{' '}
                <span className="font-bold text-[10px] text-[#0B1A2D] dark:text-slate-200 truncate">{channelsConfig.email.fromEmail}</span>
              </div>
              <div className="flex justify-between items-center text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                <span>Estado:</span>{' '}
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {channelsConfig.email.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Gestor de Plantillas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Selector Izquierdo de Plantillas */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#64748B] tabular-nums">
              Eventos Automáticos ({templates.length})
            </h3>
          </div>

          <div className="space-y-2">
            {templates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`w-full text-left p-3.5 rounded-[20px] border transition cursor-pointer flex flex-col gap-1.5 ${
                    isSelected
                      ? 'bg-[#B7F229]/15 dark:bg-[#0E2239] border-[#0B1A2D] dark:border-[#B7F229] shadow-2xs'
                      : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#64748B]/60 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-xs text-[#0B1A2D] dark:text-white truncate">
                      {tpl.name}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                        tpl.enabled
                          ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'bg-[#F5F7F8] text-[#64748B] dark:bg-[#071220] dark:text-slate-400'
                      }`}
                    >
                      {tpl.enabled ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 line-clamp-1">
                    {tpl.description}
                  </p>

                  <div className="flex items-center gap-2 pt-1 text-[10px]">
                    <span className="text-[#64748B] flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" /> {tpl.timing}
                    </span>
                    <span className="text-[#E5E7EB] dark:text-[#1A314D]">·</span>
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
        <div className={`lg:col-span-7 ${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-2xs space-y-5`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
            <div>
              <h3 className="font-extrabold text-base text-[#0B1A2D] dark:text-white">
                {activeTemplate.name}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                {activeTemplate.description}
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
                Plantilla Habilitada
              </span>
            </label>
          </div>

          {/* Canales para esta plantilla */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1A2D] dark:text-slate-300">
              Canales activos para este evento:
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
              Asunto / Título de la Notificación:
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
                Variables dinámicas disponibles:
              </label>
              <span className="text-[10px] text-[#64748B]">Haz clic para insertar en el mensaje</span>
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
              Cuerpo del Mensaje:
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F5F7F8] dark:bg-[#071220] p-3.5 rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D]">
            <div className="w-full sm:w-auto flex-1">
              <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-slate-300 block">
                Simular Envío de Prueba
              </span>
              <input
                type="text"
                placeholder="Teléfono WhatsApp o Email de prueba..."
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
              <span>{isSendingTest ? 'Enviando...' : 'Lanzar Prueba'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNotificationSettings;
