import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { cleanVenueShortName, localizeCourtName } from '../../lib/bookingStatus';
import { adminT, formatAdminNumber, localizeRelativeTimestamp } from '../../lib/adminI18n';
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
  Building2,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  AdminHorizontalScroll,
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
    selectedVenueId,
    isConsolidatedView,
    adminLanguage,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);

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
  const isAllVenuesSelected =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const getVenueLabelForCourt = (courtId?: string, explicitVenueId?: string, explicitVenueName?: string) => {
    const court = courtId ? courts.find((c) => c.id === courtId) : undefined;
    const vId = explicitVenueId || court?.venueId;
    const matchedVenue = vId ? realVenues.find((v) => v.id === vId) : undefined;
    const rawName = explicitVenueName || matchedVenue?.shortName || matchedVenue?.name || court?.venueName;
    if (!vId && !rawName) return '';
    return cleanVenueShortName(rawName, vId);
  };

  const venueCourts = useMemo(
    () =>
      courts.filter((c) => {
        if (isAllVenuesSelected) return true;
        return c.venueId ? c.venueId === effectiveVenueId : effectiveVenueId === realVenues[0]?.id;
      }),
    [courts, effectiveVenueId, isAllVenuesSelected, realVenues]
  );

  // New adapter form
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newProvider, setNewProvider] = useState<'Shelly Cloud Pro' | 'Salto KS Cloud' | 'Sonoff IoT' | 'Tuya Pro'>('Shelly Cloud Pro');
  const [newCourtId, setNewCourtId] = useState(venueCourts[0]?.id || courts[0]?.id || 'court-1');

  const venueDevices = useMemo(() => {
    if (isAllVenuesSelected) return smartDevices;
    const venueCourtIds = new Set(venueCourts.map((c) => c.id));
    return smartDevices.filter((d) => venueCourtIds.has(d.courtId));
  }, [isAllVenuesSelected, smartDevices, venueCourts]);

  const filteredDevices = venueDevices.filter((d) => {
    if (filterType === 'light_relay') return d.deviceType === 'light_relay';
    if (filterType === 'pin_pad_lock') return d.deviceType === 'pin_pad_lock';
    return true;
  });

  const handleAddDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName.trim()) return;
    triggerDemoToast(
      tt('crt.toast.iotRegTitle'),
      tt('crt.toast.iotRegDesc', { device: newDeviceName, provider: newProvider }),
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
        title={tt('crt.smartTitle')}
        allowAllVenues={true}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setNewCourtId(venueCourts[0]?.id || courts[0]?.id || 'court-1');
              setShowAddModal(true);
            }}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title={tt('crt.addAdapter')}
            aria-label={tt('crt.addAdapter')}
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        }
      />

      <AdminKPIStrip
        items={[
          {
            label: tt('crt.kpi.devices'),
            value: formatAdminNumber(adminLanguage, venueDevices.length),
            hint: isAllVenuesSelected
              ? tt('crt.kpi.courtsAllVenues', { count: venueCourts.length })
              : tt('crt.kpi.courtsCount', { count: venueCourts.length }),
          },
          {
            label: tt('crt.kpi.activeLights'),
            value: `${activeLightsCount}/${lightDevices.length}`,
            hint: tt('crt.kpi.shellyRelays'),
            tone: activeLightsCount > 0 ? 'accent' : 'neutral',
          },
          {
            label: tt('crt.kpi.pinLocks'),
            value: formatAdminNumber(adminLanguage, locksCount),
            hint: tt('crt.kpi.saltoOnline'),
            tone: 'delta',
          },
        ]}
      />

      {/* Integration Info Banner */}
      <div className={`${ADMIN_CARD_CLASS} p-4 text-xs text-slate-700 dark:text-slate-300 space-y-1.5`}>
        <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <span>{tt('crt.smart.bannerTitle')}</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
          {tt('crt.smart.bannerDesc')}
        </p>
      </div>

      {/* Devices Grid */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0 tabular-nums">
            {tt('crt.smart.linkedTitle', { count: filteredDevices.length })}
          </h2>

          <AdminHorizontalScroll
            fadeSurface="page"
            bleedOnMobile
            activeKey={filterType}
            trackClassName="flex items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={filterType === 'all'}
              onClick={() => setFilterType('all')}
              className={`${ADMIN_CHIP_BASE} ${
                filterType === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              {tt('crt.logs.all')} ({venueDevices.length})
            </button>
            <button
              type="button"
              aria-pressed={filterType === 'light_relay'}
              onClick={() => setFilterType('light_relay')}
              className={`${ADMIN_CHIP_BASE} ${
                filterType === 'light_relay' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              {tt('crt.smart.chipLights')}
            </button>
            <button
              type="button"
              aria-pressed={filterType === 'pin_pad_lock'}
              onClick={() => setFilterType('pin_pad_lock')}
              className={`${ADMIN_CHIP_BASE} ${
                filterType === 'pin_pad_lock' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              {tt('crt.smart.chipLocks')}
            </button>
          </AdminHorizontalScroll>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDevices.map((dev) => (
            <div
              key={dev.id}
              className={`${ADMIN_CARD_CLASS} p-4 flex flex-col justify-between space-y-4`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="font-extrabold text-[#0B1A2D] dark:text-white truncate">{localizeCourtName(dev.courtName, adminLanguage)}</span>
                    {isMultiVenueActive && isAllVenuesSelected && getVenueLabelForCourt(dev.courtId) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                        <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                        <span>{getVenueLabelForCourt(dev.courtId)}</span>
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/40 shrink-0">
                    {dev.status === 'connected_demo' ? tt('crt.card.connectedDemo') : tt('crt.card.online')}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    {dev.deviceType === 'light_relay' ? (
                      <Zap className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    )}
                    <span className="truncate">{dev.name}</span>
                  </h4>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {tt('crt.card.provider')} <span className="text-[#0B1A2D] dark:text-slate-200 font-semibold">{dev.provider}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">ID: {dev.ipOrCloudId}</div>
                </div>

                {dev.deviceType === 'pin_pad_lock' && dev.currentAccessPin && (
                  <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">{tt('crt.card.pinCurrent')}</span>{' '}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="tabular-nums text-base font-black text-[#0B1A2D] dark:text-[#B7F229] tracking-wider">
                        {revealedPinDeviceId === dev.id ? dev.currentAccessPin : '••••'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedPinDeviceId((prev) => (prev === dev.id ? null : dev.id))
                        }
                        className="min-h-[30px] px-2.5 py-1 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 hover:border-[#0B1A2D] dark:hover:border-[#B7F229] inline-flex items-center gap-1 cursor-pointer transition"
                        aria-label={revealedPinDeviceId === dev.id ? tt('crt.card.hidePin') : tt('crt.card.showPin')}
                      >
                        {revealedPinDeviceId === dev.id ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>{tt('crt.card.hide')}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>{tt('crt.card.show')}</span>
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
                        ? 'bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] shadow-xs'
                        : 'bg-slate-100 dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-[#1A314D]'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{dev.relayState ? tt('crt.card.onShort') : tt('crt.card.offShort')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => generateAccessPin(dev.id)}
                    className={`${ADMIN_BTN_PRIMARY} min-h-[40px] px-4 py-2 text-xs`}
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>{tt('crt.card.regenPin')}</span>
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
          <span>{tt('crt.logs.smartTitle')}</span>
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs">
          {auditLogs
            .filter((l) => {
              const isIoT = l.action.includes('Luces') || l.action.includes('PIN') || l.action.includes('Automatización');
              if (!isIoT) return false;
              if (isAllVenuesSelected) return true;
              const activeVenue = realVenues.find((v) => v.id === effectiveVenueId);
              const activeShort = cleanVenueShortName(activeVenue?.shortName || activeVenue?.name, effectiveVenueId).toLowerCase();
              const logText = `${l.target || ''} ${l.details || ''}`.toLowerCase();
              const logVenueId = (l as { venueId?: string }).venueId;
              if (logVenueId) return logVenueId === effectiveVenueId;
              if (activeShort && logText.includes(activeShort)) return true;
              return venueCourts.some((c) => logText.includes(c.name.toLowerCase()));
            })
            .slice(0, 4)
            .map((log) => {
              const logText = `${log.target || ''} ${log.details || ''}`.toLowerCase();
              const matchedCourt = courts.find((c) => logText.includes(c.name.toLowerCase()));
              const matchedVenue = realVenues.find((v) => {
                const short = cleanVenueShortName(v.shortName || v.name, v.id).toLowerCase();
                return short && logText.includes(short);
              });
              const logVenueLabel = getVenueLabelForCourt(
                matchedCourt?.id,
                (log as { venueId?: string }).venueId || matchedVenue?.id,
                matchedVenue?.shortName || matchedVenue?.name
              );

              return (
                <div
                  key={log.id}
                  className="py-3 flex items-center justify-between gap-3 text-[11px]"
                >
                  <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                    {isMultiVenueActive && isAllVenuesSelected && logVenueLabel && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                        <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                        <span>{logVenueLabel}</span>
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="font-bold text-[#0B1A2D] dark:text-white">{log.action}: </span>
                      <span className="text-slate-600 dark:text-slate-300">{log.details}</span>
                    </span>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">{localizeRelativeTimestamp(log.timestamp, adminLanguage)}</div>
                </div>
              );
            })}
        </div>
      </div>

      <AdminTaskSheet
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={tt('crt.addAdapter')}
        subtitle={tt('crt.iot.subtitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className={`${ADMIN_BTN_SECONDARY} w-full`}
            >
              {tt('common.cancel')}
            </button>
            <button
              type="submit"
              form="add-smart-device-form"
              className={`${ADMIN_BTN_PRIMARY} w-full`}
            >
              {tt('crt.iot.linkDeviceBtn')}
            </button>
          </div>
        }
      >
        <form id="add-smart-device-form" onSubmit={handleAddDeviceSubmit} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('crt.iot.nameLabelShort')}</label>
            <input
              type="text"
              required
              value={newDeviceName}
              onChange={(e) => setNewDeviceName(e.target.value)}
              placeholder={tt('crt.iot.namePhShort')}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('crt.iot.providerLabel')}</label>
            <select
              value={newProvider}
              onChange={(e) => setNewProvider(e.target.value as 'Shelly Cloud Pro' | 'Salto KS Cloud' | 'Sonoff IoT' | 'Tuya Pro')}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="Shelly Cloud Pro">{tt('crt.iot.optShelly')}</option>
              <option value="Salto KS Cloud">{tt('crt.iot.optSalto')}</option>
              <option value="Sonoff IoT">{tt('crt.iot.optSonoff')}</option>
              <option value="Tuya Pro">{tt('crt.iot.optTuya')}</option>
            </select>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{tt('crt.iot.courtLabel')}</label>
            <select
              value={newCourtId}
              onChange={(e) => setNewCourtId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {venueCourts.map((c) => {
                const vLabel = getVenueLabelForCourt(c.id);
                return (
                  <option key={c.id} value={c.id}>
                    {localizeCourtName(c.name, adminLanguage)}{isMultiVenueActive && vLabel ? ` — ${vLabel}` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </form>
      </AdminTaskSheet>
    </div>
  );
};
