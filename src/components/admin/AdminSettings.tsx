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
  Copy,
  CreditCard,
  Clock,
  Lock,
  Sparkles,
  Truck,
  Palette,
  ShieldCheck,
  Globe,
  MapPin,
  Ticket,
  GraduationCap,
  Bot,
  MessageCircle,
  Zap,
  CalendarDays,
} from 'lucide-react';
import { AdminNotificationSettings } from './AdminNotificationSettings';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  SETTINGS_BTN_DANGER,
  SETTINGS_BTN_PRIMARY,
  SETTINGS_BTN_SECONDARY,
  SETTINGS_CARD_CLASS,
  SETTINGS_ICON_BTN_DANGER,
  SettingsCardHeader,
  SettingsIconBox,
  SettingsRadioCard,
  SettingsRow,
  SettingsSaveBar,
  SettingsStatusBadge,
  SettingsSwitch,
  SettingsUnitInput,
} from './SettingsUI';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  AdminCheckbox,
  AdminConfirmModal,
  AdminFormSection,
  AdminFormSheet,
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
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [newCouponForm, setNewCouponForm] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'fixed',
    discountValue: 10,
    scope: 'global' as 'global' | 'shop' | 'courts',
    expiresAt: '',
  });

  const [vouchers, setVouchers] = useState<ClassVoucher[]>(
    currentTenant.settings?.classVouchers || [
      { id: 'v-1', title: 'Bono 4 Clases Individuales', classesCount: 4, price: 90, validityDays: 60, active: true },
      { id: 'v-2', title: 'Bono 8 Clases Grupo Reducido', classesCount: 8, price: 150, validityDays: 90, active: true },
      { id: 'v-3', title: 'Bono 10 Clases Intensivo WPT', classesCount: 10, price: 195, validityDays: 120, active: true },
    ]
  );
  const [showAddVoucherModal, setShowAddVoucherModal] = useState(false);
  const [editingVoucherId, setEditingVoucherId] = useState<string | null>(null);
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

  // Dirty-state baselines for Save bars
  const paymentsSnapshot = JSON.stringify({
    paymentMethods,
    policies,
    globalPaymentOption,
    categoryPaymentRules,
    discountRules,
  });
  const [savedPaymentsSnapshot, setSavedPaymentsSnapshot] = useState(paymentsSnapshot);
  const [savedPaymentsData, setSavedPaymentsData] = useState({
    paymentMethods,
    policies,
    globalPaymentOption,
    categoryPaymentRules,
    discountRules,
  });
  const isPaymentsDirty = paymentsSnapshot !== savedPaymentsSnapshot;

  const aiSnapshot = JSON.stringify({
    aiProvider,
    aiApiKey,
    aiModel,
    channelWeb,
    channelWhatsApp,
    channelInstagram,
    channelFacebook,
    aiTone,
    aiWelcomeMessage,
    aiSystemPrompt,
    aiMultiLanguage,
  });
  const [savedAiSnapshot, setSavedAiSnapshot] = useState(aiSnapshot);
  const [savedAiData, setSavedAiData] = useState({
    aiProvider,
    aiApiKey,
    aiModel,
    channelWeb,
    channelWhatsApp,
    channelInstagram,
    channelFacebook,
    aiTone,
    aiWelcomeMessage,
    aiSystemPrompt,
    aiMultiLanguage,
  });
  const isAiDirty = aiSnapshot !== savedAiSnapshot;

  const shippingSnapshot = JSON.stringify(shippingConfig);
  const [savedShippingSnapshot, setSavedShippingSnapshot] = useState(shippingSnapshot);
  const [savedShippingData, setSavedShippingData] = useState(shippingConfig);
  const isShippingDirty = shippingSnapshot !== savedShippingSnapshot;

  const venueOverrideBaseline = configVenue && effectiveConfigVenue
    ? JSON.stringify({
        inheritClubSettings: effectiveConfigVenue.isInherited,
        bookingAdvanceDays: effectiveConfigVenue.bookingAdvanceDays,
        cancellationWindowHours: effectiveConfigVenue.cancellationWindowHours,
        splitPaymentAllowed: effectiveConfigVenue.splitPaymentAllowed,
        playerMatchCreationAllowed: effectiveConfigVenue.playerMatchCreationAllowed,
        globalPaymentOption: effectiveConfigVenue.globalPaymentOption,
        contactPhone: effectiveConfigVenue.contactPhone,
        contactEmail: effectiveConfigVenue.contactEmail,
      })
    : '';
  const isVenueOverrideDirty = JSON.stringify(venueOverrideDraft) !== venueOverrideBaseline;

  const isIdentityDirty =
    JSON.stringify(identityDraft) !==
    JSON.stringify({
      clubName,
      country,
      taxId,
      address,
      contactPhone,
      contactEmail,
      currency,
      defaultVat,
    });
  const isAppearanceDirty = appearanceDraft !== theme;
  const isPoliciesDirty =
    JSON.stringify(policiesDraft) !==
    JSON.stringify({
      bookingAdvanceDays,
      cancellationHours,
      splitPayment,
      allowPlayerCustomDurations,
    });
  const isScheduleDirty = JSON.stringify(scheduleDraft) !== JSON.stringify(weeklySchedule);

  const handleDiscardPayments = () => {
    setPaymentMethods(savedPaymentsData.paymentMethods);
    setPolicies(savedPaymentsData.policies);
    setGlobalPaymentOption(savedPaymentsData.globalPaymentOption);
    setCategoryPaymentRules(savedPaymentsData.categoryPaymentRules);
    setDiscountRules(savedPaymentsData.discountRules);
  };

  const handleDiscardAi = () => {
    setAiProvider(savedAiData.aiProvider);
    setAiApiKey(savedAiData.aiApiKey);
    setAiModel(savedAiData.aiModel);
    setChannelWeb(savedAiData.channelWeb);
    setChannelWhatsApp(savedAiData.channelWhatsApp);
    setChannelInstagram(savedAiData.channelInstagram);
    setChannelFacebook(savedAiData.channelFacebook);
    setAiTone(savedAiData.aiTone);
    setAiWelcomeMessage(savedAiData.aiWelcomeMessage);
    setAiSystemPrompt(savedAiData.aiSystemPrompt);
    setAiMultiLanguage(savedAiData.aiMultiLanguage);
  };

  const handleDiscardShipping = () => {
    setShippingConfig(savedShippingData);
  };

  const handleDiscardVenueOverride = () => {
    if (!effectiveConfigVenue) return;
    setVenueOverrideDraft({
      inheritClubSettings: effectiveConfigVenue.isInherited,
      bookingAdvanceDays: effectiveConfigVenue.bookingAdvanceDays,
      cancellationWindowHours: effectiveConfigVenue.cancellationWindowHours,
      splitPaymentAllowed: effectiveConfigVenue.splitPaymentAllowed,
      playerMatchCreationAllowed: effectiveConfigVenue.playerMatchCreationAllowed,
      globalPaymentOption: effectiveConfigVenue.globalPaymentOption,
      contactPhone: effectiveConfigVenue.contactPhone,
      contactEmail: effectiveConfigVenue.contactEmail,
    });
  };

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
    const nextData = {
      paymentMethods,
      policies,
      globalPaymentOption,
      categoryPaymentRules,
      discountRules,
    };
    setSavedPaymentsData(nextData);
    setSavedPaymentsSnapshot(JSON.stringify(nextData));
    triggerDemoToast(
      tt('set.pay.toastSavedTitle'),
      tt('set.pay.toastSavedDesc'),
      'success'
    );
  };

  const handleOpenNewCoupon = () => {
    setEditingCouponId(null);
    setNewCouponForm({
      code: '',
      discountType: 'percent',
      discountValue: 10,
      scope: 'global',
      expiresAt: '',
    });
    setShowAddCouponModal(true);
  };

  const handleOpenEditCoupon = (cp: DiscountCoupon) => {
    setEditingCouponId(cp.id);
    setNewCouponForm({
      code: cp.code,
      discountType: cp.discountType,
      discountValue: cp.discountValue,
      scope: cp.scope,
      expiresAt: cp.expiresAt || '',
    });
    setShowAddCouponModal(true);
  };

  const handleCopyCouponCode = async (code: string) => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Fallback ignored in restricted contexts
    }
    triggerDemoToast('Código copiado', `${code} listo para compartir.`, 'success');
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponForm.code.trim()) return;
    const cleanCode = newCouponForm.code.trim().toUpperCase();
    if (editingCouponId) {
      const updated = coupons.map((c) =>
        c.id === editingCouponId
          ? {
              ...c,
              code: cleanCode,
              discountType: newCouponForm.discountType,
              discountValue: Number(newCouponForm.discountValue) || 10,
              scope: newCouponForm.scope,
              expiresAt: newCouponForm.expiresAt || undefined,
            }
          : c
      );
      setCoupons(updated);
      updateCurrentTenant({
        settings: {
          ...currentTenant.settings,
          coupons: updated,
        },
      });
      setEditingCouponId(null);
      setShowAddCouponModal(false);
      triggerDemoToast('Cupón actualizado', `${cleanCode} se ha actualizado correctamente.`, 'success');
      return;
    }
    const item: DiscountCoupon = {
      id: `cp-${Date.now()}`,
      code: cleanCode,
      discountType: newCouponForm.discountType,
      discountValue: Number(newCouponForm.discountValue) || 10,
      scope: newCouponForm.scope,
      active: true,
      expiresAt: newCouponForm.expiresAt || undefined,
    };
    const updated = [item, ...coupons];
    setCoupons(updated);
    updateCurrentTenant({
      settings: {
        ...currentTenant.settings,
        coupons: updated,
      },
    });
    setNewCouponForm({ code: '', discountType: 'percent', discountValue: 10, scope: 'global', expiresAt: '' });
    setShowAddCouponModal(false);
    triggerDemoToast(tt('set.promos.toastCouponCreated'), tt('set.promos.toastCouponCreatedDesc', { code: item.code }), 'success');
  };

  const handleOpenNewVoucher = () => {
    setEditingVoucherId(null);
    setNewVoucherForm({ title: '', classesCount: 5, price: 110, validityDays: 60 });
    setShowAddVoucherModal(true);
  };

  const handleOpenEditVoucher = (v: ClassVoucher) => {
    setEditingVoucherId(v.id);
    setNewVoucherForm({
      title: v.title,
      classesCount: v.classesCount,
      price: v.price,
      validityDays: v.validityDays,
    });
    setShowAddVoucherModal(true);
  };

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVoucherForm.title.trim()) return;
    if (editingVoucherId) {
      const updated = vouchers.map((v) =>
        v.id === editingVoucherId
          ? {
              ...v,
              title: newVoucherForm.title.trim(),
              classesCount: Number(newVoucherForm.classesCount) || 5,
              price: Number(newVoucherForm.price) || 100,
              validityDays: Number(newVoucherForm.validityDays) || 60,
            }
          : v
      );
      setVouchers(updated);
      updateCurrentTenant({
        settings: {
          ...currentTenant.settings,
          classVouchers: updated,
        },
      });
      setEditingVoucherId(null);
      setShowAddVoucherModal(false);
      triggerDemoToast('Bono actualizado', `${newVoucherForm.title.trim()} se ha guardado correctamente.`, 'success');
      return;
    }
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
    const nextAi = {
      aiProvider,
      aiApiKey,
      aiModel,
      channelWeb,
      channelWhatsApp,
      channelInstagram,
      channelFacebook,
      aiTone,
      aiWelcomeMessage,
      aiSystemPrompt,
      aiMultiLanguage,
    };
    setSavedAiData(nextAi);
    setSavedAiSnapshot(JSON.stringify(nextAi));
    triggerDemoToast(
      tt('set.ai.toastSavedTitle'),
      tt('set.ai.toastSavedDesc', { provider: aiProvider.toUpperCase() }),
      'success'
    );
  };

  const handleSaveShippingConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedShippingData(shippingConfig);
    setSavedShippingSnapshot(JSON.stringify(shippingConfig));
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
    <div className="max-w-7xl mx-auto pb-36 sm:pb-24 space-y-6 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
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
        <div className="space-y-4">
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<Globe className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.lang.title')}
              description={adminT(adminLanguage, 'settings.lang.subtitle')}
              badge={
                <SettingsStatusBadge tone="primary">
                  {formatAdminNumber(adminLanguage, activeClubLangCodes.length)}/{formatAdminNumber(adminLanguage, ADMIN_CATALOG_LANGUAGES.length)}
                </SettingsStatusBadge>
              }
            />

            <div className="px-3.5 py-2.5 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-slate-200 tabular-nums">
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
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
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
                  <SettingsRow
                    key={langItem.code}
                    icon={<OfficialFlag code={langItem.code} className="w-6 h-4 rounded-[3px] shadow-2xs" />}
                    title={
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>{langItem.nativeName}</span>
                        {localizedName !== langItem.nativeName && (
                          <span className="text-xs font-normal text-[#64748B] dark:text-slate-400">
                            ({localizedName})
                          </span>
                        )}
                        <span className="font-mono text-[10px] font-semibold uppercase text-[#64748B] dark:text-slate-400">
                          {langItem.code}
                        </span>
                        {isPrimary ? (
                          <SettingsStatusBadge tone="primary">
                            {adminT(adminLanguage, 'settings.lang.primaryBadge')}
                          </SettingsStatusBadge>
                        ) : isEnabled ? (
                          <SettingsStatusBadge tone="active">
                            {adminT(adminLanguage, 'settings.lang.activeBadge')}
                          </SettingsStatusBadge>
                        ) : (
                          <SettingsStatusBadge tone="neutral">
                            {adminT(adminLanguage, 'settings.lang.inactiveBadge')}
                          </SettingsStatusBadge>
                        )}
                      </span>
                    }
                    description={
                      isPrimary
                        ? adminT(adminLanguage, 'settings.lang.primaryProtected')
                        : !langItem.translated
                        ? adminT(adminLanguage, 'settings.lang.pendingBadge')
                        : undefined
                    }
                    control={
                      <div className="flex items-center gap-2">
                        {isEnabled && !isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryClubLanguage(langItem.code)}
                            title={adminT(adminLanguage, 'settings.lang.setPrimary')}
                            aria-label={`${adminT(adminLanguage, 'settings.lang.setPrimary')}: ${langItem.nativeName}`}
                            className="min-h-[34px] px-2.5 sm:px-3 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[11px] font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white inline-flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                          >
                            <Star className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">{adminT(adminLanguage, 'settings.lang.setPrimary')}</span>
                          </button>
                        )}
                        <SettingsSwitch
                          checked={isEnabled}
                          disabled={isPrimary}
                          ariaLabel={`${isEnabled ? adminT(adminLanguage, 'settings.lang.deactivate') : adminT(adminLanguage, 'settings.lang.activate')} ${langItem.nativeName}`}
                          onChange={() => handleToggleClubLanguage(langItem.code)}
                        />
                      </div>
                    }
                  />
                );
              })}
            </div>

            {ADMIN_CATALOG_LANGUAGES.some((l) => !l.translated) && (
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed pt-1">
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
        <div className="space-y-4">
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<MapPin className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.venues.title', { count: activeVenuesList.length })}
              description={adminT(adminLanguage, 'settings.venues.subtitle')}
              action={
                <button
                  type="button"
                  onClick={handleOpenNewVenue}
                  className={SETTINGS_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">{adminT(adminLanguage, 'settings.venues.add')}</span>
                  <span className="sm:hidden">Añadir</span>
                </button>
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeVenuesList.map((v) => {
                const eff = getEffectiveVenueSettings(v.id);
                const isSelectedForConfig = configVenue?.id === v.id;
                return (
                  <div
                    key={v.id}
                    className={`rounded-[16px] border p-4 flex flex-col justify-between gap-4 transition ${
                      isSelectedForConfig
                        ? 'border-[#0B1A2D] bg-[#0B1A2D]/[0.025] dark:border-[#B7F229]/65 dark:bg-[#071220]'
                        : 'border-[#E5E7EB] dark:border-[#1A314D] bg-[#F8FAFC]/60 dark:bg-[#071220]/50'
                    }`}
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SettingsIconBox tone={isSelectedForConfig ? 'navy' : 'default'}>
                            <Building2 className="w-4 h-4" />
                          </SettingsIconBox>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white truncate">
                              {localizeVenueName(v.shortName || v.name, adminLanguage)}
                            </h3>
                            <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                              {v.city} · {v.address}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {v.isMain && (
                          <SettingsStatusBadge tone="primary">
                            {adminT(adminLanguage, 'common.primary')}
                          </SettingsStatusBadge>
                        )}
                        {isSelectedForConfig && (
                          <SettingsStatusBadge tone="custom">Actual</SettingsStatusBadge>
                        )}
                        <SettingsStatusBadge tone={eff.isInherited ? 'neutral' : 'active'}>
                          {eff.isInherited
                            ? adminT(adminLanguage, 'settings.venues.inherited')
                            : adminT(adminLanguage, 'settings.venues.custom')}
                        </SettingsStatusBadge>
                      </div>

                      <p className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
                        {adminT(adminLanguage, 'settings.venues.courtsDetail', {
                          total: formatAdminNumber(adminLanguage, v.courtsCount),
                          indoor: formatAdminNumber(adminLanguage, v.indoorCourts),
                          outdoor: formatAdminNumber(adminLanguage, v.outdoorCourts),
                        })}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedConfigVenueId(v.id)}
                          className={`min-h-[36px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
                            isSelectedForConfig
                              ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229] dark:border dark:border-[#B7F229]/45'
                              : 'border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45]'
                          }`}
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>{adminT(adminLanguage, 'common.configure')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditVenue(v)}
                          className={SETTINGS_BTN_SECONDARY}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{adminT(adminLanguage, 'common.edit')}</span>
                        </button>
                      </div>

                      {!v.isMain && (
                        <button
                          type="button"
                          onClick={() => setVenueToArchive(v)}
                          aria-label={`${adminT(adminLanguage, 'common.archive')} ${v.shortName || v.name}`}
                          title={adminT(adminLanguage, 'common.archive')}
                          className={SETTINGS_ICON_BTN_DANGER}
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {archivedVenuesList.length > 0 && (
            <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-3`}>
              <SettingsCardHeader
                icon={<Archive className="w-4 h-4" />}
                title={adminT(adminLanguage, 'settings.venues.archivedTitle', { count: archivedVenuesList.length })}
              />
              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
                {archivedVenuesList.map((v) => (
                  <SettingsRow
                    key={v.id}
                    title={localizeVenueName(v.shortName || v.name, adminLanguage)}
                    description={v.city}
                    control={
                      <button
                        type="button"
                        onClick={() => restoreVenue(v.id)}
                        className={SETTINGS_BTN_SECONDARY}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{adminT(adminLanguage, 'common.restore')}</span>
                      </button>
                    }
                  />
                ))}
              </div>
            </section>
          )}

          {/* Herencia club vs sede seleccionada */}
          {configVenue && effectiveConfigVenue && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateVenueSettingsOverride(configVenue.id, {
                  ...venueOverrideDraft,
                  inheritClubSettings: venueOverrideDraft.inheritClubSettings,
                });
              }}
              className="space-y-4"
            >
              <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
                <SettingsCardHeader
                  icon={<SlidersHorizontal className="w-4 h-4" />}
                  title={adminT(adminLanguage, 'settings.venues.inheritanceTitle', { name: configVenue.shortName || configVenue.name })}
                  description={
                    venueOverrideDraft.inheritClubSettings
                      ? adminT(adminLanguage, 'settings.venues.inheritanceDescOn')
                      : adminT(adminLanguage, 'settings.venues.inheritanceDescOff')
                  }
                  action={
                    !venueOverrideDraft.inheritClubSettings ? (
                      <button
                        type="button"
                        onClick={() => resetVenueSettingsOverride(configVenue.id)}
                        className={SETTINGS_BTN_SECONDARY}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{adminT(adminLanguage, 'settings.venues.resetInheritance')}</span>
                      </button>
                    ) : undefined
                  }
                />

                <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SettingsRadioCard
                    selected={Boolean(venueOverrideDraft.inheritClubSettings)}
                    onSelect={() => {
                      setVenueOverrideDraft((prev) => ({ ...prev, inheritClubSettings: true }));
                      updateVenueSettingsOverride(configVenue.id, { inheritClubSettings: true });
                    }}
                    title={adminT(adminLanguage, 'settings.venues.inherited')}
                    description={adminT(adminLanguage, 'settings.venues.inheritRuleDesc', {
                      days: currentTenant.settings?.bookingAdvanceDays ?? 14,
                      hours: currentTenant.settings?.cancellationWindowHours ?? 12,
                    })}
                  />
                  <SettingsRadioCard
                    selected={!venueOverrideDraft.inheritClubSettings}
                    onSelect={() =>
                      setVenueOverrideDraft((prev) => ({ ...prev, inheritClubSettings: false }))
                    }
                    title={adminT(adminLanguage, 'settings.venues.custom')}
                    description={adminT(adminLanguage, 'settings.venues.customRuleDesc', { name: configVenue.shortName })}
                  />
                </div>

                {!venueOverrideDraft.inheritClubSettings && (
                  <div className="space-y-4 pt-4 border-t border-slate-200/70 dark:border-[#1A314D]">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className={LABEL_CLASS}>{tt('set.venues.advanceDays')}</label>
                        <SettingsUnitInput
                          unit="días"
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
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>{tt('set.venues.cancelHours')}</label>
                        <SettingsUnitInput
                          unit="h"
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
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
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
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                    </div>

                    <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
                      <SettingsRow
                        title={tt('set.venues.splitPay')}
                        control={
                          <SettingsSwitch
                            checked={venueOverrideDraft.splitPaymentAllowed ?? true}
                            ariaLabel={tt('set.venues.splitPay')}
                            onChange={() =>
                              setVenueOverrideDraft((prev) => ({
                                ...prev,
                                splitPaymentAllowed: !(prev.splitPaymentAllowed ?? true),
                              }))
                            }
                          />
                        }
                      />
                      <SettingsRow
                        title={tt('set.venues.openMatches')}
                        control={
                          <SettingsSwitch
                            checked={venueOverrideDraft.playerMatchCreationAllowed ?? true}
                            ariaLabel={tt('set.venues.openMatches')}
                            onChange={() =>
                              setVenueOverrideDraft((prev) => ({
                                ...prev,
                                playerMatchCreationAllowed: !(prev.playerMatchCreationAllowed ?? true),
                              }))
                            }
                          />
                        }
                      />
                    </div>
                  </div>
                )}
              </section>

              {!venueOverrideDraft.inheritClubSettings && (
                <SettingsSaveBar
                  dirty={isVenueOverrideDirty}
                  label={adminT(adminLanguage, 'settings.venues.saveBtn')}
                  onDiscard={handleDiscardVenueOverride}
                />
              )}
            </form>
          )}
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 1: GENERAL (TARJETAS GLOBALES CON EDITAR POR SECCIÓN)
          ===================================================================== */}
      {activeSection === 'general' && (
        <div className="space-y-4">
          {/* Sección 1: Datos Generales y Fiscales del Club */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<Building2 className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.general.identityTitle')}
              description={adminT(adminLanguage, 'settings.general.identityDesc')}
              action={
                editingGeneralSection !== 'identity' ? (
                  <button
                    type="button"
                    onClick={() => openGeneralEdit('identity')}
                    className={SETTINGS_BTN_SECONDARY}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.edit')}</span>
                  </button>
                ) : undefined
              }
            />

            {editingGeneralSection === 'identity' ? (
              <form onSubmit={handleSaveIdentitySection} className="space-y-5 pt-4 border-t border-slate-200/70 dark:border-[#1A314D]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      className={`${INPUT_CLASS} tabular-nums`}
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

                  <div className="sm:col-span-2">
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

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <button
                    type="button"
                    onClick={cancelGeneralEdit}
                    className={SETTINGS_BTN_SECONDARY}
                  >
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={!isIdentityDirty}
                    className={SETTINGS_BTN_PRIMARY}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-slate-200/70 dark:divide-[#1A314D] sm:divide-y-0 border-t border-slate-200/70 dark:border-[#1A314D] pt-1 text-xs">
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
                  { label: adminT(adminLanguage, 'settings.general.phone'), value: contactPhone || adminT(adminLanguage, 'common.unspecified'), tabular: true },
                  { label: adminT(adminLanguage, 'settings.general.address'), value: address || adminT(adminLanguage, 'common.unspecified') },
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
                    className="py-2.5 sm:py-3 sm:border-b sm:border-slate-200/70 sm:dark:border-[#1A314D] flex items-center justify-between gap-4"
                  >
                    <dt className="text-[#64748B] dark:text-slate-400 shrink-0">{row.label}</dt>
                    <dd
                      className={`font-semibold text-[#0B1A2D] dark:text-white text-right break-words min-w-0 ${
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

          {/* Sección 2: Apariencia */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<Palette className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.general.appearanceTitle')}
              description={adminT(adminLanguage, 'settings.general.appearanceDesc')}
              action={
                editingGeneralSection !== 'appearance' ? (
                  <button
                    type="button"
                    onClick={() => openGeneralEdit('appearance')}
                    className={SETTINGS_BTN_SECONDARY}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.edit')}</span>
                  </button>
                ) : undefined
              }
            />

            {editingGeneralSection === 'appearance' ? (
              <form onSubmit={handleSaveAppearanceSection} className="space-y-4 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {localizedAppearanceOptions.map(({ id, label, desc, Icon }) => (
                    <SettingsRadioCard
                      key={id}
                      selected={appearanceDraft === id}
                      onSelect={() => setAppearanceDraft(id)}
                      title={label}
                      description={desc}
                      trailing={
                        <Icon className="w-4 h-4 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                      }
                    />
                  ))}
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <button type="button" onClick={cancelGeneralEdit} className={SETTINGS_BTN_SECONDARY}>
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button type="submit" disabled={!isAppearanceDirty} className={SETTINGS_BTN_PRIMARY}>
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
                  <div className="border-t border-slate-200/70 dark:border-[#1A314D] pt-1">
                    <SettingsRow
                      title={adminT(adminLanguage, 'settings.general.activeTheme')}
                      description={activeOpt.desc}
                      control={
                        <SettingsStatusBadge tone="primary">
                          <ActiveIcon className="w-3 h-3" />
                          <span>{activeOpt.label}</span>
                        </SettingsStatusBadge>
                      }
                      className="pb-0"
                    />
                  </div>
                );
              })()
            )}
          </section>

          {/* Sección 3: Políticas de Reserva */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<ShieldCheck className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.general.policiesTitle')}
              description={adminT(adminLanguage, 'settings.general.policiesDesc')}
              action={
                editingGeneralSection !== 'policies' ? (
                  <button
                    type="button"
                    onClick={() => openGeneralEdit('policies')}
                    className={SETTINGS_BTN_SECONDARY}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.edit')}</span>
                  </button>
                ) : undefined
              }
            />

            {editingGeneralSection === 'policies' ? (
              <form onSubmit={handleSavePoliciesSection} className="space-y-4 pt-4 border-t border-slate-200/70 dark:border-[#1A314D]">
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="advance-days" className={LABEL_CLASS}>
                      {tt('set.gen.advanceDays')}
                    </label>
                    <SettingsUnitInput
                      id="advance-days"
                      unit="días"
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
                    />
                    <p className={SUBTEXT_CLASS}>{tt('set.gen.advanceDaysSub')}</p>
                  </div>

                  <div>
                    <label htmlFor="cancel-hours" className={LABEL_CLASS}>
                      {tt('set.gen.cancelHours')}
                    </label>
                    <SettingsUnitInput
                      id="cancel-hours"
                      unit="h"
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
                    />
                    <p className={SUBTEXT_CLASS}>{tt('set.gen.cancelHoursSub')}</p>
                  </div>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
                  <SettingsRow
                    title={tt('set.gen.splitPayment')}
                    description={adminT(adminLanguage, 'settings.general.splitPaymentSub')}
                    control={
                      <SettingsSwitch
                        checked={policiesDraft.splitPayment}
                        ariaLabel={tt('set.gen.splitPayment')}
                        onChange={() =>
                          setPoliciesDraft((prev) => ({
                            ...prev,
                            splitPayment: !prev.splitPayment,
                          }))
                        }
                      />
                    }
                  />

                  <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[13px] font-semibold text-[#0B1A2D] dark:text-white">
                        {adminT(adminLanguage, 'settings.general.durations')}
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                        {adminT(adminLanguage, 'settings.general.durationsDesc')}
                      </p>
                    </div>
                    <div className="inline-flex p-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] self-start sm:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setPoliciesDraft((prev) => ({
                            ...prev,
                            allowPlayerCustomDurations: false,
                          }))
                        }
                        className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                          !policiesDraft.allowPlayerCustomDurations
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229]'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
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
                        className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                          policiesDraft.allowPlayerCustomDurations
                            ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229]'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                        }`}
                      >
                        {adminT(adminLanguage, 'settings.general.durationAll')}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <button type="button" onClick={cancelGeneralEdit} className={SETTINGS_BTN_SECONDARY}>
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button type="submit" disabled={!isPoliciesDirty} className={SETTINGS_BTN_PRIMARY}>
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-slate-200/70 dark:divide-[#1A314D] sm:divide-y-0 border-t border-slate-200/70 dark:border-[#1A314D] pt-1 text-xs">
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
                    badge: splitPayment ? 'active' as const : 'neutral' as const,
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
                    className="py-2.5 sm:py-3 sm:border-b sm:border-slate-200/70 sm:dark:border-[#1A314D] flex items-center justify-between gap-4"
                  >
                    <dt className="text-[#64748B] dark:text-slate-400">{row.label}</dt>
                    <dd className={`font-semibold text-[#0B1A2D] dark:text-white text-right ${row.tabular ? 'tabular-nums' : ''}`}>
                      {row.badge ? (
                        <SettingsStatusBadge tone={row.badge}>{row.value}</SettingsStatusBadge>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Sección 4: Horarios Semanales (resumidos en lectura) */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<Clock className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.general.scheduleTitle')}
              description={adminT(adminLanguage, 'settings.general.scheduleDesc')}
              action={
                editingGeneralSection !== 'schedule' ? (
                  <button
                    type="button"
                    onClick={() => openGeneralEdit('schedule')}
                    className={SETTINGS_BTN_SECONDARY}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.edit')}</span>
                  </button>
                ) : undefined
              }
            />

            {editingGeneralSection === 'schedule' ? (
              <form onSubmit={handleSaveScheduleSection} className="space-y-4 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                <div className="flex justify-end">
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
                    className={SETTINGS_BTN_SECONDARY}
                  >
                    {adminT(adminLanguage, 'settings.general.copyMonday')}
                  </button>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
                  {scheduleDraft.map((item, idx) => (
                    <div
                      key={item.day}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center justify-between sm:justify-start gap-3 sm:w-44">
                        <span className="text-[13px] font-semibold text-[#0B1A2D] dark:text-white">
                          {adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}
                        </span>
                        <SettingsSwitch
                          checked={item.isOpen}
                          ariaLabel={`${adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)} ${item.isOpen ? adminT(adminLanguage, 'settings.general.open') : adminT(adminLanguage, 'settings.general.closed')}`}
                          onChange={() => {
                            const updated = [...scheduleDraft];
                            updated[idx] = { ...updated[idx], isOpen: !updated[idx].isOpen };
                            setScheduleDraft(updated);
                          }}
                        />
                      </div>

                      {item.isOpen ? (
                        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-[#64748B] shrink-0">{adminT(adminLanguage, 'settings.general.from')}</span>
                            <input
                              type="time"
                              aria-label={`${adminT(adminLanguage, 'settings.general.open')} ${adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}`}
                              value={item.openTime}
                              onChange={(e) => {
                                const updated = [...scheduleDraft];
                                updated[idx] = { ...updated[idx], openTime: e.target.value };
                                setScheduleDraft(updated);
                              }}
                              className="w-full sm:w-28 min-h-[38px] px-2.5 rounded-[12px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs tabular-nums text-[#0B1A2D] dark:text-white"
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-[#64748B] shrink-0">{adminT(adminLanguage, 'settings.general.to')}</span>
                            <input
                              type="time"
                              aria-label={`${adminT(adminLanguage, 'settings.general.closed')} ${adminT(adminLanguage, `settings.day.${item.day}`, undefined, item.day)}`}
                              value={item.closeTime}
                              onChange={(e) => {
                                const updated = [...scheduleDraft];
                                updated[idx] = { ...updated[idx], closeTime: e.target.value };
                                setScheduleDraft(updated);
                              }}
                              className="w-full sm:w-28 min-h-[38px] px-2.5 rounded-[12px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs tabular-nums text-[#0B1A2D] dark:text-white"
                            />
                          </div>
                        </div>
                      ) : (
                        <SettingsStatusBadge tone="neutral">{adminT(adminLanguage, 'settings.general.noActivity')}</SettingsStatusBadge>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <button type="button" onClick={cancelGeneralEdit} className={SETTINGS_BTN_SECONDARY}>
                    {adminT(adminLanguage, 'common.cancel')}
                  </button>
                  <button type="submit" disabled={!isScheduleDirty} className={SETTINGS_BTN_PRIMARY}>
                    <Save className="w-3.5 h-3.5" />
                    <span>{adminT(adminLanguage, 'common.save')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D] text-xs">
                {buildOpeningHours(weeklySchedule).map((group) => (
                  <div key={group.days} className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">{group.days}</dt>
                    <dd
                      className={`tabular-nums font-semibold ${
                        group.hours === 'Cerrado'
                          ? 'text-[#64748B] dark:text-slate-500'
                          : 'text-[#0B1A2D] dark:text-white'
                      }`}
                    >
                      {group.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {/* Sección 5: Bloqueos de Pistas */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<Lock className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.general.lockoutsTitle')}
              description={adminT(adminLanguage, 'settings.general.lockoutsDesc')}
              action={
                <button
                  type="button"
                  onClick={() => setIsLockoutModalOpen(true)}
                  className={SETTINGS_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">{adminT(adminLanguage, 'settings.general.newLockout')}</span>
                  <span className="sm:hidden">Bloquear</span>
                </button>
              }
            />

            {courtBlocks.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-slate-400 py-4 border-t border-slate-200/70 dark:border-[#1A314D]">
                {adminT(adminLanguage, 'settings.general.noLockouts')}
              </p>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
                {courtBlocks.map((blk) => (
                  <SettingsRow
                    key={blk.id}
                    title={
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>{localizeCourtName(blk.courtName, adminLanguage)}</span>
                        <SettingsStatusBadge tone="warning">
                          <CalendarDays className="w-3 h-3" />
                          <span className="tabular-nums">
                            {formatAdminDate(adminLanguage, blk.startDate)}
                            {blk.startDate !== blk.endDate && ` - ${formatAdminDate(adminLanguage, blk.endDate)}`}
                          </span>
                        </SettingsStatusBadge>
                      </span>
                    }
                    description={
                      <span>
                        <span className="tabular-nums font-medium">
                          {formatAdminTime(adminLanguage, blk.startTime)} – {formatAdminTime(adminLanguage, blk.endTime)}
                        </span>
                        {' · '}
                        {blk.reason}
                      </span>
                    }
                    control={
                      <button
                        type="button"
                        onClick={() => handleRemoveCourtBlock(blk.id)}
                        title={adminT(adminLanguage, 'settings.general.unlock')}
                        aria-label={`${adminT(adminLanguage, 'settings.general.unlock')} ${blk.courtName}`}
                        className={SETTINGS_ICON_BTN_DANGER}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Sección 6: Pasarelas Activas */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<CreditCard className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.general.gatewaysTitle')}
              description={adminT(adminLanguage, 'settings.general.gatewaysDesc')}
            />

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
              {activeFiscal.gateways.map((gw) => {
                const detail = gw.detailKey
                  ? adminT(adminLanguage, gw.detailKey, undefined, gw.detailFallback)
                  : gw.detailFallback;
                const stateLabel = adminT(adminLanguage, gw.stateKey);
                const isOk = /activ|conectad|ready|verific|online/i.test(stateLabel);
                return (
                  <SettingsRow
                    key={gw.name}
                    title={gw.name}
                    description={detail}
                    control={
                      <SettingsStatusBadge tone={isOk ? 'active' : 'neutral'}>
                        {stateLabel}
                      </SettingsStatusBadge>
                    }
                  />
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 2: PAGOS Y POLÍTICAS
          ===================================================================== */}
      {activeSection === 'payments' && (
        <form onSubmit={handleSavePaymentsAndPolicies} className="space-y-4">
          {/* Política Global de Cobro */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<CreditCard className="w-4 h-4" />}
              title={tt('set.pay.title')}
              description={tt('set.pay.subtitle')}
            />

            <div role="radiogroup" className="grid grid-cols-1 gap-2.5">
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
              ].map((opt) => (
                <SettingsRadioCard
                  key={opt.id}
                  selected={globalPaymentOption === opt.id}
                  onSelect={() => setGlobalPaymentOption(opt.id)}
                  title={opt.title}
                  description={opt.desc}
                />
              ))}
            </div>

            <div className="border-t border-slate-200/70 dark:border-[#1A314D] pt-1">
              <label className="py-3 flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <AdminCheckbox
                    size="sm"
                    checked={categoryPaymentRules.requireOnlineForNonMembers}
                    onChange={(e) =>
                      setCategoryPaymentRules({
                        ...categoryPaymentRules,
                        requireOnlineForNonMembers: e.target.checked,
                      })
                    }
                    className="mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#0B1A2D] dark:text-white leading-snug">
                      {tt('set.pay.reqNonMembers')}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
                      {tt('set.pay.reqNonMembersDesc')}
                    </p>
                  </div>
                </div>
              </label>
            </div>
          </section>

          {/* Métodos de Pago Activos */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<Zap className="w-4 h-4" />}
              title={tt('set.pay.methodsTitle')}
              description={tt('set.pay.methodsSubtitle')}
            />

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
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
                <SettingsRow
                  key={m.key}
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      <span>{m.title}</span>
                      <SettingsStatusBadge tone={m.checked ? 'active' : 'neutral'}>
                        {m.checked ? tt('set.pay.active') : tt('set.pay.inactive')}
                      </SettingsStatusBadge>
                    </span>
                  }
                  description={m.desc}
                  control={
                    <SettingsSwitch
                      checked={m.checked}
                      ariaLabel={m.title}
                      onChange={() => handleTogglePaymentMethod(m.key, !m.checked)}
                    />
                  }
                />
              ))}
            </div>

            {paymentMethods.stripeTerminal && (
              <div className="pt-4 border-t border-slate-200/70 dark:border-[#1A314D] grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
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
                  className={`${SETTINGS_BTN_SECONDARY} min-h-[44px] w-full`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isPairingTerminal ? 'animate-spin' : ''}`} />
                  <span>{isPairingTerminal ? tt('set.pay.syncing') : tt('set.pay.pairReader')}</span>
                </button>
              </div>
            )}
          </section>

          {/* Políticas de Cancelación y Descuentos */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<ShieldCheck className="w-4 h-4" />}
              title={tt('set.pay.cancelTitle')}
              description={tt('set.pay.cancelSubtitle')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-1">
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

              <div className="grid grid-cols-2 sm:contents gap-3.5">
                <div>
                  <label className={LABEL_CLASS}>{tt('set.pay.minAdvance')}</label>
                  <SettingsUnitInput
                    unit="h"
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
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>{tt('set.pay.penalty')}</label>
                  <SettingsUnitInput
                    unit="%"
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
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/70 dark:border-[#1A314D] grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.discCourts')}</label>
                <SettingsUnitInput
                  unit="%"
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
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.pay.discMatches')}</label>
                <SettingsUnitInput
                  unit="%"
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
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className={LABEL_CLASS}>{tt('set.pay.discShop')}</label>
                <SettingsUnitInput
                  unit="%"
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
                />
              </div>
            </div>
          </section>

          <SettingsSaveBar
            dirty={isPaymentsDirty}
            label={adminT(adminLanguage, 'common.saveChanges')}
            onDiscard={handleDiscardPayments}
          />
        </form>
      )}

      {/* =====================================================================
          PESTAÑA 3: CUPONES Y BONOS
          ===================================================================== */}
      {activeSection === 'promos' && (
        <div className="space-y-4">
          {/* Cupones de descuento */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<Ticket className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.promos.couponsTitle')}
              description={tt('set.promos.couponsDesc')}
              action={
                <button
                  type="button"
                  onClick={handleOpenNewCoupon}
                  className={SETTINGS_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">{adminT(adminLanguage, 'settings.promos.newCoupon')}</span>
                  <span className="sm:hidden">Nuevo</span>
                </button>
              }
            />

            {coupons.length === 0 ? (
              <p className="py-6 border-t border-slate-200/70 dark:border-[#1A314D] text-center text-xs text-[#64748B] dark:text-slate-400">
                {tt('set.promos.couponsEmpty')}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {coupons.map((cp) => {
                  const scopeLabel =
                    cp.scope === 'global'
                      ? tt('set.promos.scopeGlobal')
                      : cp.scope === 'courts'
                      ? tt('set.promos.scopeCourts')
                      : tt('set.promos.scopeShop');
                  return (
                    <div
                      key={cp.id}
                      className="rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F8FAFC]/60 dark:bg-[#071220]/50 p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleCopyCouponCode(cp.code)}
                              title="Copiar código"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 font-mono text-xs font-bold text-[#0B1A2D] dark:text-white tracking-tight transition cursor-pointer"
                            >
                              <span>{cp.code}</span>
                              <Copy className="w-3 h-3 text-[#64748B] dark:text-slate-400" />
                            </button>
                            <SettingsStatusBadge tone={cp.active ? 'active' : 'neutral'}>
                              {cp.active ? tt('set.promos.active') : tt('set.promos.paused')}
                            </SettingsStatusBadge>
                          </div>

                          <span className="text-sm font-bold tabular-nums text-[#0B1A2D] dark:text-slate-100 shrink-0">
                            {cp.discountType === 'percent'
                              ? `-${formatAdminPercent(adminLanguage, cp.discountValue)}`
                              : `-${formatAdminCurrency(adminLanguage, cp.discountValue, currency)}`}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
                          <span>
                            {tt('set.promos.scopeLabel')}{" "}
                            <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{scopeLabel}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {cp.expiresAt
                              ? `Caduca: ${formatAdminDate(adminLanguage, cp.expiresAt)}`
                              : 'Sin caducidad'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditCoupon(cp)}
                            className={SETTINGS_BTN_SECONDARY}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{adminT(adminLanguage, 'common.edit')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(cp.id)}
                            className={SETTINGS_BTN_SECONDARY}
                          >
                            <span>{cp.active ? tt('set.promos.pause') : tt('set.promos.activate')}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setPromoToDelete({ type: 'coupon', id: cp.id, label: cp.code })
                          }
                          aria-label={tt('set.promos.deleteCouponAria', { code: cp.code })}
                          title={tt('set.promos.deleteCoupon')}
                          className={SETTINGS_ICON_BTN_DANGER}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Bonos de clases */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<GraduationCap className="w-4 h-4" />}
              title={adminT(adminLanguage, 'settings.promos.vouchersTitle')}
              description={tt('set.promos.vouchersDesc')}
              action={
                <button
                  type="button"
                  onClick={handleOpenNewVoucher}
                  className={SETTINGS_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">{adminT(adminLanguage, 'settings.promos.newVoucher')}</span>
                  <span className="sm:hidden">Nuevo</span>
                </button>
              }
            />

            {vouchers.length === 0 ? (
              <p className="py-6 border-t border-slate-200/70 dark:border-[#1A314D] text-center text-xs text-[#64748B] dark:text-slate-400">
                {tt('set.promos.vouchersEmpty')}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {vouchers.map((v) => {
                  const isActive = v.active !== false;
                  return (
                    <div
                      key={v.id}
                      className="rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F8FAFC]/60 dark:bg-[#071220]/50 p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1.5">
                            <h3 className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                              {v.title}
                            </h3>
                            <SettingsStatusBadge tone={isActive ? 'active' : 'neutral'}>
                              {isActive ? tt('set.promos.active') : tt('set.promos.paused')}
                            </SettingsStatusBadge>
                          </div>
                          <span className="text-sm font-bold text-[#0B1A2D] dark:text-slate-100 tabular-nums shrink-0">
                            {formatAdminCurrency(adminLanguage, v.price, currency)}
                          </span>
                        </div>

                        <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                          {tt('set.promos.voucherMeta', { count: v.classesCount, days: v.validityDays })}
                          <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                            {tt('set.promos.perClass', {
                              amount: formatAdminCurrency(adminLanguage, v.price / Math.max(1, v.classesCount), currency),
                            })}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-[#1A314D]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditVoucher(v)}
                            className={SETTINGS_BTN_SECONDARY}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{adminT(adminLanguage, 'common.edit')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleVoucher(v.id)}
                            className={SETTINGS_BTN_SECONDARY}
                          >
                            <span>{isActive ? tt('set.promos.pause') : tt('set.promos.activate')}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setPromoToDelete({ type: 'voucher', id: v.id, label: v.title })
                          }
                          aria-label={tt('set.promos.deleteVoucherAria', { title: v.title })}
                          title={tt('set.promos.deleteVoucher')}
                          className={SETTINGS_ICON_BTN_DANGER}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
        <form onSubmit={handleSaveAIConfig} className="space-y-4">
          {/* Configuración del asistente */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<Sparkles className="w-4 h-4" />}
              title={tt('set.ai.title')}
              description={tt('set.ai.subtitle')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
                <label className={LABEL_CLASS}>Versión del asistente</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {aiProvider === 'gemini' && (
                    <>
                      <option value="gemini-2.5-flash">Rápido (recomendado)</option>
                      <option value="gemini-2.5-pro">Avanzado</option>
                    </>
                  )}
                  {aiProvider === 'openai' && (
                    <>
                      <option value="gpt-4o">Avanzado</option>
                      <option value="gpt-4o-mini">Rápido</option>
                    </>
                  )}
                  {aiProvider === 'claude' && (
                    <>
                      <option value="claude-3-5-sonnet">Equilibrado</option>
                      <option value="claude-3-haiku">Rápido</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Clave de conexión</label>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                    aria-label={tt('set.ai.toggleKeyAria')}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Canales y tono de respuesta */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<MessageCircle className="w-4 h-4" />}
              title={tt('set.ai.channelsTitle')}
              description={tt('set.ai.channelsSubtitle')}
            />

            <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
              {[
                { label: tt('set.ai.chWeb'), desc: 'Atención directa desde la web del club', active: channelWeb, toggle: () => setChannelWeb(!channelWeb) },
                { label: 'WhatsApp', desc: 'Respuestas en el número del club', active: channelWhatsApp, toggle: () => setChannelWhatsApp(!channelWhatsApp) },
                { label: 'Instagram', desc: 'Mensajes directos desde el perfil', active: channelInstagram, toggle: () => setChannelInstagram(!channelInstagram) },
                { label: 'Facebook', desc: 'Mensajes de la página del club', active: channelFacebook, toggle: () => setChannelFacebook(!channelFacebook) },
              ].map((ch) => (
                <SettingsRow
                  key={ch.label}
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      <span>{ch.label}</span>
                      <SettingsStatusBadge tone={ch.active ? 'active' : 'neutral'}>
                        {ch.active ? tt('set.promos.active') : tt('set.promos.paused')}
                      </SettingsStatusBadge>
                    </span>
                  }
                  description={ch.desc}
                  control={
                    <SettingsSwitch
                      checked={ch.active}
                      ariaLabel={ch.label}
                      onChange={ch.toggle}
                    />
                  }
                />
              ))}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200/70 dark:border-[#1A314D]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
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

                <div className="rounded-[14px] border border-[#E5E7EB] dark:border-[#1A314D] px-3.5 py-2.5 flex items-center justify-between gap-3 min-h-[44px]">
                  <span className="text-[13px] font-semibold text-[#0B1A2D] dark:text-white">
                    {tt('set.ai.autoLang')}
                  </span>
                  <SettingsSwitch
                    checked={aiMultiLanguage}
                    ariaLabel={tt('set.ai.autoLang')}
                    onChange={() => setAiMultiLanguage(!aiMultiLanguage)}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>{tt('set.ai.welcomeLabel')}</label>
                <input
                  type="text"
                  value={aiWelcomeMessage}
                  onChange={(e) => setAiWelcomeMessage(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Instrucciones para el asistente</label>
                <textarea
                  rows={3}
                  value={aiSystemPrompt}
                  onChange={(e) => setAiSystemPrompt(e.target.value)}
                  className={`${INPUT_CLASS} leading-relaxed min-h-[88px]`}
                />
              </div>
            </div>
          </section>

          {/* Prueba rápida */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-4`}>
            <SettingsCardHeader
              icon={<Bot className="w-4 h-4" />}
              title={tt('set.ai.testTitle')}
              description="Comprueba cómo responderá a una pregunta de un jugador antes de guardar."
            />

            <div className="rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5 space-y-2.5 max-h-52 overflow-y-auto">
              {testResponses.map((r, i) => (
                <div
                  key={i}
                  className={`px-3.5 py-2.5 rounded-[14px] text-xs max-w-[85%] leading-relaxed ${
                    r.sender === 'user'
                      ? 'ml-auto bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229] font-medium'
                      : 'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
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
                className={`${SETTINGS_BTN_SECONDARY} min-h-[44px] px-4 shrink-0`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{tt('set.ai.send')}</span>
              </button>
            </div>
          </section>

          <SettingsSaveBar
            dirty={isAiDirty}
            label={adminT(adminLanguage, 'common.saveChanges')}
            onDiscard={handleDiscardAi}
          />
        </form>
      )}

      {/* =====================================================================
          PESTAÑA 5: ENVÍOS Y LOGÍSTICA
          ===================================================================== */}
      {activeSection === 'shipping' && (
        <form onSubmit={handleSaveShippingConfig} className="space-y-4">
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-5`}>
            <SettingsCardHeader
              icon={<Truck className="w-4 h-4" />}
              title={tt('set.ship.title')}
              description={tt('set.ship.subtitle')}
            />

            <div role="radiogroup" className="grid grid-cols-1 gap-2.5">
              {[
                { id: 'flat_rate' as const, title: tt('set.ship.flatTitle'), desc: tt('set.ship.flatDesc') },
                { id: 'custom' as const, title: tt('set.ship.customTitle'), desc: tt('set.ship.customDesc') },
                { id: 'api' as const, title: tt('set.ship.apiTitle'), desc: tt('set.ship.apiDesc') },
              ].map((m) => (
                <SettingsRadioCard
                  key={m.id}
                  selected={shippingConfig.mode === m.id}
                  onSelect={() => setShippingConfig({ ...shippingConfig, mode: m.id })}
                  title={m.title}
                  description={m.desc}
                />
              ))}
            </div>

            {shippingConfig.mode === 'flat_rate' && (
              <div className="pt-4 border-t border-slate-200/70 dark:border-[#1A314D] grid grid-cols-2 gap-3.5">
                <div>
                  <label className={LABEL_CLASS}>{tt('set.ship.flatPrice')}</label>
                  <SettingsUnitInput
                    unit="€"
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
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>{tt('set.ship.freeFrom')}</label>
                  <SettingsUnitInput
                    unit="€"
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
                  />
                </div>
              </div>
            )}

            {shippingConfig.mode === 'custom' && (
              <div className="divide-y divide-slate-200/70 dark:divide-[#1A314D] border-t border-slate-200/70 dark:border-[#1A314D]">
                {shippingConfig.rates.map((rate, idx) => (
                  <SettingsRow
                    key={rate.id}
                    title={tt(`set.ship.zone${idx + 1}`)}
                    description={idx === 3 ? tt('set.ship.days4') : rate.estimatedDays}
                    control={
                      <div className="w-28">
                        <SettingsUnitInput
                          unit="€"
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
                          className="text-right min-h-[38px]"
                        />
                      </div>
                    }
                  />
                ))}
              </div>
            )}

            {shippingConfig.mode === 'api' && (
              <div className="pt-4 border-t border-slate-200/70 dark:border-[#1A314D] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

          {/* Resumen del modo activo */}
          <section className={`${SETTINGS_CARD_CLASS} p-5 sm:p-6 space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                Resumen del envío activo
              </h3>
              <SettingsStatusBadge tone="primary">
                {shippingConfig.mode === 'flat_rate'
                  ? 'Tarifa plana'
                  : shippingConfig.mode === 'custom'
                  ? 'Por zonas'
                  : 'Transportista conectado'}
              </SettingsStatusBadge>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed tabular-nums">
              {shippingConfig.mode === 'flat_rate'
                ? `Coste fijo de ${formatAdminCurrency(adminLanguage, shippingConfig.flatRatePrice, currency)} por pedido. Envío gratuito a partir de ${formatAdminCurrency(adminLanguage, shippingConfig.freeShippingThreshold, currency)}.`
                : shippingConfig.mode === 'custom'
                ? `Tarifa configurada en ${shippingConfig.rates.length} zonas, desde ${formatAdminCurrency(adminLanguage, Math.min(...shippingConfig.rates.map((r) => r.price)), currency)} hasta ${formatAdminCurrency(adminLanguage, Math.max(...shippingConfig.rates.map((r) => r.price)), currency)}.`
                : `Recogida gestionada con ${shippingConfig.apiIntegration.carrier.replace('_', ' ')} en ${shippingConfig.apiIntegration.pickupAddress || 'la sede principal'}.`}
            </p>
          </section>

          <SettingsSaveBar
            dirty={isShippingDirty}
            label={adminT(adminLanguage, 'common.saveChanges')}
            onDiscard={handleDiscardShipping}
          />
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
      <AdminFormSheet
        isOpen={isLockoutModalOpen}
        onClose={() => setIsLockoutModalOpen(false)}
        title={tt('set.lock.title')}
        eyebrow={tt('set.title')}
        formId="settings-lockout-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={tt('set.lock.confirm')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="settings-lockout-form" onSubmit={handleCreateCourtBlock} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.lock.courtsLabel')}</label>
              <select
                value={newBlockForm.courtName}
                onChange={(e) => setNewBlockForm({ ...newBlockForm, courtName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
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

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.lock.startDate')}</label>
                <input
                  type="date"
                  required
                  value={newBlockForm.startDate}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, startDate: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.lock.endDate')}</label>
                <input
                  type="date"
                  required
                  value={newBlockForm.endDate}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, endDate: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.lock.startTime')}</label>
                <input
                  type="time"
                  required
                  value={newBlockForm.startTime}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, startTime: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.lock.endTime')}</label>
                <input
                  type="time"
                  required
                  value={newBlockForm.endTime}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, endTime: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.lock.reason')}</label>
              <input
                type="text"
                required
                value={newBlockForm.reason}
                onChange={(e) => setNewBlockForm({ ...newBlockForm, reason: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NUEVO / EDITAR CUPÓN
          ===================================================================== */}
      <AdminFormSheet
        isOpen={showAddCouponModal}
        onClose={() => {
          setShowAddCouponModal(false);
          setEditingCouponId(null);
        }}
        title={editingCouponId ? 'Editar cupón' : tt('set.promos.couponModalTitle')}
        eyebrow={tt('set.title')}
        formId="settings-coupon-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={editingCouponId ? adminT(adminLanguage, 'common.saveChanges') : tt('set.promos.createCoupon')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="settings-coupon-form" onSubmit={handleCreateCoupon} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.codeLabel')}</label>
              <input
                type="text"
                required
                value={newCouponForm.code}
                onChange={(e) =>
                  setNewCouponForm({ ...newCouponForm, code: e.target.value.toUpperCase() })
                }
                placeholder="BIENVENIDA15"
                className={`${ADMIN_INPUT_CLASS} font-mono`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.typeLabel')}</label>
                <select
                  value={newCouponForm.discountType}
                  onChange={(e) =>
                    setNewCouponForm({ ...newCouponForm, discountType: e.target.value as any })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="percent">{tt('set.promos.typePercent')}</option>
                  <option value="fixed">{tt('set.promos.typeFixed')}</option>
                </select>
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.valueLabel')}</label>
                <SettingsUnitInput
                  unit={newCouponForm.discountType === 'percent' ? '%' : '€'}
                  type="number"
                  min={1}
                  value={newCouponForm.discountValue}
                  onChange={(e) =>
                    setNewCouponForm({
                      ...newCouponForm,
                      discountValue: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.tblScope')}</label>
                <select
                  value={newCouponForm.scope}
                  onChange={(e) =>
                    setNewCouponForm({ ...newCouponForm, scope: e.target.value as any })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="global">{tt('set.promos.scopeGlobal')}</option>
                  <option value="courts">{tt('set.promos.scopeCourts')}</option>
                  <option value="shop">{tt('set.promos.scopeShop')}</option>
                </select>
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Caducidad (opcional)</label>
                <input
                  type="date"
                  value={newCouponForm.expiresAt}
                  onChange={(e) =>
                    setNewCouponForm({ ...newCouponForm, expiresAt: e.target.value })
                  }
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: NUEVO / EDITAR BONO DE CLASES
          ===================================================================== */}
      <AdminFormSheet
        isOpen={showAddVoucherModal}
        onClose={() => {
          setShowAddVoucherModal(false);
          setEditingVoucherId(null);
        }}
        title={editingVoucherId ? 'Editar bono' : tt('set.promos.voucherModalTitle')}
        eyebrow={tt('set.title')}
        formId="settings-voucher-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={editingVoucherId ? adminT(adminLanguage, 'common.saveChanges') : tt('set.promos.createVoucher')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="settings-voucher-form" onSubmit={handleCreateVoucher} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.voucherTitleLabel')}</label>
              <input
                type="text"
                required
                value={newVoucherForm.title}
                onChange={(e) => setNewVoucherForm({ ...newVoucherForm, title: e.target.value })}
                placeholder={tt('set.promos.voucherTitlePh')}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.classesLabel')}</label>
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
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.priceLabel')}</label>
                <SettingsUnitInput
                  unit="€"
                  type="number"
                  min={1}
                  value={newVoucherForm.price}
                  onChange={(e) =>
                    setNewVoucherForm({
                      ...newVoucherForm,
                      price: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.promos.validityLabel')}</label>
                <SettingsUnitInput
                  unit="días"
                  type="number"
                  min={1}
                  value={newVoucherForm.validityDays}
                  onChange={(e) =>
                    setNewVoucherForm({
                      ...newVoucherForm,
                      validityDays: parseInt(e.target.value, 10) || 60,
                    })
                  }
                />
              </div>
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* =====================================================================
          SHEET: AÑADIR / EDITAR SEDE
          ===================================================================== */}
      <AdminFormSheet
        isOpen={isVenueFormOpen}
        onClose={() => {
          setIsVenueFormOpen(false);
          setEditingVenueId(null);
        }}
        title={editingVenueId ? tt('set.venues.editTitle') : tt('set.venues.newTitle')}
        eyebrow={tt('set.venues.sheetSub')}
        formId="settings-venue-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={editingVenueId ? tt('set.venues.saveChanges') : tt('set.venues.createBtn')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="settings-venue-form" onSubmit={handleSaveVenueForm} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.nameLabel')}</label>
              <input
                type="text"
                required
                placeholder={tt('set.venues.namePh')}
                value={venueForm.name}
                onChange={(e) => setVenueForm((prev) => ({ ...prev, name: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.shortNameLabel')}</label>
                <input
                  type="text"
                  placeholder={tt('set.venues.shortNamePh')}
                  value={venueForm.shortName}
                  onChange={(e) => setVenueForm((prev) => ({ ...prev, shortName: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.cityLabel')}</label>
                <input
                  type="text"
                  placeholder="Ferrol"
                  value={venueForm.city}
                  onChange={(e) => setVenueForm((prev) => ({ ...prev, city: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.addressLabel')}</label>
              <input
                type="text"
                placeholder="Avda. de Esteiro 44"
                value={venueForm.address}
                onChange={(e) => setVenueForm((prev) => ({ ...prev, address: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </AdminFormSection>

          <AdminFormSection>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.phoneLabel')}</label>
                <input
                  type="tel"
                  value={venueForm.phone}
                  onChange={(e) => setVenueForm((prev) => ({ ...prev, phone: e.target.value }))}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.emailLabel')}</label>
                <input
                  type="email"
                  value={venueForm.email}
                  onChange={(e) => setVenueForm((prev) => ({ ...prev, email: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.indoorLabel')}</label>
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
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('set.venues.outdoorLabel')}</label>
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
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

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
