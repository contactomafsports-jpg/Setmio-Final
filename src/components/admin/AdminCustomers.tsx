import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomerItem, PlayerGroup, PlayerGroupConvocatoria } from '../../types/database';
import { areAllFemaleNames, isFemalePlayerName } from '../../lib/demoMetrics';
import { adminT, formatAdminCurrency, formatAdminNumber } from '../../lib/adminI18n';
import { PlayerAvatar } from './modalShared';
import {
  Users,
  Search,
  Plus,
  UserPlus,
  CreditCard,
  Phone,
  Mail,
  Award,
  CheckCircle2,
  X,
  ExternalLink,
  Shield,
  Activity,
  Calendar,
  MessageCircle,
  Check,
  Send,
  Bell,
  Sparkles,
  Filter,
  Trash2,
  Edit3,
  ArrowRight,
  ChevronRight,
  Share2,
  Megaphone,
  Lock,
  Crown,
  Building2,
  UserCheck,
  Wallet,
  Clock,
} from 'lucide-react';
import { buildClubAdminPath, cleanVenueShortName, localizeVenueName } from '../../lib/bookingStatus';
import { AdminMemberProfile } from './AdminMemberProfile';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_ERROR_CLASS,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  AdminConfirmModal,
  AdminCheckbox,
  AdminFormSection,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminPlayerLevelSelector,
  AdminTaskSheet,
} from './AdminUI';

export type { CustomerItem };

export interface NewCustomerSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewCustomerSheet: React.FC<NewCustomerSheetProps> = ({ isOpen, onClose }) => {
  const {
    customers: customerList,
    addCustomer,
    isMultiVenue,
    getAccessibleVenues,
    selectedVenueId,
    triggerDemoToast,
    adminLanguage,
    currentTenant,
  } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtCurrency = (val: number) =>
    formatAdminCurrency(adminLanguage, val, currentTenant.currency || 'EUR');
  const fmtLevel = (val: number | string) =>
    formatAdminNumber(adminLanguage, Number(val) || 0, 2);
  const roleLabel = (name: string, opts?: { isMember?: boolean }) => {
    const isF = isFemalePlayerName(name);
    if (opts?.isMember === false) return tt(isF ? 'cust.nonMemberF' : 'cust.nonMember');
    return tt(isF ? 'cust.memberF' : 'cust.memberM');
  };

  const concreteVenues = getAccessibleVenues().filter((v) => v.id !== 'all');
  const defaultVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : concreteVenues[0]?.id || 'venue-san-mateo';

  const makeInitialForm = () => ({
    name: '',
    email: '',
    phone: '',
    level: 3.5,
    isMember: true,
    memberNum: `SM-${415 + customerList.length}`,
    position: 'Revés' as 'Drive' | 'Revés' | 'Ambas',
    hand: 'Diestro' as 'Diestro' | 'Zurdo',
    venueId: defaultVenueId,
    initialBalance: 0,
    feeAmount: 45,
    isZeroFee: false,
    chargeInitialFeeInPOS: true,
    initialFeePaymentMethod: 'card' as 'cash' | 'card' | 'app',
    recurringBilling: true,
    recurringBillingType: 'stripe' as 'stripe' | 'manual',
    recurringInterval: 'monthly' as 'monthly' | 'quarterly' | 'annual',
  });

  const [newPlayerForm, setNewPlayerForm] = useState(makeInitialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setNewPlayerForm(makeInitialForm());
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultVenueId]);

  const validateNewPlayer = () => {
    const errs: Record<string, string> = {};
    if (!newPlayerForm.name.trim()) errs.name = tt('cust.err.name');
    if (!newPlayerForm.email.trim()) {
      errs.email = tt('cust.err.emailReq');
    } else if (!/\S+@\S+\.\S+/.test(newPlayerForm.email)) {
      errs.email = tt('cust.err.emailBad');
    }
    if (!newPlayerForm.phone.trim()) {
      errs.phone = tt('cust.err.phoneReq');
    } else if (newPlayerForm.phone.replace(/[^\d]/g, '').length < 8) {
      errs.phone = tt('cust.err.phoneShort');
    }
    if (newPlayerForm.level < 1.0 || newPlayerForm.level > 7.0) {
      errs.level = tt('cust.err.level');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateNewPlayer()) return;

    const unitKey =
      newPlayerForm.recurringInterval === 'monthly'
        ? 'cust.unit.month'
        : newPlayerForm.recurringInterval === 'quarterly'
        ? 'cust.unit.quarter'
        : 'cust.unit.year';

    const feeText = newPlayerForm.isMember
      ? newPlayerForm.isZeroFee
        ? tt('cust.status.zeroFee')
        : tt('cust.status.activeFee', {
            amount: newPlayerForm.feeAmount,
            unit: tt(unitKey),
          })
      : tt('cust.sporadic');

    const newPlayer = addCustomer({
      name: newPlayerForm.name.trim(),
      email: newPlayerForm.email.trim().toLowerCase(),
      phone: newPlayerForm.phone.trim(),
      memberNum: newPlayerForm.isMember
        ? newPlayerForm.memberNum || `SM-${420 + customerList.length}`
        : tt('cust.nonMember'),
      level: Number(newPlayerForm.level),
      balance: Number(newPlayerForm.initialBalance) || 0,
      isMember: newPlayerForm.isMember,
      hand: newPlayerForm.hand,
      position: newPlayerForm.position,
      status: feeText,
      venueId: newPlayerForm.venueId,
    });

    const feeChargedNotice = newPlayerForm.isMember
      ? newPlayerForm.isZeroFee
        ? tt(isFemalePlayerName(newPlayerForm.name) ? 'cust.toast.zeroFeeF' : 'cust.toast.zeroFeeM')
        : newPlayerForm.chargeInitialFeeInPOS
        ? tt('cust.toast.posFee', {
            amount: fmtCurrency(newPlayerForm.feeAmount),
            method:
              newPlayerForm.initialFeePaymentMethod === 'cash'
                ? tt('cust.form.methodCash')
                : newPlayerForm.initialFeePaymentMethod === 'card'
                ? tt('cust.form.methodCard')
                : tt('cust.form.methodApp'),
          })
        : tt('cust.toast.pendingFee')
      : '';

    triggerDemoToast(
      tt('cust.toast.createdTitle'),
      tt('cust.toast.createdDesc', {
        name: newPlayer.name,
        level: fmtLevel(newPlayer.level),
        fee: feeChargedNotice,
      }),
      'success'
    );

    onClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={onClose}
      title={tt('cust.newClient')}
      eyebrow={tt('cust.form.eyebrow')}
      summaryLeft={
        newPlayerForm.isMember
          ? `${roleLabel(newPlayerForm.name)} ${newPlayerForm.memberNum}`
          : tt('cust.sporadic')
      }
      summaryRight={
        newPlayerForm.isMember && !newPlayerForm.isZeroFee
          ? fmtCurrency(newPlayerForm.feeAmount)
          : fmtCurrency(0)
      }
      cancelLabel={tt('common.cancel')}
      submitLabel={tt('cust.form.submit')}
      formId="new-customer-sheet-form"
    >
      <form
        id="new-customer-sheet-form"
        noValidate
        onSubmit={handleCreatePlayer}
        className="space-y-4 text-[#0B1A2D] dark:text-slate-100 antialiased"
      >
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>
            {tt('cust.form.personalTitle')}
          </h2>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {tt('cust.form.name')}
            </label>
            <input
              type="text"
              placeholder={tt('cust.form.namePh')}
              value={newPlayerForm.name}
              onChange={(e) => {
                setNewPlayerForm({ ...newPlayerForm, name: e.target.value });
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              className={ADMIN_INPUT_CLASS}
            />
            {errors.name && <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{errors.name}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('cust.form.email')}
              </label>
              <input
                type="email"
                placeholder="marcos@email.com"
                value={newPlayerForm.email}
                onChange={(e) => {
                  setNewPlayerForm({ ...newPlayerForm, email: e.target.value });
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                className={ADMIN_INPUT_CLASS}
              />
              {errors.email && <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{errors.email}</span>}
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('cust.form.phone')}
              </label>
              <input
                type="tel"
                placeholder="+34 600 11 22 33"
                value={newPlayerForm.phone}
                onChange={(e) => {
                  setNewPlayerForm({ ...newPlayerForm, phone: e.target.value });
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
              {errors.phone && <span className={`${ADMIN_FORM_ERROR_CLASS} block`}>{errors.phone}</span>}
            </div>
          </div>

          {isMultiVenue && concreteVenues.length > 1 && (
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('cust.form.venue')}
              </label>
              <select
                value={newPlayerForm.venueId}
                onChange={(e) => setNewPlayerForm({ ...newPlayerForm, venueId: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                {concreteVenues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {localizeVenueName(v.shortName || v.name, adminLanguage)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h2 className={ADMIN_FORM_SECTION_TITLE_CLASS}>
            {tt('cust.form.sportTitle')}
          </h2>

          <div className="space-y-3.5">
            <div>
              <AdminPlayerLevelSelector
                id="new-customer-level"
                label={tt('cust.form.levelLabel')}
                value={newPlayerForm.level}
                onChange={(next) => setNewPlayerForm({ ...newPlayerForm, level: next })}
              />
              {errors.level && <span className={`${ADMIN_FORM_ERROR_CLASS} block mt-1`}>{errors.level}</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('cust.form.position')}
                </label>
                <select
                  value={newPlayerForm.position}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, position: e.target.value as 'Drive' | 'Revés' | 'Ambas' })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Revés">{tt('cust.posReves')}</option>
                  <option value="Drive">{tt('cust.posDrive')}</option>
                  <option value="Ambas">{tt('cust.posBoth')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('cust.form.hand')}
                </label>
                <select
                  value={newPlayerForm.hand}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, hand: e.target.value as 'Diestro' | 'Zurdo' })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Diestro">{tt('cust.handRightM')}</option>
                  <option value="Zurdo">{tt('cust.handLeftM')}</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className={ADMIN_FORM_SECTION_CLASS}>
          <label className="flex items-center gap-2.5 cursor-pointer font-bold text-[14px] text-[#0B1A2D] dark:text-white">
            <AdminCheckbox
              checked={newPlayerForm.isMember}
              onChange={(e) => setNewPlayerForm({ ...newPlayerForm, isMember: e.target.checked })}
              size="sm"
            />
            <span>{tt('cust.form.isMember')}</span>
          </label>

          {newPlayerForm.isMember && (
            <div className="space-y-4 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.form.memberNum')}
                  </label>
                  <input
                    type="text"
                    value={newPlayerForm.memberNum}
                    onChange={(e) => setNewPlayerForm({ ...newPlayerForm, memberNum: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.form.initialBalance')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    value={newPlayerForm.initialBalance}
                    onChange={(e) => setNewPlayerForm({ ...newPlayerForm, initialBalance: parseFloat(e.target.value) || 0 })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                <AdminCheckbox
                  checked={newPlayerForm.isZeroFee}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, isZeroFee: e.target.checked })}
                  size="sm"
                />
                <span>{tt('cust.form.zeroFee')}</span>
              </label>

              {!newPlayerForm.isZeroFee && (
                <div className="space-y-3.5 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className={ADMIN_FORM_LABEL_CLASS}>
                        {tt('cust.form.initialFee')}
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="5"
                        value={newPlayerForm.feeAmount}
                        onChange={(e) => setNewPlayerForm({ ...newPlayerForm, feeAmount: parseFloat(e.target.value) || 0 })}
                        className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                      />
                    </div>
                    <div>
                      <label className={ADMIN_FORM_LABEL_CLASS}>
                        {tt('cust.form.interval')}
                      </label>
                      <select
                        value={newPlayerForm.recurringInterval}
                        onChange={(e) => setNewPlayerForm({ ...newPlayerForm, recurringInterval: e.target.value as 'monthly' | 'quarterly' | 'annual' })}
                        className={ADMIN_INPUT_CLASS}
                      >
                        <option value="monthly">{tt('cust.form.intervalMonthly')}</option>
                        <option value="quarterly">{tt('cust.form.intervalQuarterly')}</option>
                        <option value="annual">{tt('cust.form.intervalAnnual')}</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 cursor-pointer text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                      <AdminCheckbox
                        checked={newPlayerForm.chargeInitialFeeInPOS}
                        onChange={(e) => setNewPlayerForm({ ...newPlayerForm, chargeInitialFeeInPOS: e.target.checked })}
                        size="sm"
                      />
                      <span>{tt('cust.form.chargePOS')}</span>
                    </label>

                    {newPlayerForm.chargeInitialFeeInPOS && (
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {([
                          { id: 'card', label: tt('cust.form.methodCard') },
                          { id: 'cash', label: tt('cust.form.methodCash') },
                          { id: 'app', label: tt('cust.form.methodApp') },
                        ] as const).map((method) => (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setNewPlayerForm({ ...newPlayerForm, initialFeePaymentMethod: method.id })}
                            className={`min-h-[42px] px-3 rounded-full text-[13px] font-bold border transition cursor-pointer ${
                              newPlayerForm.initialFeePaymentMethod === method.id
                                ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                                : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                            }`}
                          >
                            {method.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                    <label className="flex items-center gap-2.5 cursor-pointer text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                      <AdminCheckbox
                        checked={newPlayerForm.recurringBilling}
                        onChange={(e) => setNewPlayerForm({ ...newPlayerForm, recurringBilling: e.target.checked })}
                        size="sm"
                      />
                      <span>{tt('cust.form.recurring')}</span>
                    </label>

                    {newPlayerForm.recurringBilling && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setNewPlayerForm({ ...newPlayerForm, recurringBillingType: 'stripe' })}
                          className={`min-h-[42px] px-3 rounded-full text-[13px] font-bold border transition cursor-pointer ${
                            newPlayerForm.recurringBillingType === 'stripe'
                              ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {tt('cust.form.recStripe')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewPlayerForm({ ...newPlayerForm, recurringBillingType: 'manual' })}
                          className={`min-h-[42px] px-3 rounded-full text-[13px] font-bold border transition cursor-pointer ${
                            newPlayerForm.recurringBillingType === 'manual'
                              ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                          }`}
                        >
                          {tt('cust.form.recManual')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </form>
    </AdminFormSheet>
  );
};

export const NewCustomerPage: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  return <AdminCustomers defaultOpenNewCustomer={true} onNewCustomerBack={onBack} />;
};

export const AdminCustomers: React.FC<{
  defaultOpenNewCustomer?: boolean;
  onNewCustomerBack?: () => void;
}> = ({ defaultOpenNewCustomer = false, onNewCustomerBack }) => {
  const {
    currentTenant,
    triggerDemoToast,
    selectedCustomerId,
    setSelectedCustomerId,
    playerOriginTab,
    setPlayerOriginTab,
    setAdminTab,
    customers: customerList,
    updateCustomer,
    deleteCustomer,
    playerGroups,
    createPlayerGroup,
    updatePlayerGroup,
    deletePlayerGroup,
    groupConvocatorias,
    sendGroupConvocatoria,
    isMultiVenue,
    venues,
    getAccessibleVenues,
    selectedVenueId,
    isConsolidatedView,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    adminLanguage,
    currentUser,
  } = useApp();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';
  const tt = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtCurrency = (val: number) =>
    formatAdminCurrency(adminLanguage, val, currentTenant.currency || 'EUR');
  const fmtLevel = (val: number | string) =>
    formatAdminNumber(adminLanguage, Number(val) || 0, 2);
  const roleLabel = (name: string, opts?: { isMember?: boolean }) => {
    const isF = isFemalePlayerName(name);
    if (opts?.isMember === false) return tt(isF ? 'cust.nonMemberF' : 'cust.nonMember');
    return tt(isF ? 'cust.memberF' : 'cust.memberM');
  };

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'members' | 'non_members'>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);
  const [publicProfileModalCustomer, setPublicProfileModalCustomer] = useState<CustomerItem | null>(null);

  // Estados de Edición y Eliminación de Miembros / Socios
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerItem | null>(null);
  const [editCustomerForm, setEditCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    memberNum: '',
    level: 3.5,
    balance: 0,
    isMember: true,
    position: 'Revés',
    hand: 'Diestro',
    status: 'Activo (Al día)',
  });

  // Subtab: Socios CRM vs Grupos / Listas de Distribución (Sustituto de WhatsApp)
  const [crmSubTab, setCrmSubTab] = useState<'members' | 'groups'>(() => {
    if (typeof window !== 'undefined') {
      const returnView = window.sessionStorage.getItem('setmio_customers_return_subview');
      if (returnView === 'groups' || returnView === 'members') {
        window.sessionStorage.removeItem('setmio_customers_return_subview');
        return returnView;
      }
      if (window.location.pathname.endsWith('/grupos')) {
        return 'groups';
      }
    }
    return 'members';
  });
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [isNewCustomerSheetOpen, setIsNewCustomerSheetOpen] = useState<boolean>(defaultOpenNewCustomer);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (defaultOpenNewCustomer) {
      setIsNewCustomerSheetOpen(true);
    }
  }, [defaultOpenNewCustomer]);

  useEffect(() => {
    const savedY = consumeScrollSnapshot('origin:customers');
    if (typeof savedY === 'number') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setIsActionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [groupSearch, setGroupSearch] = useState('');
  const [groupCategoryFilter, setGroupCategoryFilter] = useState<'all' | 'level' | 'academy' | 'venue' | 'social'>('all');
  const [isNewGroupModalOpen, setIsNewGroupModalOpen] = useState(false);
  const [isConvocatoriaModalOpen, setIsConvocatoriaModalOpen] = useState(false);
  const [isGroupMembersModalOpen, setIsGroupMembersModalOpen] = useState(false);
  const [selectedGroupForAction, setSelectedGroupForAction] = useState<PlayerGroup | null>(null);
  const [forcePreviewGroups, setForcePreviewGroups] = useState(false);

  // Estados de Edición y Eliminación de Grupos
  const [editingGroup, setEditingGroup] = useState<PlayerGroup | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<PlayerGroup | null>(null);
  const [editGroupForm, setEditGroupForm] = useState({
    name: '',
    category: 'level' as 'level' | 'academy' | 'venue' | 'social',
    description: '',
    minLevel: '3.50',
    maxLevel: '4.00',
  });

  // Estado para gestión masiva de miembros e historial de notificaciones en un grupo
  const [groupMembersTab, setGroupMembersTab] = useState<'current' | 'bulk' | 'history'>('current');
  const [bulkMemberSearch, setBulkMemberSearch] = useState('');
  const [selectedBulkMemberNames, setSelectedBulkMemberNames] = useState<string[]>([]);

  // New Group Form state
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCategory, setNewGroupCategory] = useState<'level' | 'academy' | 'venue' | 'social'>('level');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [newGroupMinLevel, setNewGroupMinLevel] = useState('3.50');
  const [newGroupMaxLevel, setNewGroupMaxLevel] = useState('4.00');
  const [selectedPlayerNamesForGroup, setSelectedPlayerNamesForGroup] = useState<string[]>([]);

  // Convocatoria Form state
  const [convocatoriaSubject, setConvocatoriaSubject] = useState('');
  const [convocatoriaMessage, setConvocatoriaMessage] = useState('');
  const [convocatoriaType, setConvocatoriaType] = useState<'match' | 'class' | 'general'>('match');
  const clubHostname =
    currentTenant.domains?.find((d) => d.isPrimary)?.hostname ||
    currentTenant.domains?.[0]?.hostname ||
    `${currentTenant.slug || 'club'}.es`;
  const [convocatoriaUrl, setConvocatoriaUrl] = useState(`https://${clubHostname}/partidas`);
  const [convocatoriaChannels, setConvocatoriaChannels] = useState<('push' | 'email' | 'whatsapp')[]>(['push', 'email', 'whatsapp']);

  React.useEffect(() => {
    const handleUrlPlayer = () => {
      const rawPathname = typeof window !== 'undefined' ? window.location.pathname : '';
      const pathname = rawPathname.replace(/^\/(?:club|p)\/[^/]+/, '') || '/';

      // Chequear si es ruta directa al módulo de grupos (/admin/socios/grupos, etc.)
      if (
        pathname === '/admin/socios/grupos' ||
        pathname === '/admin/grupos' ||
        pathname === '/gestion/socios/grupos' ||
        pathname === '/gestion/jugadores/grupos' ||
        pathname.endsWith('/grupos')
      ) {
        setCrmSubTab('groups');
        setSelectedCustomer(null);
        setSelectedCustomerId(null);
        return;
      }

      // Si la URL es la lista general (/socios, /crm, /gestion/clientes, etc.), forzar lista general
      if (
        pathname === '/socios' ||
        pathname === '/crm' ||
        pathname === '/admin/socios' ||
        pathname === '/admin/crm' ||
        pathname === '/gestion/socios' ||
        pathname === '/gestion/crm' ||
        pathname === '/gestion/clientes' ||
        pathname === '/gestion/jugadores' ||
        pathname === '/jugadores'
      ) {
        setSelectedCustomer(null);
        setSelectedCustomerId(null);
        return;
      }

      // Check all individual profile paths
      let targetSlug = '';
      if (pathname.includes('/gestion/clientes/')) {
        targetSlug = pathname.split('/gestion/clientes/')[1]?.toLowerCase().trim() || '';
      } else if (pathname.includes('/admin/socios/')) {
        targetSlug = pathname.split('/admin/socios/')[1]?.toLowerCase().trim() || '';
      } else if (pathname.includes('/gestion/socios/')) {
        targetSlug = pathname.split('/gestion/socios/')[1]?.toLowerCase().trim() || '';
      } else if (pathname.includes('/socios/')) {
        targetSlug = pathname.split('/socios/')[1]?.toLowerCase().trim() || '';
      } else if (pathname.includes('/gestion/jugadores/')) {
        targetSlug = pathname.split('/gestion/jugadores/')[1]?.toLowerCase().trim() || '';
      } else if (pathname.includes('/jugadores/')) {
        targetSlug = pathname.split('/jugadores/')[1]?.toLowerCase().trim() || '';
      }

      if (targetSlug === 'nuevo') return;
      if (targetSlug === 'grupos') {
        setCrmSubTab('groups');
        setSelectedCustomer(null);
        setSelectedCustomerId(null);
        return;
      }

      const lookupKey = targetSlug || selectedCustomerId || '';

      if (lookupKey) {
        const cleanKey = lookupKey.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
        const found = customerList.find(
          (c) =>
            c.id.toLowerCase() === lookupKey.toLowerCase() ||
            c.name.toLowerCase() === lookupKey.toLowerCase() ||
            c.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') === cleanKey ||
            c.name.toLowerCase().includes(lookupKey.toLowerCase()) ||
            cleanKey.includes(c.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'))
        );

        if (found) {
          setSelectedCustomer(found);
          return;
        }

        const fallbackPlayerName = selectedCustomerId || lookupKey.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
        const dynamicPlayer: CustomerItem = {
          id: `c-${cleanKey || 'temp'}`,
          name: fallbackPlayerName,
          email: `${cleanKey || 'jugador'}@galiciapadel.com`,
          phone: '+34 600 00 00 00',
          memberNum: 'No socio',
          level: 3.5,
          balance: 0,
          isMember: false,
          matches: 0,
          hand: 'Diestro',
          position: 'Ambas',
          status: 'Esporádico',
        };
        setSelectedCustomer(dynamicPlayer);
        return;
      }

      if (!selectedCustomerId && !targetSlug) {
        setSelectedCustomer(null);
      }
    };

    handleUrlPlayer();
    window.addEventListener('popstate', handleUrlPlayer);
    return () => window.removeEventListener('popstate', handleUrlPlayer);
  }, [customerList, selectedCustomerId, setSelectedCustomerId]);

  const handleSelectCustomer = (customer: CustomerItem) => {
    saveScrollSnapshot('origin:customers_profile');
    setSelectedCustomer(customer);
    setSelectedCustomerId(customer.id);
    const slug = customer.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(`/gestion/clientes/${slug}`, currentTenant.slug));
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };
  const realVenues = React.useMemo(
    () => (getAccessibleVenues() || venues || []).filter((v) => v.id !== 'all'),
    [getAccessibleVenues, venues]
  );
  const isMultiVenueActive = !isReception && Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isReception &&
    (!isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all');
  const effectiveScopedVenueId = isReception
    ? (selectedVenueId && selectedVenueId !== 'all' ? selectedVenueId : (realVenues[0]?.id || 'venue-san-mateo'))
    : selectedVenueId;

  const getVenueLabelById = (venueId?: string) => {
    const vId = venueId || realVenues[0]?.id;
    const matched = realVenues.find((v) => v.id === vId);
    return cleanVenueShortName(matched?.shortName || matched?.name, vId);
  };

  // Venue-filtered customers & groups
  const venueScopedCustomers = React.useMemo(() => {
    if (isAllVenues) {
      return customerList;
    }
    const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
    return customerList.filter((c) => (c.venueId || defaultVenueId) === effectiveScopedVenueId);
  }, [customerList, isAllVenues, realVenues, effectiveScopedVenueId]);

  const venueScopedGroups = React.useMemo(() => {
    if (isAllVenues) return playerGroups;
    const activeVenue = realVenues.find((v) => v.id === effectiveScopedVenueId);
    const activeShort = cleanVenueShortName(activeVenue?.shortName || activeVenue?.name, effectiveScopedVenueId).toLowerCase();
    return playerGroups.filter((g) => {
      const gVenueId = (g as { venueId?: string }).venueId;
      if (gVenueId) return gVenueId === effectiveScopedVenueId;
      if (g.category === 'venue') {
        const text = `${g.name} ${g.description}`.toLowerCase();
        return text.includes(activeShort);
      }
      return false;
    });
  }, [isAllVenues, playerGroups, realVenues, effectiveScopedVenueId]);

  const venueScopedConvocatorias = React.useMemo(() => {
    const visibleGroupIds = new Set(venueScopedGroups.map((g) => g.id));
    return groupConvocatorias.filter((c) => visibleGroupIds.has(c.groupId));
  }, [groupConvocatorias, venueScopedGroups]);

  const uniqueGroupMemberCount = React.useMemo(() => {
    const uniqueNames = new Set<string>();
    venueScopedGroups.forEach((g) => {
      (g.playerNames || []).forEach((name) => {
        const trimmed = name.trim();
        if (trimmed) uniqueNames.add(trimmed.toLowerCase());
      });
    });
    return uniqueNames.size;
  }, [venueScopedGroups]);

  // Handlers de Edición y Eliminación de Miembros / Clientes
  const handleOpenEditCustomer = (cust: CustomerItem) => {
    setEditingCustomer(cust);
    setEditCustomerForm({
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      memberNum: cust.memberNum,
      level: cust.level,
      balance: cust.balance,
      isMember: cust.isMember,
      position: cust.position || 'Revés',
      hand: cust.hand || 'Diestro',
      status:
        cust.status ||
        (cust.isMember
          ? `Activo (${roleLabel(cust.name)})`
          : roleLabel(cust.name, { isMember: false })),
    });
  };

  const handleSaveEditCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;

    updateCustomer(editingCustomer.id, {
      name: editCustomerForm.name.trim(),
      email: editCustomerForm.email.trim().toLowerCase(),
      phone: editCustomerForm.phone.trim(),
      memberNum: editCustomerForm.isMember
        ? (editCustomerForm.memberNum || editingCustomer.memberNum)
        : roleLabel(editCustomerForm.name, { isMember: false }),
      level: Number(editCustomerForm.level),
      balance: isReception ? editingCustomer.balance : Number(editCustomerForm.balance),
      isMember: editCustomerForm.isMember,
      position: editCustomerForm.position,
      hand: editCustomerForm.hand,
      status: editCustomerForm.isMember
        ? (editingCustomer.status?.includes('Activo')
            ? editingCustomer.status
            : `Activo (${roleLabel(editCustomerForm.name)})`)
        : roleLabel(editCustomerForm.name, { isMember: false }),
    });

    setEditingCustomer(null);
    triggerDemoToast(
      tt(isFemalePlayerName(editCustomerForm.name) ? 'cust.toast.updatedF' : 'cust.toast.updatedM'),
      tt('cust.toast.updatedDesc', { name: editCustomerForm.name }),
      'success'
    );
  };

  const handleConfirmDeleteCustomer = () => {
    if (!customerToDelete) return;
    deleteCustomer(customerToDelete.id);

    triggerDemoToast(
      tt(isFemalePlayerName(customerToDelete.name) ? 'cust.toast.deletedF' : 'cust.toast.deletedM'),
      tt('cust.toast.deletedDesc', { name: customerToDelete.name }),
      'info'
    );
    setCustomerToDelete(null);
  };

  // Handlers de Edición y Eliminación de Grupos
  const handleOpenEditGroup = (group: PlayerGroup) => {
    setEditingGroup(group);
    setEditGroupForm({
      name: group.name,
      category: group.category,
      description: group.description,
      minLevel: group.minLevel !== undefined ? group.minLevel.toFixed(2) : '3.50',
      maxLevel: group.maxLevel !== undefined ? group.maxLevel.toFixed(2) : '4.00',
    });
  };

  const handleSaveEditGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGroup) return;

    const minL = editGroupForm.minLevel ? parseFloat(editGroupForm.minLevel) : undefined;
    const maxL = editGroupForm.maxLevel ? parseFloat(editGroupForm.maxLevel) : undefined;

    updatePlayerGroup(editingGroup.id, {
      name: editGroupForm.name.trim(),
      category: editGroupForm.category,
      description: editGroupForm.description.trim(),
      minLevel: minL,
      maxLevel: maxL,
    });

    setEditingGroup(null);
    triggerDemoToast(
      tt('grp.toast.updated'),
      tt('grp.toast.updatedDesc', { name: editGroupForm.name }),
      'success'
    );
  };

  const handleConfirmDeleteGroup = () => {
    if (!groupToDelete) return;
    deletePlayerGroup(groupToDelete.id);
    triggerDemoToast(
      tt('grp.toast.deleted'),
      tt('grp.toast.deletedDesc', { name: groupToDelete.name }),
      'info'
    );
    setGroupToDelete(null);
  };

  // Handlers de gestión masiva de miembros en grupos
  const handleBulkAddMembersToGroup = (playerNamesToAdd: string[]) => {
    if (!selectedGroupForAction || playerNamesToAdd.length === 0) return;
    const currentNames = selectedGroupForAction.playerNames || [];
    const newNames = Array.from(new Set([...currentNames, ...playerNamesToAdd]));
    const updatedMembersData = customerList
      .filter((c) => newNames.includes(c.name))
      .map((c) => ({
        id: c.id,
        name: c.name,
        level: c.level,
        phone: c.phone,
        email: c.email,
        isMember: c.isMember,
        avatarUrl: c.avatarUrl,
      }));

    updatePlayerGroup(selectedGroupForAction.id, {
      playerNames: newNames,
      memberCount: newNames.length,
      members: updatedMembersData,
    });

    setSelectedGroupForAction((prev) =>
      prev
        ? {
            ...prev,
            playerNames: newNames,
            memberCount: newNames.length,
            members: updatedMembersData,
          }
        : null
    );

    setSelectedBulkMemberNames([]);
    triggerDemoToast(
      tt('grp.toast.added'),
      tt('grp.toast.addedDesc', {
        count: playerNamesToAdd.length,
        name: selectedGroupForAction.name,
      }),
      'success'
    );
  };

  const handleBulkRemoveMembersFromGroup = (playerNamesToRemove: string[]) => {
    if (!selectedGroupForAction || playerNamesToRemove.length === 0) return;
    const currentNames = selectedGroupForAction.playerNames || [];
    const newNames = currentNames.filter((n) => !playerNamesToRemove.includes(n));
    const updatedMembersData = customerList
      .filter((c) => newNames.includes(c.name))
      .map((c) => ({
        id: c.id,
        name: c.name,
        level: c.level,
        phone: c.phone,
        email: c.email,
        isMember: c.isMember,
        avatarUrl: c.avatarUrl,
      }));

    updatePlayerGroup(selectedGroupForAction.id, {
      playerNames: newNames,
      memberCount: newNames.length,
      members: updatedMembersData,
    });

    setSelectedGroupForAction((prev) =>
      prev
        ? {
            ...prev,
            playerNames: newNames,
            memberCount: newNames.length,
            members: updatedMembersData,
          }
        : null
    );

    setSelectedBulkMemberNames([]);
    triggerDemoToast(
      tt('grp.toast.removed'),
      tt('grp.toast.removedDesc', {
        count: playerNamesToRemove.length,
        name: selectedGroupForAction.name,
      }),
      'info'
    );
  };

  // Grupos y Convocatorias Handlers (disponible sin bloqueo en demo admin)
  const isProOrEnterprise = true || forcePreviewGroups;

  const restoreCustomersOriginScroll = () => {
    const savedY = consumeScrollSnapshot('origin:customers');
    if (typeof savedY === 'number') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
        });
      });
    }
  };

  const handleOpenNewGroupModal = () => {
    saveScrollSnapshot('origin:customers');
    setNewGroupName('');
    setNewGroupCategory('level');
    setNewGroupDescription('');
    setNewGroupMinLevel('3.50');
    setNewGroupMaxLevel('4.00');
    const matching = customerList
      .filter((c) => c.level >= 3.5 && c.level <= 4.0)
      .map((c) => c.name);
    setSelectedPlayerNamesForGroup(matching);
    setIsNewGroupModalOpen(true);
  };

  const handleCloseNewGroupModal = () => {
    setIsNewGroupModalOpen(false);
    restoreCustomersOriginScroll();
  };

  const handleLevelFilterAutoSelect = (min: number, max: number) => {
    const matching = customerList
      .filter((c) => c.level >= min && c.level <= max)
      .map((c) => c.name);
    setSelectedPlayerNamesForGroup(matching);
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      triggerDemoToast(tt('grp.toast.nameReq'), tt('grp.toast.nameReqDesc'), 'warning');
      return;
    }
    const minL = newGroupMinLevel ? parseFloat(newGroupMinLevel) : undefined;
    const maxL = newGroupMaxLevel ? parseFloat(newGroupMaxLevel) : undefined;

    const membersData = customerList
      .filter((c) => selectedPlayerNamesForGroup.includes(c.name))
      .map((c) => ({
        id: c.id,
        name: c.name,
        level: c.level,
        phone: c.phone,
        email: c.email,
        isMember: c.isMember,
        avatarUrl: c.avatarUrl,
      }));

    createPlayerGroup({
      name: newGroupName.trim(),
      category: newGroupCategory,
      description:
        newGroupDescription.trim() ||
        `${tt('grp.new.section')}: ${newGroupName}`,
      minLevel: minL,
      maxLevel: maxL,
      memberCount: selectedPlayerNamesForGroup.length,
      playerNames: selectedPlayerNamesForGroup,
      members: membersData,
      isWhatsAppReplacement: true,
    });

    setIsNewGroupModalOpen(false);
    restoreCustomersOriginScroll();
  };

  const formatNotificationChannels = (channels: PlayerGroupConvocatoria['channels']) => {
    const labels: Record<'push' | 'email' | 'whatsapp', string> = {
      push: 'App Push',
      email: 'Email',
      whatsapp: 'WhatsApp',
    };
    const safeChannels: ('push' | 'email' | 'whatsapp')[] =
      channels && channels.length > 0 ? channels : ['push'];
    const unique = Array.from(new Set(safeChannels));
    return unique.map((ch) => labels[ch]).join(' + ');
  };

  const liveSelectedGroup = selectedGroupForAction
    ? playerGroups.find((g) => g.id === selectedGroupForAction.id) || selectedGroupForAction
    : null;

  const selectedGroupNotifications = liveSelectedGroup
    ? groupConvocatorias.filter((c) => c.groupId === liveSelectedGroup.id)
    : [];

  const handleOpenConvocatoriaModal = (group: PlayerGroup) => {
    const live = playerGroups.find((g) => g.id === group.id) || group;
    setSelectedGroupForAction(live);
    setConvocatoriaSubject(
      tt('grp.notif.defaultSubj', { club: currentTenant.shortName, group: live.name })
    );
    setConvocatoriaMessage(
      tt('grp.notif.defaultMsg', { group: live.name })
    );
    setConvocatoriaType(live.category === 'academy' ? 'class' : 'match');
    setConvocatoriaUrl(`https://${clubHostname}/partidas`);
    setConvocatoriaChannels(['push', 'email', 'whatsapp']);
    setIsConvocatoriaModalOpen(true);
  };

  const submitGroupNotification = (isTest: boolean) => {
    if (!liveSelectedGroup) return;
    if (!convocatoriaSubject.trim()) {
      triggerDemoToast(tt('grp.toast.subjReq'), tt('grp.toast.subjReqDesc'), 'warning');
      return;
    }
    if (convocatoriaChannels.length === 0) {
      triggerDemoToast(tt('grp.toast.chReq'), tt('grp.toast.chReqDesc'), 'warning');
      return;
    }

    sendGroupConvocatoria({
      groupId: liveSelectedGroup.id,
      groupName: liveSelectedGroup.name,
      type: convocatoriaType,
      title: convocatoriaSubject.trim(),
      message: convocatoriaMessage.trim() || convocatoriaSubject.trim(),
      actionUrl: convocatoriaUrl.trim(),
      recipientsCount: isTest ? 1 : liveSelectedGroup.memberCount,
      channels: convocatoriaChannels,
      isTest,
    });

    setIsConvocatoriaModalOpen(false);
    setGroupMembersTab('history');
    setIsGroupMembersModalOpen(true);
  };

  const handleSendConvocatoriaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitGroupNotification(false);
  };

  const handleSendTestConvocatoria = () => {
    submitGroupNotification(true);
  };

  const handleWhatsAppShare = () => {
    if (!selectedGroupForAction) return;
    const text = `🎾 *CONVOCATORIA OFICIAL ${currentTenant.name.toUpperCase()}*\n\n📢 *${convocatoriaSubject}*\n${convocatoriaMessage}\n\n👉 *Reserva y paga tu plaza directamente aquí:* ${convocatoriaUrl}`;
    const encoded = encodeURIComponent(text);
    if (typeof window !== 'undefined') {
      window.open(`https://wa.me/?text=${encoded}`, '_blank');
    }
  };

  const filteredGroups = venueScopedGroups.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(groupSearch.toLowerCase()) ||
      g.description.toLowerCase().includes(groupSearch.toLowerCase());
    const matchesCat =
      groupCategoryFilter === 'all' || g.category === groupCategoryFilter;
    return matchesSearch && matchesCat;
  });

  const filtered = venueScopedCustomers.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    const matchType =
      filterType === 'all' ||
      (filterType === 'members' && c.isMember) ||
      (filterType === 'non_members' && !c.isMember);
    return matchSearch && matchType;
  });

  const activeCustomer = selectedCustomer
    ? customerList.find((c) => c.id === selectedCustomer.id) || selectedCustomer
    : null;

  if (activeCustomer) {
    return (
      <AdminMemberProfile
        member={activeCustomer}
        onBack={() => {
          setSelectedCustomer(null);
          setSelectedCustomerId(null);
          if (playerOriginTab) {
            const origin = playerOriginTab;
            setPlayerOriginTab(null);
            setAdminTab(origin);
            return;
          }
          if (typeof window !== 'undefined') {
            window.history.pushState({}, '', buildClubAdminPath('/gestion/clientes', currentTenant.slug));
            const savedY = consumeScrollSnapshot('origin:customers_profile');
            if (typeof savedY === 'number') {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
                });
              });
            } else {
              window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            }
          }
        }}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* Cabecera Estándar con Selector de Sede Unificado (Filtro con Todas) */}
      <AdminSectionHeader
        title={tt('cust.title')}
        allowAllVenues={!isReception}
        rightDatum={
          <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
            {crmSubTab === 'members'
              ? tt('cust.countClients', { count: venueScopedCustomers.length })
              : tt('cust.countGroups', { count: venueScopedGroups.length })}
          </span>
        }
        rightSlot={
          <div className="relative shrink-0" ref={actionMenuRef}>
            <button
              type="button"
              onClick={() => setIsActionMenuOpen((prev) => !prev)}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
              title={tt('cust.menuAria')}
              aria-label={tt('cust.menuAria')}
              aria-expanded={isActionMenuOpen}
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>

            {isActionMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-150 motion-reduce:animate-none">
                <button
                  type="button"
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    saveScrollSnapshot('origin:customers');
                    setIsNewCustomerSheetOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{tt('cust.newClient')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    handleOpenNewGroupModal();
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{tt('cust.newGroup')}</span>
                </button>
              </div>
            )}
          </div>
        }
      />

      {/* Selector de Pestañas Consistente con el Sistema de Diseño Global */}
      <AdminHorizontalScroll
        fadeSurface="page"
        bleedOnMobile
        activeKey={crmSubTab}
        trackClassName="flex items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={crmSubTab === 'members'}
          onClick={() => {
            setCrmSubTab('members');
            if (typeof window !== 'undefined') {
              window.history.pushState({}, '', buildClubAdminPath('/gestion/clientes', currentTenant.slug));
            }
          }}
          className={`${ADMIN_CHIP_BASE} ${
            crmSubTab === 'members' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span>{tt('cust.tabClients', { count: venueScopedCustomers.length })}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={crmSubTab === 'groups'}
          onClick={() => {
            setCrmSubTab('groups');
            if (typeof window !== 'undefined') {
              window.history.pushState({}, '', buildClubAdminPath('/gestion/clientes/grupos', currentTenant.slug));
            }
          }}
          className={`${ADMIN_CHIP_BASE} ${
            crmSubTab === 'groups' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{tt('cust.tabGroups', { count: venueScopedGroups.length })}</span>
        </button>
      </AdminHorizontalScroll>

      {/* VISTA 1: DIRECTORIO DE CLIENTES */}
      {crmSubTab === 'members' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <AdminKPIStrip
            items={[
              {
                id: 'crm-total',
                label: tt('cust.kpi.clients'),
                value: venueScopedCustomers.length,
                icon: Users,
              },
              {
                id: 'crm-members',
                label: tt('cust.kpi.members'),
                value: venueScopedCustomers.filter((c) => c.isMember).length,
                icon: UserCheck,
                hint: tt('cust.kpi.pctTotal', {
                  pct: Math.round(
                    (venueScopedCustomers.filter((c) => c.isMember).length /
                      (venueScopedCustomers.length || 1)) *
                      100
                  ),
                }),
              },
              ...(!isReception
                ? [
                    {
                      id: 'crm-wallet',
                      label: tt('cust.kpi.wallet'),
                      value: fmtCurrency(
                        venueScopedCustomers.reduce((sum, c) => sum + (c.balance || 0), 0)
                      ),
                      icon: Wallet,
                      accent: true,
                    },
                  ]
                : []),
              {
                id: 'crm-level',
                label: tt('cust.kpi.avgLevel'),
                value: fmtLevel(
                  venueScopedCustomers.reduce((sum, c) => sum + (c.level || 3.5), 0) /
                    (venueScopedCustomers.length || 1)
                ),
                icon: Activity,
              },
            ]}
          />

          {/* Cabecera Fija (Sticky) para Búsqueda y Filtros a Ancho Completo */}
          <div className="sticky top-14 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/10 transition-colors">
            <div className="flex flex-col gap-2.5 w-full">
              <div className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tt('cust.searchPh')}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-full text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition shadow-2xs"
                />
              </div>

              <AdminHorizontalScroll fadeSurface="page" bleedOnMobile activeKey={filterType} trackClassName="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={filterType === 'all'}
                  onClick={() => setFilterType('all')}
                  className={`${ADMIN_CHIP_BASE} ${
                    filterType === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('cust.filterAll', { count: venueScopedCustomers.length })}
                </button>
                <button
                  type="button"
                  aria-pressed={filterType === 'members'}
                  onClick={() => setFilterType('members')}
                  className={`${ADMIN_CHIP_BASE} ${
                    filterType === 'members' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('cust.filterMembers', { count: venueScopedCustomers.filter((c) => c.isMember).length })}
                </button>
                <button
                  type="button"
                  aria-pressed={filterType === 'non_members'}
                  onClick={() => setFilterType('non_members')}
                  className={`${ADMIN_CHIP_BASE} ${
                    filterType === 'non_members' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {tt('cust.filterNonMembers', { count: venueScopedCustomers.filter((c) => !c.isMember).length })}
                </button>
              </AdminHorizontalScroll>
            </div>
          </div>

          {/* Listado en tarjeta-fila del sistema global */}
          <div className="mb-8 space-y-2.5">
            {filtered.length === 0 ? (
              <div className="py-12 px-4 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs text-center space-y-3">
                <Users className="w-7 h-7 mx-auto text-[#64748B] dark:text-slate-400" />
                <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                  {tt('cust.emptyTitle')}
                </p>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {tt('cust.emptyDesc')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setFilterType('all');
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer"
                >
                  {tt('cust.clearFilters')}
                </button>
              </div>
            ) : (
              filtered.map((customer) => {
                const venueLabel =
                  isMultiVenueActive && isAllVenues ? getVenueLabelById(customer.venueId) : '';
                const secondaryDatum = venueLabel
                  ? `${tt('cust.level', { level: fmtLevel(customer.level) })} · ${venueLabel}`
                  : tt('cust.level', { level: fmtLevel(customer.level) });

                return (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => handleSelectCustomer(customer)}
                    className="w-full min-h-[78px] px-3.5 py-3 sm:px-4 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/60 flex items-center justify-between gap-3 text-left transition cursor-pointer group active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PlayerAvatar
                        name={customer.name}
                        avatar={customer.avatarUrl}
                        customers={customerList}
                        size="md"
                        className="!w-11 !h-11 !rounded-full"
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className="font-bold text-[14.5px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white break-words"
                          title={customer.name}
                        >
                          {customer.name}
                        </div>
                        <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                          {secondaryDatum}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {customer.isMember ? (
                        <span
                          className="px-2.5 py-1 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold tabular-nums whitespace-nowrap"
                          title={`${roleLabel(customer.name)} ${customer.memberNum}`}
                        >
                          {roleLabel(customer.name)} {customer.memberNum}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 text-[11px] font-semibold whitespace-nowrap">
                          {roleLabel(customer.name, { isMember: false })}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* VISTA 2: MÓDULO DE GRUPO Y CONVOCATORIAS */}
      {crmSubTab === 'groups' && (
        <div className="space-y-6 mb-8 animate-in fade-in duration-150">
          {!isProOrEnterprise ? (
            /* CONDICIONAMIENTO POR SUSCRIPCIÓN (Planes Pro / Pro 360) */
            <div className="p-8 sm:p-10 rounded-3xl bg-[#0B1A2D] text-white border border-[#1A314D] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <MessageCircle className="w-64 h-64 text-[#B7F229]" />
              </div>

              <div className="max-w-2xl space-y-4 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B7F229]/15 text-[#B7F229] border border-[#B7F229]/30 text-xs font-extrabold uppercase tracking-wider">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Exclusivo para Planes Pro y Pro 360</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Sustituto Oficial de Grupos de WhatsApp para Clubes de Pádel
                </h2>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  ¿Cansado de grupos de WhatsApp descontrolados donde los socios cancelan a última hora, se exponen teléfonos privados y los administradores pierden horas cuadrando partidas a mano?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white font-bold">Listas por Nivel Decimal</strong>
                      <span className="text-slate-400 text-[11px]">Segmentación exacta (ej. 3,5 a 4,0) basada en ELO real.</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white font-bold">Convocatorias en 1 Clic</strong>
                      <span className="text-slate-400 text-[11px]">Notificación push instantánea a la app del socio y SMS.</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white font-bold">Cobro Dividido Garantizado</strong>
                      <span className="text-slate-400 text-[11px]">Enlace directo a la plaza con pago con monedero o tarjeta.</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white font-bold">Cumplimiento RGPD Blindado</strong>
                      <span className="text-slate-400 text-[11px]">Sin exposición de teléfonos ni datos personales entre usuarios.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setForcePreviewGroups(true);
                      triggerDemoToast('Modo Demostración Activado', 'Probando módulo de Grupo y Convocatorias.', 'info');
                    }}
                    className="min-h-[48px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-black text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Probar Módulo en Modo Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('subscription')}
                    className="min-h-[48px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition cursor-pointer"
                  >
                    Ver Planes y Precios
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* INTERFAZ COMPLETA DE GRUPO & CONVOCATORIAS PRO */
            <div className="space-y-6">
              {/* KPIs de Grupo y Convocatorias */}
              <AdminKPIStrip
                items={[
                  {
                    id: 'groups-count',
                    label: tt('grp.kpi.groups'),
                    value: venueScopedGroups.length,
                    icon: Users,
                    hint: tt('grp.kpi.active'),
                  },
                  {
                    id: 'groups-members',
                    label: tt('grp.kpi.members'),
                    value: uniqueGroupMemberCount,
                    icon: UserCheck,
                  },
                  {
                    id: 'groups-conv',
                    label: tt('grp.kpi.calls'),
                    value: venueScopedConvocatorias.length,
                    icon: Megaphone,
                    accent: true,
                  },
                  {
                    id: 'groups-fill',
                    label: tt('grp.kpi.fill'),
                    value: '~14 min',
                    icon: Clock,
                    hint: tt('grp.kpi.fillHint'),
                  },
                ]}
              />

              {/* Cabecera Fija (Sticky) para Búsqueda y Filtros de Grupo a Ancho Completo */}
              <div className="sticky top-14 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/10 transition-colors">
                <div className="flex flex-col gap-2.5 w-full">
                  <div className="relative w-full">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={groupSearch}
                      onChange={(e) => setGroupSearch(e.target.value)}
                      placeholder={tt('grp.searchPh')}
                      className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-full text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition shadow-2xs"
                    />
                  </div>

                  <AdminHorizontalScroll fadeSurface="page" bleedOnMobile activeKey={groupCategoryFilter} trackClassName="flex items-center gap-2">
                    {[
                      { id: 'all', label: tt('grp.cat.all', { count: venueScopedGroups.length }) },
                      { id: 'level', label: tt('grp.cat.level') },
                      { id: 'academy', label: tt('grp.cat.academy') },
                      { id: 'venue', label: tt('grp.cat.venue') },
                      { id: 'social', label: tt('grp.cat.social') },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={groupCategoryFilter === cat.id}
                        onClick={() => setGroupCategoryFilter(cat.id as any)}
                        className={`${ADMIN_CHIP_BASE} ${
                          groupCategoryFilter === cat.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </AdminHorizontalScroll>
                </div>
              </div>

              {/* Listado de Grupos de Jugadores en tarjeta-fila */}
              {filteredGroups.length === 0 ? (() => {
                const hasGroupSearchOrFilter =
                  groupSearch.trim().length > 0 || groupCategoryFilter !== 'all' || venueScopedGroups.length > 0;
                return (
                  <div className="p-12 text-center rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 mx-auto flex items-center justify-center">
                      {hasGroupSearchOrFilter ? <Search className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
                    </div>
                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                      {hasGroupSearchOrFilter ? tt('grp.noSearchTitle') : tt('grp.emptyTitle')}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-sm mx-auto">
                      {hasGroupSearchOrFilter ? tt('grp.noSearchDesc') : tt('grp.emptyDesc')}
                    </p>
                    {hasGroupSearchOrFilter ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGroupSearch('');
                          setGroupCategoryFilter('all');
                        }}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer"
                      >
                        <span>{tt('cust.clearFilters')}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleOpenNewGroupModal}
                        className="min-h-[48px] inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs shadow-sm transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{tt('grp.createFirst')}</span>
                      </button>
                    )}
                  </div>
                );
              })() : (
                <div className="space-y-2.5">
                  {filteredGroups.map((group) => {
                    const gVenueId = (group as { venueId?: string }).venueId;
                    const matchedGroupVenue = gVenueId
                      ? realVenues.find((v) => v.id === gVenueId)
                      : realVenues.find((v) => {
                          const s = cleanVenueShortName(v.shortName || v.name, v.id).toLowerCase();
                          return `${group.name} ${group.description}`.toLowerCase().includes(s);
                        });
                    const groupVenueLabel = matchedGroupVenue
                      ? cleanVenueShortName(matchedGroupVenue.shortName || matchedGroupVenue.name, matchedGroupVenue.id)
                      : group.category === 'venue'
                        ? getVenueLabelById(gVenueId)
                        : '';

                    const categoryLabel =
                      group.category === 'level'
                        ? tt('grp.cat.level')
                        : group.category === 'academy'
                          ? tt('grp.cat.academy')
                          : group.category === 'venue'
                            ? groupVenueLabel
                              ? tt('grp.venuePrefix', { venue: groupVenueLabel })
                              : tt('grp.cat.venue')
                            : tt('grp.cat.social');

                    const baseDatum =
                      group.minLevel && group.maxLevel
                        ? tt('cust.levelRange', { min: fmtLevel(group.minLevel), max: fmtLevel(group.maxLevel) })
                        : categoryLabel;

                    const secondaryDatum =
                      isMultiVenueActive && isAllVenues && groupVenueLabel && !baseDatum.includes(groupVenueLabel)
                        ? `${baseDatum} · ${groupVenueLabel}`
                        : baseDatum;

                    const previewPlayers = group.playerNames.slice(0, 3);
                    const allGroupFemale =
                      group.playerNames.length > 0 && group.playerNames.every(isFemalePlayerName);
                    const groupCount = group.playerNames.length;
                    const countLabel = allGroupFemale
                      ? tt(groupCount === 1 ? 'grp.countF1' : 'grp.countF', { count: groupCount })
                      : tt(groupCount === 1 ? 'grp.countM1' : 'grp.countM', { count: groupCount });

                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => {
                          setSelectedGroupForAction(group);
                          setGroupMembersTab('current');
                          setIsGroupMembersModalOpen(true);
                        }}
                        className="w-full min-h-[78px] px-3.5 py-3 sm:px-4 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/60 flex items-center justify-between gap-3 text-left transition cursor-pointer group active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {previewPlayers.length > 0 ? (
                            <div className="flex items-center -space-x-2.5 shrink-0" aria-hidden="true">
                              {previewPlayers.map((playerName, pIdx) => (
                                <PlayerAvatar
                                  key={`${group.id}-av-${pIdx}`}
                                  name={playerName}
                                  customers={customerList}
                                  size="sm"
                                  className="!w-9 !h-9 !rounded-full ring-2 ring-white dark:ring-[#0E2239]"
                                />
                              ))}
                            </div>
                          ) : (
                            <div className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                              <Users className="w-5 h-5" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div
                              className="font-bold text-[14.5px] sm:text-[15px] leading-snug text-[#0B1A2D] dark:text-white break-words"
                              title={group.name}
                            >
                              {group.name}
                            </div>
                            <div className="text-xs font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums break-words">
                              {secondaryDatum}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-1 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold tabular-nums whitespace-nowrap">
                            {countLabel}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Historial de Convocatorias Realizadas */}
              {venueScopedConvocatorias.length > 0 && (
                <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{tt('grp.historyTitle')}</span>
                    </div>
                    <span className="text-xs tabular-nums text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                      {tt('grp.historyCount', { count: venueScopedConvocatorias.length })}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                    {venueScopedConvocatorias.map((conv) => {
                      const matchedGroup = venueScopedGroups.find((g) => g.id === conv.groupId);
                      const isTest = Boolean(conv.isTest);
                      const currentCount = matchedGroup ? matchedGroup.playerNames.length : 0;
                      const recipientSummary = isTest
                        ? `${tt(conv.recipientsCount === 1 ? 'grp.recipientOne' : 'grp.recipientMany', { count: conv.recipientsCount })} · ${tt('grp.testBadge')}`
                        : matchedGroup && currentCount !== conv.recipientsCount
                          ? tt('grp.sentNow', { sent: conv.recipientsCount, now: currentCount })
                          : tt(conv.recipientsCount === 1 ? 'grp.memberOne' : 'grp.memberMany', { count: conv.recipientsCount });

                      return (
                        <div key={conv.id} className="py-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <strong className="font-bold text-[#0B1A2D] dark:text-white truncate">
                                {conv.title}
                              </strong>
                              {isTest && (
                                <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[10px] text-[#0B1A2D] dark:text-white font-bold shrink-0">
                                  {tt('grp.testBadge')}
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#071220] text-[10px] text-slate-600 dark:text-slate-300 font-bold shrink-0">
                                {conv.groupName} ({recipientSummary})
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {conv.message}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[11px] tabular-nums text-slate-400 block">{conv.sentAt}</span>
                            <span className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                              {formatNotificationChannels(conv.channels)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: CREAR GRUPO / LISTA DE DISTRIBUCIÓN */}
      <AdminFormSheet
        isOpen={isNewGroupModalOpen}
        onClose={handleCloseNewGroupModal}
        title={tt('cust.newGroup')}
        eyebrow={tt('cust.form.eyebrow')}
        formId="new-group-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={tt('grp.new.submit')}
        summaryLeft={
          areAllFemaleNames(selectedPlayerNamesForGroup)
            ? tt(selectedPlayerNamesForGroup.length === 1 ? 'grp.new.selF1' : 'grp.new.selF', { count: selectedPlayerNamesForGroup.length })
            : tt(selectedPlayerNamesForGroup.length === 1 ? 'grp.new.selM1' : 'grp.new.selM', { count: selectedPlayerNamesForGroup.length })
        }
        summaryRight={
          newGroupCategory === 'level'
            ? tt('cust.levelRange', { min: fmtLevel(newGroupMinLevel), max: fmtLevel(newGroupMaxLevel) })
            : undefined
        }
      >
        <form id="new-group-form" onSubmit={handleCreateGroupSubmit} className="space-y-4">
          <div className={ADMIN_FORM_SECTION_CLASS}>
            <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{tt('grp.new.section')}</h3>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.new.name')}
              </label>
              <input
                type="text"
                required
                placeholder={tt('grp.new.namePh')}
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('grp.new.category')}
                </label>
                <select
                  value={newGroupCategory}
                  onChange={(e) => setNewGroupCategory(e.target.value as any)}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="level">{tt('grp.new.catLevel')}</option>
                  <option value="academy">{tt('grp.new.catAcademy')}</option>
                  <option value="venue">{tt('grp.new.catVenue')}</option>
                  <option value="social">{tt('grp.new.catSocial')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('grp.new.range')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.25"
                    min="1.0"
                    max="7.0"
                    value={newGroupMinLevel}
                    onChange={(e) => {
                      setNewGroupMinLevel(e.target.value);
                      handleLevelFilterAutoSelect(parseFloat(e.target.value) || 1, parseFloat(newGroupMaxLevel) || 7);
                    }}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums text-center`}
                    placeholder="Min"
                  />
                  <span className="text-slate-400 font-bold">-</span>
                  <input
                    type="number"
                    step="0.25"
                    min="1.0"
                    max="7.0"
                    value={newGroupMaxLevel}
                    onChange={(e) => {
                      setNewGroupMaxLevel(e.target.value);
                      handleLevelFilterAutoSelect(parseFloat(newGroupMinLevel) || 1, parseFloat(e.target.value) || 7);
                    }}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums text-center`}
                    placeholder="Max"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.new.desc')}
              </label>
              <textarea
                rows={2}
                value={newGroupDescription}
                onChange={(e) => setNewGroupDescription(e.target.value)}
                placeholder={tt('grp.new.descPh')}
                className={`${ADMIN_INPUT_CLASS} min-h-[72px]`}
              />
            </div>
          </div>

          {/* Selección de Jugadores (sin scroll interno anidado) */}
          <div className={ADMIN_FORM_SECTION_CLASS}>
            <div className="flex items-center justify-between gap-2">
              <label className={`${ADMIN_FORM_SECTION_TITLE_CLASS} mb-0`}>
                {tt('grp.new.included', { count: selectedPlayerNamesForGroup.length })}
              </label>
              <button
                type="button"
                onClick={() => {
                  if (selectedPlayerNamesForGroup.length === customerList.length) {
                    setSelectedPlayerNamesForGroup([]);
                  } else {
                    setSelectedPlayerNamesForGroup(customerList.map((c) => c.name));
                  }
                }}
                className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
              >
                {selectedPlayerNamesForGroup.length === customerList.length
                  ? tt('grp.new.deselectAll')
                  : tt('grp.new.selectAll')}
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {customerList.map((player) => {
                const isSelected = selectedPlayerNamesForGroup.includes(player.name);
                return (
                  <label
                    key={player.id}
                    className="flex items-center justify-between py-2.5 px-1.5 hover:bg-[#F5F7F8] dark:hover:bg-[#071220] rounded-[12px] cursor-pointer transition text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AdminCheckbox
                        checked={isSelected}
                        onChange={(checked) => {
                          if (checked) {
                            setSelectedPlayerNamesForGroup([...selectedPlayerNamesForGroup, player.name]);
                          } else {
                            setSelectedPlayerNamesForGroup(
                              selectedPlayerNamesForGroup.filter((n) => n !== player.name)
                            );
                          }
                        }}
                        size="sm"
                      />
                      <PlayerAvatar
                        name={player.name}
                        avatar={player.avatarUrl}
                        customers={customerList}
                        size="xs"
                        className="!rounded-full"
                      />
                      <span className="font-bold text-[#0B1A2D] dark:text-white truncate">
                        {player.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] tabular-nums px-2 py-0.5 rounded-full bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                        {tt('cust.level', { level: fmtLevel(player.level) })}
                      </span>
                      {player.isMember && (
                        <span className="text-[10px] font-bold text-slate-500">
                          {roleLabel(player.name)}
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </form>
      </AdminFormSheet>

      {/* MODAL 2: LANZAR CONVOCATORIA INSTANTÁNEA (SUSTITUTO DE WHATSAPP) */}
      <AdminTaskSheet
        isOpen={Boolean(isConvocatoriaModalOpen && liveSelectedGroup)}
        onClose={() => setIsConvocatoriaModalOpen(false)}
        title={tt('grp.notif.title')}
        subtitle={
          liveSelectedGroup
            ? tt('grp.notif.subtitle', {
                name: liveSelectedGroup.name,
                members: tt(liveSelectedGroup.memberCount === 1 ? 'grp.memberOne' : 'grp.memberMany', {
                  count: liveSelectedGroup.memberCount,
                }),
              })
            : undefined
        }
      >
        {liveSelectedGroup && (
          <form onSubmit={handleSendConvocatoriaSubmit} className="space-y-4">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.notif.type')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'match', label: tt('grp.notif.match') },
                  { id: 'class', label: tt('grp.notif.class') },
                  { id: 'general', label: tt('grp.notif.general') },
                ].map((tOption) => (
                  <button
                    key={tOption.id}
                    type="button"
                    onClick={() => setConvocatoriaType(tOption.id as any)}
                    className={`min-h-[42px] px-3 py-2 rounded-full text-[13px] font-bold border transition text-center cursor-pointer ${
                      convocatoriaType === tOption.id
                        ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                        : 'bg-white dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tOption.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.notif.subject')}
              </label>
              <input
                type="text"
                required
                value={convocatoriaSubject}
                onChange={(e) => setConvocatoriaSubject(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.notif.message')}
              </label>
              <textarea
                rows={3}
                required
                value={convocatoriaMessage}
                onChange={(e) => setConvocatoriaMessage(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} min-h-[88px]`}
              />
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.notif.url')}
              </label>
              <input
                type="text"
                value={convocatoriaUrl}
                onChange={(e) => setConvocatoriaUrl(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            {/* Canales */}
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('grp.notif.channels')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2 cursor-pointer">
                  <AdminCheckbox
                    checked={convocatoriaChannels.includes('push')}
                    onChange={(checked) => {
                      if (checked) setConvocatoriaChannels([...convocatoriaChannels, 'push']);
                      else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'push'));
                    }}
                    size="sm"
                  />
                  <span className="text-[11px] font-bold">{tt('grp.notif.chPush')}</span>
                </label>

                <label className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2 cursor-pointer">
                  <AdminCheckbox
                    checked={convocatoriaChannels.includes('email')}
                    onChange={(checked) => {
                      if (checked) setConvocatoriaChannels([...convocatoriaChannels, 'email']);
                      else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'email'));
                    }}
                    size="sm"
                  />
                  <span className="text-[11px] font-bold">{tt('grp.notif.chEmail')}</span>
                </label>

                <label className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2 cursor-pointer">
                  <AdminCheckbox
                    checked={convocatoriaChannels.includes('whatsapp')}
                    onChange={(checked) => {
                      if (checked) setConvocatoriaChannels([...convocatoriaChannels, 'whatsapp']);
                      else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'whatsapp'));
                    }}
                    size="sm"
                  />
                  <span className="text-[11px] font-bold">{tt('grp.notif.chWa')}</span>
                </label>
              </div>
            </div>

            {/* Botón Compartir en WhatsApp directo */}
            <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#0B1A2D] dark:text-slate-200">
                <MessageCircle className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                <span className="text-[11px] font-bold">
                  {tt('grp.notif.waPrompt')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-[11px] transition shrink-0 cursor-pointer"
              >
                {tt('grp.notif.waOpen')}
              </button>
            </div>

            <p className="text-[11px] text-[#64748B] dark:text-slate-400">
              {tt('grp.notif.note', {
                members: tt(liveSelectedGroup.memberCount === 1 ? 'grp.memberOne' : 'grp.memberMany', {
                  count: liveSelectedGroup.memberCount,
                }),
              })}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setIsConvocatoriaModalOpen(false)}
                className={ADMIN_BTN_SECONDARY}
              >
                {tt('common.cancel')}
              </button>
              <button
                type="button"
                onClick={handleSendTestConvocatoria}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 dark:bg-[#8B5CF6]/20 dark:hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/35 text-[#0B1A2D] dark:text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                <span>{tt('grp.notif.sendTest')}</span>
              </button>
              <button
                type="submit"
                className={ADMIN_BTN_PRIMARY}
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>{tt('grp.notif.sendGroup')}</span>
              </button>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* MODAL 3: VER Y GESTIONAR MIEMBROS DEL GRUPO (CON GESTIÓN MASIVA) */}
      <AdminTaskSheet
        isOpen={Boolean(isGroupMembersModalOpen && liveSelectedGroup)}
        onClose={() => setIsGroupMembersModalOpen(false)}
        title={liveSelectedGroup?.name || tt('grp.det.defaultTitle')}
        subtitle={
          liveSelectedGroup
            ? liveSelectedGroup.playerNames.length > 0 &&
              liveSelectedGroup.playerNames.every(isFemalePlayerName)
              ? tt('grp.det.subF', { count: liveSelectedGroup.memberCount })
              : tt(liveSelectedGroup.memberCount === 1 ? 'grp.det.subM1' : 'grp.det.subM', {
                  count: liveSelectedGroup.memberCount,
                })
            : undefined
        }
      >
        {liveSelectedGroup && (
          <div className="space-y-4">
            {/* Sub-tabs: Miembros Actuales | Añadir / Quitar | Notificaciones */}
            <AdminHorizontalScroll fadeSurface="card" activeKey={groupMembersTab} trackClassName="flex items-center gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={groupMembersTab === 'current'}
                onClick={() => setGroupMembersTab('current')}
                className={`${ADMIN_CHIP_BASE} ${
                  groupMembersTab === 'current' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {tt('grp.det.tabMembers', { count: liveSelectedGroup.memberCount })}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={groupMembersTab === 'history'}
                onClick={() => setGroupMembersTab('history')}
                className={`${ADMIN_CHIP_BASE} ${
                  groupMembersTab === 'history' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {tt('grp.det.tabHistory', { count: selectedGroupNotifications.length })}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={groupMembersTab === 'bulk'}
                onClick={() => setGroupMembersTab('bulk')}
                className={`${ADMIN_CHIP_BASE} ${
                  groupMembersTab === 'bulk' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {tt('grp.det.tabBulk')}
              </button>
            </AdminHorizontalScroll>

            {/* TAB 1: Lista de Miembros Actuales */}
            {groupMembersTab === 'current' && (
              <div className="space-y-2 text-xs">
                {liveSelectedGroup.playerNames.length < liveSelectedGroup.memberCount && (
                  <p className="px-3 py-2 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                    {tt('grp.det.partialNote', {
                      shown: liveSelectedGroup.playerNames.length,
                      total: liveSelectedGroup.memberCount,
                    })}
                  </p>
                )}
                <div className="divide-y divide-slate-200/70 dark:divide-white/10 max-h-72 overflow-y-auto pr-1">
                  {liveSelectedGroup.playerNames.map((name, idx) => {
                    const customer = customerList.find((c) => c.name === name);
                    return (
                      <div key={idx} className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <PlayerAvatar
                            name={name}
                            avatar={customer?.avatarUrl}
                            customers={customerList}
                            size="sm"
                            className="!w-8 !h-8 !rounded-full"
                          />
                          <div>
                            <div className="font-bold text-[#0B1A2D] dark:text-white">{name}</div>
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              {customer?.phone || '+34 600 00 00 00'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full tabular-nums font-bold text-[11px] bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/45">
                            {tt('cust.levelShort', { level: customer ? fmtLevel(customer.level) : fmtLevel(3.8) })}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleBulkRemoveMembersFromGroup([name])}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                            title={tt('grp.det.removeTitle')}
                            aria-label={tt('grp.det.removeTitle')}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB HISTORIAL: Notificaciones enviadas al grupo */}
            {groupMembersTab === 'history' && (() => {
              const testCount = selectedGroupNotifications.filter((c) => c.isTest).length;
              return (
                <div className="space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                        {tt(selectedGroupNotifications.length === 1 ? 'grp.det.histCount1' : 'grp.det.histCount', {
                          count: selectedGroupNotifications.length,
                        })}
                        {testCount > 0 ? tt('grp.det.histTest', { count: testCount }) : ''}
                      </div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                        {tt('grp.det.currentSize', {
                          members: tt(liveSelectedGroup.memberCount === 1 ? 'grp.memberOne' : 'grp.memberMany', {
                            count: liveSelectedGroup.memberCount,
                          }),
                        })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsGroupMembersModalOpen(false);
                        handleOpenConvocatoriaModal(liveSelectedGroup);
                      }}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-[11px] inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
                    >
                      <Send className="w-3 h-3 shrink-0" />
                      <span>{tt('grp.det.newNotif')}</span>
                    </button>
                  </div>

                  {selectedGroupNotifications.length === 0 ? (
                    <div className="py-8 px-4 rounded-[16px] border border-dashed border-[#E5E7EB] dark:border-[#1A314D] text-center space-y-2">
                      <Bell className="w-6 h-6 text-[#64748B] dark:text-slate-400 mx-auto opacity-70" />
                      <p className="font-bold text-[#0B1A2D] dark:text-white">
                        {tt('grp.det.noNotifs')}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        {tt('grp.det.noNotifsDesc')}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D] max-h-80 overflow-y-auto pr-1">
                      {selectedGroupNotifications.map((conv) => {
                        const isTest = Boolean(conv.isTest);
                        const matchesCurrentCount = conv.recipientsCount === liveSelectedGroup.memberCount;
                        const channelLabels = formatNotificationChannels(conv.channels);

                        return (
                          <div key={conv.id} className="py-3 first:pt-1 space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <strong className="font-bold text-[13px] text-[#0B1A2D] dark:text-white leading-snug">
                                    {conv.title}
                                  </strong>
                                  {isTest && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 text-[10px] font-bold text-[#0B1A2D] dark:text-white shrink-0">
                                      {tt('grp.testSendBadge')}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11.5px] text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-2">
                                  {conv.message}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#64748B] dark:text-slate-400 tabular-nums">
                                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{conv.sentAt}</span>
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[10.5px] whitespace-nowrap">
                                  {channelLabels}
                                </span>
                              </div>

                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tabular-nums border ${
                                  isTest
                                    ? 'bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/20 border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white'
                                    : matchesCurrentCount
                                      ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border-[#B7F229]/45 text-[#0B1A2D] dark:text-[#B7F229]'
                                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                                }`}
                              >
                                <Users className="w-3 h-3 shrink-0" />
                                <span>
                                  {isTest
                                    ? `${tt(conv.recipientsCount === 1 ? 'grp.recipientOne' : 'grp.recipientMany', { count: conv.recipientsCount })} · ${tt('grp.testBadge')} (${liveSelectedGroup.memberCount})`
                                    : matchesCurrentCount
                                      ? tt(conv.recipientsCount === 1 ? 'grp.memberOne' : 'grp.memberMany', { count: conv.recipientsCount })
                                      : tt('grp.sentCurrent', { sent: conv.recipientsCount, now: liveSelectedGroup.memberCount })}
                                </span>
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* TAB 2: Gestión y Selección Múltiple de Miembros */}
            {groupMembersTab === 'bulk' && (
              <div className="space-y-3 text-xs">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={bulkMemberSearch}
                    onChange={(e) => setBulkMemberSearch(e.target.value)}
                    placeholder={tt('grp.det.bulkSearch')}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-full text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{tt('grp.det.selectedForAction')} <strong className="tabular-nums">{selectedBulkMemberNames.length}</strong></span>
                  <div className="space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allFiltered = customerList
                          .filter((c) => !bulkMemberSearch || c.name.toLowerCase().includes(bulkMemberSearch.toLowerCase()))
                          .map((c) => c.name);
                        setSelectedBulkMemberNames(allFiltered);
                      }}
                      className="text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline cursor-pointer"
                    >
                      {tt('grp.new.selectAll')}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setSelectedBulkMemberNames([])}
                      className="text-slate-400 hover:underline cursor-pointer"
                    >
                      {tt('grp.det.deselect')}
                    </button>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1.5 border border-slate-200/80 dark:border-[#1A314D] rounded-[16px] p-2 bg-slate-50/50 dark:bg-[#071220]">
                  {customerList
                    .filter((c) => !bulkMemberSearch || c.name.toLowerCase().includes(bulkMemberSearch.toLowerCase()))
                    .map((cust) => {
                      const isAlreadyInGroup = liveSelectedGroup.playerNames.includes(cust.name);
                      const isChecked = selectedBulkMemberNames.includes(cust.name);

                      return (
                        <label
                          key={cust.id}
                          className={`flex items-center justify-between p-2 rounded-[14px] transition cursor-pointer ${
                            isChecked
                              ? 'bg-[#B7F229]/15 border border-[#B7F229]/45'
                              : 'hover:bg-white dark:hover:bg-[#0E2239] border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <AdminCheckbox
                              checked={isChecked}
                              onChange={(checked) => {
                                if (checked) {
                                  setSelectedBulkMemberNames([...selectedBulkMemberNames, cust.name]);
                                } else {
                                  setSelectedBulkMemberNames(selectedBulkMemberNames.filter((n) => n !== cust.name));
                                }
                              }}
                              size="sm"
                            />
                            <div className="truncate">
                              <span className="font-bold text-[#0B1A2D] dark:text-white block truncate">{cust.name}</span>
                              <span className="text-[10px] text-slate-400 tabular-nums">{cust.phone} · {tt('cust.level', { level: fmtLevel(cust.level) })}</span>
                            </div>
                          </div>

                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            isAlreadyInGroup
                              ? 'bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}>
                            {isAlreadyInGroup ? tt('grp.det.inGroup') : tt('grp.det.notIncluded')}
                          </span>
                        </label>
                      );
                    })}
                </div>

                {/* Botones de acción masiva */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={selectedBulkMemberNames.length === 0}
                    onClick={() => handleBulkAddMembersToGroup(selectedBulkMemberNames)}
                    className={`flex-1 ${ADMIN_BTN_PRIMARY} disabled:opacity-40`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tt('grp.det.addBtn', { count: selectedBulkMemberNames.length })}</span>
                  </button>

                  <button
                    type="button"
                    disabled={selectedBulkMemberNames.length === 0}
                    onClick={() => handleBulkRemoveMembersFromGroup(selectedBulkMemberNames)}
                    className="flex-1 min-h-[44px] py-2 px-3 rounded-full bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{tt('grp.det.removeBtn', { count: selectedBulkMemberNames.length })}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => {
                  const target = liveSelectedGroup;
                  setIsGroupMembersModalOpen(false);
                  handleOpenConvocatoriaModal(target);
                }}
                className={ADMIN_BTN_PRIMARY}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{tt('grp.det.notifyBtn')}</span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const target = liveSelectedGroup;
                    setIsGroupMembersModalOpen(false);
                    handleOpenEditGroup(target);
                  }}
                  className="w-11 h-11 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#071220] transition cursor-pointer flex items-center justify-center shrink-0"
                  title={tt('grp.det.editAria')}
                  aria-label={tt('grp.det.editAria')}
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = liveSelectedGroup;
                    setIsGroupMembersModalOpen(false);
                    setGroupToDelete(target);
                  }}
                  className="w-11 h-11 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#071220] transition cursor-pointer flex items-center justify-center shrink-0"
                  title={tt('grp.det.deleteAria')}
                  aria-label={tt('grp.det.deleteAria')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsGroupMembersModalOpen(false)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  {tt('grp.det.close')}
                </button>
              </div>
            </div>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL: EDITAR SOCIO / CLIENTE
          ====================================================================== */}
      <AdminFormSheet
        isOpen={Boolean(editingCustomer)}
        onClose={() => setEditingCustomer(null)}
        title={tt('cust.edit.title')}
        eyebrow={tt('cust.form.eyebrow')}
        formId="edit-customer-sheet-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={tt('cust.edit.save')}
        maxWidthClass="sm:max-w-xl"
      >
        {editingCustomer && (
          <form id="edit-customer-sheet-form" onSubmit={handleSaveEditCustomer} className="space-y-4">
            <AdminFormSection title={tt('cust.form.personalTitle')}>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('cust.edit.fullName')}
                </label>
                <input
                  type="text"
                  required
                  value={editCustomerForm.name}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, name: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.email')}
                  </label>
                  <input
                    type="email"
                    required
                    value={editCustomerForm.email}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, email: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.phone')}
                  </label>
                  <input
                    type="tel"
                    required
                    value={editCustomerForm.phone}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, phone: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.userType')}
                  </label>
                  <select
                    value={editCustomerForm.isMember ? 'member' : 'non_member'}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, isMember: e.target.value === 'member' })}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="member">{tt('cust.memberClubM')}</option>
                    <option value="non_member">{tt('cust.memberExt')}</option>
                  </select>
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.memberNum')}
                  </label>
                  <input
                    type="text"
                    disabled={!editCustomerForm.isMember}
                    value={editCustomerForm.memberNum}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, memberNum: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} disabled:opacity-50 tabular-nums`}
                  />
                </div>
              </div>
            </AdminFormSection>

            <AdminFormSection title={tt('cust.form.sportTitle')}>
              <AdminPlayerLevelSelector
                id="edit-customer-level"
                label={tt('cust.form.levelLabel')}
                value={editCustomerForm.level}
                onChange={(next) => setEditCustomerForm({ ...editCustomerForm, level: next })}
              />

              {!isReception && (
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.balance')}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={editCustomerForm.balance}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, balance: parseFloat(e.target.value) || 0 })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.position')}
                  </label>
                  <select
                    value={editCustomerForm.position}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, position: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="Revés">{tt('cust.posReves')}</option>
                    <option value="Drive">{tt('cust.posDrive')}</option>
                    <option value="Ambas">{tt('cust.posBoth')}</option>
                  </select>
                </div>

                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('cust.edit.hand')}
                  </label>
                  <select
                    value={editCustomerForm.hand}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, hand: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="Diestro">{tt('cust.handRightM')}</option>
                    <option value="Zurdo">{tt('cust.handLeftM')}</option>
                  </select>
                </div>
              </div>
            </AdminFormSection>
          </form>
        )}
      </AdminFormSheet>

      {/* ======================================================================
          MODAL: CONFIRMACIÓN OBLIGATORIA DE ELIMINACIÓN DE SOCIO / CLIENTE
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(customerToDelete)}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={handleConfirmDeleteCustomer}
        title={customerToDelete ? tt('cust.del.title', { name: customerToDelete.name }) : ''}
        description={tt('cust.del.desc')}
        confirmLabel={
          customerToDelete
            ? tt('cust.del.confirm', { role: roleLabel(customerToDelete.name).toLowerCase() })
            : tt('cust.del.confirm', { role: '' }).trim()
        }
        cancelLabel={tt('common.cancel')}
        tone="danger"
        detailContent={
          customerToDelete ? (
            <div className="space-y-1 text-left">
              <div className="flex justify-between">
                <span className="text-slate-500">{roleLabel(customerToDelete.name)}:</span>{' '}
                <span className="font-bold text-[#0B1A2D] dark:text-white">{customerToDelete.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{tt('cust.del.number')}</span>{' '}
                <span className="tabular-nums font-bold">{customerToDelete.memberNum}</span>
              </div>
              {!isReception && (
                <div className="flex justify-between">
                  <span className="text-slate-500">{tt('cust.del.balance')}</span>{' '}
                  <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">{fmtCurrency(customerToDelete.balance)}</span>
                </div>
              )}
            </div>
          ) : undefined
        }
      />

      {/* ======================================================================
          MODAL: EDITAR GRUPO DE JUGADORES
          ====================================================================== */}
      <AdminFormSheet
        isOpen={Boolean(editingGroup)}
        onClose={() => setEditingGroup(null)}
        title={tt('grp.edit.title')}
        eyebrow={tt('cust.form.eyebrow')}
        formId="edit-group-sheet-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={tt('cust.edit.save')}
        maxWidthClass="sm:max-w-lg"
      >
        {editingGroup && (
          <form id="edit-group-sheet-form" onSubmit={handleSaveEditGroup} className="space-y-4">
            <AdminFormSection>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('grp.edit.name')}
                </label>
                <input
                  type="text"
                  required
                  value={editGroupForm.name}
                  onChange={(e) => setEditGroupForm({ ...editGroupForm, name: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('grp.edit.category')}
                </label>
                <select
                  value={editGroupForm.category}
                  onChange={(e) => setEditGroupForm({ ...editGroupForm, category: e.target.value as any })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="level">{tt('grp.new.catLevel')}</option>
                  <option value="academy">{tt('grp.new.catAcademy')}</option>
                  <option value="venue">{tt('grp.new.catVenue')}</option>
                  <option value="social">{tt('grp.new.catSocial')}</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('grp.edit.desc')}
                </label>
                <textarea
                  rows={2}
                  value={editGroupForm.description}
                  onChange={(e) => setEditGroupForm({ ...editGroupForm, description: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} min-h-[72px]`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('grp.edit.minLevel')}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="1"
                    max="7"
                    value={editGroupForm.minLevel}
                    onChange={(e) => setEditGroupForm({ ...editGroupForm, minLevel: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    {tt('grp.edit.maxLevel')}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="1"
                    max="7"
                    value={editGroupForm.maxLevel}
                    onChange={(e) => setEditGroupForm({ ...editGroupForm, maxLevel: e.target.value })}
                    className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                  />
                </div>
              </div>
            </AdminFormSection>
          </form>
        )}
      </AdminFormSheet>

      {/* ======================================================================
          MODAL: CONFIRMACIÓN OBLIGATORIA DE BORRADO DE GRUPO
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(groupToDelete)}
        onClose={() => setGroupToDelete(null)}
        onConfirm={handleConfirmDeleteGroup}
        title={groupToDelete ? tt('grp.del.title', { name: groupToDelete.name }) : ''}
        description={tt('grp.del.desc')}
        confirmLabel={tt('grp.del.confirm')}
        cancelLabel={tt('common.cancel')}
        tone="danger"
      />

      <NewCustomerSheet
        isOpen={isNewCustomerSheetOpen}
        onClose={() => {
          setIsNewCustomerSheetOpen(false);
          if (onNewCustomerBack) {
            onNewCustomerBack();
            return;
          }
          if (typeof window !== 'undefined' && window.location.pathname.endsWith('/clientes/nuevo')) {
            setAdminTab('customers');
            window.history.replaceState(
              {},
              '',
              buildClubAdminPath(
                crmSubTab === 'groups' ? '/gestion/clientes/grupos' : '/gestion/clientes',
                currentTenant.slug
              )
            );
          }
          restoreCustomersOriginScroll();
        }}
      />
    </div>
  );
};

export default AdminCustomers;
