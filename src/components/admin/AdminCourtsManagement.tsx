import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Court } from '../../types/database';
import {
  Zap,
  Plus,
  Edit2,
  Trash2,
  Power,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  KeyRound,
  Clock,
  Upload,
  Activity,
  Building2,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Euro,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_DIVIDER_LIST_CLASS,
  ADMIN_FORM_ERROR_CLASS,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  AdminConfirmModal,
  AdminCheckbox,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
} from './AdminUI';
import { adminT, formatAdminCurrency, formatAdminNumber, localizeRelativeTimestamp } from '../../lib/adminI18n';
import { cleanVenueShortName, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import { getSetmioCourtPlaceholder } from './SetmioMediaSlot';

interface AdminCourtsManagementProps {
  initialTab?: 'inventory' | 'iot' | 'logs' | 'courts_iot' | 'courts';
}

export const AdminCourtsManagement: React.FC<AdminCourtsManagementProps> = ({
  initialTab = 'courts',
}) => {
  const {
    courts,
    addCourt,
    updateCourt,
    deleteCourt,
    toggleCourtLight,
    openCourtDoor,
    smartDevices,
    auditLogs,
    triggerDemoToast,
    isMultiVenue,
    venues,
    selectedVenueId,
    isConsolidatedView,
    adminLanguage,
    currentTenant,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const currency = currentTenant?.currency || 'EUR';
  const fmtCurrency = (val: number) => formatAdminCurrency(adminLanguage, val, currency);

  const [activeTab, setActiveTab] = useState<'courts' | 'logs'>(
    initialTab === 'logs' ? 'logs' : 'courts'
  );
  const [logTypeFilter, setLogTypeFilter] = useState<'all' | 'light' | 'access'>('all');
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTab === 'logs') {
      setActiveTab('logs');
    } else {
      setActiveTab('courts');
    }
  }, [initialTab]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setIsActionMenuOpen(false);
      }
    };
    if (isActionMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isActionMenuOpen]);

  // Persistent venue scoping with Todas las sedes support
  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenuesSelected =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';
  const activeVenueObj = realVenues.find((v) => v.id === effectiveVenueId) || realVenues[0];

  const getVenueLabel = (venueId?: string, venueName?: string) => {
    const matched = venueId ? realVenues.find((v) => v.id === venueId) : undefined;
    const raw = venueName || matched?.shortName || matched?.name;
    if (!venueId && !raw) return '';
    return cleanVenueShortName(raw, venueId);
  };

  // Inventory Filters
  const [formatFilter, setFormatFilter] = useState<'all' | 'double' | 'single'>('all');
  const [locationFilter, setLocationFilter] = useState<'all' | 'indoor' | 'outdoor'>('all');
  const [lightsFilter, setLightsFilter] = useState<'all' | 'with_lights' | 'without_lights'>('all');
  const [panoramicFilter, setPanoramicFilter] = useState<'all' | 'panoramic' | 'standard'>('all');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [deletingCourtId, setDeletingCourtId] = useState<string | null>(null);
  const [revealedCourtPinId, setRevealedCourtPinId] = useState<string | null>(null);
  const [showModalPin, setShowModalPin] = useState(false);

  useEffect(() => {
    if (!revealedCourtPinId) return;
    const timer = window.setTimeout(() => setRevealedCourtPinId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [revealedCourtPinId]);

  // Courts scoped by active venue or all venues
  const venueOrderMap = new Map(realVenues.map((v, idx) => [v.id, idx] as const));
  const venueCourts = courts
    .filter((c) => {
      if (isAllVenuesSelected) return true;
      return c.venueId ? c.venueId === effectiveVenueId : effectiveVenueId === realVenues[0]?.id;
    })
    .sort((a, b) => {
      if (isAllVenuesSelected) {
        const orderA = venueOrderMap.get(a.venueId || '') ?? 99;
        const orderB = venueOrderMap.get(b.venueId || '') ?? 99;
        if (orderA !== orderB) return orderA - orderB;
      }
      return (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
    });

  // Form state for Create / Edit Court (keeps concrete local venueId)
  const [formData, setFormData] = useState({
    name: '',
    venueId: effectiveVenueId,
    courtType: 'indoor' as 'indoor' | 'outdoor' | 'covered',
    surface: 'Mondo Supercourt WPT',
    hourlyRate: 24,
    isPanoramic: true,
    hasLights: true,
    displayOrder: 1,
    photoUrl: getSetmioCourtPlaceholder('indoor', true),
    accessPin: '4821#',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // IoT Devices Form state
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newProvider, setNewProvider] = useState<'Shelly Cloud Pro' | 'Salto KS Cloud' | 'Sonoff IoT' | 'Tuya Pro'>('Shelly Cloud Pro');
  const [newCourtId, setNewCourtId] = useState(venueCourts[0]?.id || courts[0]?.id || 'court-1');

  // Keep newCourtId in sync when venue changes
  useEffect(() => {
    if (venueCourts.length > 0 && !venueCourts.some((c) => c.id === newCourtId)) {
      setNewCourtId(venueCourts[0].id);
    }
  }, [effectiveVenueId, venueCourts, newCourtId]);

  const openCreateModal = () => {
    setFormData({
      name: tt('crt.form.defaultName', {
        num: venueCourts.length + 1,
        venue: cleanVenueShortName(activeVenueObj?.shortName, effectiveVenueId) || 'Pro',
      }),
      venueId: effectiveVenueId,
      courtType: 'indoor',
      surface: 'Mondo Supercourt WPT',
      hourlyRate: 24,
      isPanoramic: true,
      hasLights: true,
      displayOrder: venueCourts.length + 1,
      photoUrl: getSetmioCourtPlaceholder('indoor', true),
      accessPin: `${Math.floor(1000 + Math.random() * 9000)}#`,
    });
    setFormErrors({});
    setEditingCourt(null);
    setShowModalPin(false);
    setIsCreateModalOpen(true);
  };

  const openEditModal = (court: Court) => {
    setEditingCourt(court);
    setFormData({
      name: court.name,
      venueId: court.venueId || effectiveVenueId,
      courtType: court.courtType || 'indoor',
      surface: court.surface || 'Mondo Supercourt WPT',
      hourlyRate: court.hourlyRate || 24,
      isPanoramic: court.isPanoramic ?? true,
      hasLights: court.hasLights ?? true,
      displayOrder: court.displayOrder || 1,
      photoUrl: court.photoUrl || getSetmioCourtPlaceholder(court.courtType, court.isPanoramic),
      accessPin: court.accessPin || '4821#',
    });
    setFormErrors({});
    setShowModalPin(false);
    setIsCreateModalOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = tt('crt.form.errName');
    if (isMultiVenueActive && !formData.venueId) errors.venueId = tt('crt.form.errVenue');
    if (!formData.surface.trim()) errors.surface = tt('crt.form.errSurface');
    if (formData.hourlyRate <= 0) errors.hourlyRate = tt('crt.form.errRate', { amount: fmtCurrency(0) });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const chosenVenue = realVenues.find((v) => v.id === formData.venueId);
    const chosenVenueName = chosenVenue?.name || realVenues[0]?.name || 'Sede Narón';

    if (editingCourt) {
      updateCourt(editingCourt.id, {
        name: formData.name,
        venueId: formData.venueId,
        venueName: chosenVenueName,
        courtType: formData.courtType,
        surface: formData.surface,
        hourlyRate: Number(formData.hourlyRate),
        isPanoramic: formData.isPanoramic,
        hasLights: formData.hasLights,
        displayOrder: Number(formData.displayOrder),
        photoUrl: formData.photoUrl,
        accessPin: formData.accessPin,
      });
      triggerDemoToast(
        tt('crt.toast.updatedTitle'),
        tt('crt.toast.updatedDesc', {
          name: localizeCourtName(formData.name, adminLanguage),
          venue: localizeVenueName(chosenVenueName, adminLanguage),
        }),
        'success'
      );
    } else {
      addCourt({
        name: formData.name,
        sport: 'padel',
        venueId: formData.venueId,
        venueName: chosenVenueName,
        courtType: formData.courtType,
        surface: formData.surface,
        hourlyRate: Number(formData.hourlyRate),
        isPanoramic: formData.isPanoramic,
        isSingle: false,
        hasLights: formData.hasLights,
        displayOrder: Number(formData.displayOrder),
        photoUrl: formData.photoUrl,
        accessPin: formData.accessPin,
        isLightOn: false,
        isDoorOpen: false,
        isDeviceOnline: true,
      });
      triggerDemoToast(
        tt('crt.toast.createdTitle'),
        tt('crt.toast.createdDesc', {
          name: localizeCourtName(formData.name, adminLanguage),
          venue: localizeVenueName(chosenVenueName, adminLanguage),
          rate: fmtCurrency(formData.hourlyRate),
        }),
        'success'
      );
    }

    setIsCreateModalOpen(false);
  };

  const confirmDeleteCourt = (courtId: string) => {
    const court = courts.find((c) => c.id === courtId);
    deleteCourt(courtId);
    setDeletingCourtId(null);
    triggerDemoToast(
      tt('crt.toast.deletedTitle'),
      tt('crt.toast.deletedDesc', { name: localizeCourtName(court?.name || courtId, adminLanguage) }),
      'info'
    );
  };

  const handleAddDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const assignedCourt = courts.find((c) => c.id === newCourtId);
    triggerDemoToast(
      tt('crt.toast.iotLinkedTitle'),
      tt('crt.toast.iotLinkedDesc', {
        device: newDeviceName,
        court: localizeCourtName(assignedCourt?.name || 'Pista', adminLanguage),
        venue: localizeVenueName(assignedCourt?.venueName || activeVenueObj?.shortName || tt('crt.empty.thisVenue'), adminLanguage),
        provider: newProvider,
      }),
      'success'
    );
    setShowAddDeviceModal(false);
    setNewDeviceName('');
  };

  const filteredCourts = venueCourts.filter((c) => {
    // Formato: Doble vs Individual
    if (formatFilter === 'double' && c.isSingle) return false;
    if (formatFilter === 'single' && !c.isSingle) return false;

    // Ubicación: Indoor vs Outdoor
    if (locationFilter === 'indoor' && c.courtType !== 'indoor' && c.courtType !== 'covered') return false;
    if (locationFilter === 'outdoor' && c.courtType !== 'outdoor') return false;

    // Iluminación
    if (lightsFilter === 'with_lights' && !c.hasLights) return false;
    if (lightsFilter === 'without_lights' && c.hasLights) return false;

    // Panorámica
    if (panoramicFilter === 'panoramic' && !c.isPanoramic) return false;
    if (panoramicFilter === 'standard' && c.isPanoramic) return false;

    return true;
  });

  const hasActiveFilters = formatFilter !== 'all' || locationFilter !== 'all' || lightsFilter !== 'all' || panoramicFilter !== 'all';
  const activeFiltersCount = (formatFilter !== 'all' ? 1 : 0) + (locationFilter !== 'all' ? 1 : 0) + (lightsFilter !== 'all' ? 1 : 0) + (panoramicFilter !== 'all' ? 1 : 0);

  const activeLightsCount = venueCourts.filter((c) => c.isLightOn).length;
  const avgRate = venueCourts.length > 0 ? venueCourts.reduce((acc, c) => acc + c.hourlyRate, 0) / venueCourts.length : 0;

  const filteredAuditLogs = auditLogs.filter((log) => {
    const matchesVenue = (() => {
      if (isAllVenuesSelected) return true;
      if (log.venueId) return log.venueId === effectiveVenueId;
      const targetLower = (log.target || '').toLowerCase();
      const detailsLower = (log.details || '').toLowerCase();
      const venueNameLower = (activeVenueObj?.name || '').toLowerCase();
      const venueShortLower = (activeVenueObj?.shortName || '').toLowerCase();
      return (
        venueCourts.some(
          (c) =>
            targetLower.includes(c.name.toLowerCase()) ||
            detailsLower.includes(c.name.toLowerCase())
        ) ||
        (Boolean(venueNameLower) && detailsLower.includes(venueNameLower)) ||
        (Boolean(venueShortLower) && (targetLower.includes(venueShortLower) || detailsLower.includes(venueShortLower)))
      );
    })();
    if (!matchesVenue) return false;
    if (logTypeFilter === 'all') return true;
    const actionLower = log.action.toLowerCase();
    const isLight = actionLower.includes('ilumin') || actionLower.includes('foco') || actionLower.includes('shelly');
    const isAccess = actionLower.includes('torno') || actionLower.includes('puerta') || actionLower.includes('pin') || actionLower.includes('cerrad');
    return logTypeFilter === 'light' ? isLight : isAccess;
  });

  const deletingCourt = deletingCourtId ? courts.find((c) => c.id === deletingCourtId) : null;

  const renderCourtCard = (court: Court) => {
    const courtDevices = smartDevices.filter((d) => d.courtId === court.id);
    const hasShelly = courtDevices.some((d) => d.deviceType === 'light_relay') || court.hasLights;
    const hasSalto = courtDevices.some((d) => d.deviceType === 'pin_pad_lock') || Boolean(court.accessPin);
    const fallbackImg = getSetmioCourtPlaceholder(court.courtType, court.isPanoramic);
    const courtVenueLabel = getVenueLabel(court.venueId, court.venueName);

    return (
      <div
        key={court.id}
        className="rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] hover:border-slate-300 dark:hover:border-slate-700 transition overflow-hidden shadow-2xs flex flex-col justify-between group"
      >
        {/* Foto & Badges Superiores */}
        <div className="relative h-44 sm:h-48 w-full bg-slate-950 overflow-hidden">
          <img
            src={court.photoUrl || fallbackImg}
            alt={localizeCourtName(court.name, adminLanguage)}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImg;
            }}
            className="w-full h-full object-cover group-hover:scale-103 transition duration-300 opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />

          {/* Badges superiores */}
          <div className="absolute top-3 left-3 right-24 flex flex-wrap gap-1.5">
            {isMultiVenueActive && courtVenueLabel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/95 dark:bg-[#071220]/95 text-[#0B1A2D] dark:text-[#B7F229] text-[10px] font-extrabold border border-white/40 dark:border-[#B7F229]/40 shadow-xs">
                <Building2 className="w-2.5 h-2.5 shrink-0" />
                <span>{courtVenueLabel}</span>
              </span>
            )}
            <span className="px-2 py-0.5 rounded-md bg-[#0B1A2D]/85 backdrop-blur-md text-white text-[10px] font-bold border border-white/10 uppercase">
              {court.courtType === 'indoor'
                ? tt('crt.card.indoorGlass')
                : court.courtType === 'outdoor'
                ? tt('crt.card.outdoorExt')
                : tt('crt.card.covered')}
            </span>
            {court.isPanoramic && (
              <span className="px-2 py-0.5 rounded-md bg-[#B7F229] text-[#0B1A2D] text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs">
                <Sparkles className="w-3 h-3 text-[#0B1A2D]" /> {tt('crt.card.panoramicWpt')}
              </span>
            )}
          </div>

          {/* Indicador IoT Conectado */}
          <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#0B1A2D]/85 backdrop-blur-md text-[#B7F229] border border-white/10 text-[10px] font-bold flex items-center gap-1.5 shadow-xs whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229]" />
            <span>{tt('crt.card.iotOnline')}</span>
          </div>

          {/* Tarifa destacada abajo a la derecha de la foto */}
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-[#0B1A2D]/85 backdrop-blur-md border border-white/10 text-right">
            <div className="text-[9px] text-slate-300 font-bold uppercase">{tt('crt.card.rate')}</div>
            <div className="text-base font-black tabular-nums text-[#B7F229]">
              {fmtCurrency(court.hourlyRate)}<span className="text-[10px] font-normal text-slate-300">/h</span>
            </div>
          </div>

          {/* Nombre de la pista */}
          <div className="absolute bottom-3 left-3 right-28 text-white min-w-0">
            <h3 className="text-base font-bold tracking-tight break-words leading-snug">{localizeCourtName(court.name, adminLanguage)}</h3>
            <div className="text-xs text-slate-300 truncate">{court.surface}</div>
          </div>
        </div>

        {/* Controles IoT con padding espacioso y jerarquía limpia */}
        <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col justify-between text-xs">
          {/* Pasarela IoT asociada (línea limpia sin caja anidada) */}
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100 dark:border-[#1A314D]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" />
              <span className="font-semibold text-[#0B1A2D] dark:text-white truncate">
                {hasShelly && hasSalto
                  ? tt('crt.card.gwBoth')
                  : hasShelly
                  ? tt('crt.card.gwLight')
                  : hasSalto
                  ? tt('crt.card.gwLock')
                  : tt('crt.card.gwGeneric')}
              </span>
            </div>
            <span className="text-[11px] tabular-nums text-[#0B1A2D] dark:text-[#B7F229] font-bold shrink-0 whitespace-nowrap">
              {tt('crt.card.connected')}
            </span>
          </div>

          {/* Bloque de Controles Rápidos IoT */}
          <div className="space-y-4">
            {/* Control Rápido: Focos LED (Shelly) */}
            <div className="flex items-center justify-between gap-3 py-1">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] flex items-center justify-center shrink-0">
                  <Zap className={`w-4 h-4 ${court.isLightOn ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-slate-400'}`} />
                </div>
                <div className="min-w-0">
                  <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white block truncate">
                    {tt('crt.card.ledTitle')}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                    {court.isLightOn ? tt('crt.card.lightsOnDesc') : tt('crt.card.lightsOffDesc')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleCourtLight(court.id)}
                className={`min-h-[40px] px-4 py-2 rounded-full font-bold text-xs transition cursor-pointer active:scale-95 flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                  court.isLightOn
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D]'
                }`}
              >
                <Power className="w-3.5 h-3.5 shrink-0" />
                <span>{court.isLightOn ? tt('crt.card.on') : tt('crt.card.off')}</span>
              </button>
            </div>

            {/* Control Rápido: Acceso / Salto KS */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-[#1A314D]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                </div>
                <div className="min-w-0">
                  <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white block truncate">
                    {tt('crt.card.accessTitle')}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                    <span>{tt('crt.card.pinActive')}</span>{' '}
                    <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                      {revealedCourtPinId === court.id ? (court.accessPin || '4821#') : '••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedCourtPinId(revealedCourtPinId === court.id ? null : court.id)
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                      aria-label={revealedCourtPinId === court.id ? tt('crt.card.hidePin') : tt('crt.card.showPin')}
                    >
                      {revealedCourtPinId === court.id ? (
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
              </div>

              <button
                type="button"
                onClick={() => openCourtDoor(court.id)}
                className="min-h-[40px] px-4 py-2 rounded-full font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D] transition cursor-pointer flex items-center gap-1.5 active:scale-95 shrink-0 whitespace-nowrap"
              >
                <span>{tt('crt.card.openDoor')}</span>
              </button>
            </div>
          </div>

          {/* Acciones Secundarias de Pista (Separadas con calma visual) */}
          <div className="pt-4 mt-1 flex items-center gap-2.5 border-t border-slate-100 dark:border-[#1A314D]">
            <button
              type="button"
              onClick={() => openEditModal(court)}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-full bg-white hover:bg-slate-50 dark:bg-[#071220]/70 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-100 font-semibold text-[13px] border border-slate-200 dark:border-[#1A314D] transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Edit2 className="w-3.5 h-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
              <span>{tt('crt.card.editParams')}</span>
            </button>

            <button
              type="button"
              onClick={() => setDeletingCourtId(court.id)}
              className="w-11 h-11 rounded-full text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200 dark:border-[#1A314D] transition cursor-pointer flex items-center justify-center shrink-0"
              title={tt('crt.card.deleteAria')}
              aria-label={tt('crt.card.deleteAria')}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* 1. CABECERA LIMPIA Y SIMÉTRICA CON MENÚ RÁPIDO "+" Y SELECTOR DE SEDE UNIFICADO */}
      <AdminSectionHeader
        title={tt('crt.title')}
        allowAllVenues={true}
        rightSlot={
          <div className="relative shrink-0" ref={actionMenuRef}>
            <button
              type="button"
              onClick={() => setIsActionMenuOpen((prev) => !prev)}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
              title={tt('crt.addMenuAria')}
              aria-label={tt('crt.addMenuAria')}
              aria-expanded={isActionMenuOpen}
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Menú Contextual Desplegable */}
            {isActionMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] shadow-xl p-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-150 motion-reduce:animate-none">
                <button
                  type="button"
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    openCreateModal();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <span>{tt('crt.newCourt')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    setShowAddDeviceModal(true);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <span>{tt('crt.newAdapter')}</span>
                </button>
              </div>
            )}
          </div>
        }
      />

      <AdminKPIStrip
        items={[
          {
            label: tt('crt.kpi.activeCourts'),
            value: formatAdminNumber(adminLanguage, venueCourts.length),
            hint: isAllVenuesSelected ? tt('crt.kpi.allVenues') : cleanVenueShortName(activeVenueObj?.shortName, effectiveVenueId) || tt('crt.kpi.operational'),
            icon: Building2,
          },
          {
            label: tt('crt.kpi.avgRate'),
            value: `${fmtCurrency(avgRate)}/h`,
            hint: tt('crt.kpi.perSession'),
            icon: Euro,
          },
          {
            label: tt('crt.kpi.lighting'),
            value: `${activeLightsCount}/${venueCourts.length}`,
            hint: tt('crt.kpi.shellyLights'),
            icon: Zap,
            accent: true,
          },
          {
            label: tt('crt.kpi.access'),
            value: 'Salto KS',
            hint: tt('crt.kpi.dynamicPin'),
            icon: KeyRound,
          },
        ]}
      />

      {/* 3. CONTROL DE SEGMENTOS ("PISTAS" Y "REGISTROS") CON BOTÓN DE FILTRO INTEGRADO EN LA MISMA FRANJA */}
      <div className="flex items-center gap-2.5 w-full">
        <AdminHorizontalScroll
          fadeSurface="page"
          activeKey={activeTab}
          className="min-w-0 flex-1"
          trackClassName="flex items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'courts'}
            onClick={() => setActiveTab('courts')}
            className={`${ADMIN_CHIP_BASE} ${
              activeTab === 'courts' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
            }`}
          >
            {tt('crt.tab.courts', { count: filteredCourts.length })}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'logs'}
            onClick={() => setActiveTab('logs')}
            className={`${ADMIN_CHIP_BASE} ${
              activeTab === 'logs' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
            }`}
          >
            {tt('crt.tab.logs', { count: filteredAuditLogs.length })}
          </button>
        </AdminHorizontalScroll>

        {/* Botón de Filtros alineado en la misma franja del selector de pestañas */}
        <button
          type="button"
          onClick={() => setIsFilterModalOpen(true)}
          className={`relative w-11 h-11 rounded-full border transition-all cursor-pointer active:scale-95 flex items-center justify-center shrink-0 shadow-2xs ${
            hasActiveFilters
              ? 'bg-[#B7F229]/20 border-[#B7F229] text-[#0B1A2D] dark:text-[#B7F229]'
              : 'bg-white dark:bg-[#071220] border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
          }`}
          title={tt('crt.filtersTitleHint')}
          aria-label={tt('crt.filtersAria')}
        >
          <SlidersHorizontal className="w-4 h-4 stroke-[2.2]" />
          {hasActiveFilters && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] rounded-full text-[9px] font-black flex items-center justify-center shadow-xs">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* ======================================================================
          PESTAÑA 1: PISTAS (CON DOMÓTICA INTEGRADA EN CADA TARJETA)
          ====================================================================== */}
      {activeTab === 'courts' && (
        <div className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
          {/* Indicador sutil de filtros activos si los hay */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between text-xs py-2.5 px-4 bg-[#B7F229]/15 border border-[#B7F229]/40 rounded-[16px] text-[#0B1A2D] dark:text-white shadow-2xs">
              <span className="font-semibold text-xs tabular-nums">
                {tt('crt.filtersSummary', {
                  shown: filteredCourts.length,
                  total: venueCourts.length,
                  count: activeFiltersCount,
                  label: activeFiltersCount === 1 ? tt('crt.filterSingular') : tt('crt.filterPlural'),
                })}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFormatFilter('all');
                  setLocationFilter('all');
                  setLightsFilter('all');
                  setPanoramicFilter('all');
                }}
                className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer shrink-0 ml-2"
              >
                {tt('crt.clearFilters')}
              </button>
            </div>
          )}

          {/* Grid de Pistas Homologadas con Domótica Integrada */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-8">
            {filteredCourts.map(renderCourtCard)}

            {filteredCourts.length === 0 && (
              <div className={`col-span-full p-12 text-center ${ADMIN_CARD_CLASS} space-y-3`}>
                <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {tt('crt.empty.title')}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {isMultiVenueActive
                    ? tt('crt.empty.descVenue', { venue: localizeVenueName(activeVenueObj?.name || '', adminLanguage) })
                    : tt('crt.empty.descGeneric')}
                </p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className={ADMIN_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {tt('crt.empty.cta', {
                      venue: activeVenueObj?.shortName
                        ? cleanVenueShortName(activeVenueObj.shortName, effectiveVenueId)
                        : tt('crt.empty.thisVenue'),
                    })}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================================
          PESTAÑA 2: REGISTROS
          ====================================================================== */}
      {activeTab === 'logs' && (
        <div className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <AdminHorizontalScroll fadeSurface="page" activeKey={logTypeFilter} className="min-w-0 flex-1" trackClassName="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: tt('crt.logs.all') },
                  { id: 'light', label: tt('crt.logs.light') },
                  { id: 'access', label: tt('crt.logs.access') },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={logTypeFilter === chip.id}
                  onClick={() => setLogTypeFilter(chip.id)}
                  className={`${ADMIN_CHIP_BASE} ${
                    logTypeFilter === chip.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </AdminHorizontalScroll>

            <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] tabular-nums font-bold border border-[#B7F229]/45">
              {tt('crt.logs.eventsCount', { count: filteredAuditLogs.length })}
            </span>
          </div>

          <div className={ADMIN_DIVIDER_LIST_CLASS}>
            {filteredAuditLogs.map((log) => {
              const actionLower = log.action.toLowerCase();
              const isLight = actionLower.includes('ilumin') || actionLower.includes('foco') || actionLower.includes('shelly');
              const isAccess = actionLower.includes('torno') || actionLower.includes('puerta') || actionLower.includes('pin') || actionLower.includes('cerrad');
              const matchedCourt = courts.find((c) => (log.target || '').toLowerCase().includes(c.name.toLowerCase()));
              const logVenueLabel = getVenueLabel(log.venueId || matchedCourt?.venueId, log.venueName || matchedCourt?.venueName);

              return (
                <div
                  key={log.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isLight
                          ? 'bg-[#8B5CF6]/15 text-[#8B5CF6]'
                          : isAccess
                          ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isLight ? (
                        <Zap className="w-4 h-4" />
                      ) : isAccess ? (
                        <ShieldCheck className="w-4 h-4" />
                      ) : (
                        <Activity className="w-4 h-4" />
                      )}
                    </div>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-[#0B1A2D] dark:text-white">
                          {log.action}
                        </span>
                        {isMultiVenueActive && isAllVenuesSelected && logVenueLabel && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span>{logVenueLabel}</span>
                          </span>
                        )}
                        {log.target && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate max-w-[220px]">
                            {log.target}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{tt('crt.logs.executed')}</span>
                        </span>
                      </div>

                      <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed break-words">
                        {log.details}
                      </p>

                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <span>{tt('crt.logs.operator')}</span>{' '}
                        <span className="font-semibold text-slate-600 dark:text-slate-400">
                          {log.actor || 'IoT Cloud Pro'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center md:flex-col md:items-end justify-between md:justify-center border-t md:border-t-0 pt-2 md:pt-0 border-slate-100 dark:border-[#1A314D]">
                    <span className="text-[11px] tabular-nums font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#071220] px-2.5 py-1 rounded-full border border-slate-200/80 dark:border-[#1A314D] whitespace-nowrap">
                      {localizeRelativeTimestamp(log.timestamp, adminLanguage)}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredAuditLogs.length === 0 && (
              <div className="p-10 text-center text-slate-400 text-xs space-y-2">
                <Clock className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="font-bold text-slate-700 dark:text-slate-300">
                  {tt('crt.logs.emptyTitle')}
                </p>
                <p className="text-[11px] text-slate-400">
                  {tt('crt.logs.emptyDesc')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================================
          SHEET: FILTROS AVANZADOS DE PISTAS Y DOMÓTICA
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        title={tt('crt.filtersTitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                setFormatFilter('all');
                setLocationFilter('all');
                setLightsFilter('all');
                setPanoramicFilter('all');
              }}
              className={`${ADMIN_BTN_SECONDARY} w-full text-xs`}
            >
              {tt('crt.reset')}
            </button>
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(false)}
              className={`${ADMIN_BTN_PRIMARY} w-full text-xs tabular-nums`}
            >
              {tt('crt.apply', { count: filteredCourts.length })}
            </button>
          </div>
        }
      >
        <div className="space-y-5 text-xs">
          <div className="space-y-2">
            <label className="block text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider">
              {tt('crt.filter.format')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['all', 'double', 'single'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`${ADMIN_CHIP_BASE} justify-center ${
                    formatFilter === fmt ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {fmt === 'all' ? tt('crt.filter.allMasc') : fmt === 'double' ? tt('crt.filter.double') : tt('crt.filter.single')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider">
              {tt('crt.filter.location')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['all', 'indoor', 'outdoor'] as const).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocationFilter(loc)}
                  className={`${ADMIN_CHIP_BASE} justify-center ${
                    locationFilter === loc ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {loc === 'all' ? tt('crt.filter.allFem') : loc === 'indoor' ? tt('crt.filter.indoor') : tt('crt.filter.outdoor')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider">
              {tt('crt.filter.lights')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['all', 'with_lights', 'without_lights'] as const).map((lit) => (
                <button
                  key={lit}
                  type="button"
                  onClick={() => setLightsFilter(lit)}
                  className={`${ADMIN_CHIP_BASE} justify-center ${
                    lightsFilter === lit ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {lit === 'all' ? tt('crt.filter.allFem') : lit === 'with_lights' ? tt('crt.filter.withLights') : tt('crt.filter.withoutLights')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider">
              {tt('crt.filter.panoramic')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['all', 'panoramic', 'standard'] as const).map((pan) => (
                <button
                  key={pan}
                  type="button"
                  onClick={() => setPanoramicFilter(pan)}
                  className={`${ADMIN_CHIP_BASE} justify-center ${
                    panoramicFilter === pan ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {pan === 'all' ? tt('crt.filter.allFem') : pan === 'panoramic' ? tt('crt.filter.panoramicOpt') : tt('crt.filter.standard')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: NUEVA / EDITAR PISTA
          ====================================================================== */}
      <AdminFormSheet
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={editingCourt ? tt('crt.form.editTitle', { name: localizeCourtName(editingCourt.name, adminLanguage) }) : tt('crt.newCourt')}
        eyebrow={tt('crt.title')}
        formId="court-management-form"
        summaryLeft={formData.name.trim() || tt('crt.newCourt')}
        summaryRight={`${fmtCurrency(formData.hourlyRate)}/h`}
        submitLabel={editingCourt ? tt('crt.form.submitSave') : tt('crt.form.submitCreate')}
        maxWidthClass="sm:max-w-2xl"
      >
        <form id="court-management-form" onSubmit={handleFormSubmit} className="space-y-4">
          {isMultiVenueActive && (
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('crt.form.venueLabel')} <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.venueId}
                onChange={(e) => setFormData({ ...formData, venueId: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {realVenues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {localizeVenueName(v.name, adminLanguage)}
                  </option>
                ))}
              </select>
              {formErrors.venueId && (
                <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{formErrors.venueId}</span>
              )}
            </div>
          )}

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('crt.form.nameLabel')} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={tt('crt.form.namePh')}
              className={ADMIN_INPUT_CLASS}
            />
            {formErrors.name && <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{formErrors.name}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('crt.form.typeLabel')}
              </label>
              <select
                value={formData.courtType}
                onChange={(e) => setFormData({ ...formData, courtType: e.target.value as 'indoor' | 'outdoor' | 'covered' })}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="indoor">{tt('crt.form.typeIndoor')}</option>
                <option value="outdoor">{tt('crt.form.typeOutdoor')}</option>
                <option value="covered">{tt('crt.form.typeCovered')}</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('crt.form.rateLabel')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: parseFloat(e.target.value) || 0 })}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
              {formErrors.hourlyRate && <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{formErrors.hourlyRate}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('crt.form.surfaceLabel')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.surface}
                onChange={(e) => setFormData({ ...formData, surface: e.target.value })}
                placeholder="Mondo Supercourt WPT"
                className={ADMIN_INPUT_CLASS}
              />
              {formErrors.surface && <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{formErrors.surface}</span>}
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('crt.form.pinLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  type={showModalPin ? 'text' : 'password'}
                  value={formData.accessPin}
                  onChange={(e) => setFormData({ ...formData, accessPin: e.target.value })}
                  placeholder="••••"
                  className={`${ADMIN_INPUT_CLASS} pr-24 tabular-nums font-bold`}
                />
                <button
                  type="button"
                  onClick={() => setShowModalPin((prev) => !prev)}
                  className="absolute right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#132A45] transition cursor-pointer"
                  aria-label={showModalPin ? tt('crt.card.hidePin') : tt('crt.card.showPin')}
                >
                  {showModalPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showModalPin ? tt('crt.card.hide') : tt('crt.card.show')}</span>
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('crt.form.photoLabel')}
            </label>
            {formData.photoUrl ? (
              <div className="relative rounded-[20px] overflow-hidden border border-slate-200/80 dark:border-[#1A314D] bg-slate-100 dark:bg-[#071220]">
                <img
                  src={formData.photoUrl}
                  alt={tt('crt.form.photoAlt')}
                  className="w-full h-36 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent flex items-end justify-between p-3">
                  <span className="text-[12px] text-white font-medium truncate">
                    {tt('crt.form.photoSelected')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, photoUrl: '' })}
                    className="px-3 py-1.5 rounded-full bg-[#0B1A2D]/85 text-white font-bold text-[11px] hover:bg-[#0B1A2D] transition cursor-pointer"
                  >
                    {tt('crt.form.photoChange')}
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-5 border border-dashed border-slate-300 dark:border-[#1A314D] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] rounded-[20px] cursor-pointer bg-slate-50 dark:bg-[#071220] transition text-center">
                <Upload className="w-5 h-5 text-slate-400 mb-1" />
                <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                  {tt('crt.form.photoPick')}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        if (event.target?.result) {
                          setFormData({ ...formData, photoUrl: String(event.target.result) });
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-[#1A314D] space-y-2.5">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <AdminCheckbox
                checked={formData.isPanoramic}
                onChange={(e) => setFormData({ ...formData, isPanoramic: e.target.checked })}
                size="sm"
              />
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                {tt('crt.form.panoramicCheck')}
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <AdminCheckbox
                checked={formData.hasLights}
                onChange={(e) => setFormData({ ...formData, hasLights: e.target.checked })}
                size="sm"
              />
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                {tt('crt.form.lightsCheck')}
              </span>
            </label>
          </div>
        </form>
      </AdminFormSheet>

      {/* ======================================================================
          SHEET: NUEVO ADAPTADOR IOT
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={showAddDeviceModal}
        onClose={() => setShowAddDeviceModal(false)}
        title={tt('crt.newAdapter')}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => setShowAddDeviceModal(false)}
              className={`${ADMIN_BTN_SECONDARY} w-full`}
            >
              {tt('common.cancel')}
            </button>
            <button
              type="submit"
              form="add-court-iot-form"
              className={`${ADMIN_BTN_PRIMARY} w-full`}
            >
              {tt('crt.iot.linkBtn')}
            </button>
          </div>
        }
      >
        <form id="add-court-iot-form" onSubmit={handleAddDeviceSubmit} className="space-y-4">
          {isMultiVenueActive && !isAllVenuesSelected && (
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('crt.form.venueLabel')}
              </label>
              <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between text-[13px]">
                <span className="text-slate-600 dark:text-slate-300 font-medium">{tt('crt.form.activeVenue')}</span>{' '}
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  {localizeVenueName(activeVenueObj?.name || '', adminLanguage)}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('crt.iot.nameLabel')} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={newDeviceName}
              onChange={(e) => setNewDeviceName(e.target.value)}
              placeholder={tt('crt.iot.namePh')}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('crt.iot.providerLabel')}
            </label>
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
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('crt.iot.courtLabel')} {isMultiVenueActive && !isAllVenuesSelected ? `(${cleanVenueShortName(activeVenueObj?.shortName, effectiveVenueId) || tt('crt.empty.thisVenue')}) *` : '*'}
            </label>
            <select
              value={newCourtId}
              onChange={(e) => setNewCourtId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {venueCourts.map((c) => {
                const label = getVenueLabel(c.venueId, c.venueName);
                return (
                  <option key={c.id} value={c.id}>
                    {localizeCourtName(c.name, adminLanguage)} {isMultiVenueActive && label ? `— ${label}` : ''}
                  </option>
                );
              })}
            </select>
            {venueCourts.length === 0 && (
              <p className={`${ADMIN_FORM_HELPER_CLASS} text-[#8B5CF6] mt-1 font-semibold`}>
                {tt('crt.iot.noCourtsHint')}
              </p>
            )}
          </div>
        </form>
      </AdminTaskSheet>

      {/* MODAL: CONFIRMACIÓN DE ELIMINACIÓN */}
      <AdminConfirmModal
        isOpen={Boolean(deletingCourtId)}
        onClose={() => setDeletingCourtId(null)}
        onConfirm={() => {
          if (deletingCourtId) confirmDeleteCourt(deletingCourtId);
        }}
        title={tt('crt.del.title')}
        description={tt('crt.del.desc')}
        confirmLabel={tt('crt.del.confirm')}
        tone="danger"
        detailContent={
          deletingCourt ? (
            <div className="space-y-0.5">
              <div className="font-bold text-[#0B1A2D] dark:text-white">{localizeCourtName(deletingCourt.name, adminLanguage)}</div>
              {deletingCourt.venueName && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{localizeVenueName(deletingCourt.venueName, adminLanguage)}</div>
              )}
            </div>
          ) : undefined
        }
      />
    </div>
  );
};

export default AdminCourtsManagement;
