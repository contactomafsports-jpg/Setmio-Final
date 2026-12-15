import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Zap,
  Lock,
  Plus,
  Power,
  Key,
  ShieldCheck,
  Clock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
  AdminKPIStrip,
  AdminTaskSheet,
} from './AdminUI';

export const AdminSmartCourts: React.FC = () => {
  const {
    courts,
    smartDevices,
    toggleSmartRelay,
    generateAccessPin,
    auditLogs,
    triggerDemoToast,
    isMultiVenue,
    venues,
    operationalVenueId,
  } = useApp();

  const [filterType, setFilterType] = useState<'all' | 'light_relay' | 'pin_pad_lock'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [revealedPinDeviceId, setRevealedPinDeviceId] = useState<string | null>(null);

  useEffect(() => {
    if (!revealedPinDeviceId) return;
    const timer = window.setTimeout(() => setRevealedPinDeviceId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [revealedPinDeviceId]);

  const realVenues = useMemo(() => (venues || []).filter((v) => v.id !== 'all'), [venues]);
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const effectiveVenueId =
    operationalVenueId && operationalVenueId !== 'all'
      ? operationalVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const venueCourts = useMemo(
    () =>
      courts.filter((c) => {
        if (!isMultiVenueActive) return true;
        return c.venueId ? c.venueId === effectiveVenueId : effectiveVenueId === realVenues[0]?.id;
      }),
    [courts, effectiveVenueId, isMultiVenueActive, realVenues]
  );

  // New adapter form
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newProvider, setNewProvider] = useState<'Shelly Cloud Pro' | 'Salto KS Cloud' | 'Sonoff IoT' | 'Tuya Pro'>('Shelly Cloud Pro');
  const [newCourtId, setNewCourtId] = useState(venueCourts[0]?.id || courts[0]?.id || 'court-1');

  const venueDevices = useMemo(() => {
    const venueCourtIds = new Set(venueCourts.map((c) => c.id));
    return smartDevices.filter((d) => !isMultiVenueActive || venueCourtIds.has(d.courtId));
  }, [isMultiVenueActive, smartDevices, venueCourts]);

  const filteredDevices = venueDevices.filter((d) => {
    if (filterType === 'light_relay') return d.deviceType === 'light_relay';
    if (filterType === 'pin_pad_lock') return d.deviceType === 'pin_pad_lock';
    return true;
  });

  const handleAddDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName.trim()) return;
    triggerDemoToast(
      'Adaptador IoT Registrado',
      `Dispositivo "${newDeviceName}" vinculado a la pista mediante el gateway de ${newProvider}.`,
      'success'
    );
    setShowAddModal(false);
    setNewDeviceName('');
  };

  const lightDevices = venueDevices.filter((d) => d.deviceType === 'light_relay');
  const activeLightsCount = lightDevices.filter((d) => d.relayState).length;
  const locksCount = venueDevices.filter((d) => d.deviceType === 'pin_pad_lock').length;

  return (
    <div className="space-y-5 text-[#0B1A2D] dark:text-slate-100 max-w-7xl mx-auto pb-24 sm:pb-16">
      <AdminSectionHeader
        title="Domótica IoT"
        allowAllVenues={false}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setNewCourtId(venueCourts[0]?.id || courts[0]?.id || 'court-1');
              setShowAddModal(true);
            }}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Añadir adaptador IoT"
            aria-label="Añadir adaptador IoT"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      <AdminKPIStrip
        items={[
          {
            label: 'Dispositivos',
            value: venueDevices.length,
            hint: `${venueCourts.length} pistas`,
          },
          {
            label: 'Luces activas',
            value: `${activeLightsCount}/${lightDevices.length}`,
            hint: 'Relés Shelly',
            tone: activeLightsCount > 0 ? 'accent' : 'neutral',
          },
          {
            label: 'Cerraduras PIN',
            value: locksCount,
            hint: 'Salto KS Online',
            tone: 'delta',
          },
        ]}
      />

      {/* Integration Info Banner */}
      <div className={`${ADMIN_CARD_CLASS} p-4 text-xs text-slate-700 dark:text-slate-300 space-y-1.5`}>
        <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>Seguridad Fail-Safe y Protocolo de Iluminación</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
          Los relés Shelly Pro y las cerraduras Salto KS operan en modo local autónomo si se interrumpe la conexión a internet. Los focos se encienden 5 minutos antes de la hora fijada y se apagan con 10 minutos de cortesía tras concluir el partido.
        </p>
      </div>

      {/* Devices Grid */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0 tabular-nums">
            Dispositivos vinculados a pistas ({filteredDevices.length})
          </h2>

          <div className={`${ADMIN_TABS_TRACK} grid-cols-3 text-xs`}>
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-bold transition cursor-pointer tabular-nums ${
                filterType === 'all' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              Todos ({venueDevices.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('light_relay')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-bold transition cursor-pointer ${
                filterType === 'light_relay' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              Luces
            </button>
            <button
              type="button"
              onClick={() => setFilterType('pin_pad_lock')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-bold transition cursor-pointer ${
                filterType === 'pin_pad_lock' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              Cerraduras PIN
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDevices.map((dev) => (
            <div
              key={dev.id}
              className={`${ADMIN_CARD_CLASS} p-4 flex flex-col justify-between space-y-4`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#0B1A2D] dark:text-white">{dev.courtName}</span>
                  <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/40">
                    {dev.status === 'connected_demo' ? 'Conectado Demo' : 'Online'}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    {dev.deviceType === 'light_relay' ? (
                      <Zap className="w-4 h-4 text-[#8B5CF6]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    )}
                    <span className="truncate">{dev.name}</span>
                  </h4>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Proveedor: <span className="text-[#0B1A2D] dark:text-slate-200 font-semibold">{dev.provider}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">ID: {dev.ipOrCloudId}</div>
                </div>

                {dev.deviceType === 'pin_pad_lock' && dev.currentAccessPin && (
                  <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">PIN activo actual:</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="tabular-nums text-base font-black text-[#0B1A2D] dark:text-[#B7F229] tracking-wider">
                        {revealedPinDeviceId === dev.id ? dev.currentAccessPin : '••••'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedPinDeviceId((prev) => (prev === dev.id ? null : dev.id))
                        }
                        className="min-h-[30px] px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 hover:border-[#8B5CF6] inline-flex items-center gap-1 cursor-pointer transition"
                        aria-label={revealedPinDeviceId === dev.id ? 'Ocultar PIN' : 'Mostrar PIN'}
                      >
                        {revealedPinDeviceId === dev.id ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Ocultar</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Mostrar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{dev.lastSync}</span>

                {dev.deviceType === 'light_relay' ? (
                  <button
                    type="button"
                    onClick={() => toggleSmartRelay(dev.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full font-bold text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer ${
                      dev.relayState
                        ? 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A314D]'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{dev.relayState ? 'Encendido (ON)' : 'Apagado (OFF)'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => generateAccessPin(dev.id)}
                    className={`${ADMIN_BTN_PRIMARY} min-h-[40px] px-4 py-2 text-xs`}
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Regenerar PIN</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* IoT Events Log */}
      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-3`}>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>Registro de eventos de automatización</span>
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs">
          {auditLogs
            .filter((l) => l.action.includes('Luces') || l.action.includes('PIN') || l.action.includes('Automatización'))
            .slice(0, 4)
            .map((log) => (
              <div
                key={log.id}
                className="py-3 flex items-center justify-between gap-3 text-[11px]"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[#0B1A2D] dark:text-white">{log.action}: </span>
                  <span className="text-slate-600 dark:text-slate-300">{log.details}</span>
                </div>
                <div className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">{log.timestamp}</div>
              </div>
            ))}
        </div>
      </div>

      <AdminTaskSheet
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Añadir adaptador IoT"
        subtitle="Configuración de hardware por pista"
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className={`${ADMIN_BTN_SECONDARY} w-full`}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="add-smart-device-form"
              className={`${ADMIN_BTN_PRIMARY} w-full`}
            >
              Vincular dispositivo
            </button>
          </div>
        }
      >
        <form id="add-smart-device-form" onSubmit={handleAddDeviceSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 mb-1.5 font-bold">Nombre del dispositivo</label>
            <input
              type="text"
              required
              value={newDeviceName}
              onChange={(e) => setNewDeviceName(e.target.value)}
              placeholder="Relé Iluminación Pista 5"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 mb-1.5 font-bold">Proveedor / Protocolo</label>
            <select
              value={newProvider}
              onChange={(e) => setNewProvider(e.target.value as 'Shelly Cloud Pro' | 'Salto KS Cloud' | 'Sonoff IoT' | 'Tuya Pro')}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Shelly Cloud Pro">Shelly Cloud Pro (Relé DIN)</option>
              <option value="Salto KS Cloud">Salto KS Cloud (Cerradura PIN)</option>
              <option value="Sonoff IoT">Sonoff IoT WiFi / Zigbee</option>
              <option value="Tuya Pro">Tuya Pro / Smart Life API</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 mb-1.5 font-bold">Pista asignada</label>
            <select
              value={newCourtId}
              onChange={(e) => setNewCourtId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {venueCourts.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </form>
      </AdminTaskSheet>
    </div>
  );
};
