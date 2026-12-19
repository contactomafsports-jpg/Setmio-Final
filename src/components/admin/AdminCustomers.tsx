import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomerItem, PlayerGroup, PlayerGroupConvocatoria } from '../../types/database';
import { formatEuro, formatLevelEs } from '../../lib/format';
import { areAllFemaleNames, getMemberRoleLabel, isFemalePlayerName } from '../../lib/demoMetrics';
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
    t,
    adminLanguage,
  } = useApp();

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
    if (!newPlayerForm.name.trim()) errs.name = 'El nombre y apellidos son obligatorios.';
    if (!newPlayerForm.email.trim()) {
      errs.email = 'El email es obligatorio.';
    } else if (!/\S+@\S+\.\S+/.test(newPlayerForm.email)) {
      errs.email = 'Introduce un email válido (ej: usuario@email.com).';
    }
    if (!newPlayerForm.phone.trim()) {
      errs.phone = 'El teléfono es obligatorio.';
    } else if (newPlayerForm.phone.replace(/[^\d]/g, '').length < 8) {
      errs.phone = 'El teléfono debe contener al menos 8 dígitos.';
    }
    if (newPlayerForm.level < 1.0 || newPlayerForm.level > 7.0) {
      errs.level = 'El nivel debe estar comprendido entre 1,00 y 7,00.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateNewPlayer()) return;

    const feeText = newPlayerForm.isMember
      ? newPlayerForm.isZeroFee
        ? 'Activo (Cuota 0€ · Exenta)'
        : `Activo (${newPlayerForm.feeAmount}€/${
            newPlayerForm.recurringInterval === 'monthly'
              ? 'mes'
              : newPlayerForm.recurringInterval === 'quarterly'
              ? 'trim'
              : 'año'
          })`
      : 'Esporádico';

    const newPlayer = addCustomer({
      name: newPlayerForm.name.trim(),
      email: newPlayerForm.email.trim().toLowerCase(),
      phone: newPlayerForm.phone.trim(),
      memberNum: newPlayerForm.isMember
        ? newPlayerForm.memberNum || `SM-${420 + customerList.length}`
        : 'No socio',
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
        ? `${isFemalePlayerName(newPlayerForm.name) ? 'Socia registrada' : 'Socio registrado'} con Cuota 0 € (Convenio/Cortesía).`
        : newPlayerForm.chargeInitialFeeInPOS
        ? `Cuota inicial (${formatEuro(newPlayerForm.feeAmount)}) cobrada vía ${
            newPlayerForm.initialFeePaymentMethod === 'cash'
              ? 'Efectivo'
              : newPlayerForm.initialFeePaymentMethod === 'card'
              ? 'Tarjeta/Datáfono'
              : 'App Push'
          } en TPV.`
        : 'Cuota pendiente de abono.'
      : '';

    triggerDemoToast(
      'Cliente registrado',
      `Ficha creada para ${newPlayer.name} con nivel ${formatLevelEs(newPlayer.level)}. ${feeChargedNotice}`,
      'success'
    );

    onClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Nuevo cliente"
      eyebrow="Clientes y grupos"
      summaryLeft={
        newPlayerForm.isMember
          ? `${getMemberRoleLabel(newPlayerForm.name)} ${newPlayerForm.memberNum}`
          : 'Cliente esporádico'
      }
      summaryRight={
        newPlayerForm.isMember && !newPlayerForm.isZeroFee
          ? formatEuro(newPlayerForm.feeAmount)
          : '0,00 €'
      }
      submitLabel="Crear ficha de cliente"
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
            Datos personales y contacto
          </h2>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Nombre y apellidos *
            </label>
            <input
              type="text"
              placeholder="Ej: Marcos Regueiro"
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
                Email *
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
                Teléfono *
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
                Sede habitual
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
            Perfil deportivo
          </h2>

          <div className="space-y-3.5">
            <div>
              <AdminPlayerLevelSelector
                id="new-customer-level"
                label="Nivel oficial (1,00 - 7,00)"
                value={newPlayerForm.level}
                onChange={(next) => setNewPlayerForm({ ...newPlayerForm, level: next })}
              />
              {errors.level && <span className={`${ADMIN_FORM_ERROR_CLASS} block mt-1`}>{errors.level}</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Posición
                </label>
                <select
                  value={newPlayerForm.position}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, position: e.target.value as 'Drive' | 'Revés' | 'Ambas' })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Revés">Revés</option>
                  <option value="Drive">Drive</option>
                  <option value="Ambas">Ambas</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Mano hábil
                </label>
                <select
                  value={newPlayerForm.hand}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, hand: e.target.value as 'Diestro' | 'Zurdo' })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Diestro">Diestro</option>
                  <option value="Zurdo">Zurdo</option>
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
            <span>Es socio del club con cuota de membresía</span>
          </label>

          {newPlayerForm.isMember && (
            <div className="space-y-4 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={ADMIN_FORM_LABEL_CLASS}>
                    Número de socio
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
                    Saldo inicial de monedero (€)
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
                <span>{t('crm.zeroFeeOption', 'Registrar socio con cuota 0 € (Cortesía / Convenio / Cantera)')}</span>
              </label>

              {!newPlayerForm.isZeroFee && (
                <div className="space-y-3.5 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className={ADMIN_FORM_LABEL_CLASS}>
                        {t('crm.initialFee', 'Cuota inicial (€)')}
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
                        {t('crm.recurringInterval', 'Periodicidad')}
                      </label>
                      <select
                        value={newPlayerForm.recurringInterval}
                        onChange={(e) => setNewPlayerForm({ ...newPlayerForm, recurringInterval: e.target.value as 'monthly' | 'quarterly' | 'annual' })}
                        className={ADMIN_INPUT_CLASS}
                      >
                        <option value="monthly">{t('crm.intervalMonthly', 'Mensual')}</option>
                        <option value="quarterly">{t('crm.intervalQuarterly', 'Trimestral')}</option>
                        <option value="annual">{t('crm.intervalAnnual', 'Anual')}</option>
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
                      <span>{t('crm.chargeInPOS', 'Cobrar cuota inicial directamente en el TPV')}</span>
                    </label>

                    {newPlayerForm.chargeInitialFeeInPOS && (
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {([
                          { id: 'card', label: t('crm.methodCard', 'Tarjeta / Datáfono') },
                          { id: 'cash', label: t('crm.methodCash', 'Efectivo') },
                          { id: 'app', label: t('crm.methodApp', 'Cobro Push / App') },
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
                      <span>{t('crm.recurringBilling', 'Activar cobro recurrente periódico')}</span>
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
                          {t('crm.recurringStripe', 'Suscripción Stripe')}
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
                          {t('crm.recurringManual', 'Mostrador / Remesa')}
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
    selectedVenueId,
    isConsolidatedView,
    saveScrollSnapshot,
    consumeScrollSnapshot,
  } = useApp();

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
  const realVenues = React.useMemo(() => (venues || []).filter((v) => v.id !== 'all'), [venues]);
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';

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
    return customerList.filter((c) => (c.venueId || defaultVenueId) === selectedVenueId);
  }, [customerList, isAllVenues, realVenues, selectedVenueId]);

  const venueScopedGroups = React.useMemo(() => {
    if (isAllVenues) return playerGroups;
    const activeVenue = realVenues.find((v) => v.id === selectedVenueId);
    const activeShort = cleanVenueShortName(activeVenue?.shortName || activeVenue?.name, selectedVenueId).toLowerCase();
    return playerGroups.filter((g) => {
      const gVenueId = (g as { venueId?: string }).venueId;
      if (gVenueId) return gVenueId === selectedVenueId;
      if (g.category === 'venue') {
        const text = `${g.name} ${g.description}`.toLowerCase();
        return text.includes(activeShort);
      }
      return false;
    });
  }, [isAllVenues, playerGroups, realVenues, selectedVenueId]);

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
          ? `Activo (${getMemberRoleLabel(cust.name)})`
          : getMemberRoleLabel(cust.name, { isMember: false })),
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
        : getMemberRoleLabel(editCustomerForm.name, { isMember: false }),
      level: Number(editCustomerForm.level),
      balance: Number(editCustomerForm.balance),
      isMember: editCustomerForm.isMember,
      position: editCustomerForm.position,
      hand: editCustomerForm.hand,
      status: editCustomerForm.isMember
        ? (editingCustomer.status?.includes('Activo')
            ? editingCustomer.status
            : `Activo (${getMemberRoleLabel(editCustomerForm.name)})`)
        : getMemberRoleLabel(editCustomerForm.name, { isMember: false }),
    });

    setEditingCustomer(null);
    triggerDemoToast(
      isFemalePlayerName(editCustomerForm.name) ? 'Socia actualizada' : 'Socio actualizado',
      `Los datos de ${editCustomerForm.name} han sido actualizados con éxito.`,
      'success'
    );
  };

  const handleConfirmDeleteCustomer = () => {
    if (!customerToDelete) return;
    deleteCustomer(customerToDelete.id);

    triggerDemoToast(
      isFemalePlayerName(customerToDelete.name) ? 'Socia eliminada' : 'Socio eliminado',
      `La ficha de ${customerToDelete.name} ha sido eliminada del club.`,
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
      'Grupo Actualizado',
      `Los cambios en el grupo "${editGroupForm.name}" han sido guardados.`,
      'success'
    );
  };

  const handleConfirmDeleteGroup = () => {
    if (!groupToDelete) return;
    deletePlayerGroup(groupToDelete.id);
    triggerDemoToast(
      'Grupo Eliminado',
      `El grupo "${groupToDelete.name}" ha sido eliminado.`,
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
      'Miembros Añadidos',
      `${playerNamesToAdd.length} socio(s) añadidos a ${selectedGroupForAction.name}.`,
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
      'Miembros Retirados',
      `${playerNamesToRemove.length} socio(s) retirados del grupo ${selectedGroupForAction.name}.`,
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
      triggerDemoToast('Nombre Requerido', 'Por favor introduce un nombre para el grupo.', 'warning');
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
        `Lista de distribución oficial del club para ${newGroupName}.`,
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
    setConvocatoriaSubject(`Convocatoria ${currentTenant.shortName}: Plazas para ${live.name}`);
    setConvocatoriaMessage(
      `¡Hola! Tenemos plazas disponibles en el club para jugadores de ${live.name}. Reserva tu plaza y confirma antes de que se agoten.`
    );
    setConvocatoriaType(live.category === 'academy' ? 'class' : 'match');
    setConvocatoriaUrl(`https://${clubHostname}/partidas`);
    setConvocatoriaChannels(['push', 'email', 'whatsapp']);
    setIsConvocatoriaModalOpen(true);
  };

  const submitGroupNotification = (isTest: boolean) => {
    if (!liveSelectedGroup) return;
    if (!convocatoriaSubject.trim()) {
      triggerDemoToast('Asunto requerido', 'Indica un asunto para la notificación.', 'warning');
      return;
    }
    if (convocatoriaChannels.length === 0) {
      triggerDemoToast('Canal requerido', 'Selecciona al menos un canal de envío.', 'warning');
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
        title="Clientes y grupos"
        allowAllVenues={true}
        rightDatum={
          <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
            {crmSubTab === 'members'
              ? `${venueScopedCustomers.length} clientes`
              : `${venueScopedGroups.length} grupos`}
          </span>
        }
        rightSlot={
          <div className="relative shrink-0" ref={actionMenuRef}>
            <button
              type="button"
              onClick={() => setIsActionMenuOpen((prev) => !prev)}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
              title="Nuevo cliente o nuevo grupo"
              aria-label="Nuevo cliente o nuevo grupo"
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
                  <span>Nuevo cliente</span>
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
                  <span>Nuevo grupo</span>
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
          <span>Clientes ({venueScopedCustomers.length})</span>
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
          <span>Grupos ({venueScopedGroups.length})</span>
        </button>
      </AdminHorizontalScroll>

      {/* VISTA 1: DIRECTORIO DE CLIENTES */}
      {crmSubTab === 'members' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <AdminKPIStrip
            items={[
              {
                id: 'crm-total',
                label: 'Clientes',
                value: venueScopedCustomers.length,
                icon: Users,
              },
              {
                id: 'crm-members',
                label: 'Socios',
                value: venueScopedCustomers.filter((c) => c.isMember).length,
                icon: UserCheck,
                hint: `${Math.round((venueScopedCustomers.filter((c) => c.isMember).length / (venueScopedCustomers.length || 1)) * 100)}% del total`,
              },
              {
                id: 'crm-wallet',
                label: 'Saldo monederos',
                value: formatEuro(venueScopedCustomers.reduce((sum, c) => sum + (c.balance || 0), 0)),
                icon: Wallet,
                accent: true,
              },
              {
                id: 'crm-level',
                label: 'Nivel medio',
                value: formatLevelEs(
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
                  placeholder="Buscar nombre, email o móvil"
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
                  Todos ({venueScopedCustomers.length})
                </button>
                <button
                  type="button"
                  aria-pressed={filterType === 'members'}
                  onClick={() => setFilterType('members')}
                  className={`${ADMIN_CHIP_BASE} ${
                    filterType === 'members' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  Socios ({venueScopedCustomers.filter((c) => c.isMember).length})
                </button>
                <button
                  type="button"
                  aria-pressed={filterType === 'non_members'}
                  onClick={() => setFilterType('non_members')}
                  className={`${ADMIN_CHIP_BASE} ${
                    filterType === 'non_members' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  No socios ({venueScopedCustomers.filter((c) => !c.isMember).length})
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
                  No hay clientes que coincidan
                </p>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Prueba con otro término de búsqueda o cambia el filtro activo.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setFilterType('all');
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              filtered.map((customer) => {
                const venueLabel =
                  isMultiVenueActive && isAllVenues ? getVenueLabelById(customer.venueId) : '';
                const secondaryDatum = venueLabel
                  ? `Nivel ${formatLevelEs(customer.level)} · ${venueLabel}`
                  : `Nivel ${formatLevelEs(customer.level)}`;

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
                          title={`${getMemberRoleLabel(customer.name)} ${customer.memberNum}`}
                        >
                          {getMemberRoleLabel(customer.name)} {customer.memberNum}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 text-[11px] font-semibold whitespace-nowrap">
                          {getMemberRoleLabel(customer.name, { isMember: false })}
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
                    label: 'Grupos / Listas',
                    value: venueScopedGroups.length,
                    icon: Users,
                    hint: 'Activos',
                  },
                  {
                    id: 'groups-members',
                    label: 'Socios clasificados',
                    value: venueScopedGroups.reduce((acc, g) => acc + g.memberCount, 0),
                    icon: UserCheck,
                  },
                  {
                    id: 'groups-conv',
                    label: 'Convocatorias',
                    value: groupConvocatorias.length,
                    icon: Megaphone,
                    accent: true,
                  },
                  {
                    id: 'groups-fill',
                    label: 'Cierre de plaza',
                    value: '~14 min',
                    icon: Clock,
                    hint: '88% cobertura',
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
                      placeholder="Buscar grupo o lista"
                      className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-full text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition shadow-2xs"
                    />
                  </div>

                  <AdminHorizontalScroll fadeSurface="page" bleedOnMobile activeKey={groupCategoryFilter} trackClassName="flex items-center gap-2">
                    {[
                      { id: 'all', label: `Todos (${venueScopedGroups.length})` },
                      { id: 'level', label: 'Nivel ELO' },
                      { id: 'academy', label: 'Escuela' },
                      { id: 'venue', label: 'Sede' },
                      { id: 'social', label: 'Social' },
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
              {filteredGroups.length === 0 ? (
                <div className="p-12 text-center rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400 mx-auto flex items-center justify-center">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    No se encontraron grupos de jugadores
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-sm mx-auto">
                    Crea tu primer grupo de distribución segmentado para convocar partidos y sustituir chats de WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenNewGroupModal}
                    className="min-h-[48px] inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs shadow-sm transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Crear Primer Grupo</span>
                  </button>
                </div>
              ) : (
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
                        ? 'Nivel ELO'
                        : group.category === 'academy'
                          ? 'Escuela'
                          : group.category === 'venue'
                            ? groupVenueLabel
                              ? `Sede ${groupVenueLabel}`
                              : 'Sede'
                            : 'Social';

                    const baseDatum =
                      group.minLevel && group.maxLevel
                        ? `Nivel ${formatLevelEs(group.minLevel)}–${formatLevelEs(group.maxLevel)}`
                        : categoryLabel;

                    const secondaryDatum =
                      isMultiVenueActive && isAllVenues && groupVenueLabel && !baseDatum.includes(groupVenueLabel)
                        ? `${baseDatum} · ${groupVenueLabel}`
                        : baseDatum;

                    const previewPlayers = group.playerNames.slice(0, 3);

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
                            {group.memberCount}{' '}
                            {group.playerNames.length > 0 && group.playerNames.every(isFemalePlayerName)
                              ? group.memberCount === 1
                                ? 'socia'
                                : 'socias'
                              : group.memberCount === 1
                              ? 'socio'
                              : 'socios'}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Historial de Convocatorias Realizadas */}
              {groupConvocatorias.length > 0 && (
                <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>Historial de Convocatorias Instantáneas Enviadas</span>
                    </div>
                    <span className="text-xs tabular-nums text-[#0B1A2D] dark:text-[#B7F229] font-bold">
                      {groupConvocatorias.length} registradas
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                    {groupConvocatorias.map((conv) => {
                      const matchedGroup = playerGroups.find((g) => g.id === conv.groupId);
                      const isTest = Boolean(conv.isTest);
                      const recipientSummary = isTest
                        ? `${conv.recipientsCount} ${conv.recipientsCount === 1 ? 'destinatario' : 'destinatarios'} · Prueba`
                        : matchedGroup && matchedGroup.memberCount !== conv.recipientsCount
                          ? `${conv.recipientsCount} env. · ahora ${matchedGroup.memberCount}`
                          : `${conv.recipientsCount} ${conv.recipientsCount === 1 ? 'miembro' : 'miembros'}`;

                      return (
                        <div key={conv.id} className="py-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <strong className="font-bold text-[#0B1A2D] dark:text-white truncate">
                                {conv.title}
                              </strong>
                              {isTest && (
                                <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[10px] text-[#0B1A2D] dark:text-white font-bold shrink-0">
                                  Prueba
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
        title="Nuevo grupo"
        eyebrow="Clientes y grupos"
        formId="new-group-form"
        submitLabel="Guardar grupo"
        summaryLeft={`${selectedPlayerNamesForGroup.length} ${
          areAllFemaleNames(selectedPlayerNamesForGroup)
            ? selectedPlayerNamesForGroup.length === 1
              ? 'jugadora seleccionada'
              : 'jugadoras seleccionadas'
            : selectedPlayerNamesForGroup.length === 1
              ? 'jugador seleccionado'
              : 'jugadores seleccionados'
        }`}
        summaryRight={
          newGroupCategory === 'level'
            ? `Nivel ${formatLevelEs(newGroupMinLevel)} – ${formatLevelEs(newGroupMaxLevel)}`
            : undefined
        }
      >
        <form id="new-group-form" onSubmit={handleCreateGroupSubmit} className="space-y-4">
          <div className={ADMIN_FORM_SECTION_CLASS}>
            <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Datos del grupo</h3>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nombre del Grupo / Lista *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Nivel 3,50 a 4,00, Escuela Tardes, Jugadores Sede Narón..."
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Categoría del Grupo
                </label>
                <select
                  value={newGroupCategory}
                  onChange={(e) => setNewGroupCategory(e.target.value as any)}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="level">Nivel ELO / Partidos</option>
                  <option value="academy">Escuela / Academia</option>
                  <option value="venue">Sede / Ubicación</option>
                  <option value="social">Competición / Social</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Rango de Nivel (Min - Max)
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
                Descripción / Objetivo de la Lista
              </label>
              <textarea
                rows={2}
                value={newGroupDescription}
                onChange={(e) => setNewGroupDescription(e.target.value)}
                placeholder="Describe el propósito del grupo para las convocatorias..."
                className={`${ADMIN_INPUT_CLASS} min-h-[72px]`}
              />
            </div>
          </div>

          {/* Selección de Jugadores (sin scroll interno anidado) */}
          <div className={ADMIN_FORM_SECTION_CLASS}>
            <div className="flex items-center justify-between gap-2">
              <label className={`${ADMIN_FORM_SECTION_TITLE_CLASS} mb-0`}>
                Socios incluidos ({selectedPlayerNamesForGroup.length})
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
                  ? 'Deseleccionar todos'
                  : 'Seleccionar todos'}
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
                        Nivel {formatLevelEs(player.level)}
                      </span>
                      {player.isMember && (
                        <span className="text-[10px] font-bold text-slate-500">
                          {getMemberRoleLabel(player.name)}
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
        title="Enviar notificación al grupo"
        subtitle={
          liveSelectedGroup
            ? `Destinatario: ${liveSelectedGroup.name} (${liveSelectedGroup.memberCount} ${liveSelectedGroup.memberCount === 1 ? 'miembro' : 'miembros'})`
            : undefined
        }
      >
        {liveSelectedGroup && (
          <form onSubmit={handleSendConvocatoriaSubmit} className="space-y-4">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Tipo de Convocatoria
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'match', label: 'Partida Abierta' },
                  { id: 'class', label: 'Clase / Escuela' },
                  { id: 'general', label: 'Aviso del Club' },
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
                Asunto / Titular de la Convocatoria *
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
                Mensaje Detallado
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
                Enlace Directo de Reserva o Pago Individual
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
                Canales de Notificación Simultáneos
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
                  <span className="text-[11px] font-bold">App Push</span>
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
                  <span className="text-[11px] font-bold">Email Club</span>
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
                  <span className="text-[11px] font-bold">WhatsApp Web</span>
                </label>
              </div>
            </div>

            {/* Botón Compartir en WhatsApp directo */}
            <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#0B1A2D] dark:text-slate-200">
                <MessageCircle className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                <span className="text-[11px] font-bold">
                  ¿Quieres enviarlo también por WhatsApp Web?
                </span>
              </div>
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-[11px] transition shrink-0 cursor-pointer"
              >
                Abrir WhatsApp
              </button>
            </div>

            <p className="text-[11px] text-[#64748B] dark:text-slate-400">
              Tanto el envío al grupo ({liveSelectedGroup.memberCount}{' '}
              {liveSelectedGroup.memberCount === 1 ? 'miembro' : 'miembros'}) como el envío de prueba (1 destinatario) quedan registrados al momento en el historial del grupo.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setIsConvocatoriaModalOpen(false)}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSendTestConvocatoria}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/20 dark:bg-[#8B5CF6]/20 dark:hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/35 text-[#0B1A2D] dark:text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                <span>Envío de prueba</span>
              </button>
              <button
                type="submit"
                className={ADMIN_BTN_PRIMARY}
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Enviar al grupo</span>
              </button>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* MODAL 3: VER Y GESTIONAR MIEMBROS DEL GRUPO (CON GESTIÓN MASIVA) */}
      <AdminTaskSheet
        isOpen={Boolean(isGroupMembersModalOpen && liveSelectedGroup)}
        onClose={() => setIsGroupMembersModalOpen(false)}
        title={liveSelectedGroup?.name || 'Detalle del grupo'}
        subtitle={
          liveSelectedGroup
            ? liveSelectedGroup.playerNames.length > 0 &&
              liveSelectedGroup.playerNames.every(isFemalePlayerName)
              ? `${liveSelectedGroup.memberCount} jugadoras registradas en la lista`
              : `${liveSelectedGroup.memberCount} ${liveSelectedGroup.memberCount === 1 ? 'miembro registrado' : 'miembros registrados'} en la lista`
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
                Miembros ({liveSelectedGroup.memberCount})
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
                Notificaciones ({selectedGroupNotifications.length})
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
                Añadir / Quitar
              </button>
            </AdminHorizontalScroll>

            {/* TAB 1: Lista de Miembros Actuales */}
            {groupMembersTab === 'current' && (
              <div className="space-y-2 text-xs">
                {liveSelectedGroup.playerNames.length < liveSelectedGroup.memberCount && (
                  <p className="px-3 py-2 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                    Mostrando {liveSelectedGroup.playerNames.length} perfiles con ficha de los {liveSelectedGroup.memberCount} miembros totales del grupo.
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
                            Niv {customer ? formatLevelEs(customer.level) : '3,80'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleBulkRemoveMembersFromGroup([name])}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                            title="Quitar del grupo"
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
                        {selectedGroupNotifications.length}{' '}
                        {selectedGroupNotifications.length === 1 ? 'notificación registrada' : 'notificaciones registradas'}
                        {testCount > 0 ? ` · ${testCount} de prueba` : ''}
                      </div>
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                        Tamaño actual del grupo: {liveSelectedGroup.memberCount}{' '}
                        {liveSelectedGroup.memberCount === 1 ? 'miembro' : 'miembros'}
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
                      <span>Nueva</span>
                    </button>
                  </div>

                  {selectedGroupNotifications.length === 0 ? (
                    <div className="py-8 px-4 rounded-[16px] border border-dashed border-[#E5E7EB] dark:border-[#1A314D] text-center space-y-2">
                      <Bell className="w-6 h-6 text-[#64748B] dark:text-slate-400 mx-auto opacity-70" />
                      <p className="font-bold text-[#0B1A2D] dark:text-white">
                        Aún no se han enviado notificaciones a este grupo
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        Los envíos al grupo y los envíos de prueba quedarán registrados aquí.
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
                                      Envío de prueba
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
                                    ? `${conv.recipientsCount} ${conv.recipientsCount === 1 ? 'destinatario' : 'destinatarios'} · prueba (grupo: ${liveSelectedGroup.memberCount})`
                                    : matchesCurrentCount
                                      ? `${conv.recipientsCount} ${conv.recipientsCount === 1 ? 'miembro' : 'miembros'}`
                                      : `${conv.recipientsCount} env. · grupo actual: ${liveSelectedGroup.memberCount}`}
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
                    placeholder="Buscar por nombre o teléfono"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-full text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Seleccionados para acción: <strong className="tabular-nums">{selectedBulkMemberNames.length}</strong></span>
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
                      Seleccionar todos
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setSelectedBulkMemberNames([])}
                      className="text-slate-400 hover:underline cursor-pointer"
                    >
                      Deseleccionar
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
                              <span className="text-[10px] text-slate-400 tabular-nums">{cust.phone} · Nivel {formatLevelEs(cust.level)}</span>
                            </div>
                          </div>

                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            isAlreadyInGroup
                              ? 'bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}>
                            {isAlreadyInGroup ? 'En el grupo' : 'No incluido'}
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
                    <span>Añadir al grupo ({selectedBulkMemberNames.length})</span>
                  </button>

                  <button
                    type="button"
                    disabled={selectedBulkMemberNames.length === 0}
                    onClick={() => handleBulkRemoveMembersFromGroup(selectedBulkMemberNames)}
                    className="flex-1 min-h-[44px] py-2 px-3 rounded-full bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Quitar ({selectedBulkMemberNames.length})</span>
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
                <span>Notificar</span>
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
                  title="Editar grupo"
                  aria-label="Editar grupo"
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
                  title="Eliminar grupo"
                  aria-label="Eliminar grupo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsGroupMembersModalOpen(false)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL: EDITAR SOCIO / CLIENTE
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(editingCustomer)}
        onClose={() => setEditingCustomer(null)}
        title="Editar Socio / Cliente"
      >
        {editingCustomer && (
          <form onSubmit={handleSaveEditCustomer} className="space-y-4">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nombre Completo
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
                  Email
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
                  Teléfono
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
                  Tipo de Usuario
                </label>
                <select
                  value={editCustomerForm.isMember ? 'member' : 'non_member'}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, isMember: e.target.value === 'member' })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="member">Socio del Club</option>
                  <option value="non_member">No socio (Externo)</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Nº de Socio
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

            <div className="space-y-3.5">
              <AdminPlayerLevelSelector
                id="edit-customer-level"
                label="Nivel oficial (1,00 - 7,00)"
                value={editCustomerForm.level}
                onChange={(next) => setEditCustomerForm({ ...editCustomerForm, level: next })}
              />

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Saldo Monedero (€)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={editCustomerForm.balance}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, balance: parseFloat(e.target.value) || 0 })}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Posición en Pista
                </label>
                <select
                  value={editCustomerForm.position}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, position: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Revés">Revés</option>
                  <option value="Drive">Drive</option>
                  <option value="Ambas">Ambas</option>
                </select>
              </div>

              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Mano Hábil
                </label>
                <select
                  value={editCustomerForm.hand}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, hand: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="Diestro">Diestro</option>
                  <option value="Zurdo">Zurdo</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={ADMIN_BTN_PRIMARY}
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL: CONFIRMACIÓN OBLIGATORIA DE ELIMINACIÓN DE SOCIO / CLIENTE
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(customerToDelete)}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={handleConfirmDeleteCustomer}
        title={customerToDelete ? `¿Eliminar ficha de ${customerToDelete.name}?` : ''}
        description="Esta acción es irreversible. Se eliminará el registro de socio/socia, historial de cuotas y monedero de forma permanente."
        confirmLabel={
          customerToDelete
            ? `Sí, eliminar ${getMemberRoleLabel(customerToDelete.name, { lowercase: true })}`
            : 'Sí, eliminar'
        }
        tone="danger"
        detailContent={
          customerToDelete ? (
            <div className="space-y-1 text-left">
              <div className="flex justify-between">
                <span className="text-slate-500">{getMemberRoleLabel(customerToDelete.name)}:</span>{' '}
                <span className="font-bold text-[#0B1A2D] dark:text-white">{customerToDelete.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Número:</span>{' '}
                <span className="tabular-nums font-bold">{customerToDelete.memberNum}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Saldo pendiente:</span>{' '}
                <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">{formatEuro(customerToDelete.balance)}</span>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* ======================================================================
          MODAL: EDITAR GRUPO DE JUGADORES
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(editingGroup)}
        onClose={() => setEditingGroup(null)}
        title="Editar Grupo de Jugadores"
      >
        {editingGroup && (
          <form onSubmit={handleSaveEditGroup} className="space-y-4">
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Nombre del Grupo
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
                Categoría
              </label>
              <select
                value={editGroupForm.category}
                onChange={(e) => setEditGroupForm({ ...editGroupForm, category: e.target.value as any })}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="level">Nivel ELO / Matchmaking</option>
                <option value="academy">Escuela / Alumnos</option>
                <option value="venue">Sede / Ubicación</option>
                <option value="social">Competición / Social</option>
              </select>
            </div>

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                Descripción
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
                  Nivel Mínimo ELO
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
                  Nivel Máximo ELO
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

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1A314D]">
              <button
                type="button"
                onClick={() => setEditingGroup(null)}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={ADMIN_BTN_PRIMARY}
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL: CONFIRMACIÓN OBLIGATORIA DE BORRADO DE GRUPO
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(groupToDelete)}
        onClose={() => setGroupToDelete(null)}
        onConfirm={handleConfirmDeleteGroup}
        title={groupToDelete ? `¿Eliminar el grupo "${groupToDelete.name}"?` : ''}
        description="Esta acción eliminará el grupo de convocatoria y su lista de distribución. Los socios no serán eliminados de la base de datos."
        confirmLabel="Sí, eliminar grupo"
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
