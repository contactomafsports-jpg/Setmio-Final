import React, { useState, useEffect, useRef } from 'react';
import { ClubVenue, useApp } from '../../context/AppContext';
import { DiscountCoupon, ClassVoucher, VenueSettingsOverride } from '../../types/database';
import { getRelativeIsoDate } from '../../lib/format';
import { VERIFACTU_EMITTER_NIF } from '../../lib/verifactu';
import { getCountryFiscalProfile, resolveClubTaxRate } from '../../lib/countryFiscal';
import { buildClubAdminPath, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import {
  ADMIN_CATALOG_LANGUAGES,
  AdminLanguageCode,
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminNumber,
  formatAdminPercent,
  formatAdminTime,
  getClubActiveLanguages,
  getClubDefaultLanguage,
} from '../../lib/adminI18n';
import { OfficialFlag } from '../common/OfficialFlag';
import {
  Save,
  Sun,
  Moon,
  Laptop,
  Send,
  Plus,
  RefreshCw,
  Eye,
  EyeOff,
  Check,
  Trash2,
  Building2,
  Edit3,
  Archive,
  RotateCcw,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { AdminNotificationSettings } from './AdminNotificationSettings';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  AdminCheckbox,
  AdminConfirmModal,
  AdminHorizontalScroll,
  AdminTaskSheet,
} from './AdminUI';

export interface DaySchedule {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

const DEFAULT_WEEKLY_SCHEDULE: DaySchedule[] = [
  { day: 'Lunes', isOpen: true, openTime: '08:00', closeTime: '23:30' },
  { day: 'Martes', isOpen: true, openTime: '08:00', closeTime: '23:30' },
  { day: 'Miércoles', isOpen: true, openTime: '08:00', closeTime: '23:30' },
  { day: 'Jueves', isOpen: true, openTime: '08:00', closeTime: '23:30' },
  { day: 'Viernes', isOpen: true, openTime: '08:00', closeTime: '23:30' },
  { day: 'Sábado', isOpen: true, openTime: '09:00', closeTime: '22:00' },
  { day: 'Domingo', isOpen: true, openTime: '09:00', closeTime: '21:30' },
];

type GeneralEditSection = 'identity' | 'appearance' | 'policies' | 'schedule' | null;

const CLUB_COUNTRIES = [
  'España',
  'Portugal',
  'Francia',
  'Italia',
  'Alemania',
  'Reino Unido',
  'Andorra',
  'México',
  'Argentina',
  'Estados Unidos',
  'Otro',
];

const CURRENCY_LABELS: Record<string, string> = {
  EUR: 'EUR (€) — Euro',
  USD: 'USD ($) — Dólar estadounidense',
  GBP: 'GBP (£) — Libra esterlina',
  MXN: 'MXN ($) — Peso mexicano',
  ARS: 'ARS ($) — Peso argentino',
};

const VAT_LABELS: Record<number, string> = {
  21: '21 % · General',
  10: '10 % · Reducido',
  4: '4 % · Superreducido',
  0: '0 % · Exento',
};

const APPEARANCE_OPTIONS = [
  { id: 'light' as const, label: 'Modo Claro', desc: 'Recepción y luz día', Icon: Sun },
  { id: 'dark' as const, label: 'Modo Oscuro', desc: 'Azul profundo nocturno', Icon: Moon },
  { id: 'system' as const, label: 'Automático', desc: 'Sincronizado con sistema', Icon: Laptop },
];

function buildOpeningHours(schedule: DaySchedule[]) {
  const openDays = schedule.filter((d) => d.isOpen);
  const weekdayItems = schedule.slice(0, 5);
  const allWeekdaysOpenSame = weekdayItems.every(
    (d) => d.isOpen && d.openTime === weekdayItems[0]?.openTime && d.closeTime === weekdayItems[0]?.closeTime
  );
  const satItem = schedule[5];
  const sunItem = schedule[6];

  return allWeekdaysOpenSame && weekdayItems[0]
    ? [
        { days: 'Lunes a Viernes', hours: `${weekdayItems[0].openTime} - ${weekdayItems[0].closeTime}` },
        ...(satItem
          ? [{ days: 'Sábados', hours: satItem.isOpen ? `${satItem.openTime} - ${satItem.closeTime}` : 'Cerrado' }]
          : []),
        ...(sunItem
          ? [
              {
                days: 'Domingos y Festivos',
                hours: sunItem.isOpen ? `${sunItem.openTime} - ${sunItem.closeTime}` : 'Cerrado',
              },
            ]
          : []),
      ]
    : openDays.map((d) => ({ days: d.day, hours: `${d.openTime} - ${d.closeTime}` }));
}

const INPUT_CLASS = ADMIN_INPUT_CLASS;

const LABEL_CLASS = ADMIN_FORM_LABEL_CLASS;

const SUBTEXT_CLASS = `${ADMIN_FORM_HELPER_CLASS} mt-1.5`;

export const AdminSettings: React.FC = () => {
  const {
    currentTenant,
    updateCurrentTenant,
    triggerDemoToast,
    theme,
    setTheme,
    courts,
    allVenues,
    addVenue,
    updateVenue,
    archiveVenue,
    restoreVenue,
    updateVenueSettingsOverride,
    resetVenueSettingsOverride,
    getEffectiveVenueSettings,
    adminLanguage,
    setAdminLanguage,
    t,
  } = useApp();

  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);

  const resolveSectionFromPath = ():
    | 'general'
    | 'venues'
    | 'languages'
    | 'payments'
    | 'promos'
    | 'ai'
    | 'shipping'
    | 'notifications' => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    if (
      pathname === '/admin/ajustes/notificaciones' ||
      pathname === '/gestion/ajustes/notificaciones' ||
      pathname.includes('/notificaciones') ||
      pathname.includes('/notifications') ||
      pathname.includes('/avisos')
    ) {
      return 'notifications';
    }
    if (pathname.includes('/idiomas') || pathname.includes('/languages')) return 'languages';
    if (pathname.includes('/sedes')) return 'venues';
    if (pathname === '/gestion/ajustes/ia' || pathname.endsWith('/ia')) return 'ai';
    if (
      pathname.includes('/pagos') ||
      pathname.includes('/payments') ||
      pathname.includes('/metodos-pago')
    ) {
      return 'payments';
    }
    if (
      pathname.includes('/cupones') ||
      pathname.includes('/bonos') ||
      pathname.includes('/promociones')
    ) {
      return 'promos';
    }
    if (
      pathname.includes('/envios') ||
      pathname.includes('/shipping') ||
      pathname.includes('/logistica')
    ) {
      return 'shipping';
    }
    return 'general';
  };

  const [activeSection, setActiveSection] = useState<
    'general' | 'venues' | 'languages' | 'payments' | 'promos' | 'ai' | 'shipping' | 'notifications'
  >(resolveSectionFromPath);

  // Sync URL subroutes
  useEffect(() => {
    const handleUrlSettings = () => {
      setActiveSection(resolveSectionFromPath());
    };
    window.addEventListener('popstate', handleUrlSettings);
    return () => window.removeEventListener('popstate', handleUrlSettings);
  }, []);

  // Venues & Inheritance State
  const managedVenues = React.useMemo(
    () => (allVenues || []).filter((v) => v.id !== 'all'),
    [allVenues]
  );
  const activeVenuesList = managedVenues.filter((v) => !v.archived);
  const archivedVenuesList = managedVenues.filter((v) => v.archived);
  const [selectedConfigVenueId, setSelectedConfigVenueId] = useState<string>(
    () => managedVenues[0]?.id || 'venue-san-mateo'
  );
  const [isVenueFormOpen, setIsVenueFormOpen] = useState(false);
  const [editingVenueId, setEditingVenueId] = useState<string | null>(null);
  const [venueToArchive, setVenueToArchive] = useState<ClubVenue | null>(null);
  const [venueForm, setVenueForm] = useState({
    name: '',
    shortName: '',
    city: '',
    address: '',
    phone: '',
    email: '',
    indoorCourts: 4,
    outdoorCourts: 2,
  });

  const configVenue =
    managedVenues.find((v) => v.id === selectedConfigVenueId) || activeVenuesList[0] || managedVenues[0];
  const effectiveConfigVenue = configVenue ? getEffectiveVenueSettings(configVenue.id) : null;
  const [venueOverrideDraft, setVenueOverrideDraft] = useState<VenueSettingsOverride>({
    inheritClubSettings: true,
  });

  useEffect(() => {
    if (!configVenue) return;
    const eff = getEffectiveVenueSettings(configVenue.id);
    setVenueOverrideDraft({
      inheritClubSettings: eff.isInherited,
      bookingAdvanceDays: eff.bookingAdvanceDays,
      cancellationWindowHours: eff.cancellationWindowHours,
      splitPaymentAllowed: eff.splitPaymentAllowed,
      playerMatchCreationAllowed: eff.playerMatchCreationAllowed,
      globalPaymentOption: eff.globalPaymentOption,
      contactPhone: eff.contactPhone,
      contactEmail: eff.contactEmail,
    });
  }, [configVenue?.id, configVenue?.settingsOverride, getEffectiveVenueSettings]);

  const handleOpenNewVenue = () => {
    setEditingVenueId(null);
    setVenueForm({
      name: '',
      shortName: '',
      city: '',
      address: '',
      phone: currentTenant.contactPhone || '',
      email: currentTenant.contactEmail || '',
      indoorCourts: 4,
      outdoorCourts: 0,
    });
    setIsVenueFormOpen(true);
  };

  const handleOpenEditVenue = (v: ClubVenue) => {
    setEditingVenueId(v.id);
    setVenueForm({
      name: v.name,
      shortName: v.shortName,
      city: v.city,
      address: v.address,
      phone: v.phone || currentTenant.contactPhone || '',
      email: v.email || currentTenant.contactEmail || '',
      indoorCourts: v.indoorCourts,
      outdoorCourts: v.outdoorCourts,
    });
    setIsVenueFormOpen(true);
  };

  const handleSaveVenueForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!venueForm.name.trim()) return;
    const indoor = Math.max(0, Number(venueForm.indoorCourts) || 0);
    const outdoor = Math.max(0, Number(venueForm.outdoorCourts) || 0);
    const totalCourts = Math.max(1, indoor + outdoor);

    if (editingVenueId) {
      updateVenue(editingVenueId, {
        name: venueForm.name.trim(),
        shortName: venueForm.shortName.trim() || venueForm.name.trim(),
        city: venueForm.city.trim(),
        address: venueForm.address.trim(),
        phone: venueForm.phone.trim() || undefined,
        email: venueForm.email.trim() || undefined,
        indoorCourts: indoor,
        outdoorCourts: outdoor,
        courtsCount: totalCourts,
      });
    } else {
      const created = addVenue({
        name: venueForm.name.trim(),
        shortName: venueForm.shortName.trim() || venueForm.name.trim(),
        city: venueForm.city.trim() || 'Galicia',
        address: venueForm.address.trim() || 'Dirección por definir',
        phone: venueForm.phone.trim() || undefined,
        email: venueForm.email.trim() || undefined,
        indoorCourts: indoor,
        outdoorCourts: outdoor,
        courtsCount: totalCourts,
      });
      setSelectedConfigVenueId(created.id);
    }
    setIsVenueFormOpen(false);
    setEditingVenueId(null);
  };

  // General Club Identity & Fiscal Fields
  const [clubName, setClubName] = useState(currentTenant.name || 'Centro de Pádel San Mateo');
  const [country, setCountry] = useState(currentTenant.country || 'España');
  const [taxId, setTaxId] = useState(
    currentTenant.taxId || (getCountryFiscalProfile(currentTenant.country).isSpain ? VERIFACTU_EMITTER_NIF : '')
  );
  const [address, setAddress] = useState(currentTenant.address || '');
  const [contactPhone, setContactPhone] = useState(currentTenant.contactPhone || '');
  const [contactEmail, setContactEmail] = useState(currentTenant.contactEmail || '');
  const [currency, setCurrency] = useState(currentTenant.currency || 'EUR');

  useEffect(() => {
    setClubName(currentTenant.name || 'Centro de Pádel San Mateo');
    setCountry(currentTenant.country || 'España');
    setTaxId(
      currentTenant.taxId || (getCountryFiscalProfile(currentTenant.country).isSpain ? VERIFACTU_EMITTER_NIF : '')
    );
    setAddress(currentTenant.address || '');
    setContactPhone(currentTenant.contactPhone || '');
    setContactEmail(currentTenant.contactEmail || '');
    setCurrency(currentTenant.currency || 'EUR');
  }, [
    currentTenant.id,
    currentTenant.name,
    currentTenant.country,
    currentTenant.taxId,
    currentTenant.address,
    currentTenant.contactPhone,
    currentTenant.contactEmail,
    currentTenant.currency,
  ]);
  const [defaultVat, setDefaultVat] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('setmio_club_default_vat');
      return resolveClubTaxRate(currentTenant.country, saved !== null ? Number(saved) : undefined);
    } catch {
      return resolveClubTaxRate(currentTenant.country);
    }
  });
  useEffect(() => {
    setDefaultVat((prev) => resolveClubTaxRate(country, prev));
  }, [country]);
  const activeFiscal = getCountryFiscalProfile(country);

  // Booking & Operational Policies
  const [bookingAdvanceDays, setBookingAdvanceDays] = useState(
    currentTenant.settings?.bookingAdvanceDays ?? 14
  );
  const [cancellationHours, setCancellationHours] = useState(
    currentTenant.settings?.cancellationWindowHours ?? 12
  );
  const [splitPayment, setSplitPayment] = useState(
    currentTenant.settings?.splitPaymentAllowed ?? true
  );
  const [allowPlayerCustomDurations, setAllowPlayerCustomDurations] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('setmio_allow_player_durations');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  // Weekly Opening Schedule
  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>(() => {
    try {
      const saved = localStorage.getItem('setmio_club_weekly_schedule');
      return saved ? JSON.parse(saved) : DEFAULT_WEEKLY_SCHEDULE;
    } catch {
      return DEFAULT_WEEKLY_SCHEDULE;
    }
  });

  // Per-section inline editing on General tab (read-only by default)
  const [editingGeneralSection, setEditingGeneralSection] = useState<GeneralEditSection>(null);
  const [identityDraft, setIdentityDraft] = useState({
    clubName,
    country,
    taxId,
    address,
    contactPhone,
    contactEmail,
    currency,
    defaultVat,
  });
  const draftFiscal = getCountryFiscalProfile(identityDraft.country);
  const [appearanceDraft, setAppearanceDraft] = useState<'light' | 'dark' | 'system'>(theme);
  const [policiesDraft, setPoliciesDraft] = useState({
    bookingAdvanceDays,
    cancellationHours,
    splitPayment,
    allowPlayerCustomDurations,
  });
  const [scheduleDraft, setScheduleDraft] = useState<DaySchedule[]>(weeklySchedule);

  const openGeneralEdit = (section: Exclude<GeneralEditSection, null>) => {
    if (section === 'identity') {
      setIdentityDraft({
        clubName,
        country,
        taxId,
        address,
        contactPhone,
        contactEmail,
        currency,
        defaultVat,
      });
    } else if (section === 'appearance') {
      setAppearanceDraft(theme);
    } else if (section === 'policies') {
      setPoliciesDraft({
        bookingAdvanceDays,
        cancellationHours,
        splitPayment,
        allowPlayerCustomDurations,
      });
    } else if (section === 'schedule') {
      setScheduleDraft(weeklySchedule.map((d) => ({ ...d })));
    }
    setEditingGeneralSection(section);
  };

  const cancelGeneralEdit = () => {
    setEditingGeneralSection(null);
  };

  // Court Lockouts
  const [isLockoutModalOpen, setIsLockoutModalOpen] = useState(false);
  const [courtBlocks, setCourtBlocks] = useState([
    {
      id: 'blk-1',
      courtName: 'Todas las Pistas',
      startDate: getRelativeIsoDate(4),
      endDate: getRelativeIsoDate(4),
      startTime: '08:00',
      endTime: '14:00',
      reason: 'Mantenimiento: Cepillado y reposición de arena sílice WPT',
      notifyRefund: true,
    },
    {
      id: 'blk-2',
      courtName: 'Pista 1 — Panorámica WPT',
      startDate: getRelativeIsoDate(12),
      endDate: getRelativeIsoDate(13),
      startTime: '09:00',
      endTime: '21:00',
      reason: 'Torneo Oficial: Open Navidad Pádel San Mateo',
      notifyRefund: true,
    },
  ]);

  const [newBlockForm, setNewBlockForm] = useState({
    courtName: 'Todas las Pistas',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '14:00',
    reason: adminT(adminLanguage, 'set.lock.defaultReason'),
    notifyRefund: true,
  });

  // Payment Methods & Policies
  const [paymentMethods, setPaymentMethods] = useState({
    cash: currentTenant.settings?.paymentMethods?.cash ?? true,
    manualPos: currentTenant.settings?.paymentMethods?.manualPos ?? true,
    stripeTerminal: currentTenant.settings?.paymentMethods?.stripeTerminal ?? true,
    stripeTerminalReaderCode:
      currentTenant.settings?.paymentMethods?.stripeTerminalReaderCode ?? 'gold-bear-apple',
    stripeTerminalStatus: currentTenant.settings?.paymentMethods?.stripeTerminalStatus ?? 'connected',
    pushCharge: currentTenant.settings?.paymentMethods?.pushCharge ?? true,
    wallet: currentTenant.settings?.paymentMethods?.wallet ?? true,
    onlineGateway: currentTenant.settings?.paymentMethods?.onlineGateway ?? true,
  });

  const [policies, setPolicies] = useState({
    requireOnlinePayment: currentTenant.settings?.policies?.requireOnlinePayment ?? false,
    allowCounterPayment: currentTenant.settings?.policies?.allowCounterPayment ?? true,
    cancellationRefundType: currentTenant.settings?.policies?.cancellationRefundType ?? 'partial',
    cancellationWindowHours: currentTenant.settings?.policies?.cancellationWindowHours ?? 12,
    cancellationPenaltyPercent: currentTenant.settings?.policies?.cancellationPenaltyPercent ?? 50,
    memberCourtDiscountPercent: currentTenant.settings?.policies?.memberCourtDiscountPercent ?? 20,
    memberShopDiscountPercent: currentTenant.settings?.policies?.memberShopDiscountPercent ?? 10,
  });

  const [globalPaymentOption, setGlobalPaymentOption] = useState<
    'both' | 'online_only' | 'counter_only'
  >(currentTenant.settings?.globalPaymentOption ?? 'both');

  const [categoryPaymentRules, setCategoryPaymentRules] = useState({
    membersAllowedMethods: currentTenant.settings?.categoryPaymentRules?.membersAllowedMethods ?? [
      'online',
      'counter',
      'wallet',
    ],
    nonMembersAllowedMethods: currentTenant.settings?.categoryPaymentRules
      ?.nonMembersAllowedMethods ?? ['online', 'counter'],
    requireOnlineForNonMembers:
      currentTenant.settings?.categoryPaymentRules?.requireOnlineForNonMembers ?? false,
  });

  const [discountRules, setDiscountRules] = useState({
    memberCourtDiscountPercent:
      currentTenant.settings?.discountRules?.memberCourtDiscountPercent ?? 20,
    memberMatchDiscountPercent:
      currentTenant.settings?.discountRules?.memberMatchDiscountPercent ?? 20,
    memberAcademyDiscountPercent:
      currentTenant.settings?.discountRules?.memberAcademyDiscountPercent ?? 15,
    memberTournamentDiscountPercent:
      currentTenant.settings?.discountRules?.memberTournamentDiscountPercent ?? 25,
    staffDiscountPercent: currentTenant.settings?.discountRules?.staffDiscountPercent ?? 100,
    coachDiscountPercent: currentTenant.settings?.discountRules?.coachDiscountPercent ?? 100,
  });

  const [isPairingTerminal, setIsPairingTerminal] = useState(false);

  // Coupons & Vouchers
  const [coupons, setCoupons] = useState<DiscountCoupon[]>(
    currentTenant.settings?.coupons || [
      { id: 'cp-1', code: 'SETMIO10', discountType: 'percent', discountValue: 10, scope: 'global', active: true },
      { id: 'cp-2', code: 'PROMOPISTA', discountType: 'fixed', discountValue: 5, scope: 'courts', active: true },
      { id: 'cp-3', code: 'TIENDA15', discountType: 'percent', discountValue: 15, scope: 'shop', active: true },
    ]
  );
  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [newCouponForm, setNewCouponForm] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'fixed',
    discountValue: 10,
    scope: 'global' as 'global' | 'shop' | 'courts',
  });

  const [vouchers, setVouchers] = useState<ClassVoucher[]>(
    currentTenant.settings?.classVouchers || [
      { id: 'v-1', title: 'Bono 4 Clases Individuales', classesCount: 4, price: 90, validityDays: 60, active: true },
      { id: 'v-2', title: 'Bono 8 Clases Grupo Reducido', classesCount: 8, price: 150, validityDays: 90, active: true },
      { id: 'v-3', title: 'Bono 10 Clases Intensivo WPT', classesCount: 10, price: 195, validityDays: 120, active: true },
    ]
  );
  const [showAddVoucherModal, setShowAddVoucherModal] = useState(false);
  const [newVoucherForm, setNewVoucherForm] = useState({
    title: '',
    classesCount: 5,
    price: 110,
    validityDays: 60,
  });
  const [promoToDelete, setPromoToDelete] = useState<{
    type: 'coupon' | 'voucher';
    id: string;
    label: string;
  } | null>(null);

  // AI & Multichannel Agent
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openai' | 'claude'>('gemini');
  const [aiApiKey, setAiApiKey] = useState('AIzaSyD-SetmioClubPro_Demo_Key_2026');
  const [aiModel, setAiModel] = useState('gemini-2.5-flash');
  const [showApiKey, setShowApiKey] = useState(false);

  const [channelWeb, setChannelWeb] = useState(true);
  const [channelWhatsApp, setChannelWhatsApp] = useState(true);
  const [channelInstagram, setChannelInstagram] = useState(false);
  const [channelFacebook, setChannelFacebook] = useState(false);

  const [aiTone, setAiTone] = useState<'profesional' | 'cercano' | 'deportivo' | 'formal'>('deportivo');
  const [aiWelcomeMessage, setAiWelcomeMessage] = useState(
    adminT(adminLanguage, 'set.ai.welcomeDefault', { club: currentTenant.name })
  );
  const [aiSystemPrompt, setAiSystemPrompt] = useState(
    adminT(adminLanguage, 'set.ai.promptDefault', { club: currentTenant.name })
  );
  const [aiMultiLanguage, setAiMultiLanguage] = useState(true);

  const [testInput, setTestInput] = useState('');
  const [testResponses, setTestResponses] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    {
      sender: 'ai',
      text: adminT(adminLanguage, 'set.ai.testInit', { model: aiModel, provider: aiProvider.toUpperCase() }),
    },
  ]);

  // Shipping & Logistics
  const [shippingConfig, setShippingConfig] = useState({
    mode: 'flat_rate' as 'flat_rate' | 'custom' | 'api',
    flatRatePrice: 4.9,
    freeShippingThreshold: 60.0,
    enableFreeShipping: true,
    rates: [
      { id: 'r-1', zone: 'Local / Ferrolterra (A Coruña)', price: 2.9, estimatedDays: '24 h' },
      { id: 'r-2', zone: 'Península (España y Portugal)', price: 4.9, estimatedDays: '24-48 h' },
      { id: 'r-3', zone: 'Baleares y Canarias', price: 8.9, estimatedDays: '48-72 h' },
      { id: 'r-4', zone: 'Internacional / UE', price: 14.5, estimatedDays: '3-5 días' },
    ],
    apiIntegration: {
      carrier: 'correos_express' as
        | 'correos_express'
        | 'seur'
        | 'gls'
        | 'dhl'
        | 'mrw'
        | 'sendcloud',
      accountNumber: 'SETMIO-CX-8842',
      apiKey: 'cx_live_9f82d1c098e721a',
      connected: true,
      pickupAddress: 'Pistas San Mateo, Narón',
      autoLabelGeneration: true,
      trackingSms: true,
    },
  });

  // Handlers for per-section saves in General tab
  const handleSaveIdentitySection = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedName = identityDraft.clubName.trim() || currentTenant.name;
    const resolvedCountry = identityDraft.country.trim() || 'España';
    const resolvedFiscal = getCountryFiscalProfile(resolvedCountry);
    const resolvedTaxId =
      identityDraft.taxId.trim().toUpperCase() ||
      (resolvedFiscal.isSpain ? VERIFACTU_EMITTER_NIF : '');
    const resolvedAddress = identityDraft.address.trim();
    const resolvedPhone = identityDraft.contactPhone.trim();
    const resolvedEmail = identityDraft.contactEmail.trim();
    const resolvedCurrency = identityDraft.currency;
    const resolvedVat = resolveClubTaxRate(resolvedCountry, identityDraft.defaultVat);

    setClubName(resolvedName);
    setCountry(resolvedCountry);
    setTaxId(resolvedTaxId);
    setAddress(resolvedAddress);
    setContactPhone(resolvedPhone);
    setContactEmail(resolvedEmail);
    setCurrency(resolvedCurrency);
    setDefaultVat(resolvedVat);

    try {
      localStorage.setItem('setmio_club_default_vat', String(resolvedVat));
    } catch {
      // ignore storage errors
    }

    updateCurrentTenant({
      name: resolvedName,
      country: resolvedCountry,
      taxId: resolvedTaxId,
      address: resolvedAddress,
      contactPhone: resolvedPhone,
      contactEmail: resolvedEmail,
      currency: resolvedCurrency,
    });

    setEditingGeneralSection(null);
    triggerDemoToast(
      adminT(adminLanguage, 'settings.general.toastIdentityTitle'),
      resolvedFiscal.isSpain
        ? adminT(adminLanguage, 'settings.general.toastIdentityDesc', {
            country: resolvedCountry,
            currency: resolvedCurrency,
            vat: formatAdminPercent(adminLanguage, resolvedVat),
          })
        : `${resolvedCountry}, ${resolvedCurrency} · ${resolvedFiscal.taxName}: ${formatAdminPercent(adminLanguage, resolvedVat)}.`,
      'success'
    );
  };

  const handleSaveAppearanceSection = (e: React.FormEvent) => {
    e.preventDefault();
    setTheme(appearanceDraft);
    setEditingGeneralSection(null);
    const chosenLabel =
      appearanceDraft === 'light'
        ? adminT(adminLanguage, 'common.light')
        : appearanceDraft === 'dark'
          ? adminT(adminLanguage, 'common.dark')
          : adminT(adminLanguage, 'common.system');
    triggerDemoToast(
      adminT(adminLanguage, 'settings.general.toastAppearanceTitle'),
      adminT(adminLanguage, 'settings.general.toastAppearanceDesc', { label: chosenLabel }),
      'success'
    );
  };

  const handleSavePoliciesSection = (e: React.FormEvent) => {
    e.preventDefault();
    const nextAdvance = Math.max(1, Math.min(90, policiesDraft.bookingAdvanceDays || 7));
    const nextCancel = Math.max(0, Math.min(72, policiesDraft.cancellationHours ?? 12));
    setBookingAdvanceDays(nextAdvance);
    setCancellationHours(nextCancel);
    setSplitPayment(policiesDraft.splitPayment);
    setAllowPlayerCustomDurations(policiesDraft.allowPlayerCustomDurations);

    try {
      localStorage.setItem(
        'setmio_allow_player_durations',
        JSON.stringify(policiesDraft.allowPlayerCustomDurations)
      );
    } catch {
      // ignore storage errors
    }

    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        bookingAdvanceDays: nextAdvance,
        cancellationWindowHours: nextCancel,
        splitPaymentAllowed: policiesDraft.splitPayment,
      },
    });

    setEditingGeneralSection(null);
    triggerDemoToast(
      adminT(adminLanguage, 'settings.general.toastPoliciesTitle'),
      adminT(adminLanguage, 'settings.general.toastPoliciesDesc', {
        days: nextAdvance,
        hours: nextCancel,
      }),
      'success'
    );
  };

  const handleSaveScheduleSection = (e: React.FormEvent) => {
    e.preventDefault();
    setWeeklySchedule(scheduleDraft);
    try {
      localStorage.setItem('setmio_club_weekly_schedule', JSON.stringify(scheduleDraft));
    } catch {
      // ignore storage errors
    }
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        openingHours: buildOpeningHours(scheduleDraft),
      },
    });
    setEditingGeneralSection(null);
    triggerDemoToast(
      adminT(adminLanguage, 'settings.general.toastScheduleTitle'),
      adminT(adminLanguage, 'settings.general.toastScheduleDesc'),
      'success'
    );
  };

  const handleCreateCourtBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const created = {
      id: `blk-${Date.now()}`,
      courtName: newBlockForm.courtName,
      startDate: newBlockForm.startDate,
      endDate: newBlockForm.endDate,
      startTime: newBlockForm.startTime,
      endTime: newBlockForm.endTime,
      reason: newBlockForm.reason,
      notifyRefund: newBlockForm.notifyRefund,
    };
    setCourtBlocks((prev) => [created, ...prev]);
    setIsLockoutModalOpen(false);
    triggerDemoToast(
      adminT(adminLanguage, 'settings.general.lockoutToastTitle'),
      adminT(adminLanguage, 'settings.general.lockoutToastDesc', {
        court: created.courtName,
        date: formatAdminDate(adminLanguage, created.startDate),
        from: formatAdminTime(adminLanguage, created.startTime),
        to: formatAdminTime(adminLanguage, created.endTime),
      }),
      'warning'
    );
  };

  const handleRemoveCourtBlock = (id: string) => {
    setCourtBlocks((prev) => prev.filter((b) => b.id !== id));
    triggerDemoToast(
      adminT(adminLanguage, 'settings.general.lockoutRemovedTitle'),
      adminT(adminLanguage, 'settings.general.lockoutRemovedDesc'),
      'info'
    );
  };

  const handlePairTerminal = () => {
    setIsPairingTerminal(true);
    triggerDemoToast(
      tt('set.pay.syncing'),
      tt('set.pay.toastPairingDesc', { code: paymentMethods.stripeTerminalReaderCode }),
      'info'
    );
    setTimeout(() => {
      setIsPairingTerminal(false);
      const updated = { ...paymentMethods, stripeTerminalStatus: 'connected' as const };
      setPaymentMethods(updated);
      updateCurrentTenant({
        settings: {
          ...currentTenant.settings,
          paymentMethods: updated,
        },
      });
      triggerDemoToast(
        tt('set.pay.toastConnectedTitle'),
        tt('set.pay.toastConnectedDesc'),
        'success'
      );
    }, 1000);
  };

  const handleTogglePaymentMethod = (key: keyof typeof paymentMethods, checked: boolean) => {
    const updated = { ...paymentMethods, [key]: checked };
    setPaymentMethods(updated);
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        paymentMethods: updated,
      },
    });
    triggerDemoToast(
      tt('set.pay.toastMethodTitle'),
      tt('set.pay.toastMethodDesc'),
      'info'
    );
  };

  const handleSavePaymentsAndPolicies = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        paymentMethods,
        policies,
        coupons,
        classVouchers: vouchers,
        globalPaymentOption,
        categoryPaymentRules,
        discountRules,
      },
    });
    triggerDemoToast(
      tt('set.pay.toastSavedTitle'),
      tt('set.pay.toastSavedDesc'),
      'success'
    );
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponForm.code.trim()) return;
    const item: DiscountCoupon = {
      id: `cp-${Date.now()}`,
      code: newCouponForm.code.trim().toUpperCase(),
      discountType: newCouponForm.discountType,
      discountValue: Number(newCouponForm.discountValue) || 10,
      scope: newCouponForm.scope,
      active: true,
    };
    const updated = [item, ...coupons];
    setCoupons(updated);
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        coupons: updated,
      },
    });
    setNewCouponForm({ code: '', discountType: 'percent', discountValue: 10, scope: 'global' });
    setShowAddCouponModal(false);
    triggerDemoToast(tt('set.promos.toastCouponCreated'), tt('set.promos.toastCouponCreatedDesc', { code: item.code }), 'success');
  };

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVoucherForm.title.trim()) return;
    const item: ClassVoucher = {
      id: `v-${Date.now()}`,
      title: newVoucherForm.title.trim(),
      classesCount: Number(newVoucherForm.classesCount) || 5,
      price: Number(newVoucherForm.price) || 100,
      validityDays: Number(newVoucherForm.validityDays) || 60,
      active: true,
    };
    const updated = [item, ...vouchers];
    setVouchers(updated);
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        classVouchers: updated,
      },
    });
    setNewVoucherForm({ title: '', classesCount: 5, price: 110, validityDays: 60 });
    setShowAddVoucherModal(false);
    triggerDemoToast(tt('set.promos.toastVoucherCreated'), tt('set.promos.toastVoucherCreatedDesc', { title: item.title }), 'success');
  };

  const handleToggleCoupon = (couponId: string) => {
    const target = coupons.find((c) => c.id === couponId);
    if (!target) return;
    const nextActive = !target.active;
    const updated = coupons.map((c) => (c.id === couponId ? { ...c, active: nextActive } : c));
    setCoupons(updated);
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        coupons: updated,
      },
    });
    triggerDemoToast(
      nextActive ? tt('set.promos.toastCouponOn') : tt('set.promos.toastCouponOff'),
      tt('set.promos.toastCouponStateDesc', {
        code: target.code,
        state: nextActive ? tt('set.promos.stateOn') : tt('set.promos.stateOff'),
      }),
      'info'
    );
  };

  const handleToggleVoucher = (voucherId: string) => {
    const target = vouchers.find((v) => v.id === voucherId);
    if (!target) return;
    const nextActive = target.active === false;
    const updated = vouchers.map((v) => (v.id === voucherId ? { ...v, active: nextActive } : v));
    setVouchers(updated);
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        classVouchers: updated,
      },
    });
    triggerDemoToast(
      nextActive ? tt('set.promos.toastVoucherOn') : tt('set.promos.toastVoucherOff'),
      tt('set.promos.toastVoucherStateDesc', {
        title: target.title,
        state: nextActive ? tt('set.promos.stateOn') : tt('set.promos.stateOff'),
      }),
      'info'
    );
  };

  const handleConfirmDeletePromo = () => {
    if (!promoToDelete) return;
    if (promoToDelete.type === 'coupon') {
      const updated = coupons.filter((c) => c.id !== promoToDelete.id);
      setCoupons(updated);
      updateCurrentTenant({
        settings: {
          ...currentTenant.settings,
          coupons: updated,
        },
      });
      triggerDemoToast(tt('set.promos.toastCouponDeleted'), tt('set.promos.toastCouponDeletedDesc', { label: promoToDelete.label }), 'info');
    } else {
      const updated = vouchers.filter((v) => v.id !== promoToDelete.id);
      setVouchers(updated);
      updateCurrentTenant({
        settings: {
          ...currentTenant.settings,
          classVouchers: updated,
        },
      });
      triggerDemoToast(tt('set.promos.toastVoucherDeleted'), tt('set.promos.toastVoucherDeletedDesc', { label: promoToDelete.label }), 'info');
    }
    setPromoToDelete(null);
  };

  const handleTestSend = () => {
    if (!testInput.trim()) return;
    const query = testInput;
    setTestResponses((prev) => [...prev, { sender: 'user', text: query }]);
    setTestInput('');

    setTimeout(() => {
      let reply = '';
      if (
        query.toLowerCase().includes('precio') ||
        query.toLowerCase().includes('tarifa') ||
        query.toLowerCase().includes('pista') ||
        query.toLowerCase().includes('price') ||
        query.toLowerCase().includes('pris')
      ) {
        reply = tt('set.ai.replyPrice', { club: clubName });
      } else if (
        query.toLowerCase().includes('clase') ||
        query.toLowerCase().includes('escuela') ||
        query.toLowerCase().includes('class') ||
        query.toLowerCase().includes('kurs')
      ) {
        reply = tt('set.ai.replyAcademy');
      } else {
        reply = tt('set.ai.replyGeneric', {
          tone: aiTone,
          provider: aiProvider.toUpperCase(),
          model: aiModel,
        });
      }
      setTestResponses((prev) => [...prev, { sender: 'ai', text: reply }]);
    }, 350);
  };

  const handleSaveAIConfig = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDemoToast(
      tt('set.ai.toastSavedTitle'),
      tt('set.ai.toastSavedDesc', { provider: aiProvider.toUpperCase() }),
      'success'
    );
  };

  const handleSaveShippingConfig = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDemoToast(
      tt('set.ship.toastSavedTitle'),
      tt('set.ship.toastSavedDesc'),
      'success'
    );
  };

  const activeClubLanguages = getClubActiveLanguages(currentTenant);
  const activeClubLangCodes = activeClubLanguages.map((l) => l.code);
  const primaryClubLangCode = getClubDefaultLanguage(currentTenant);
  const primaryClubLangItem =
    ADMIN_CATALOG_LANGUAGES.find((l) => l.code === primaryClubLangCode) ||
    ADMIN_CATALOG_LANGUAGES[0];

  const handleToggleClubLanguage = (code: AdminLanguageCode) => {
    const isEnabled = activeClubLangCodes.includes(code);
    const item = ADMIN_CATALOG_LANGUAGES.find((l) => l.code === code);
    const localizedName = item
      ? adminT(adminLanguage, `settings.lang.name.${code}`, undefined, item.nativeName)
      : code;

    if (isEnabled) {
      if (code === primaryClubLangCode) {
        triggerDemoToast(
          adminT(adminLanguage, 'settings.lang.primaryBadge'),
          adminT(adminLanguage, 'settings.lang.primaryProtected'),
          'info'
        );
        return;
      }
      const nextCodes = activeClubLangCodes.filter((c) => c !== code);
      if (nextCodes.length === 0) return;

      updateCurrentTenant({
        supportedLanguages: nextCodes,
        defaultLanguage: primaryClubLangCode,
      });

      if (adminLanguage === code) {
        setAdminLanguage(primaryClubLangCode);
        triggerDemoToast(
          adminT(primaryClubLangCode, 'settings.lang.toastReverted'),
          adminT(primaryClubLangCode, 'settings.lang.toastRevertedDesc', {
            disabled: adminT(primaryClubLangCode, `settings.lang.name.${code}`, undefined, item?.nativeName || code),
            primary: adminT(
              primaryClubLangCode,
              `settings.lang.name.${primaryClubLangCode}`,
              undefined,
              primaryClubLangItem.nativeName
            ),
          }),
          'warning'
        );
      } else {
        triggerDemoToast(
          adminT(adminLanguage, 'settings.lang.toastDisabled'),
          adminT(adminLanguage, 'settings.lang.toastDisabledDesc', { name: localizedName }),
          'info'
        );
      }
    } else {
      const nextCodes = ADMIN_CATALOG_LANGUAGES.map((l) => l.code).filter(
        (c) => activeClubLangCodes.includes(c) || c === code
      );
      updateCurrentTenant({
        supportedLanguages: nextCodes,
        defaultLanguage: primaryClubLangCode,
      });
      triggerDemoToast(
        adminT(adminLanguage, 'settings.lang.toastEnabled'),
        adminT(adminLanguage, 'settings.lang.toastEnabledDesc', { name: localizedName }),
        'success'
      );
    }
  };

  const handleSetPrimaryClubLanguage = (code: AdminLanguageCode) => {
    if (!activeClubLangCodes.includes(code)) return;
    if (code === primaryClubLangCode) return;
    const item = ADMIN_CATALOG_LANGUAGES.find((l) => l.code === code);
    const localizedName = item
      ? adminT(adminLanguage, `settings.lang.name.${code}`, undefined, item.nativeName)
      : code;

    updateCurrentTenant({
      supportedLanguages: activeClubLangCodes,
      defaultLanguage: code,
    });
    triggerDemoToast(
      adminT(adminLanguage, 'settings.lang.toastPrimary'),
      adminT(adminLanguage, 'settings.lang.toastPrimaryDesc', { name: localizedName }),
      'success'
    );
  };

  const tabs: { id: typeof activeSection; label: string; subPath: string }[] = [
    { id: 'general', label: adminT(adminLanguage, 'settings.tab.general'), subPath: '/gestion/ajustes' },
    { id: 'venues', label: adminT(adminLanguage, 'settings.tab.venues'), subPath: '/gestion/ajustes/sedes' },
    { id: 'languages', label: adminT(adminLanguage, 'settings.tab.languages'), subPath: '/gestion/ajustes/idiomas' },
    { id: 'payments', label: adminT(adminLanguage, 'settings.tab.payments'), subPath: '/gestion/ajustes/pagos' },
    { id: 'promos', label: adminT(adminLanguage, 'settings.tab.promos'), subPath: '/gestion/ajustes/cupones' },
    { id: 'ai', label: adminT(adminLanguage, 'settings.tab.ai'), subPath: '/gestion/ajustes/ia' },
    { id: 'shipping', label: adminT(adminLanguage, 'settings.tab.shipping'), subPath: '/gestion/ajustes/envios' },
    { id: 'notifications', label: adminT(adminLanguage, 'settings.tab.notifications'), subPath: '/gestion/ajustes/notificaciones' },
  ];

  const localizedAppearanceOptions = [
    {
      id: 'light' as const,
      label: adminT(adminLanguage, 'common.light'),
      desc: adminT(adminLanguage, 'settings.general.themeLightDesc'),
      Icon: Sun,
    },
    {
      id: 'dark' as const,
      label: adminT(adminLanguage, 'common.dark'),
      desc: adminT(adminLanguage, 'settings.general.themeDarkDesc'),
      Icon: Moon,
    },
    {
      id: 'system' as const,
      label: adminT(adminLanguage, 'common.system'),
      desc: adminT(adminLanguage, 'settings.general.themeSystemDesc'),
      Icon: Laptop,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-28 sm:pb-20 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
      {/* =====================================================================
          1. CABECERA LIMPIA Y SELECTOR DE SEDE UNIFICADO
          ===================================================================== */}
      <AdminSectionHeader title="Configuración" showVenueChip={false} />

      {/* Pestañas píldora estilo global desplazables con activa visible */}
      <AdminHorizontalScroll
        fadeSurface="page"
        bleedOnMobile={true}
        activeKey={activeSection}
        trackClassName="flex items-center gap-2"
      >
        <div role="tablist" aria-label={adminT(adminLanguage, 'settings.ariaLabel')} className="flex items-center gap-2 shrink-0 min-w-max">
          {tabs.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setActiveSection(tab.id);
                  if (typeof window !== 'undefined') {
                    window.history.pushState(
                      {},
                      '',
                      buildClubAdminPath(tab.subPath, currentTenant.slug)
                    );
                  }
                }}
                className={`${ADMIN_CHIP_BASE} ${
                  active ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </AdminHorizontalScroll>

      {/* =====================================================================
          PESTAÑA: IDIOMAS DEL CLUB
          ===================================================================== */}
      {activeSection === 'languages' && (
        <div className="space-y-6 pb-8">
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {adminT(adminLanguage, 'settings.lang.title')}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-2xl leading-relaxed">
                {adminT(adminLanguage, 'settings.lang.subtitle')}
              </p>
              <p className="text-xs font-semibold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums pt-1">
                {adminT(adminLanguage, 'settings.lang.summary', {
                  active: formatAdminNumber(adminLanguage, activeClubLangCodes.length),
                  total: formatAdminNumber(adminLanguage, ADMIN_CATALOG_LANGUAGES.length),
                  primary: adminT(
                    adminLanguage,
                    `settings.lang.name.${primaryClubLangCode}`,
                    undefined,
                    primaryClubLangItem.nativeName
                  ),
                })}
              </p>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] border-t border-b border-slate-200/80 dark:border-[#1A314D]">
              {ADMIN_CATALOG_LANGUAGES.map((langItem) => {
                const isEnabled = activeClubLangCodes.includes(langItem.code);
                const isPrimary = primaryClubLangCode === langItem.code;
                const localizedName = adminT(
                  adminLanguage,
                  `settings.lang.name.${langItem.code}`,
                  undefined,
                  langItem.nativeName
                );

                return (
                  <div
                    key={langItem.code}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="pt-0.5 shrink-0">
                        <OfficialFlag code={langItem.code} className="w-6 h-4" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                            {langItem.nativeName}
                          </span>
                          {localizedName !== langItem.nativeName && (
                            <span className="text-xs text-[#64748B] dark:text-slate-400">
                              ({localizedName})
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400">
                            {langItem.code}
                          </span>
                          {isPrimary ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]">
                              {adminT(adminLanguage, 'settings.lang.primaryBadge')}
                            </span>
                          ) : isEnabled ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]">
                              {adminT(adminLanguage, 'settings.lang.activeBadge')}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] dark:bg-[#071220] dark:text-slate-400">
                              {adminT(adminLanguage, 'settings.lang.inactiveBadge')}
                            </span>
                          )}
                        </div>
                        {!langItem.translated && (
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                            {adminT(adminLanguage, 'settings.lang.pendingBadge')}
                          </p>
                        )}
                        {isPrimary && (
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                            {adminT(adminLanguage, 'settings.lang.primaryProtected')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 pl-9 sm:pl-0">
                      {isEnabled && !isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryClubLanguage(langItem.code)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>{adminT(adminLanguage, 'settings.lang.setPrimary')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        role="switch"
                        aria-checked={isEnabled}
                        aria-label={`${isEnabled ? adminT(adminLanguage, 'settings.lang.deactivate') : adminT(adminLanguage, 'settings.lang.activate')} ${langItem.nativeName}`}
                        disabled={isPrimary}
                        onClick={() => handleToggleClubLanguage(langItem.code)}
                        className={`w-10 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                          isPrimary ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                        } ${
                          isEnabled
                            ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                            : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        <span
                          className={`block w-4.5 h-4.5 rounded-full transition-transform ${
                            isEnabled
                              ? 'translate-x-4 bg-[#B7F229]'
                              : 'translate-x-0 bg-white dark:bg-[#64748B]'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {ADMIN_CATALOG_LANGUAGES.some((l) => !l.translated) && (
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                {adminT(adminLanguage, 'settings.lang.pendingNote')}
              </p>
            )}
          </section>
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 2: SEDES Y HERENCIA DE CONFIGURACIÓN
          ===================================================================== */}
      {activeSection === 'venues' && (
        <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] space-y-8">
          <section className="pb-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.venues.title', { count: activeVenuesList.length })}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                  {adminT(adminLanguage, 'settings.venues.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenNewVenue}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs inline-flex items-center justify-center gap-2 transition cursor-pointer shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{adminT(adminLanguage, 'settings.venues.add')}</span>
              </button>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] border-t border-b border-slate-200/80 dark:border-[#1A314D]">
              {activeVenuesList.map((v) => {
                const eff = getEffectiveVenueSettings(v.id);
                const isSelectedForConfig = configVenue?.id === v.id;
                return (
                  <div
                    key={v.id}
                    className={`py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 transition ${
                      isSelectedForConfig ? 'bg-[#F5F7F8]/80 dark:bg-[#0E2239]/55 px-3 -mx-3 rounded-2xl' : ''
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                          {localizeVenueName(v.shortName || v.name, adminLanguage)}
                        </span>
                        {v.isMain && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]">
                            {adminT(adminLanguage, 'common.primary')}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            eff.isInherited
                              ? 'bg-slate-100 dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                              : 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                          }`}
                        >
                          {eff.isInherited
                            ? adminT(adminLanguage, 'settings.venues.inherited')
                            : adminT(adminLanguage, 'settings.venues.custom')}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {v.city} · {v.address} ·{' '}
                        <span className="font-semibold tabular-nums text-[#0B1A2D] dark:text-slate-200">
                          {adminT(adminLanguage, 'settings.venues.courtsDetail', {
                            total: formatAdminNumber(adminLanguage, v.courtsCount),
                            indoor: formatAdminNumber(adminLanguage, v.indoorCourts),
                            outdoor: formatAdminNumber(adminLanguage, v.outdoorCourts),
                          })}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEditVenue(v)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{adminT(adminLanguage, 'common.edit')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedConfigVenueId(v.id)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                          isSelectedForConfig
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                            : 'border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200'
                        }`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>{adminT(adminLanguage, 'common.configure')}</span>
                      </button>

                      {!v.isMain && (
                        <button
                          type="button"
                          onClick={() => setVenueToArchive(v)}
                          className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          <span>{adminT(adminLanguage, 'common.archive')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {archivedVenuesList.length > 0 && (
              <div className="pt-3 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  {adminT(adminLanguage, 'settings.venues.archivedTitle', { count: archivedVenuesList.length })}
                </h3>
                <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                  {archivedVenuesList.map((v) => (
                    <div
                      key={v.id}
                      className="py-3 flex items-center justify-between gap-3 text-xs opacity-80"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-[#0B1A2D] dark:text-white">
                          {localizeVenueName(v.shortName || v.name, adminLanguage)}
                        </span>
                        <span className="text-[#64748B] dark:text-slate-400 ml-2">{v.city}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => restoreVenue(v.id)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{adminT(adminLanguage, 'common.restore')}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Herencia club vs sede seleccionada */}
          {configVenue && effectiveConfigVenue && (
            <section className="pt-4 pb-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                      {adminT(adminLanguage, 'settings.venues.inheritanceTitle', { name: configVenue.shortName || configVenue.name })}
                    </h3>
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                    {venueOverrideDraft.inheritClubSettings
                      ? adminT(adminLanguage, 'settings.venues.inheritanceDescOn')
                      : adminT(adminLanguage, 'settings.venues.inheritanceDescOff')}
                  </p>
                </div>

                {!venueOverrideDraft.inheritClubSettings && (
                  <button
                    type="button"
                    onClick={() => resetVenueSettingsOverride(configVenue.id)}
                    className="min-h-[40px] px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#0E2239] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'settings.venues.resetInheritance')}</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => {
                    setVenueOverrideDraft((prev) => ({ ...prev, inheritClubSettings: true }));
                    updateVenueSettingsOverride(configVenue.id, { inheritClubSettings: true });
                  }}
                  className="w-full py-3.5 text-left flex items-start justify-between gap-4 transition hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                      {adminT(adminLanguage, 'settings.venues.inherited')}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
                      {adminT(adminLanguage, 'settings.venues.inheritRuleDesc', {
                        days: currentTenant.settings?.bookingAdvanceDays ?? 14,
                        hours: currentTenant.settings?.cancellationWindowHours ?? 12,
                      })}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                      venueOverrideDraft.inheritClubSettings
                        ? 'border-[#0B1A2D] bg-[#0B1A2D] text-white dark:border-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {venueOverrideDraft.inheritClubSettings && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVenueOverrideDraft((prev) => ({ ...prev, inheritClubSettings: false }))
                  }
                  className="w-full py-3.5 text-left flex items-start justify-between gap-4 transition hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                      {adminT(adminLanguage, 'settings.venues.custom')}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
                      {adminT(adminLanguage, 'settings.venues.customRuleDesc', { name: configVenue.shortName })}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                      !venueOverrideDraft.inheritClubSettings
                        ? 'border-[#0B1A2D] bg-[#0B1A2D] text-white dark:border-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {!venueOverrideDraft.inheritClubSettings && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </button>
              </div>

              {!venueOverrideDraft.inheritClubSettings && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateVenueSettingsOverride(configVenue.id, {
                      ...venueOverrideDraft,
                      inheritClubSettings: false,
                    });
                  }}
                  className="space-y-5 pt-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-4">
                    <div>
                      <label className={LABEL_CLASS}>{tt('set.venues.advanceDays')}</label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={venueOverrideDraft.bookingAdvanceDays ?? 14}
                        onChange={(e) =>
                          setVenueOverrideDraft((prev) => ({
                            ...prev,
                            bookingAdvanceDays: parseInt(e.target.value, 10) || 14,
                          }))
                        }
                        className={`${INPUT_CLASS} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>{tt('set.venues.cancelHours')}</label>
                      <input
                        type="number"
                        min={0}
                        max={72}
                        value={venueOverrideDraft.cancellationWindowHours ?? 12}
                        onChange={(e) =>
                          setVenueOverrideDraft((prev) => ({
                            ...prev,
                            cancellationWindowHours: parseInt(e.target.value, 10) || 12,
                          }))
                        }
                        className={`${INPUT_CLASS} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>{tt('set.venues.paymentOpt')}</label>
                      <select
                        value={venueOverrideDraft.globalPaymentOption || 'both'}
                        onChange={(e) =>
                          setVenueOverrideDraft((prev) => ({
                            ...prev,
                            globalPaymentOption: e.target.value as VenueSettingsOverride['globalPaymentOption'],
                          }))
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="both">{tt('set.venues.payBoth')}</option>
                        <option value="online_only">{tt('set.venues.payOnline')}</option>
                        <option value="counter_only">{tt('set.venues.payCounter')}</option>
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>{tt('set.venues.phone')}</label>
                      <input
                        type="tel"
                        value={venueOverrideDraft.contactPhone || ''}
                        onChange={(e) =>
                          setVenueOverrideDraft((prev) => ({ ...prev, contactPhone: e.target.value }))
                        }
                        className={`${INPUT_CLASS} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>{tt('set.venues.email')}</label>
                      <input
                        type="email"
                        value={venueOverrideDraft.contactEmail || ''}
                        onChange={(e) =>
                          setVenueOverrideDraft((prev) => ({ ...prev, contactEmail: e.target.value }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col justify-end gap-2">
                      <label className="flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer">
                        <AdminCheckbox
                          size="sm"
                          checked={venueOverrideDraft.splitPaymentAllowed ?? true}
                          onChange={(e) =>
                            setVenueOverrideDraft((prev) => ({
                              ...prev,
                              splitPaymentAllowed: e.target.checked,
                            }))
                          }
                        />
                        <span>{tt('set.venues.splitPay')}</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer">
                        <AdminCheckbox
                          size="sm"
                          checked={venueOverrideDraft.playerMatchCreationAllowed ?? true}
                          onChange={(e) =>
                            setVenueOverrideDraft((prev) => ({
                              ...prev,
                              playerMatchCreationAllowed: e.target.checked,
                            }))
                          }
                        />
                        <span>{tt('set.venues.openMatches')}</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs shadow-sm transition inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{adminT(adminLanguage, 'settings.venues.saveBtn')}</span>
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 1: GENERAL (LECTURA POR DEFECTO CON EDITAR POR SECCIÓN)
          ===================================================================== */}
      {activeSection === 'general' && (
        <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D]">
          {/* Sección 1: Datos Generales y Fiscales del Club */}
          <section className="pb-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.general.identityTitle')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {adminT(adminLanguage, 'settings.general.identityDesc')}
                </p>
              </div>
              {editingGeneralSection !== 'identity' && (
                <button
                  type="button"
                  onClick={() => openGeneralEdit('identity')}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{adminT(adminLanguage, 'common.edit')}</span>
                </button>
              )}
            </div>

            {editingGeneralSection === 'identity' ? (
              <form onSubmit={handleSaveIdentitySection} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                  <div>
                    <label htmlFor="club-name" className={LABEL_CLASS}>
                      {adminT(adminLanguage, 'settings.general.clubName')}
                    </label>
                    <input
                      id="club-name"
                      type="text"
                      required
                      value={identityDraft.clubName}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({ ...prev, clubName: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="club-country" className={LABEL_CLASS}>
                      {adminT(adminLanguage, 'settings.general.country')}
                    </label>
                    <select
                      id="club-country"
                      value={identityDraft.country}
                      onChange={(e) => {
                        const nextCountry = e.target.value;
                        setIdentityDraft((prev) => ({
                          ...prev,
                          country: nextCountry,
                          defaultVat: resolveClubTaxRate(nextCountry, prev.defaultVat),
                        }));
                      }}
                      className={INPUT_CLASS}
                    >
                      {CLUB_COUNTRIES.concat(
                        identityDraft.country && !CLUB_COUNTRIES.includes(identityDraft.country)
                          ? [identityDraft.country]
                          : []
                      ).map((c) => (
                        <option key={c} value={c}>
                          {adminT(adminLanguage, `settings.country.${c}`, undefined, c)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="club-tax-id" className={LABEL_CLASS}>
                      {draftFiscal.isSpain
                        ? adminT(adminLanguage, 'settings.general.nif')
                        : draftFiscal.taxIdLabel}
                    </label>
                    <input
                      id="club-tax-id"
                      type="text"
                      value={identityDraft.taxId}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({ ...prev, taxId: e.target.value }))
                      }
                      placeholder={draftFiscal.taxIdPlaceholder}
                      className={`${INPUT_CLASS} tabular-nums uppercase`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="club-address" className={LABEL_CLASS}>
                      {adminT(adminLanguage, 'settings.general.address')}
                    </label>
                    <input
                      id="club-address"
                      type="text"
                      value={identityDraft.address}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({ ...prev, address: e.target.value }))
                      }
                      placeholder={adminT(adminLanguage, 'settings.general.addressPlaceholder')}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="club-phone" className={LABEL_CLASS}>
                      {adminT(adminLanguage, 'settings.general.phone')}
                    </label>
                    <input
                      id="club-phone"
                      type="tel"
                      value={identityDraft.contactPhone}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({ ...prev, contactPhone: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="club-email" className={LABEL_CLASS}>
                      {adminT(adminLanguage, 'settings.general.email')}
                    </label>
                    <input
                      id="club-email"
                      type="email"
                      value={identityDraft.contactEmail}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({ ...prev, contactEmail: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label htmlFor="club-currency" className={LABEL_CLASS}>
                      {adminT(adminLanguage, 'settings.general.currency')}
                    </label>
                    <select
                      id="club-currency"
                      value={identityDraft.currency}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({ ...prev, currency: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    >
                      {Object.entries(CURRENCY_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {adminT(adminLanguage, `settings.currency.${val}`, undefined, label)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="club-vat" className={LABEL_CLASS}>
                      {draftFiscal.isSpain
                        ? adminT(adminLanguage, 'settings.general.defaultVatForm')
                        : draftFiscal.taxFieldLabelForm}
                    </label>
                    <select
                      id="club-vat"
                      value={resolveClubTaxRate(identityDraft.country, identityDraft.defaultVat)}
                      onChange={(e) =>
                        setIdentityDraft((prev) => ({
                          ...prev,
                          defaultVat: Number(e.target.value),
                        }))
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    >
                      {draftFiscal.taxRates.map((rate) => (
                        <option key={rate.value} value={rate.value}>
                          {draftFiscal.isSpain
                            ? adminT(adminLanguage, `settings.general.vat${rate.value}`, {
                                rate: formatAdminPercent(adminLanguage, rate.value),
                              })
                            : `${formatAdminPercent(adminLanguage, rate.value, Number.isInteger(rate.value) ? 0 : 1)} · ${rate.label}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={cancelGeneralEdit}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#64748B] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer"
                  >
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D] text-xs">
                {[
                  { label: adminT(adminLanguage, 'settings.general.clubName'), value: clubName },
                  { label: adminT(adminLanguage, 'settings.general.country'), value: adminT(adminLanguage, `settings.country.${country || 'España'}`, undefined, country || 'España') },
                  {
                    label: activeFiscal.isSpain
                      ? adminT(adminLanguage, 'settings.general.nif')
                      : activeFiscal.taxIdLabel,
                    value: taxId || '—',
                    mono: true,
                  },
                  { label: adminT(adminLanguage, 'settings.general.address'), value: address || adminT(adminLanguage, 'common.unspecified') },
                  { label: adminT(adminLanguage, 'settings.general.phone'), value: contactPhone || adminT(adminLanguage, 'common.unspecified'), tabular: true },
                  { label: adminT(adminLanguage, 'settings.general.email'), value: contactEmail || adminT(adminLanguage, 'common.unspecified') },
                  { label: adminT(adminLanguage, 'settings.general.currency'), value: adminT(adminLanguage, `settings.currency.${currency}`, undefined, CURRENCY_LABELS[currency] || currency) },
                  {
                    label: activeFiscal.isSpain
                      ? adminT(adminLanguage, 'settings.general.defaultVat')
                      : activeFiscal.taxFieldLabel,
                    value: activeFiscal.isSpain
                      ? adminT(
                          adminLanguage,
                          `settings.general.vat${defaultVat}`,
                          { rate: formatAdminPercent(adminLanguage, defaultVat) },
                          formatAdminPercent(adminLanguage, defaultVat)
                        )
                      : (() => {
                          const found = activeFiscal.taxRates.find((r) => r.value === defaultVat);
                          const pct = formatAdminPercent(
                            adminLanguage,
                            defaultVat,
                            Number.isInteger(defaultVat) ? 0 : 1
                          );
                          return found ? `${pct} · ${found.label}` : pct;
                        })(),
                    tabular: true,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                  >
                    <dt className="text-slate-500 dark:text-slate-400 shrink-0">{row.label}</dt>
                    <dd
                      className={`font-semibold text-[#0B1A2D] dark:text-white sm:text-right break-words ${
                        row.mono ? 'tabular-nums uppercase' : row.tabular ? 'tabular-nums' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Sección 2: Modo Visual */}
          <section className="py-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.general.appearanceTitle')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {adminT(adminLanguage, 'settings.general.appearanceDesc')}
                </p>
              </div>
              {editingGeneralSection !== 'appearance' && (
                <button
                  type="button"
                  onClick={() => openGeneralEdit('appearance')}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{adminT(adminLanguage, 'common.edit')}</span>
                </button>
              )}
            </div>

            {editingGeneralSection === 'appearance' ? (
              <form onSubmit={handleSaveAppearanceSection} className="space-y-5">
                <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                  {localizedAppearanceOptions.map(({ id, label, desc, Icon }) => {
                    const selected = appearanceDraft === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAppearanceDraft(id)}
                        className="w-full py-3.5 text-left flex items-center justify-between gap-3 transition hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              selected ? 'text-[#0B1A2D] dark:text-[#B7F229]' : 'text-slate-400'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">{label}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{desc}</div>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                            selected
                              ? 'border-[#0B1A2D] bg-[#0B1A2D] text-white dark:border-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={cancelGeneralEdit}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#64748B] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer"
                  >
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              (() => {
                const activeOpt =
                  localizedAppearanceOptions.find((opt) => opt.id === theme) || localizedAppearanceOptions[0];
                const ActiveIcon = activeOpt.Icon;
                return (
                  <dl className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D] text-xs">
                    <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6">
                      <dt className="text-slate-500 dark:text-slate-400">{adminT(adminLanguage, 'settings.general.activeTheme')}</dt>
                      <dd className="font-semibold text-[#0B1A2D] dark:text-white inline-flex items-center gap-2">
                        <ActiveIcon className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                        <span>
                          {activeOpt.label} {'·'} {activeOpt.desc}
                        </span>
                      </dd>
                    </div>
                  </dl>
                );
              })()
            )}
          </section>

          {/* Sección 3: Políticas de Reserva */}
          <section className="py-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.general.policiesTitle')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {adminT(adminLanguage, 'settings.general.policiesDesc')}
                </p>
              </div>
              {editingGeneralSection !== 'policies' && (
                <button
                  type="button"
                  onClick={() => openGeneralEdit('policies')}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{adminT(adminLanguage, 'common.edit')}</span>
                </button>
              )}
            </div>

            {editingGeneralSection === 'policies' ? (
              <form onSubmit={handleSavePoliciesSection} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-5">
                  <div>
                    <label htmlFor="advance-days" className={LABEL_CLASS}>
                      {tt('set.gen.advanceDays')}
                    </label>
                    <input
                      id="advance-days"
                      type="number"
                      min={1}
                      max={90}
                      value={policiesDraft.bookingAdvanceDays}
                      onChange={(e) =>
                        setPoliciesDraft((prev) => ({
                          ...prev,
                          bookingAdvanceDays: parseInt(e.target.value, 10) || 7,
                        }))
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                    <p className={SUBTEXT_CLASS}>{tt('set.gen.advanceDaysSub')}</p>
                  </div>

                  <div>
                    <label htmlFor="cancel-hours" className={LABEL_CLASS}>
                      {tt('set.gen.cancelHours')}
                    </label>
                    <input
                      id="cancel-hours"
                      type="number"
                      min={0}
                      max={72}
                      value={policiesDraft.cancellationHours}
                      onChange={(e) =>
                        setPoliciesDraft((prev) => ({
                          ...prev,
                          cancellationHours: parseInt(e.target.value, 10) || 12,
                        }))
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                    <p className={SUBTEXT_CLASS}>{tt('set.gen.cancelHoursSub')}</p>
                  </div>

                  <div>
                    <span className={LABEL_CLASS}>{tt('set.gen.splitPayment')}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setPoliciesDraft((prev) => ({
                          ...prev,
                          splitPayment: !prev.splitPayment,
                        }))
                      }
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[15px] border text-xs font-bold transition text-left flex items-center justify-between cursor-pointer ${
                        policiesDraft.splitPayment
                          ? 'border-[#0B1A2D] dark:border-[#B7F229] bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-white'
                          : 'border-slate-200/90 dark:border-[#1A314D] text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span>
                        {policiesDraft.splitPayment
                          ? tt('set.gen.splitOn')
                          : tt('set.gen.splitOff')}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          policiesDraft.splitPayment
                            ? 'bg-[#B7F229] ring-2 ring-[#0B1A2D]/20'
                            : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      />
                    </button>
                    <p className={SUBTEXT_CLASS}>{adminT(adminLanguage, 'settings.general.splitPaymentSub')}</p>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                      {adminT(adminLanguage, 'settings.general.durations')}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {adminT(adminLanguage, 'settings.general.durationsDesc')}
                    </p>
                  </div>

                  <div className="inline-flex p-1 rounded-full bg-slate-100 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] self-start sm:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setPoliciesDraft((prev) => ({
                          ...prev,
                          allowPlayerCustomDurations: false,
                        }))
                      }
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                        !policiesDraft.allowPlayerCustomDurations
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      {adminT(adminLanguage, 'settings.general.duration90')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPoliciesDraft((prev) => ({
                          ...prev,
                          allowPlayerCustomDurations: true,
                        }))
                      }
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                        policiesDraft.allowPlayerCustomDurations
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      {adminT(adminLanguage, 'settings.general.durationAll')}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={cancelGeneralEdit}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#64748B] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer"
                  >
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D] text-xs">
                {[
                  {
                    label: adminT(adminLanguage, 'settings.general.advanceDays'),
                    value: adminT(adminLanguage, 'settings.general.daysSuffix', { n: bookingAdvanceDays }),
                    tabular: true,
                  },
                  {
                    label: adminT(adminLanguage, 'settings.general.cancelHours'),
                    value: adminT(adminLanguage, 'settings.general.hoursBefore', { n: cancellationHours }),
                    tabular: true,
                  },
                  {
                    label: adminT(adminLanguage, 'settings.general.splitPayment'),
                    value: splitPayment
                      ? adminT(adminLanguage, 'settings.general.splitPaymentOn')
                      : adminT(adminLanguage, 'settings.general.splitPaymentOff'),
                  },
                  {
                    label: adminT(adminLanguage, 'settings.general.durations'),
                    value: allowPlayerCustomDurations
                      ? adminT(adminLanguage, 'settings.general.durationAll')
                      : adminT(adminLanguage, 'settings.general.duration90'),
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                  >
                    <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                    <dd
                      className={`font-semibold text-[#0B1A2D] dark:text-white sm:text-right ${
                        row.tabular ? 'tabular-nums' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Sección 4: Horarios Semanales */}
          <section className="py-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.general.scheduleTitle')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {adminT(adminLanguage, 'settings.general.scheduleDesc')}
                </p>
              </div>
              {editingGeneralSection !== 'schedule' && (
                <button
                  type="button"
                  onClick={() => openGeneralEdit('schedule')}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{adminT(adminLanguage, 'common.edit')}</span>
                </button>
              )}
            </div>

            {editingGeneralSection === 'schedule' ? (
              <form onSubmit={handleSaveScheduleSection} className="space-y-4">
                <div className="flex justify-start sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const base = scheduleDraft[0] || { openTime: '08:00', closeTime: '23:30' };
                      setScheduleDraft((prev) =>
                        prev.map((d) => ({ ...d, openTime: base.openTime, closeTime: base.closeTime }))
                      );
                      triggerDemoToast(
                        adminT(adminLanguage, 'settings.general.copyMondayToastTitle'),
                        adminT(adminLanguage, 'settings.general.copyMondayToastDesc', {
                          from: formatAdminTime(adminLanguage, base.openTime),
                          to: formatAdminTime(adminLanguage, base.closeTime),
                        }),
                        'info'
                      );
                    }}
                    className="min-h-[38px] px-4 py-1.5 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer whitespace-nowrap"
                  >
                    {adminT(adminLanguage, 'settings.general.copyMonday')}
                  </button>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                  {scheduleDraft.map((item, idx) => (
                    <div
                      key={item.day}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center justify-between sm:justify-start gap-4 sm:w-44">
                        <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                          {adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...scheduleDraft];
                            updated[idx] = { ...updated[idx], isOpen: !updated[idx].isOpen };
                            setScheduleDraft(updated);
                          }}
                          className={`min-h-[34px] text-[11px] font-bold px-3 py-1 rounded-full border transition cursor-pointer ${
                            item.isOpen
                              ? 'border-[#0B1A2D]/20 dark:border-[#B7F229]/40 text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'border-slate-200 dark:border-[#1A314D] text-slate-400'
                          }`}
                        >
                          {item.isOpen ? adminT(adminLanguage, 'settings.general.open') : adminT(adminLanguage, 'settings.general.closed')}
                        </button>
                      </div>

                      {item.isOpen ? (
                        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400 shrink-0">{adminT(adminLanguage, 'settings.general.from')}</span>
                            <input
                              type="time"
                              aria-label={`${adminT(adminLanguage, 'settings.general.open')} ${adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}`}
                              value={item.openTime}
                              onChange={(e) => {
                                const updated = [...scheduleDraft];
                                updated[idx] = { ...updated[idx], openTime: e.target.value };
                                setScheduleDraft(updated);
                              }}
                              className="w-full sm:w-28 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-white dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] text-xs tabular-nums text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400 shrink-0">{adminT(adminLanguage, 'settings.general.to')}</span>
                            <input
                              type="time"
                              aria-label={`${adminT(adminLanguage, 'settings.general.closed')} ${adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}`}
                              value={item.closeTime}
                              onChange={(e) => {
                                const updated = [...scheduleDraft];
                                updated[idx] = { ...updated[idx], closeTime: e.target.value };
                                setScheduleDraft(updated);
                              }}
                              className="w-full sm:w-28 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-white dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] text-xs tabular-nums text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">{adminT(adminLanguage, 'settings.general.noActivity')}</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={cancelGeneralEdit}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#64748B] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer"
                  >
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D] text-xs">
                {weeklySchedule.map((item) => (
                  <div
                    key={item.day}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <dt className="text-slate-500 dark:text-slate-400 font-medium">
                      {adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}
                    </dt>
                    <dd
                      className={`tabular-nums font-semibold ${
                        item.isOpen
                          ? 'text-[#0B1A2D] dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.isOpen
                        ? `${formatAdminTime(adminLanguage, item.openTime)} – ${formatAdminTime(adminLanguage, item.closeTime)}`
                        : adminT(adminLanguage, 'settings.general.closed')}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Sección 5: Bloqueos de Pistas */}
          <section className="py-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.general.lockoutsTitle')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {adminT(adminLanguage, 'settings.general.lockoutsDesc')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsLockoutModalOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#0E2239] transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{adminT(adminLanguage, 'settings.general.newLockout')}</span>
              </button>
            </div>

            {courtBlocks.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                {adminT(adminLanguage, 'settings.general.noLockouts')}
              </p>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                {courtBlocks.map((blk) => (
                  <div
                    key={blk.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#0B1A2D] dark:text-white font-semibold">
                        <span>{localizeCourtName(blk.courtName, adminLanguage)}</span>
                        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                          {' '}·{' '}
                        </span>
                        <span className="tabular-nums text-slate-600 dark:text-slate-300">
                          {formatAdminDate(adminLanguage, blk.startDate)}
                          {blk.startDate !== blk.endDate && ` - ${formatAdminDate(adminLanguage, blk.endDate)}`} ({formatAdminTime(adminLanguage, blk.startTime)} – {formatAdminTime(adminLanguage, blk.endTime)})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {blk.reason}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveCourtBlock(blk.id)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition self-start sm:self-auto cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{adminT(adminLanguage, 'settings.general.unlock')}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Sección 6: Pasarelas Activas */}
          <section className="py-8 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {adminT(adminLanguage, 'settings.general.gatewaysTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {adminT(adminLanguage, 'settings.general.gatewaysDesc')}
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D] text-xs">
              {activeFiscal.gateways.map((gw) => ({
                name: gw.name,
                detail: gw.detailKey
                  ? adminT(adminLanguage, gw.detailKey, undefined, gw.detailFallback)
                  : gw.detailFallback,
                state: adminT(adminLanguage, gw.stateKey),
              })).map((gw) => (
                <div key={gw.name} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-bold text-[#0B1A2D] dark:text-white">{gw.name}</span>
                    <span className="text-slate-400 mx-2" aria-hidden="true">
                      {' '}·{' '}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{gw.detail}</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                    {gw.state}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 2: PAGOS Y POLÍTICAS
          ===================================================================== */}
      {activeSection === 'payments' && (
        <form onSubmit={handleSavePaymentsAndPolicies} className="divide-y divide-slate-200/80 dark:divide-[#1A314D]">
          {/* Política Global de Cobro */}
          <section className="pb-8 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('set.pay.title')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {tt('set.pay.subtitle')}
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
              {[
                {
                  id: 'both' as const,
                  title: tt('set.pay.optBothTitle'),
                  desc: tt('set.pay.optBothDesc'),
                },
                {
                  id: 'online_only' as const,
                  title: tt('set.pay.optOnlineTitle'),
                  desc: tt('set.pay.optOnlineDesc'),
                },
                {
                  id: 'counter_only' as const,
                  title: tt('set.pay.optCounterTitle'),
                  desc: tt('set.pay.optCounterDesc'),
                },
              ].map((opt) => {
                const selected = globalPaymentOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGlobalPaymentOption(opt.id)}
                    className="w-full py-3.5 text-left flex items-start justify-between gap-4 transition hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">{opt.title}</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {opt.desc}
                      </p>
                    </div>
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                        selected
                          ? 'border-[#0B1A2D] bg-[#0B1A2D] text-white dark:border-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                  {tt('set.pay.reqNonMembers')}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {tt('set.pay.reqNonMembersDesc')}
                </p>
              </div>
              <AdminCheckbox
                size="sm"
                checked={categoryPaymentRules.requireOnlineForNonMembers}
                onChange={(e) =>
                  setCategoryPaymentRules({
                    ...categoryPaymentRules,
                    requireOnlineForNonMembers: e.target.checked,
                  })
                }
              />
            </div>
          </section>

          {/* Métodos de Pago Activos */}
          <section className="py-8 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('set.pay.methodsTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {tt('set.pay.methodsSubtitle')}
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
              {[
                {
                  key: 'cash' as const,
                  title: tt('set.pay.mCash'),
                  desc: tt('set.pay.mCashDesc'),
                  checked: paymentMethods.cash,
                },
                {
                  key: 'manualPos' as const,
                  title: tt('set.pay.mManualPos'),
                  desc: tt('set.pay.mManualPosDesc'),
                  checked: paymentMethods.manualPos,
                },
                {
                  key: 'pushCharge' as const,
                  title: tt('set.pay.mPush'),
                  desc: tt('set.pay.mPushDesc'),
                  checked: paymentMethods.pushCharge,
                },
                {
                  key: 'wallet' as const,
                  title: tt('set.pay.mWallet'),
                  desc: tt('set.pay.mWalletDesc'),
                  checked: paymentMethods.wallet,
                },
                {
                  key: 'onlineGateway' as const,
                  title: tt('set.pay.mOnline'),
                  desc: tt('set.pay.mOnlineDesc'),
                  checked: paymentMethods.onlineGateway,
                },
                {
                  key: 'stripeTerminal' as const,
                  title: tt('set.pay.mTerminal'),
                  desc: tt('set.pay.mTerminalDesc'),
                  checked: paymentMethods.stripeTerminal,
                },
              ].map((m) => (
                <div key={m.key} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">{m.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePaymentMethod(m.key, !m.checked)}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer shrink-0 ${
                      m.checked
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'border-slate-200 dark:border-[#1A314D] text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {m.checked ? tt('set.pay.active') : tt('set.pay.inactive')}
                  </button>
                </div>
              ))}
            </div>

            {paymentMethods.stripeTerminal && (
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>{tt('set.pay.pairingCode')}</label>
                  <input
                    type="text"
                    value={paymentMethods.stripeTerminalReaderCode}
                    onChange={(e) =>
                      setPaymentMethods({
                        ...paymentMethods,
                        stripeTerminalReaderCode: e.target.value,
                      })
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handlePairTerminal}
                  disabled={isPairingTerminal}
                  className="min-h-[44px] px-4 py-2.5 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#0E2239] transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isPairingTerminal ? 'animate-spin' : ''}`} />
                  <span>{isPairingTerminal ? tt('set.pay.syncing') : tt('set.pay.pairReader')}</span>
                </button>
              </div>
            )}
          </section>

          {/* Políticas de Cancelación y Descuentos */}
          <section className="py-8 space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('set.pay.cancelTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {tt('set.pay.cancelSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-5">
              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.refundPolicy')}</label>
                <select
                  value={policies.cancellationRefundType}
                  onChange={(e) =>
                    setPolicies({ ...policies, cancellationRefundType: e.target.value as any })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="full">{tt('set.pay.refundFull')}</option>
                  <option value="partial">{tt('set.pay.refundPartial')}</option>
                  <option value="no_refund">{tt('set.pay.refundNone')}</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.minAdvance')}</label>
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={policies.cancellationWindowHours}
                  onChange={(e) =>
                    setPolicies({
                      ...policies,
                      cancellationWindowHours: parseInt(e.target.value, 10) || 12,
                    })
                  }
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.penalty')}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={policies.cancellationPenaltyPercent}
                  onChange={(e) =>
                    setPolicies({
                      ...policies,
                      cancellationPenaltyPercent: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.discCourts')}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={discountRules.memberCourtDiscountPercent}
                  onChange={(e) =>
                    setDiscountRules({
                      ...discountRules,
                      memberCourtDiscountPercent: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.discMatches')}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={discountRules.memberMatchDiscountPercent}
                  onChange={(e) =>
                    setDiscountRules({
                      ...discountRules,
                      memberMatchDiscountPercent: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.discShop')}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={policies.memberShopDiscountPercent}
                  onChange={(e) =>
                    setPolicies({
                      ...policies,
                      memberShopDiscountPercent: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>
          </section>

          <div className="pt-6 pb-2 mb-8 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{adminT(adminLanguage, 'common.saveChanges')}</span>
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          PESTAÑA 3: CUPONES Y BONOS
          ===================================================================== */}
      {activeSection === 'promos' && (
        <div className="space-y-8 pb-4 mb-8">
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.promos.couponsTitle')}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                  {tt('set.promos.couponsDesc')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCouponModal(true)}
                className="min-h-[42px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-1.5 self-start sm:self-auto shadow-2xs transition cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{adminT(adminLanguage, 'settings.promos.newCoupon')}</span>
              </button>
            </div>

            {coupons.length === 0 ? (
              <p className="py-6 border-t border-b border-slate-200/70 dark:border-[#1A314D] text-center text-xs text-[#64748B] dark:text-slate-400">
                {tt('set.promos.couponsEmpty')}
              </p>
            ) : (
              <>
                {/* Vista móvil en filas limpias con divisiones de línea */}
                <div className="md:hidden divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                  {coupons.map((cp) => {
                    const scopeLabel =
                      cp.scope === 'global'
                        ? tt('set.promos.scopeGlobal')
                        : cp.scope === 'courts'
                        ? tt('set.promos.scopeCourts')
                        : tt('set.promos.scopeShop');
                    return (
                      <div key={cp.id} className="py-4 space-y-3 text-xs">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-sm font-extrabold text-[#0B1A2D] dark:text-white tracking-tight">
                                {cp.code}
                              </span>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  cp.active
                                    ? 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55'
                                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                                }`}
                              >
                                {cp.active ? tt('set.promos.active') : tt('set.promos.paused')}
                              </span>
                            </div>
                            <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                              {tt('set.promos.scopeLabel')} <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{scopeLabel}</span>
                            </div>
                          </div>
                          <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                            {cp.discountType === 'percent'
                              ? `-${formatAdminPercent(adminLanguage, cp.discountValue)}`
                              : `-${formatAdminCurrency(adminLanguage, cp.discountValue, currency)}`}
                          </span>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(cp.id)}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                              cp.active
                                ? 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45]'
                                : 'bg-[#B7F229] border-[#B7F229] text-[#0B1A2D] hover:brightness-95'
                            }`}
                          >
                            {cp.active ? tt('set.promos.pause') : tt('set.promos.activate')}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPromoToDelete({ type: 'coupon', id: cp.id, label: cp.code })
                            }
                            aria-label={tt('set.promos.deleteCouponAria', { code: cp.code })}
                            title={tt('set.promos.deleteCoupon')}
                            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:border-[#64748B]/40 hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Vista tablet/escritorio en tabla limpia con divisiones de línea */}
                <div className="hidden md:block border-t border-b border-slate-200/70 dark:border-[#1A314D] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/70 dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        <th className="py-3 pr-4">{tt('set.promos.tblCode')}</th>
                        <th className="py-3 px-4">{tt('set.promos.tblDiscount')}</th>
                        <th className="py-3 px-4">{tt('set.promos.tblScope')}</th>
                        <th className="py-3 px-4">{tt('set.promos.tblStatus')}</th>
                        <th className="py-3 pl-4 text-right">{tt('set.promos.tblActions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-[#1A314D]">
                      {coupons.map((cp) => {
                        const scopeLabel =
                          cp.scope === 'global'
                            ? tt('set.promos.scopeGlobal')
                            : cp.scope === 'courts'
                            ? tt('set.promos.scopeCourts')
                            : tt('set.promos.scopeShop');
                        return (
                          <tr key={cp.id} className="hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 transition-colors">
                            <td className="py-3.5 pr-4 font-mono text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                              {cp.code}
                            </td>
                            <td className="py-3.5 px-4 font-extrabold tabular-nums text-sm text-[#0B1A2D] dark:text-[#B7F229]">
                              {cp.discountType === 'percent'
                                ? `-${formatAdminPercent(adminLanguage, cp.discountValue)}`
                                : `-${formatAdminCurrency(adminLanguage, cp.discountValue, currency)}`}
                            </td>
                            <td className="py-3.5 px-4 text-[#64748B] dark:text-slate-300 font-semibold">
                              {scopeLabel}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  cp.active
                                    ? 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55'
                                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                                }`}
                              >
                                {cp.active ? tt('set.promos.active') : tt('set.promos.paused')}
                              </span>
                            </td>
                            <td className="py-3.5 pl-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleCoupon(cp.id)}
                                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                                    cp.active
                                      ? 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45]'
                                      : 'bg-[#B7F229] border-[#B7F229] text-[#0B1A2D] hover:brightness-95'
                                  }`}
                                >
                                  {cp.active ? tt('set.promos.pause') : tt('set.promos.activate')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPromoToDelete({ type: 'coupon', id: cp.id, label: cp.code })
                                  }
                                  aria-label={tt('set.promos.deleteCouponAria', { code: cp.code })}
                                  title={tt('set.promos.deleteCoupon')}
                                  className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:border-[#64748B]/40 hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <section className="pt-6 border-t border-slate-200/80 dark:border-[#1A314D] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  {adminT(adminLanguage, 'settings.promos.vouchersTitle')}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                  {tt('set.promos.vouchersDesc')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddVoucherModal(true)}
                className="min-h-[42px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs font-extrabold inline-flex items-center gap-1.5 self-start sm:self-auto shadow-2xs transition cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{adminT(adminLanguage, 'settings.promos.newVoucher')}</span>
              </button>
            </div>

            {vouchers.length === 0 ? (
              <p className="py-6 border-t border-b border-slate-200/70 dark:border-[#1A314D] text-center text-xs text-[#64748B] dark:text-slate-400">
                {tt('set.promos.vouchersEmpty')}
              </p>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                {vouchers.map((v) => {
                  const isActive = v.active !== false;
                  return (
                    <div
                      key={v.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-[#0B1A2D] dark:text-white break-words">
                            {v.title}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isActive
                                ? 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55'
                                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            {isActive ? tt('set.promos.active') : tt('set.promos.paused')}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                          {tt('set.promos.voucherMeta', { count: v.classesCount, days: v.validityDays })}
                          <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                            {tt('set.promos.perClass', {
                              amount: formatAdminCurrency(adminLanguage, v.price / Math.max(1, v.classesCount), currency),
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0">
                        <span className="text-base font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                          {formatAdminCurrency(adminLanguage, v.price, currency)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleVoucher(v.id)}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                              isActive
                                ? 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45]'
                                : 'bg-[#B7F229] border-[#B7F229] text-[#0B1A2D] hover:brightness-95'
                            }`}
                          >
                            {isActive ? tt('set.promos.pause') : tt('set.promos.activate')}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPromoToDelete({ type: 'voucher', id: v.id, label: v.title })
                            }
                            aria-label={tt('set.promos.deleteVoucherAria', { title: v.title })}
                            title={tt('set.promos.deleteVoucher')}
                            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:border-[#64748B]/40 hover:bg-slate-100 dark:hover:bg-[#132A45] inline-flex items-center justify-center transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 4: IA MULTICANAL
          ===================================================================== */}
      {activeSection === 'ai' && (
        <form onSubmit={handleSaveAIConfig} className="divide-y divide-slate-200/80 dark:divide-[#1A314D]">
          <section className="pb-8 space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('set.ai.title')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {tt('set.ai.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-5">
              <div>
                <label className={LABEL_CLASS}>{tt('set.ai.provider')}</label>
                <select
                  value={aiProvider}
                  onChange={(e) => {
                    const p = e.target.value as typeof aiProvider;
                    setAiProvider(p);
                    if (p === 'gemini') setAiModel('gemini-2.5-flash');
                    else if (p === 'openai') setAiModel('gpt-4o');
                    else setAiModel('claude-3-5-sonnet');
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI</option>
                  <option value="claude">Anthropic Claude</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.ai.model')}</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className={`${INPUT_CLASS} font-mono`}
                >
                  {aiProvider === 'gemini' && (
                    <>
                      <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                      <option value="gemini-2.5-pro">gemini-2.5-pro</option>
                    </>
                  )}
                  {aiProvider === 'openai' && (
                    <>
                      <option value="gpt-4o">gpt-4o</option>
                      <option value="gpt-4o-mini">gpt-4o-mini</option>
                    </>
                  )}
                  {aiProvider === 'claude' && (
                    <>
                      <option value="claude-3-5-sonnet">claude-3-5-sonnet</option>
                      <option value="claude-3-haiku">claude-3-haiku</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.ai.apiKey')}</label>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    className={`${INPUT_CLASS} font-mono pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                    aria-label={tt('set.ai.toggleKeyAria')}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="py-8 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('set.ai.channelsTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {tt('set.ai.channelsSubtitle')}
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
              {[
                { label: tt('set.ai.chWeb'), active: channelWeb, toggle: () => setChannelWeb(!channelWeb) },
                { label: 'WhatsApp', active: channelWhatsApp, toggle: () => setChannelWhatsApp(!channelWhatsApp) },
                { label: 'Instagram', active: channelInstagram, toggle: () => setChannelInstagram(!channelInstagram) },
                { label: 'Facebook', active: channelFacebook, toggle: () => setChannelFacebook(!channelFacebook) },
              ].map((ch) => (
                <button
                  key={ch.label}
                  type="button"
                  onClick={ch.toggle}
                  className="w-full py-3.5 text-left flex items-center justify-between gap-4 transition hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 cursor-pointer"
                >
                  <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">{ch.label}</span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold shrink-0 ${
                      ch.active
                        ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {ch.active && <Check className="w-3.5 h-3.5" />}
                    <span>{ch.active ? tt('set.promos.active') : tt('set.promos.paused')}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 pt-2">
              <div>
                <label className={LABEL_CLASS}>{tt('set.ai.tone')}</label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value as typeof aiTone)}
                  className={INPUT_CLASS}
                >
                  <option value="profesional">{tt('set.ai.tonePro')}</option>
                  <option value="cercano">{tt('set.ai.toneFriendly')}</option>
                  <option value="deportivo">{tt('set.ai.toneSporty')}</option>
                  <option value="formal">{tt('set.ai.toneFormal')}</option>
                </select>
              </div>

              <div>
                <span className={LABEL_CLASS}>{tt('set.ai.autoLang')}</span>
                <button
                  type="button"
                  onClick={() => setAiMultiLanguage(!aiMultiLanguage)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-[15px] border text-xs font-bold text-left transition cursor-pointer ${
                    aiMultiLanguage
                      ? 'border-[#0B1A2D] dark:border-[#B7F229] text-[#0B1A2D] dark:text-white'
                      : 'border-slate-200/90 dark:border-[#1A314D] text-slate-500'
                  }`}
                >
                  {aiMultiLanguage ? tt('set.ai.autoLangOn') : tt('set.ai.autoLangOff')}
                </button>
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>{tt('set.ai.welcomeLabel')}</label>
                <input
                  type="text"
                  value={aiWelcomeMessage}
                  onChange={(e) => setAiWelcomeMessage(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>{tt('set.ai.promptLabel')}</label>
                <textarea
                  rows={3}
                  value={aiSystemPrompt}
                  onChange={(e) => setAiSystemPrompt(e.target.value)}
                  className={`${INPUT_CLASS} leading-relaxed`}
                />
              </div>
            </div>
          </section>

          <section className="py-8 space-y-4">
            <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('set.ai.testTitle')}
            </h2>
            <div className="space-y-2.5 max-h-44 overflow-y-auto py-2">
              {testResponses.map((r, i) => (
                <div
                  key={i}
                  className={`px-3.5 py-2.5 rounded-[18px] text-xs max-w-[85%] ${
                    r.sender === 'user'
                      ? 'ml-auto bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] font-medium'
                      : 'bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                  }`}
                >
                  {r.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleTestSend();
                  }
                }}
                placeholder={tt('set.ai.testPh')}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={handleTestSend}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-200/90 dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#0E2239] transition flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{tt('set.ai.send')}</span>
              </button>
            </div>
          </section>

          <div className="pt-6 pb-2 mb-8 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{adminT(adminLanguage, 'common.saveChanges')}</span>
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          PESTAÑA 5: ENVÍOS Y LOGÍSTICA
          ===================================================================== */}
      {activeSection === 'shipping' && (
        <form onSubmit={handleSaveShippingConfig} className="divide-y divide-slate-200/80 dark:divide-[#1A314D]">
          <section className="pb-8 space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('set.ship.title')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {tt('set.ship.subtitle')}
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
              {[
                { id: 'flat_rate' as const, title: tt('set.ship.flatTitle'), desc: tt('set.ship.flatDesc') },
                { id: 'custom' as const, title: tt('set.ship.customTitle'), desc: tt('set.ship.customDesc') },
                { id: 'api' as const, title: tt('set.ship.apiTitle'), desc: tt('set.ship.apiDesc') },
              ].map((m) => {
                const selected = shippingConfig.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setShippingConfig({ ...shippingConfig, mode: m.id })}
                    className="w-full py-3.5 text-left flex items-start justify-between gap-4 transition hover:bg-slate-50/70 dark:hover:bg-[#0E2239]/40 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">{m.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</div>
                    </div>
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                        selected
                          ? 'border-[#0B1A2D] bg-[#0B1A2D] text-white dark:border-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {shippingConfig.mode === 'flat_rate' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                <div>
                  <label className={LABEL_CLASS}>{tt('set.ship.flatPrice')}</label>
                  <input
                    type="number"
                    step="0.10"
                    min={0}
                    value={shippingConfig.flatRatePrice}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        flatRatePrice: parseFloat(e.target.value) || 0,
                      })
                    }
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{tt('set.ship.freeFrom')}</label>
                  <input
                    type="number"
                    step="1"
                    min={0}
                    value={shippingConfig.freeShippingThreshold}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        freeShippingThreshold: parseFloat(e.target.value) || 0,
                      })
                    }
                    className={`${INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
            )}

            {shippingConfig.mode === 'custom' && (
              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-b border-slate-200/70 dark:border-[#1A314D]">
                {shippingConfig.rates.map((rate, idx) => (
                  <div key={rate.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="font-bold text-[#0B1A2D] dark:text-white">
                        {tt(`set.ship.zone${idx + 1}`)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {idx === 3 ? tt('set.ship.days4') : rate.estimatedDays}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        step="0.10"
                        min={0}
                        value={rate.price}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          const updated = shippingConfig.rates.map((r, i) =>
                            i === idx ? { ...r, price: val } : r
                          );
                          setShippingConfig({ ...shippingConfig, rates: updated });
                        }}
                        className="w-24 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-white dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] text-right tabular-nums text-xs text-[#0B1A2D] dark:text-white"
                      />
                      <span className="text-slate-400 font-bold">€</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {shippingConfig.mode === 'api' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                <div>
                  <label className={LABEL_CLASS}>{tt('set.ship.carrier')}</label>
                  <select
                    value={shippingConfig.apiIntegration.carrier}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        apiIntegration: {
                          ...shippingConfig.apiIntegration,
                          carrier: e.target.value as any,
                        },
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="correos_express">Correos Express</option>
                    <option value="seur">SEUR</option>
                    <option value="gls">GLS</option>
                    <option value="dhl">DHL</option>
                    <option value="mrw">MRW</option>
                    <option value="sendcloud">Sendcloud</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>{tt('set.ship.account')}</label>
                  <input
                    type="text"
                    value={shippingConfig.apiIntegration.accountNumber}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        apiIntegration: {
                          ...shippingConfig.apiIntegration,
                          accountNumber: e.target.value,
                        },
                      })
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>{tt('set.ship.pickup')}</label>
                  <input
                    type="text"
                    value={shippingConfig.apiIntegration.pickupAddress}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        apiIntegration: {
                          ...shippingConfig.apiIntegration,
                          pickupAddress: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}
          </section>

          <div className="pt-6 pb-2 mb-8 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:hover:brightness-95 font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{adminT(adminLanguage, 'common.saveChanges')}</span>
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          PESTAÑA 6: NOTIFICACIONES
          ===================================================================== */}
      {activeSection === 'notifications' && (
        <div className="mb-8">
          <AdminNotificationSettings />
        </div>
      )}

      {/* =====================================================================
          SHEET: BLOQUEO DE PISTAS
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isLockoutModalOpen}
        onClose={() => setIsLockoutModalOpen(false)}
        title={tt('set.lock.title')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsLockoutModalOpen(false)}
              className="min-h-[46px] px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 font-bold text-xs cursor-pointer"
            >
              {tt('common.cancel')}
            </button>
            <button
              type="submit"
              form="settings-lockout-form"
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs cursor-pointer"
            >
              {tt('set.lock.confirm')}
            </button>
          </div>
        }
      >
        <form id="settings-lockout-form" onSubmit={handleCreateCourtBlock} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>{tt('set.lock.courtsLabel')}</label>
            <select
              value={newBlockForm.courtName}
              onChange={(e) => setNewBlockForm({ ...newBlockForm, courtName: e.target.value })}
              className={INPUT_CLASS}
            >
              <option value="Todas las Pistas">{tt('set.lock.allCourts')}</option>
              {courts
                .filter((c) => !c.tenantId || c.tenantId === currentTenant.id)
                .map((c) => (
                  <option key={c.id} value={c.name}>
                    {localizeCourtName(c.name, adminLanguage)} ({c.courtType})
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.lock.startDate')}</label>
              <input
                type="date"
                required
                value={newBlockForm.startDate}
                onChange={(e) => setNewBlockForm({ ...newBlockForm, startDate: e.target.value })}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.lock.endDate')}</label>
              <input
                type="date"
                required
                value={newBlockForm.endDate}
                onChange={(e) => setNewBlockForm({ ...newBlockForm, endDate: e.target.value })}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.lock.startTime')}</label>
              <input
                type="time"
                required
                value={newBlockForm.startTime}
                onChange={(e) => setNewBlockForm({ ...newBlockForm, startTime: e.target.value })}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.lock.endTime')}</label>
              <input
                type="time"
                required
                value={newBlockForm.endTime}
                onChange={(e) => setNewBlockForm({ ...newBlockForm, endTime: e.target.value })}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>{tt('set.lock.reason')}</label>
            <input
              type="text"
              required
              value={newBlockForm.reason}
              onChange={(e) => setNewBlockForm({ ...newBlockForm, reason: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: NUEVO CUPÓN
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={showAddCouponModal}
        onClose={() => setShowAddCouponModal(false)}
        title={tt('set.promos.couponModalTitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddCouponModal(false)}
              className="min-h-[46px] px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 font-bold text-xs cursor-pointer"
            >
              {tt('common.cancel')}
            </button>
            <button
              type="submit"
              form="settings-coupon-form"
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs cursor-pointer"
            >
              {tt('set.promos.createCoupon')}
            </button>
          </div>
        }
      >
        <form id="settings-coupon-form" onSubmit={handleCreateCoupon} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>{tt('set.promos.codeLabel')}</label>
            <input
              type="text"
              required
              value={newCouponForm.code}
              onChange={(e) =>
                setNewCouponForm({ ...newCouponForm, code: e.target.value.toUpperCase() })
              }
              placeholder="BIENVENIDA15"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.promos.typeLabel')}</label>
              <select
                value={newCouponForm.discountType}
                onChange={(e) =>
                  setNewCouponForm({ ...newCouponForm, discountType: e.target.value as any })
                }
                className={INPUT_CLASS}
              >
                <option value="percent">{tt('set.promos.typePercent')}</option>
                <option value="fixed">{tt('set.promos.typeFixed')}</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.promos.valueLabel')}</label>
              <input
                type="number"
                min={1}
                value={newCouponForm.discountValue}
                onChange={(e) =>
                  setNewCouponForm({
                    ...newCouponForm,
                    discountValue: parseFloat(e.target.value) || 0,
                  })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>{tt('set.promos.tblScope')}</label>
            <select
              value={newCouponForm.scope}
              onChange={(e) =>
                setNewCouponForm({ ...newCouponForm, scope: e.target.value as any })
              }
              className={INPUT_CLASS}
            >
              <option value="global">{tt('set.promos.scopeGlobal')}</option>
              <option value="courts">{tt('set.promos.scopeCourts')}</option>
              <option value="shop">{tt('set.promos.scopeShop')}</option>
            </select>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: NUEVO BONO DE CLASES
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={showAddVoucherModal}
        onClose={() => setShowAddVoucherModal(false)}
        title={tt('set.promos.voucherModalTitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddVoucherModal(false)}
              className="min-h-[46px] px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 font-bold text-xs cursor-pointer"
            >
              {tt('common.cancel')}
            </button>
            <button
              type="submit"
              form="settings-voucher-form"
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs cursor-pointer"
            >
              {tt('set.promos.createVoucher')}
            </button>
          </div>
        }
      >
        <form id="settings-voucher-form" onSubmit={handleCreateVoucher} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>{tt('set.promos.voucherTitleLabel')}</label>
            <input
              type="text"
              required
              value={newVoucherForm.title}
              onChange={(e) => setNewVoucherForm({ ...newVoucherForm, title: e.target.value })}
              placeholder={tt('set.promos.voucherTitlePh')}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.promos.classesLabel')}</label>
              <input
                type="number"
                min={1}
                max={50}
                value={newVoucherForm.classesCount}
                onChange={(e) =>
                  setNewVoucherForm({
                    ...newVoucherForm,
                    classesCount: parseInt(e.target.value, 10) || 5,
                  })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.promos.priceLabel')}</label>
              <input
                type="number"
                min={1}
                value={newVoucherForm.price}
                onChange={(e) =>
                  setNewVoucherForm({
                    ...newVoucherForm,
                    price: parseFloat(e.target.value) || 0,
                  })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.promos.validityLabel')}</label>
              <input
                type="number"
                min={1}
                value={newVoucherForm.validityDays}
                onChange={(e) =>
                  setNewVoucherForm({
                    ...newVoucherForm,
                    validityDays: parseInt(e.target.value, 10) || 60,
                  })
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* =====================================================================
          SHEET: AÑADIR / EDITAR SEDE
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isVenueFormOpen}
        onClose={() => {
          setIsVenueFormOpen(false);
          setEditingVenueId(null);
        }}
        title={editingVenueId ? tt('set.venues.editTitle') : tt('set.venues.newTitle')}
        subtitle={tt('set.venues.sheetSub')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsVenueFormOpen(false);
                setEditingVenueId(null);
              }}
              className="min-h-[46px] px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 font-bold text-xs cursor-pointer"
            >
              {tt('common.cancel')}
            </button>
            <button
              type="submit"
              form="settings-venue-form"
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs cursor-pointer"
            >
              {editingVenueId ? tt('set.venues.saveChanges') : tt('set.venues.createBtn')}
            </button>
          </div>
        }
      >
        <form id="settings-venue-form" onSubmit={handleSaveVenueForm} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>{tt('set.venues.nameLabel')}</label>
            <input
              type="text"
              required
              placeholder={tt('set.venues.namePh')}
              value={venueForm.name}
              onChange={(e) => setVenueForm((prev) => ({ ...prev, name: e.target.value }))}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.venues.shortNameLabel')}</label>
              <input
                type="text"
                placeholder={tt('set.venues.shortNamePh')}
                value={venueForm.shortName}
                onChange={(e) => setVenueForm((prev) => ({ ...prev, shortName: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.venues.cityLabel')}</label>
              <input
                type="text"
                placeholder="Ferrol"
                value={venueForm.city}
                onChange={(e) => setVenueForm((prev) => ({ ...prev, city: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>{tt('set.venues.addressLabel')}</label>
            <input
              type="text"
              placeholder="Avda. de Esteiro 44"
              value={venueForm.address}
              onChange={(e) => setVenueForm((prev) => ({ ...prev, address: e.target.value }))}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.venues.phoneLabel')}</label>
              <input
                type="tel"
                value={venueForm.phone}
                onChange={(e) => setVenueForm((prev) => ({ ...prev, phone: e.target.value }))}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.venues.emailLabel')}</label>
              <input
                type="email"
                value={venueForm.email}
                onChange={(e) => setVenueForm((prev) => ({ ...prev, email: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>{tt('set.venues.indoorLabel')}</label>
              <input
                type="number"
                min={0}
                value={venueForm.indoorCourts}
                onChange={(e) =>
                  setVenueForm((prev) => ({
                    ...prev,
                    indoorCourts: parseInt(e.target.value, 10) || 0,
                  }))
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>{tt('set.venues.outdoorLabel')}</label>
              <input
                type="number"
                min={0}
                value={venueForm.outdoorCourts}
                onChange={(e) =>
                  setVenueForm((prev) => ({
                    ...prev,
                    outdoorCourts: parseInt(e.target.value, 10) || 0,
                  }))
                }
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      <AdminConfirmModal
        isOpen={Boolean(venueToArchive)}
        onClose={() => setVenueToArchive(null)}
        onConfirm={() => {
          if (venueToArchive) {
            archiveVenue(venueToArchive.id);
            setVenueToArchive(null);
          }
        }}
        title={tt('set.venues.archiveTitle')}
        description={
          venueToArchive
            ? tt('set.venues.archiveDesc', { name: localizeVenueName(venueToArchive.shortName || venueToArchive.name, adminLanguage) })
            : ''
        }
        confirmLabel={tt('set.venues.archiveConfirm')}
        tone="danger"
      />

      <AdminConfirmModal
        isOpen={Boolean(promoToDelete)}
        onClose={() => setPromoToDelete(null)}
        onConfirm={handleConfirmDeletePromo}
        title={promoToDelete?.type === 'coupon' ? tt('set.promos.deleteCoupon') : tt('set.promos.deleteVoucher')}
        description={
          promoToDelete
            ? tt('set.promos.confirmDeleteDesc', {
                target:
                  promoToDelete.type === 'coupon'
                    ? tt('set.promos.targetCoupon', { label: promoToDelete.label })
                    : tt('set.promos.targetVoucher', { label: promoToDelete.label }),
              })
            : ''
        }
        confirmLabel={tt('set.promos.deleteBtn')}
        tone="danger"
      />
    </div>
  );
};

export default AdminSettings;
