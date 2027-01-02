import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types/database';
import {
  Users,
  UserCheck,
  Calendar,
  Clock,
  Shield,
  Plus,
  Search,
  CheckCircle2,
  Building2,
  GraduationCap,
  Activity,
  ChevronRight,
  Edit3,
  Trash2,
  Phone,
  Mail,
  Award,
  Globe,
  RefreshCw,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_SECONDARY,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_ERROR_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  AdminProfileDetailHeader,
  AdminConfirmModal,
  AdminCheckbox,
  AdminFilterFormPage,
  AdminFilterOptionGrid,
  AdminFormSection,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminSearchFilterRow,
  AdminTaskSheet,
  useScrollResetOnOpen,
} from './AdminUI';
import { getRelativeIsoDate, getTemporalPhase } from '../../lib/format';

function resolveShiftStatus(
  shift: Pick<StaffShift, 'date' | 'startTime' | 'endTime'>,
  nowMs: number = Date.now()
): StaffShift['status'] {
  const [sh, sm] = (shift.startTime || '09:00').split(':').map(Number);
  const [eh, em] = (shift.endTime || '17:00').split(':').map(Number);
  const startMin = (Number.isFinite(sh) ? sh : 9) * 60 + (Number.isFinite(sm) ? sm : 0);
  const endMin = (Number.isFinite(eh) ? eh : 17) * 60 + (Number.isFinite(em) ? em : 0);
  const durationMins = Math.max(15, endMin > startMin ? endMin - startMin : 60);
  const phase = getTemporalPhase(shift.date, shift.startTime, durationMins, nowMs);
  if (phase === 'completed') return 'completed';
  if (phase === 'in_progress') return 'active';
  return 'scheduled';
}

type StaffOperationalStatus = StaffMember['status'] | 'completed' | 'scheduled';

function compareShiftsChronologically(a: StaffShift, b: StaffShift): number {
  return (
    a.date.localeCompare(b.date) ||
    a.startTime.localeCompare(b.startTime) ||
    a.endTime.localeCompare(b.endTime) ||
    a.staffName.localeCompare(b.staffName)
  );
}

function isSingleClassAcademyGroup(g: { id?: string; name?: string; type?: string }): boolean {
  return (
    g.type === 'single_class' ||
    /^(clase suelta|aula avulsa|single class|lezione singola|enskild lektion)\b/i.test((g.name || '').trim()) ||
    ['grp-3', 'grp-5', 'grp-7', 'grp-8'].includes(g.id || '')
  );
}

function resolveStaffEffectiveStatus(
  member: Pick<StaffMember, 'id' | 'status'>,
  shiftsList: StaffShift[],
  nowMs: number = Date.now()
): StaffOperationalStatus {
  if (member.status === 'vacation' || member.status === 'break') {
    return member.status;
  }
  const todayShifts = shiftsList.filter(
    (sh) => sh.staffId === member.id && sh.date === TODAY_SHIFT_ISO
  );
  if (todayShifts.length > 0) {
    const statuses = todayShifts.map((sh) => resolveShiftStatus(sh, nowMs));
    if (statuses.includes('active')) return 'active';
    if (statuses.includes('scheduled')) return 'scheduled';
    return 'completed';
  }
  const hasFutureShift = shiftsList.some(
    (sh) => sh.staffId === member.id && sh.date > TODAY_SHIFT_ISO
  );
  if (hasFutureShift) return 'scheduled';
  return 'off';
}
import { buildClubAdminPath, cleanVenueShortName, localizeVenueName } from '../../lib/bookingStatus';
import { adminT, formatAdminCurrency, formatAdminDate, formatAdminDateShort, getAdminLocaleTag, localizeRelativeTimestamp } from '../../lib/adminI18n';
import { getInitials } from './modalShared';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  roleTitle: string;
  venueId: string;
  venueIds: string[]; // 'all' o lista de IDs de sedes asignadas
  venueName: string;
  status: 'active' | 'break' | 'vacation' | 'off';
  avatarUrl: string;
  hourlyRate?: number;
  contractType: 'indefinido' | 'temporal' | 'autonomo' | 'parcial';
  weeklyHours: number;
  assignedGroupIds: string[];
  certifications?: string;
  permissions?: string[];
  showOnPublicWeb?: boolean;
}

const STAFF_MODULE_PERMISSIONS: { id: string; label: string }[] = [
  { id: 'reservas', label: 'Reservas' },
  { id: 'partidas', label: 'Partidas' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'escuela', label: 'Escuela' },
  { id: 'competiciones', label: 'Competiciones' },
  { id: 'tienda_tpv', label: 'Tienda / TPV' },
  { id: 'domotica', label: 'Domótica' },
  { id: 'facturacion', label: 'Facturación' },
  { id: 'web_dominio', label: 'Web y dominio' },
  { id: 'agente_ia', label: 'Agente IA' },
];

function getDefaultPermissionsForRole(role: string): string[] {
  switch (role) {
    case 'OWNER':
    case 'ADMIN':
    case 'HEAD_COACH':
      return STAFF_MODULE_PERMISSIONS.map((m) => m.id);
    case 'COACH':
    case 'ACADEMY_MANAGER':
      return ['reservas', 'partidas', 'clientes', 'escuela', 'competiciones'];
    case 'RECEPTION':
      return ['reservas', 'partidas', 'clientes', 'tienda_tpv', 'domotica', 'agente_ia'];
    case 'STORE_MANAGER':
      return ['clientes', 'tienda_tpv', 'facturacion'];
    default:
      return ['reservas', 'clientes'];
  }
}

export interface StaffShift {
  id: string;
  staffId: string;
  staffName: string;
  roleTitle: string;
  venueId: string;
  venueName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  shiftType: 'recepcion' | 'clases_pista' | 'coordinacion' | 'mantenimiento' | 'cierre';
  status: 'active' | 'scheduled' | 'completed';
  notes?: string;
}

const TODAY_SHIFT_ISO = getRelativeIsoDate(0);
const TOMORROW_SHIFT_ISO = getRelativeIsoDate(1);

export const STAFF_STORAGE_KEY = 'setmio_demo_staff_list_v3';

export function isCoachStaffRole(role?: string | null): boolean {
  return role === 'COACH' || role === 'HEAD_COACH';
}

export function staffMatchesVenueIdFn(s: StaffMember, targetVenueId: string): boolean {
  if (!targetVenueId || targetVenueId === 'all') return true;
  const assigned = s.venueIds?.length ? s.venueIds : [s.venueId];
  return assigned.includes('all') || assigned.includes(targetVenueId) || s.venueId === targetVenueId;
}

export const INITIAL_STAFF_MEMBERS: StaffMember[] = [
  {
    id: 'staff-1',
    name: 'Mateo Varela',
    email: 'mateo.varela@padelsanmateo.es',
    phone: '+34 611 44 55 66',
    role: 'HEAD_COACH' as any,
    roleTitle: 'Director Deportivo & Head Coach',
    venueId: 'all',
    venueIds: ['all'],
    venueName: 'Todas las sedes (Red Galicia)',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    hourlyRate: 42.0,
    contractType: 'indefinido',
    weeklyHours: 38,
    assignedGroupIds: ['grp-1', 'grp-3', 'grp-6'],
    certifications: 'Entrenador Nacional Nivel 2 FEP / Master Pro',
  },
  {
    id: 'staff-2',
    name: 'Laura Senra',
    email: 'laura.senra@padelsanmateo.es',
    phone: '+34 622 55 66 77',
    role: 'COACH',
    roleTitle: 'Entrenadora de Competición & Menores',
    venueId: 'venue-san-mateo',
    venueIds: ['venue-san-mateo', 'venue-coruna'],
    venueName: 'Sede Narón · Sede A Coruña',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    hourlyRate: 38.0,
    contractType: 'indefinido',
    weeklyHours: 32,
    assignedGroupIds: ['grp-2', 'grp-5'],
    certifications: 'Monitora Nacional FEP / Grado CCAFYD',
  },
  {
    id: 'staff-3',
    name: 'David Freire',
    email: 'david.freire@padelsanmateo.es',
    phone: '+34 633 66 77 88',
    role: 'COACH',
    roleTitle: 'Instructor de Iniciación y Adultos',
    venueId: 'venue-coruna',
    venueIds: ['venue-coruna'],
    venueName: 'Sede A Coruña (Matogrande)',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    hourlyRate: 32.0,
    contractType: 'autonomo',
    weeklyHours: 25,
    assignedGroupIds: ['grp-7'],
    certifications: 'Monitor Autonómico FGP',
  },
  {
    id: 'staff-4',
    name: 'Marcos Soto',
    email: 'recepcion@padelsanmateo.es',
    phone: '+34 644 77 88 99',
    role: 'RECEPTION',
    roleTitle: 'Responsable Recepción & Caja TPV',
    venueId: 'venue-san-mateo',
    venueIds: ['venue-san-mateo'],
    venueName: 'Sede Narón',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    hourlyRate: 14.5,
    contractType: 'indefinido',
    weeklyHours: 40,
    assignedGroupIds: [],
    certifications: 'Gestión Deportiva y Atención al Cliente',
  },
  {
    id: 'staff-5',
    name: 'Carmen Lago',
    email: 'tienda@padelsanmateo.es',
    phone: '+34 655 88 99 00',
    role: 'STORE_MANAGER',
    roleTitle: 'Gestora Tienda Pro & Logística',
    venueId: 'venue-santiago',
    venueIds: ['venue-santiago'],
    venueName: 'Sede Santiago',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    hourlyRate: 15.0,
    contractType: 'indefinido',
    weeklyHours: 35,
    assignedGroupIds: [],
    certifications: 'Retail & Merchandising Deportivo',
  },
  {
    id: 'staff-6',
    name: 'Gonzalo Barreiro',
    email: 'gonzalo.barreiro@padelsanmateo.es',
    phone: '+34 666 99 00 11',
    role: 'COACH',
    roleTitle: 'Profesor y Coordinador Deportivo',
    venueId: 'venue-vigo',
    venueIds: ['venue-vigo'],
    venueName: 'Sede Vigo · Arena Rías Baixas',
    status: 'active',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
    hourlyRate: 35.0,
    contractType: 'indefinido',
    weeklyHours: 30,
    assignedGroupIds: ['grp-4', 'grp-8'],
    certifications: 'Nivel 1 FEP / Especialista Táctica',
  },
];

const INITIAL_SHIFTS: StaffShift[] = [
  {
    id: 'shift-1',
    staffId: 'staff-4',
    staffName: 'Marcos Soto',
    roleTitle: 'Recepción & Caja TPV',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    date: TODAY_SHIFT_ISO,
    startTime: '08:30',
    endTime: '15:30',
    shiftType: 'recepcion',
    status: 'completed',
    notes: 'Apertura de centro, caja de inicio 150€ y test domótico.',
  },
  {
    id: 'shift-2',
    staffId: 'staff-1',
    staffName: 'Mateo Varela',
    roleTitle: 'Head Coach',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    date: TODAY_SHIFT_ISO,
    startTime: '10:00',
    endTime: '14:00',
    shiftType: 'clases_pista',
    status: 'active',
    notes: '2 clases particulares y 1 grupo de perfeccionamiento.',
  },
  {
    id: 'shift-3',
    staffId: 'staff-2',
    staffName: 'Laura Senra',
    roleTitle: 'Entrenadora Competición',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    date: TODAY_SHIFT_ISO,
    startTime: '16:00',
    endTime: '21:30',
    shiftType: 'clases_pista',
    status: 'active',
    notes: 'Entrenamiento Equipo Femenino B y Escuela Menores.',
  },
  {
    id: 'shift-4',
    staffId: 'staff-3',
    staffName: 'David Freire',
    roleTitle: 'Instructor Adultos',
    venueId: 'venue-coruna',
    venueName: 'Sede A Coruña',
    date: TODAY_SHIFT_ISO,
    startTime: '17:00',
    endTime: '21:30',
    shiftType: 'clases_pista',
    status: 'active',
    notes: 'Iniciación Adultos en Pista 6 y 7.',
  },
  {
    id: 'shift-5',
    staffId: 'staff-6',
    staffName: 'Gonzalo Barreiro',
    roleTitle: 'Coordinador Deportivo',
    venueId: 'venue-vigo',
    venueName: 'Sede Vigo · Arena Rías Baixas',
    date: TODAY_SHIFT_ISO,
    startTime: '16:30',
    endTime: '22:00',
    shiftType: 'coordinacion',
    status: 'active',
    notes: 'Coordinación reservas y partidos abiertos nocturnos.',
  },
  {
    id: 'shift-6',
    staffId: 'staff-4',
    staffName: 'Marcos Soto',
    roleTitle: 'Recepción & Cierre',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    date: TOMORROW_SHIFT_ISO,
    startTime: '15:30',
    endTime: '23:00',
    shiftType: 'cierre',
    status: 'scheduled',
    notes: 'Cierre de pistas, arqueo de TPV y apagado domótico.',
  },
  {
    id: 'shift-7',
    staffId: 'staff-5',
    staffName: 'Carmen Lago',
    roleTitle: 'Gestora Tienda Pro & Logística',
    venueId: 'venue-santiago',
    venueName: 'Sede Santiago',
    date: TODAY_SHIFT_ISO,
    startTime: '10:00',
    endTime: '17:30',
    shiftType: 'recepcion',
    status: 'active',
    notes: 'Apertura de tienda, recepción de socios y control de pedidos en Sede Santiago.',
  },
];

export function readStoredStaffList(): StaffMember[] {
  if (typeof window === 'undefined') return INITIAL_STAFF_MEMBERS;
  try {
    const raw = window.localStorage.getItem(STAFF_STORAGE_KEY);
    if (!raw) return INITIAL_STAFF_MEMBERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_STAFF_MEMBERS;
  } catch {
    return INITIAL_STAFF_MEMBERS;
  }
}

export const AdminStaff: React.FC<{
  defaultOpenNewStaff?: boolean;
  onNewStaffBack?: () => void;
}> = ({ defaultOpenNewStaff = false, onNewStaffBack }) => {
  const {
    currentTenant,
    currentUser,
    venues,
    selectedVenueId,
    isConsolidatedView,
    isMultiVenue,
    getAccessibleVenues,
    academyGroups,
    auditLogs,
    addAuditLog,
    triggerDemoToast,
    setAdminTab,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    adminLanguage,
  } = useApp();

  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const getRoleLabel = (role?: string | null) => {
    const map: Record<string, string> = {
      ADMIN: tt('staff.role.ADMIN'),
      HEAD_COACH: tt('staff.role.HEAD_COACH'),
      COACH: tt('staff.role.COACH'),
      ACADEMY_MANAGER: tt('staff.role.ACADEMY_MANAGER'),
      RECEPTION: tt('staff.role.RECEPTION'),
      STORE_MANAGER: tt('staff.role.STORE_MANAGER'),
      STAFF: tt('staff.role.STAFF'),
      OWNER: tt('staff.role.ADMIN'),
      TENANT_OWNER: tt('staff.role.ADMIN'),
      TENANT_ADMIN: tt('staff.role.ADMIN'),
      SUPERADMIN: tt('staff.role.ADMIN'),
    };
    return (role && map[role]) || tt('staff.role.STAFF');
  };
  const getStaffStatusLabel = (status: StaffOperationalStatus) =>
    status === 'active'
      ? tt('staff.status.active')
      : status === 'completed'
        ? tt('staff.status.completed')
        : status === 'scheduled'
          ? tt('staff.status.scheduled')
          : status === 'break'
            ? tt('staff.status.break')
            : status === 'vacation'
              ? tt('staff.status.vacation')
              : tt('staff.status.off');
  const getShiftStatusLabel = (status: StaffShift['status']) =>
    status === 'active'
      ? tt('staff.shiftStatus.active')
      : status === 'completed'
        ? tt('staff.shiftStatus.completed')
        : tt('staff.shiftStatus.scheduled');

  const [activeTab, setActiveTab] = useState<'directorio' | 'turnos' | 'asignaciones' | 'auditoria'>('directorio');
  const [staffList, setStaffList] = useState<StaffMember[]>(readStoredStaffList);
  const [shifts, setShifts] = useState<StaffShift[]>(INITIAL_SHIFTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | StaffOperationalStatus>('all');
  const [isStaffFiltersOpen, setIsStaffFiltersOpen] = useState(false);
  const [draftRoleFilter, setDraftRoleFilter] = useState<string>('all');
  const [draftStatusFilter, setDraftStatusFilter] = useState<'all' | StaffOperationalStatus>('all');
  const [roleAccessHistory, setRoleAccessHistory] = useState<
    Array<{ id: string; staffId: string; timestamp: string; action: string; details: string; actor: string }>
  >([
    {
      id: 'rh-init-1',
      staffId: 'staff-1',
      timestamp: 'Hace 12 días · 09:45',
      action: 'Asignación de rol y alcance multisede',
      details: 'Rol Director Deportivo & Head Coach activado con acceso a Red Galicia.',
      actor: 'Dirección del club',
    },
    {
      id: 'rh-init-2',
      staffId: 'staff-4',
      timestamp: 'Hace 4 días · 10:15',
      action: 'Habilitación de módulo TPV y Domótica',
      details: 'Permisos de cobro en sede, reservas, partidas y apertura IoT verificados.',
      actor: 'Administrador Club',
    },
    {
      id: 'rh-init-3',
      staffId: 'staff-2',
      timestamp: 'Hace 2 días · 16:30',
      action: 'Acceso Portal Profesor Club',
      details: 'Vinculación con grupos de competición y actas técnicas de escuela.',
      actor: 'Mateo Varela',
    },
  ]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffList));
      window.dispatchEvent(new CustomEvent('setmio:staff-updated'));
    } catch {
      // Ignore storage errors
    }
  }, [staffList]);

  // Vista de detalle de segundo nivel para un empleado
  const [selectedStaffDetailId, setSelectedStaffDetailId] = useState<string | null>(null);
  useScrollResetOnOpen(Boolean(selectedStaffDetailId));

  const openStaffDetail = (staffId: string) => {
    saveScrollSnapshot('origin:staff_detail');
    setSelectedStaffDetailId(staffId);
  };

  const closeStaffDetail = () => {
    setSelectedStaffDetailId(null);
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const y = consumeScrollSnapshot('origin:staff_detail');
        if (y !== null) {
          window.scrollTo({ top: y, left: 0, behavior: 'instant' });
        }
      });
    }
  };

  // Menú contextual '+' y sheet Nuevo empleado
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [isNewStaffSheetOpen, setIsNewStaffSheetOpen] = useState<boolean>(defaultOpenNewStaff);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (defaultOpenNewStaff) {
      setIsNewStaffSheetOpen(true);
    }
  }, [defaultOpenNewStaff]);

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

  const realVenues = getAccessibleVenues().filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenuesSelected =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const getAuditVenueLabel = (log: { venueId?: string; actor?: string; target?: string; details?: string }) => {
    if (log.venueId) {
      const mv = realVenues.find((v) => v.id === log.venueId);
      return mv ? cleanVenueShortName(mv.shortName || mv.name, mv.id) : cleanVenueShortName(undefined, log.venueId);
    }
    const text = `${log.target || ''} ${log.details || ''}`.toLowerCase();
    const matchedVenue = realVenues.find((v) => {
      const s = cleanVenueShortName(v.shortName || v.name, v.id).toLowerCase();
      return s && text.includes(s);
    });
    if (matchedVenue) {
      return cleanVenueShortName(matchedVenue.shortName || matchedVenue.name, matchedVenue.id);
    }
    const actorStaff = staffList.find((st) => st.name.toLowerCase() === (log.actor || '').toLowerCase());
    if (actorStaff) {
      if (actorStaff.venueId === 'all' || actorStaff.venueIds?.includes('all')) return tt('staff.allVenues');
      const mv = realVenues.find((v) => v.id === actorStaff.venueId);
      if (mv) return cleanVenueShortName(mv.shortName || mv.name, mv.id);
    }
    return '';
  };

  // Modal Nuevo / Editar Turno
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [shiftStaffId, setShiftStaffId] = useState(staffList[0]?.id || 'staff-1');
  const [shiftDate, setShiftDate] = useState(TODAY_SHIFT_ISO);
  const [shiftStartTime, setShiftStartTime] = useState('15:30');
  const [shiftEndTime, setShiftEndTime] = useState('22:00');
  const [shiftType, setShiftType] = useState<StaffShift['shiftType']>('clases_pista');
  const [shiftStatus, setShiftStatus] = useState<StaffShift['status']>('scheduled');
  const [shiftVenueId, setShiftVenueId] = useState(realVenues[0]?.id || 'venue-san-mateo');
  const [shiftNotes, setShiftNotes] = useState('');

  // Confirmación de eliminación de turno
  const [shiftToDelete, setShiftToDelete] = useState<StaffShift | null>(null);

  // Modal Asignar Clases a Profesor
  const [selectedStaffForAssignment, setSelectedStaffForAssignment] = useState<StaffMember | null>(null);
  const [assignedGroupsTemp, setAssignedGroupsTemp] = useState<string[]>([]);

  // Modal Editar Sedes Asignadas (1, varias o todas)
  const [editingVenuesStaff, setEditingVenuesStaff] = useState<StaffMember | null>(null);
  const [editStaffVenueIds, setEditStaffVenueIds] = useState<string[]>([]);

  // Filtros Auditoría
  const [auditActorFilter] = useState('all');
  const [auditActionFilter, setAuditActionFilter] = useState('all');
  const [auditSearchQuery, setAuditSearchQuery] = useState('');

  // Filtro de empleado para turnos
  const [selectedCoachForCalendar, setSelectedCoachForCalendar] = useState<string>('all');

  // Empleado seleccionado para vista de detalle
  const selectedStaffDetail = useMemo(
    () => staffList.find((s) => s.id === selectedStaffDetailId) || null,
    [staffList, selectedStaffDetailId]
  );

  const staffMatchesVenueId = staffMatchesVenueIdFn;

  const staffMatchesActiveVenue = (s: StaffMember) => {
    if (isAllVenuesSelected) return true;
    return staffMatchesVenueId(s, selectedVenueId);
  };

  const activeStaffFiltersCount =
    (roleFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

  const openStaffFiltersPage = () => {
    saveScrollSnapshot('origin:staff_filters');
    setDraftRoleFilter(roleFilter);
    setDraftStatusFilter(statusFilter);
    setIsStaffFiltersOpen(true);
  };

  const closeStaffFiltersPage = () => {
    setIsStaffFiltersOpen(false);
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const y = consumeScrollSnapshot('origin:staff_filters');
        if (y !== null) {
          window.scrollTo({ top: y, left: 0, behavior: 'instant' });
        }
      });
    }
  };

  const applyStaffFilters = () => {
    setRoleFilter(draftRoleFilter);
    setStatusFilter(draftStatusFilter);
    closeStaffFiltersPage();
  };

  const clearDraftStaffFilters = () => {
    setDraftRoleFilter('all');
    setDraftStatusFilter('all');
  };

  // Filtrado de Personal sincronizado con selector estándar de sede
  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      const matchesVenue = staffMatchesActiveVenue(s);
      const teachesInSchool =
        (s.assignedGroupIds?.length ?? 0) > 0 ||
        academyGroups.some((g) => g.coachName === s.name || g.coachId === s.id);
      const matchesRole =
        roleFilter === 'all' ||
        s.role === roleFilter ||
        (roleFilter === 'COACH' && s.role === ('HEAD_COACH' as any) && teachesInSchool);
      const effectiveStatus = resolveStaffEffectiveStatus(s, shifts);
      const matchesStatus = statusFilter === 'all' || effectiveStatus === statusFilter;
      const term = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !term ||
        s.name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.roleTitle.toLowerCase().includes(term);
      return matchesVenue && matchesRole && matchesStatus && matchesSearch;
    });
  }, [staffList, shifts, academyGroups, isAllVenuesSelected, selectedVenueId, roleFilter, statusFilter, searchQuery]);

  // Filtrado de Turnos sincronizado con selector estándar de sede
  const filteredShifts = useMemo(() => {
    return shifts
      .filter((s) => {
        const matchesVenue = isAllVenuesSelected || s.venueId === selectedVenueId;
        const matchesStaff = selectedCoachForCalendar === 'all' || s.staffId === selectedCoachForCalendar;
        return matchesVenue && matchesStaff;
      })
      .sort(compareShiftsChronologically);
  }, [shifts, isAllVenuesSelected, selectedVenueId, selectedCoachForCalendar]);

  // Filtrado de Logs de Auditoría sincronizado con sede activa
  const venueScopedAuditLogs = useMemo(() => {
    if (isAllVenuesSelected) return auditLogs;
    const activeVenue = realVenues.find((v) => v.id === selectedVenueId);
    const activeShort = cleanVenueShortName(activeVenue?.shortName || activeVenue?.name, selectedVenueId).toLowerCase();
    return auditLogs.filter((log) => {
      const lVenueId = (log as { venueId?: string }).venueId;
      if (lVenueId) return lVenueId === selectedVenueId;
      const text = `${log.target || ''} ${log.details || ''}`.toLowerCase();
      if (activeShort && text.includes(activeShort)) return true;
      const actorStaff = staffList.find((st) => st.name.toLowerCase() === (log.actor || '').toLowerCase());
      if (actorStaff) return staffMatchesActiveVenue(actorStaff);
      return false;
    });
  }, [auditLogs, isAllVenuesSelected, realVenues, selectedVenueId, staffList]);

  const filteredAuditLogs = useMemo(() => {
    return venueScopedAuditLogs.filter((log) => {
      const term = auditSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !term ||
        log.actor.toLowerCase().includes(term) ||
        log.action.toLowerCase().includes(term) ||
        log.target.toLowerCase().includes(term) ||
        log.details.toLowerCase().includes(term);
      const matchesActor = auditActorFilter === 'all' || log.actor === auditActorFilter;
      const matchesAction =
        auditActionFilter === 'all' ||
        log.action.toLowerCase().includes(auditActionFilter.toLowerCase());
      return matchesSearch && matchesActor && matchesAction;
    });
  }, [venueScopedAuditLogs, auditSearchQuery, auditActorFilter, auditActionFilter]);

  // KPIs sincronizados con sede activa
  const venueScopedStaff = useMemo(
    () => staffList.filter(staffMatchesActiveVenue),
    [staffList, isAllVenuesSelected, selectedVenueId]
  );

  useEffect(() => {
    if (
      selectedCoachForCalendar !== 'all' &&
      !venueScopedStaff.some((s) => s.id === selectedCoachForCalendar)
    ) {
      setSelectedCoachForCalendar('all');
    }
  }, [selectedCoachForCalendar, venueScopedStaff]);

  const shiftModalStaffOptions = useMemo(() => {
    const targetVenue = isMultiVenue ? shiftVenueId : isAllVenuesSelected ? 'all' : selectedVenueId;
    if (!targetVenue || targetVenue === 'all') return staffList;
    return staffList.filter((s) => staffMatchesVenueId(s, targetVenue));
  }, [staffList, isMultiVenue, shiftVenueId, isAllVenuesSelected, selectedVenueId]);

  const staffWithShiftTodayIds = useMemo(
    () =>
      new Set(
        filteredShifts
          .filter((s) => s.date === TODAY_SHIFT_ISO)
          .map((s) => s.staffId)
      ),
    [filteredShifts]
  );
  const activeStaffCount = venueScopedStaff.filter((s) =>
    staffWithShiftTodayIds.has(s.id)
  ).length;
  const coachesCount = venueScopedStaff.filter((s) => s.role === 'COACH' || s.role === ('HEAD_COACH' as any)).length;
  const todayShiftsCount = filteredShifts.filter((s) => s.date === TODAY_SHIFT_ISO).length;
  const totalAuditActionsCount = venueScopedAuditLogs.length;

  // Handlers
  const handleOpenCreateShiftModal = (preselectedStaffId?: string) => {
    setEditingShiftId(null);
    const preselectedStaff = preselectedStaffId ? staffList.find((s) => s.id === preselectedStaffId) : undefined;
    const defaultStaffVenue = !isAllVenuesSelected
      ? effectiveVenueId
      : preselectedStaff?.venueId && preselectedStaff.venueId !== 'all'
        ? preselectedStaff.venueId
        : effectiveVenueId;
    const defaultPool = staffList.filter((s) => staffMatchesVenueId(s, defaultStaffVenue));
    const targetStaffId =
      preselectedStaff && staffMatchesVenueId(preselectedStaff, defaultStaffVenue)
        ? preselectedStaff.id
        : defaultPool[0]?.id || '';
    setShiftVenueId(defaultStaffVenue);
    setShiftStaffId(targetStaffId);
    setShiftDate(TODAY_SHIFT_ISO);
    setShiftStartTime('15:30');
    setShiftEndTime('22:00');
    setShiftType('clases_pista');
    setShiftStatus('scheduled');
    setShiftNotes('');
    setIsShiftModalOpen(true);
  };

  const handleOpenEditShiftModal = (shift: StaffShift) => {
    setEditingShiftId(shift.id);
    setShiftStaffId(shift.staffId);
    setShiftVenueId(shift.venueId);
    setShiftDate(shift.date);
    setShiftStartTime(shift.startTime);
    setShiftEndTime(shift.endTime);
    setShiftType(shift.shiftType);
    setShiftStatus(resolveShiftStatus(shift));
    setShiftNotes(shift.notes || '');
    setIsShiftModalOpen(true);
  };

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    const staff = staffList.find((s) => s.id === shiftStaffId);
    if (!staff) {
      triggerDemoToast(
        tt('staff.toast.selectEmpTitle'),
        tt('staff.toast.selectEmpDesc'),
        'info'
      );
      return;
    }
    const targetVenue = venues.find((v) => v.id === shiftVenueId) || realVenues[0] || venues[0];

    if (editingShiftId) {
      setShifts((prev) =>
        prev.map((sh) =>
          sh.id === editingShiftId
            ? {
                ...sh,
                staffId: staff.id,
                staffName: staff.name,
                roleTitle: staff.roleTitle,
                venueId: targetVenue.id,
                venueName: targetVenue.shortName || targetVenue.name,
                date: shiftDate,
                startTime: shiftStartTime,
                endTime: shiftEndTime,
                shiftType,
                status: shiftStatus,
                notes: shiftNotes.trim() || undefined,
              }
            : sh
        )
      );

      addAuditLog({
        action: 'Edición de Turno Laboral',
        target: `${staff.name} (${shiftDate})`,
        details: `Turno actualizado de ${shiftStartTime} a ${shiftEndTime} en ${targetVenue.shortName || targetVenue.name}.`,
      });

      triggerDemoToast(
        tt('staff.toast.shiftUpdatedTitle'),
        tt('staff.toast.shiftUpdatedDesc', { name: staff.name, start: shiftStartTime, end: shiftEndTime }),
        'success'
      );
    } else {
      const newShift: StaffShift = {
        id: `shift-${Date.now()}`,
        staffId: staff.id,
        staffName: staff.name,
        roleTitle: staff.roleTitle,
        venueId: targetVenue.id,
        venueName: targetVenue.shortName || targetVenue.name,
        date: shiftDate,
        startTime: shiftStartTime,
        endTime: shiftEndTime,
        shiftType,
        status: shiftStatus,
        notes: shiftNotes.trim() || undefined,
      };

      setShifts((prev) => [newShift, ...prev]);

      addAuditLog({
        action: 'Creación de Turno Laboral',
        target: `${staff.name} (${shiftDate})`,
        details: `Turno de ${shiftStartTime} a ${shiftEndTime} en ${targetVenue.shortName || targetVenue.name} · Función: ${shiftType}.`,
      });

      triggerDemoToast(
        tt('staff.toast.shiftCreatedTitle'),
        tt('staff.toast.shiftCreatedDesc', { name: staff.name, date: formatAdminDate(adminLanguage, shiftDate), start: shiftStartTime, end: shiftEndTime }),
        'success'
      );
    }

    setIsShiftModalOpen(false);
    setEditingShiftId(null);
    setShiftNotes('');
  };

  const handleConfirmDeleteShift = () => {
    if (!shiftToDelete) return;
    setShifts((prev) => prev.filter((sh) => sh.id !== shiftToDelete.id));

    addAuditLog({
      action: 'Eliminación de Turno Laboral',
      target: `${shiftToDelete.staffName} (${shiftToDelete.date})`,
      details: `Turno eliminado (${shiftToDelete.startTime} - ${shiftToDelete.endTime}) en ${shiftToDelete.venueName}.`,
    });

    triggerDemoToast(
      tt('staff.toast.shiftDeletedTitle'),
      tt('staff.toast.shiftDeletedDesc', { name: shiftToDelete.staffName, date: formatAdminDate(adminLanguage, shiftToDelete.date) }),
      'info'
    );
    setShiftToDelete(null);
  };

  const handleToggleStaffStatus = (staff: StaffMember, nextStatus: StaffMember['status']) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === staff.id ? { ...s, status: nextStatus } : s))
    );
    const statusLabel = getStaffStatusLabel(nextStatus);
    addAuditLog({
      action: 'Cambio de Estado de Personal',
      target: staff.name,
      details: `Estado actualizado a "${statusLabel}".`,
    });
    triggerDemoToast(tt('staff.toast.statusTitle'), tt('staff.toast.statusDesc', { name: staff.name, status: statusLabel }), 'success');
  };

  const handleOpenAssignModal = (staff: StaffMember) => {
    setSelectedStaffForAssignment(staff);
    setAssignedGroupsTemp(staff.assignedGroupIds || []);
  };

  const handleSaveAssignments = () => {
    if (!selectedStaffForAssignment) return;
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === selectedStaffForAssignment.id
          ? { ...s, assignedGroupIds: assignedGroupsTemp }
          : s
      )
    );

    addAuditLog({
      action: 'Reasignación de Grupos / Clases',
      target: selectedStaffForAssignment.name,
      details: `Se han vinculado ${assignedGroupsTemp.length} grupos de academia a su perfil docente.`,
    });

    triggerDemoToast(
      tt('staff.toast.assignedTitle'),
      tt('staff.toast.assignedDesc', { name: selectedStaffForAssignment.name }),
      'success'
    );

    setSelectedStaffForAssignment(null);
  };

  const handleOpenEditStaffVenues = (staff: StaffMember) => {
    setEditingVenuesStaff(staff);
    const current = staff.venueIds?.length ? staff.venueIds : [staff.venueId];
    setEditStaffVenueIds(current);
  };

  const handleSaveStaffVenues = () => {
    if (!editingVenuesStaff) return;
    const cleanedVenueIds = editStaffVenueIds.includes('all')
      ? ['all']
      : editStaffVenueIds.length > 0
      ? editStaffVenueIds
      : [effectiveVenueId];
    const isAllSelected = cleanedVenueIds.includes('all') || cleanedVenueIds.length >= realVenues.length;
    const targetVenues = isAllSelected
      ? realVenues
      : realVenues.filter((v) => cleanedVenueIds.includes(v.id));
    const primaryVenue = targetVenues[0] || realVenues[0] || venues[0];
    const resolvedVenueName = isAllSelected
      ? `Todas las sedes (${realVenues.length})`
      : targetVenues.map((v) => v.shortName || v.name).join(' · ');

    setStaffList((prev) =>
      prev.map((s) =>
        s.id === editingVenuesStaff.id
          ? {
              ...s,
              venueId: isAllSelected ? 'all' : primaryVenue.id,
              venueIds: isAllSelected ? ['all'] : cleanedVenueIds,
              venueName: resolvedVenueName,
            }
          : s
      )
    );

    addAuditLog({
      action: 'Asignación de Sedes de Personal',
      target: editingVenuesStaff.name,
      details: `Sedes actualizadas a: ${resolvedVenueName}.`,
    });

    const localizedVenuesSummary = isAllSelected
      ? tt('staff.allVenuesCount', { count: realVenues.length })
      : targetVenues.map((v) => localizeVenueName(v.shortName || v.name, adminLanguage)).join(' · ');

    triggerDemoToast(
      tt('staff.toast.venuesTitle'),
      tt('staff.toast.venuesDesc', { name: editingVenuesStaff.name, venues: localizedVenuesSummary }),
      'success'
    );

    setEditingVenuesStaff(null);
  };

  const handleUpdateStaffRoleAndPermissions = (
    staffId: string,
    updates: Partial<Pick<StaffMember, 'role' | 'roleTitle' | 'permissions' | 'showOnPublicWeb'>>
  ) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, ...updates } : s))
    );
    const nowTime = new Date().toLocaleTimeString(getAdminLocaleTag(adminLanguage), { hour: '2-digit', minute: '2-digit' });
    if (updates.role) {
      setRoleAccessHistory((prev) => [
        {
          id: `rh-${Date.now()}`,
          staffId,
          timestamp: `Hoy · ${nowTime}`,
          action: 'Cambio de rol de sistema',
          details: `Rol actualizado a ${getRoleLabel(updates.role)} con permisos predeterminados.`,
          actor: currentUser?.name || tt('staff.role.ADMIN'),
        },
        ...prev,
      ]);
    } else if (typeof updates.showOnPublicWeb === 'boolean') {
      setRoleAccessHistory((prev) => [
        {
          id: `rh-${Date.now()}`,
          staffId,
          timestamp: `Hoy · ${nowTime}`,
          action: updates.showOnPublicWeb ? 'Perfil visible en web pública' : 'Perfil oculto en web pública',
          details: updates.showOnPublicWeb
            ? 'Activada publicación en el directorio del club.'
            : 'Retirado temporalmente del directorio público.',
          actor: currentUser?.name || tt('staff.role.ADMIN'),
        },
        ...prev,
      ]);
    }
  };

  const handleToggleStaffPermission = (staff: StaffMember, permId: string) => {
    const current = staff.permissions || getDefaultPermissionsForRole(staff.role as string);
    const next = current.includes(permId)
      ? current.filter((p) => p !== permId)
      : [...current, permId];
    const label = tt(`staff.perm.${permId}`);
    const nowTime = new Date().toLocaleTimeString(getAdminLocaleTag(adminLanguage), { hour: '2-digit', minute: '2-digit' });
    handleUpdateStaffRoleAndPermissions(staff.id, { permissions: next });
    setRoleAccessHistory((prev) => [
      {
        id: `rh-${Date.now()}`,
        staffId: staff.id,
        timestamp: `Hoy · ${nowTime}`,
        action: next.includes(permId) ? 'Acceso concedido' : 'Acceso revocado',
        details: `${next.includes(permId) ? 'Habilitado' : 'Deshabilitado'} módulo "${label}".`,
        actor: currentUser?.name || tt('staff.role.ADMIN'),
      },
      ...prev,
    ]);
    addAuditLog({
      action: 'Actualización de Permisos',
      target: staff.name,
      details: `${next.includes(permId) ? 'Habilitó' : 'Revocó'} acceso a "${label}".`,
    });
  };

  const handleSyncStaffToPublicWeb = () => {
    const publicTeam = staffList
      .filter((s) => s.showOnPublicWeb !== false)
      .map((s) => ({
        id: s.id,
        name: s.name,
        roleTitle: s.roleTitle,
        avatarUrl: s.avatarUrl,
        certifications: s.certifications,
        venueName: s.venueName,
      }));
    try {
      window.localStorage.setItem(
        `setmio_public_staff_sync_${currentTenant.id}`,
        JSON.stringify({ updatedAt: new Date().toISOString(), team: publicTeam })
      );
    } catch {
      // Ignore storage errors
    }
    addAuditLog({
      action: 'Actualizar Web Pública del Club',
      target: currentTenant.name,
      details: `Sincronizados ${publicTeam.length} perfiles de equipo/profesores en la web pública.`,
    });
    triggerDemoToast(
      tt('staff.toast.webTitle'),
      tt('staff.toast.webDesc', { count: publicTeam.length }),
      'success'
    );
  };

  const contractLabels: Record<StaffMember['contractType'], string> = {
    indefinido: tt('staff.contract.indefinido'),
    temporal: tt('staff.contract.temporal'),
    autonomo: tt('staff.contract.autonomo'),
    parcial: tt('staff.contract.parcial'),
  };

  const shiftTypeLabels: Record<StaffShift['shiftType'], string> = {
    recepcion: tt('staff.shiftType.recepcion'),
    clases_pista: tt('staff.shiftType.clases_pista'),
    coordinacion: tt('staff.shiftType.coordinacion'),
    mantenimiento: tt('staff.shiftType.mantenimiento'),
    cierre: tt('staff.shiftType.cierre'),
  };

  return (
    <div className="max-w-7xl mx-auto pb-32 sm:pb-20 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          VISTA DE DETALLE DE SEGUNDO NIVEL (EMPLEADO SELECCIONADO)
          ====================================================================== */}
      {selectedStaffDetail ? (
        (() => {
          const canManageSchoolGroups =
            isCoachStaffRole(selectedStaffDetail.role) || selectedStaffDetail.role === 'ACADEMY_MANAGER';
          const detailGroups = canManageSchoolGroups
            ? academyGroups.filter(
                (g) =>
                  selectedStaffDetail.assignedGroupIds?.includes(g.id) ||
                  g.coachId === selectedStaffDetail.id ||
                  g.coachName === selectedStaffDetail.name
              )
            : [];
          const detailShifts = shifts
            .filter((sh) => sh.staffId === selectedStaffDetail.id)
            .sort(compareShiftsChronologically);
          const effectiveDetailStatus = resolveStaffEffectiveStatus(selectedStaffDetail, shifts);

          const statusBadgeNode = (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 whitespace-nowrap ${
                effectiveDetailStatus === 'active'
                  ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                  : effectiveDetailStatus === 'scheduled' || effectiveDetailStatus === 'break'
                    ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border-[#8B5CF6]/30'
                    : 'bg-slate-100 dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
              }`}
            >
              {getStaffStatusLabel(effectiveDetailStatus)}
            </span>
          );

          const cleanStaffPhoneHref = selectedStaffDetail.phone.replace(/[^\d+]/g, '');

          return (
            <div className="space-y-6 sm:space-y-7 mb-8 animate-in fade-in duration-150 motion-reduce:animate-none">
              <AdminProfileDetailHeader
                name={selectedStaffDetail.name}
                avatarUrl={selectedStaffDetail.avatarUrl}
                initials={getInitials(selectedStaffDetail.name)}
                onBack={closeStaffDetail}
                stickyBadge={statusBadgeNode}
                roleLine={
                  <>
                    <span>{selectedStaffDetail.roleTitle}</span>
                    <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
                    {statusBadgeNode}
                  </>
                }
                metaLine={
                  <>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{localizeVenueName(selectedStaffDetail.venueName, adminLanguage)}</span>
                    </span>
                    {selectedStaffDetail.certifications && (
                      <>
                        <span className="text-[#CBD5E1] dark:text-slate-600" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 shrink-0 text-[#0B1A2D] dark:text-[#B7F229]" />
                          <span>{selectedStaffDetail.certifications}</span>
                        </span>
                      </>
                    )}
                  </>
                }
                actions={[
                  {
                    id: 'new-shift',
                    label: tt('staff.newShiftLower'),
                    icon: Plus,
                    variant: 'primary',
                    onClick: () => handleOpenCreateShiftModal(selectedStaffDetail.id),
                  },
                  ...(canManageSchoolGroups
                    ? [
                        {
                          id: 'assign-groups',
                          label: tt('staff.det.assignGroups'),
                          icon: GraduationCap,
                          variant: 'secondary' as const,
                          onClick: () => handleOpenAssignModal(selectedStaffDetail),
                        },
                      ]
                    : []),
                ]}
                menuItems={[
                  {
                    id: 'sync-web',
                    label: tt('staff.syncWeb'),
                    icon: RefreshCw,
                    onClick: handleSyncStaffToPublicWeb,
                  },
                  ...(isMultiVenueActive
                    ? [
                        {
                          id: 'edit-venues',
                          label: tt('staff.det.editVenues'),
                          icon: Building2,
                          onClick: () => handleOpenEditStaffVenues(selectedStaffDetail),
                        },
                      ]
                    : []),
                  {
                    id: 'call-staff',
                    label: tt('staff.det.call'),
                    icon: Phone,
                    href: `tel:${cleanStaffPhoneHref}`,
                  },
                  {
                    id: 'status-active',
                    label: tt('staff.status.active'),
                    icon: UserCheck,
                    active: effectiveDetailStatus === 'active',
                    dividerBefore: true,
                    sectionTitle: tt('staff.status.section'),
                    onClick: () => handleToggleStaffStatus(selectedStaffDetail, 'active'),
                  },
                  {
                    id: 'status-break',
                    label: tt('staff.status.break'),
                    icon: Clock,
                    active: effectiveDetailStatus === 'break',
                    onClick: () => handleToggleStaffStatus(selectedStaffDetail, 'break'),
                  },
                  {
                    id: 'status-off',
                    label: tt('staff.status.off'),
                    icon: Shield,
                    active: effectiveDetailStatus === 'off',
                    onClick: () => handleToggleStaffStatus(selectedStaffDetail, 'off'),
                  },
                ]}
              />

              {/* Detalles contractuales y grupos */}
              <div className={`grid grid-cols-1 ${canManageSchoolGroups ? 'lg:grid-cols-2' : ''} gap-4 sm:gap-5`}>
                {/* Información profesional y contacto */}
                <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('staff.det.infoTitle')}
                  </h2>
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs sm:text-sm">
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                        <Mail className="w-3.5 h-3.5" /> {tt('staff.det.email')}
                      </span>
                      <span className="font-medium text-[#0B1A2D] dark:text-slate-200 truncate">
                        {selectedStaffDetail.email}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                        <Phone className="w-3.5 h-3.5" /> {tt('staff.det.phone')}
                      </span>
                      <span className="tabular-nums font-medium text-[#0B1A2D] dark:text-slate-200">
                        {selectedStaffDetail.phone}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">{tt('staff.det.contract')}</span>
                      <span className="font-bold text-[#0B1A2D] dark:text-white">
                        {contractLabels[selectedStaffDetail.contractType]}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">{tt('staff.det.scheduleRate')}</span>
                      <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {tt('staff.det.hoursWeek', { hours: selectedStaffDetail.weeklyHours })}
                        {selectedStaffDetail.hourlyRate !== undefined && ` · ${formatAdminCurrency(adminLanguage, selectedStaffDetail.hourlyRate)}/h`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Grupos asignados (solo docentes / coordinación escuela) */}
                {canManageSchoolGroups && (
                  <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                        {tt('staff.det.schoolGroups', { count: detailGroups.length })}
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleOpenAssignModal(selectedStaffDetail)}
                        className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                      >
                        {tt('staff.det.editAssignments')}
                      </button>
                    </div>

                    {detailGroups.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                        {tt('staff.det.noGroups')}
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                        {detailGroups.map((g) => (
                          <div key={g.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                            <div className="min-w-0">
                              <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{g.name}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {g.schedule || tt('staff.det.officialSchedule')} · {tt('staff.det.studentsCount', { current: g.currentStudents, max: g.maxStudents })}
                              </div>
                            </div>
                            <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                              {tt(isSingleClassAcademyGroup(g) ? 'staff.det.perSession' : 'staff.det.perMonth', { amount: formatAdminCurrency(adminLanguage, g.monthlyFee, 'EUR', 0) })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Rol, permisos de módulo y visibilidad web pública */}
              <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{tt('staff.det.rolesTitle')}</span>
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                      {tt('staff.det.rolesDesc')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                      <Globe className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{tt('staff.det.visibleWeb')}</span>
                      <AdminCheckbox
                        checked={selectedStaffDetail.showOnPublicWeb !== false}
                        onChange={(e) =>
                          handleUpdateStaffRoleAndPermissions(selectedStaffDetail.id, {
                            showOnPublicWeb: e.target.checked,
                          })
                        }
                        size="sm"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleSyncStaffToPublicWeb}
                      className="min-h-[36px] px-3.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{tt('staff.syncWeb')}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                      {tt('staff.det.systemRole')}
                    </label>
                    <select
                      value={selectedStaffDetail.role as string}
                      onChange={(e) => {
                        const nextRole = e.target.value as UserRole;
                        handleUpdateStaffRoleAndPermissions(selectedStaffDetail.id, {
                          role: nextRole,
                          permissions: getDefaultPermissionsForRole(nextRole as string),
                        });
                        addAuditLog({
                          action: 'Cambio de Rol',
                          target: selectedStaffDetail.name,
                          details: `Rol actualizado a ${getRoleLabel(nextRole)}.`,
                        });
                      }}
                      className="w-full min-h-[42px] px-3 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[#0B1A2D] dark:text-white"
                    >
                      <option value="ADMIN">{tt('staff.role.ADMIN')}</option>
                      <option value="HEAD_COACH">{tt('staff.role.HEAD_COACH')}</option>
                      <option value="COACH">{tt('staff.role.COACH')}</option>
                      <option value="ACADEMY_MANAGER">{tt('staff.role.ACADEMY_MANAGER')}</option>
                      <option value="RECEPTION">{tt('staff.role.RECEPTION')}</option>
                      <option value="STORE_MANAGER">{tt('staff.role.STORE_MANAGER')}</option>
                      <option value="STAFF">{tt('staff.role.STAFF')}</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1.5">
                      {tt('staff.det.areaPerms')}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {STAFF_MODULE_PERMISSIONS.map((mod) => {
                        const activePerms =
                          selectedStaffDetail.permissions ||
                          getDefaultPermissionsForRole(selectedStaffDetail.role as string);
                        const enabled = activePerms.includes(mod.id);
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => handleToggleStaffPermission(selectedStaffDetail, mod.id)}
                            className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                              enabled
                                ? 'bg-[#0B1A2D] text-[#B7F229] border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                                : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            {tt(`staff.perm.${mod.id}`)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Historial de roles y accesos */}
              {(() => {
                const matchingAuditEvents = auditLogs
                  .filter(
                    (l) =>
                      l.target === selectedStaffDetail.name ||
                      l.actor === selectedStaffDetail.email ||
                      (l.details || '').includes(selectedStaffDetail.name)
                  )
                  .map((l) => ({
                    id: `aud-${l.id}`,
                    timestamp: l.timestamp,
                    action: l.action,
                    details: l.details,
                    actor: l.actor,
                  }));
                const localHistory = roleAccessHistory
                  .filter((h) => h.staffId === selectedStaffDetail.id)
                  .map((h) => ({
                    id: h.id,
                    timestamp: h.timestamp,
                    action: h.action,
                    details: h.details,
                    actor: h.actor,
                  }));
                const combinedHistory = [
                  ...localHistory,
                  ...matchingAuditEvents,
                  {
                    id: `base-${selectedStaffDetail.id}`,
                    timestamp: tt('staff.det.historyInitial'),
                    action: tt('staff.det.historyRole', { role: selectedStaffDetail.roleTitle }),
                    details: tt('staff.det.historyAccess', { venue: localizeVenueName(selectedStaffDetail.venueName, adminLanguage) }),
                    actor: 'Setmio',
                  },
                ];

                return (
                  <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                        <span>{tt('staff.det.historyTitle', { count: combinedHistory.length })}</span>
                      </h2>
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                        {tt('staff.det.historySub')}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs">
                      {combinedHistory.slice(0, 6).map((item) => (
                        <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-bold text-[#0B1A2D] dark:text-white">{item.action}</div>
                            <div className="text-[#64748B] dark:text-slate-400 leading-relaxed">{item.details}</div>
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 sm:text-right shrink-0 tabular-nums">
                            <div className="font-semibold text-[#0B1A2D] dark:text-slate-200">{localizeRelativeTimestamp(item.timestamp, adminLanguage)}</div>
                            <div>{tt('staff.det.byActor', { actor: item.actor })}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Turnos asignados del empleado */}
              <div className="bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xs mb-8">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    {tt('staff.det.shiftsTitle', { count: detailShifts.length })}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleOpenCreateShiftModal(selectedStaffDetail.id)}
                    className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tt('staff.det.addShift')}</span>
                  </button>
                </div>

                {detailShifts.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">
                    {tt('staff.det.noShifts')}
                  </div>
                ) : (
                  <>
                    {/* Móvil: Tarjetas de historial de turnos */}
                    <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
                      {detailShifts.map((shift) => (
                        <div key={shift.id} className="p-4 space-y-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-white">
                                {formatAdminDateShort(adminLanguage, shift.date)} · <span className="text-[#0B1A2D] dark:text-[#B7F229]">{shift.startTime} - {shift.endTime}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                                {localizeVenueName(shift.venueName, adminLanguage)}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide shrink-0 ${
                                resolveShiftStatus(shift) === 'active'
                                  ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                  : resolveShiftStatus(shift) === 'completed'
                                  ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                                  : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                              }`}
                            >
                              {getShiftStatusLabel(resolveShiftStatus(shift))}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 text-[10px] font-bold">
                              {shiftTypeLabels[shift.shiftType]}
                            </span>
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenEditShiftModal(shift)}
                                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                                title={tt('staff.shifts.editAria')}
                                aria-label={tt('staff.shifts.editAria')}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setShiftToDelete(shift)}
                                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                                title={tt('staff.shifts.deleteAria')}
                                aria-label={tt('staff.shifts.deleteAria')}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Escritorio: Tabla */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-[#1A314D] bg-slate-50/70 dark:bg-[#071220] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            <th className="py-3.5 px-4">{tt('staff.shifts.colDate')}</th>
                            <th className="py-3.5 px-4">{tt('staff.shifts.colTime')}</th>
                            <th className="py-3.5 px-4">{tt('staff.shifts.colVenueShort')}</th>
                            <th className="py-3.5 px-4">{tt('staff.shifts.colRoleShort')}</th>
                            <th className="py-3.5 px-4">{tt('staff.shifts.colStatus')}</th>
                            <th className="py-3.5 px-4 text-right">{tt('staff.shifts.colActions')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                          {detailShifts.map((shift) => (
                            <tr key={shift.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition">
                              <td className="py-3.5 px-4 tabular-nums font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {formatAdminDateShort(adminLanguage, shift.date)}
                              </td>
                              <td className="py-3.5 px-4 tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                                {shift.startTime} - {shift.endTime}
                              </td>
                              <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                {localizeVenueName(shift.venueName, adminLanguage)}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 text-[10px] font-bold">
                                  {shiftTypeLabels[shift.shiftType]}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${
                                    resolveShiftStatus(shift) === 'active'
                                      ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                      : resolveShiftStatus(shift) === 'completed'
                                      ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                                      : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                                  }`}
                                >
                                  {getShiftStatusLabel(resolveShiftStatus(shift))}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditShiftModal(shift)}
                                    className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                                    title={tt('staff.shifts.editAria')}
                                    aria-label={tt('staff.shifts.editAria')}
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setShiftToDelete(shift)}
                                    className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                                    title={tt('staff.shifts.deleteAria')}
                                    aria-label={tt('staff.shifts.deleteAria')}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })()
      ) : isStaffFiltersOpen ? (
        <AdminFilterFormPage
          eyebrow={tt('staff.title')}
          onBack={closeStaffFiltersPage}
          onApply={applyStaffFilters}
          onClear={clearDraftStaffFilters}
        >
          <AdminFormSection>
            <AdminFilterOptionGrid
              label={tt('staff.filter.role')}
              value={draftRoleFilter}
              onChange={setDraftRoleFilter}
              columnsClass="grid-cols-1 sm:grid-cols-2"
              options={[
                { value: 'all', label: tt('staff.role.all') },
                { value: 'HEAD_COACH', label: tt('staff.role.HEAD_COACH') },
                { value: 'COACH', label: tt('staff.role.COACH') },
                { value: 'RECEPTION', label: tt('staff.role.RECEPTION_FILTER') },
                { value: 'STORE_MANAGER', label: tt('staff.role.STORE_FILTER') },
              ]}
            />
          </AdminFormSection>

          <AdminFormSection>
            <AdminFilterOptionGrid
              label={tt('staff.filter.status')}
              value={draftStatusFilter}
              onChange={(val) => setDraftStatusFilter(val as 'all' | StaffOperationalStatus)}
              options={[
                { value: 'all', label: tt('staff.filter.all') },
                { value: 'active', label: tt('staff.status.active') },
                { value: 'scheduled', label: tt('staff.status.scheduled') },
                { value: 'completed', label: tt('staff.status.completed') },
                { value: 'break', label: tt('staff.status.break') },
                { value: 'vacation', label: tt('staff.status.vacation') },
                { value: 'off', label: tt('staff.status.off') },
              ]}
            />
          </AdminFormSection>
        </AdminFilterFormPage>
      ) : (
        <>
          {/* ======================================================================
              1. CABECERA LIMPIA CON BOTÓN DESPLEGABLE "+" Y SELECTOR DE SEDE UNIFICADO
              ====================================================================== */}
          <AdminSectionHeader
            title={tt('staff.title')}
            allowAllVenues={true}
            rightSlot={
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSyncStaffToPublicWeb}
                  className="min-h-[44px] px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{tt('staff.syncWeb')}</span>
                </button>

                <div className="relative shrink-0" ref={actionMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsActionMenuOpen((prev) => !prev)}
                    className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                    title={tt('staff.menuAria')}
                    aria-label={tt('staff.menuAria')}
                  >
                    <Plus className="w-[22px] h-[22px] stroke-[2.5] shrink-0" />
                  </button>

                  {isActionMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-150 motion-reduce:animate-none">
                      <button
                        type="button"
                        onClick={() => {
                          setIsActionMenuOpen(false);
                          saveScrollSnapshot('origin:staff');
                          setIsNewStaffSheetOpen(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <span>{tt('staff.addStaff')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsActionMenuOpen(false);
                          handleOpenCreateShiftModal();
                        }}
                        className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <span>{tt('staff.newShift')}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            }
          />

          {/* ======================================================================
              2. KPIS DE PERSONAL (TIRA SIN CONTENEDOR)
              ====================================================================== */}
          <AdminKPIStrip
            items={[
              {
                id: 'staff-total',
                label: tt('staff.kpi.team'),
                value: venueScopedStaff.length,
                hint: tt(activeStaffCount === 1 ? 'staff.kpi.activeOne' : 'staff.kpi.activeMany', { count: activeStaffCount }),
                icon: Users,
              },
              {
                id: 'staff-coaches',
                label: tt('staff.kpi.coaches'),
                value: coachesCount,
                hint: tt('staff.kpi.coachesHint'),
                icon: GraduationCap,
              },
              {
                id: 'staff-shifts',
                label: tt('staff.kpi.shiftsToday'),
                value: todayShiftsCount,
                hint: tt('staff.kpi.shiftsHint'),
                icon: Clock,
                accent: true,
              },
              {
                id: 'staff-audit',
                label: tt('staff.kpi.audit'),
                value: totalAuditActionsCount,
                hint: tt('staff.kpi.auditHint'),
                icon: Shield,
              },
            ]}
          />

          {/* ======================================================================
              3. NAVEGACIÓN POR PESTAÑAS DEL MÓDULO (DESLIZABLE TÁCTIL)
              ====================================================================== */}
          <AdminHorizontalScroll
            fadeSurface="page"
            bleedOnMobile
            activeKey={activeTab}
            trackClassName="flex items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'directorio'}
              onClick={() => setActiveTab('directorio')}
              className={`${ADMIN_CHIP_BASE} ${
                activeTab === 'directorio' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{tt('staff.tab.directory', { count: filteredStaff.length })}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'turnos'}
              onClick={() => setActiveTab('turnos')}
              className={`${ADMIN_CHIP_BASE} ${
                activeTab === 'turnos' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{tt('staff.tab.shifts')}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'asignaciones'}
              onClick={() => setActiveTab('asignaciones')}
              className={`${ADMIN_CHIP_BASE} ${
                activeTab === 'asignaciones' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>{tt('staff.tab.assignments')}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'auditoria'}
              onClick={() => setActiveTab('auditoria')}
              className={`${ADMIN_CHIP_BASE} ${
                activeTab === 'auditoria' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>{tt('staff.tab.audit')}</span>
            </button>
          </AdminHorizontalScroll>

      {/* ======================================================================
          TAB 1: DIRECTORIO DE PERSONAL (TARJETAS LIGERAS + ACCESO A DETALLE)
          ====================================================================== */}
      {activeTab === 'directorio' && (
        <div className="space-y-4 mb-8">
          {/* Barra de Filtros y Búsqueda */}
          <AdminSearchFilterRow
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            placeholder={tt('staff.searchPh')}
            onOpenFilters={openStaffFiltersPage}
            activeFiltersCount={activeStaffFiltersCount}
          />

          {/* Grid de Fichas Ligeras (Avatar, Nombre, Cargo, Sede, Estado) */}
          {filteredStaff.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-center space-y-3 mb-8">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tt('staff.emptyDirectory')}
              </p>
              {(searchQuery || activeStaffFiltersCount > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setRoleFilter('all');
                    setStatusFilter('all');
                  }}
                  className={`${ADMIN_BTN_SECONDARY} mx-auto`}
                >
                  {tt('staff.clearFilters')}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-8">
              {filteredStaff.map((staff) => (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => openStaffDetail(staff.id)}
                  className="w-full text-left p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-all flex items-center justify-between gap-3.5 cursor-pointer group active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={staff.avatarUrl}
                      alt={staff.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-[#1A314D] shrink-0"
                    />
                    <div className="min-w-0">
                      <h3
                        className="font-bold text-[15px] text-[#0B1A2D] dark:text-white line-clamp-2 break-words"
                        title={staff.name}
                      >
                        {staff.name}
                      </h3>
                      <p
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2 break-words"
                        title={staff.roleTitle}
                      >
                        {staff.roleTitle}
                      </p>
                      {isMultiVenueActive && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap max-w-full"
                            title={localizeVenueName(staff.venueName, adminLanguage)}
                          >
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span className="truncate">
                              {staff.venueId === 'all' || staff.venueIds?.includes('all')
                                ? tt('staff.allVenues')
                                : (staff.venueIds && staff.venueIds.length > 1
                                    ? staff.venueIds.map((id) => cleanVenueShortName(undefined, id)).join(' · ')
                                    : cleanVenueShortName(staff.venueName, staff.venueId))}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {(() => {
                      const effectiveStatus = resolveStaffEffectiveStatus(staff, shifts);
                      return (
                        <span
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide whitespace-nowrap ${
                            effectiveStatus === 'active'
                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                              : effectiveStatus === 'scheduled' || effectiveStatus === 'break'
                              ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white'
                              : 'bg-slate-100 dark:bg-[#071220] text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {getStaffStatusLabel(effectiveStatus)}
                        </span>
                      );
                    })()}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================================
          TAB 2: GESTIÓN DE TURNOS & HORARIOS LABORALES
          ====================================================================== */}
      {activeTab === 'turnos' && (
        <div className="space-y-4 mb-8">
          {/* Barra de Filtros de Turnos */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
                {tt('staff.shifts.title')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs text-slate-500 font-medium">{tt('staff.shifts.employeeLabel')}</label>
              <select
                value={selectedCoachForCalendar}
                onChange={(e) => setSelectedCoachForCalendar(e.target.value)}
                className="min-h-[44px] px-3.5 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-slate-200"
              >
                <option value="all">{tt('staff.shifts.allStaff')}</option>
                {venueScopedStaff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.roleTitle})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleOpenCreateShiftModal()}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-2xs whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                <span>{tt('staff.shifts.planShift')}</span>
              </button>
            </div>
          </div>

          {/* Turnos Programados (Tarjetas en móvil, Tabla en escritorio) */}
          <div className="bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-2xl overflow-hidden shadow-2xs mb-8">
            <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
              {filteredShifts.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  {tt('staff.shifts.empty')}
                </div>
              ) : (
                filteredShifts.map((shift) => (
                  <div key={shift.id} className="p-4 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {shift.staffName}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>{shift.roleTitle}</span>
                          {isMultiVenueActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                              <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                              <span>{cleanVenueShortName(shift.venueName, shift.venueId)}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide shrink-0 ${
                          resolveShiftStatus(shift) === 'active'
                            ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                            : resolveShiftStatus(shift) === 'completed'
                            ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                            : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                        }`}
                      >
                        {getShiftStatusLabel(resolveShiftStatus(shift))}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                      <div className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {formatAdminDateShort(adminLanguage, shift.date)} · {shift.startTime} - {shift.endTime}
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 text-[10px] font-bold">
                        {shiftTypeLabels[shift.shiftType]}
                      </span>
                    </div>

                    {shift.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed break-words">
                        {shift.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100 dark:border-[#1A314D]">
                      <button
                        type="button"
                        onClick={() => handleOpenEditShiftModal(shift)}
                        className="min-h-[36px] px-3 rounded-full inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] text-[11px] font-bold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{tt('staff.shifts.edit')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShiftToDelete(shift)}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                        title={tt('staff.shifts.deleteAria')}
                        aria-label={tt('staff.shifts.deleteAria')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1A314D] bg-slate-50/70 dark:bg-[#071220] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4">{tt('staff.shifts.colEmployee')}</th>
                    <th className="py-3.5 px-4">{tt('staff.shifts.colDate')}</th>
                    <th className="py-3.5 px-4">{tt('staff.shifts.colTime')}</th>
                    <th className="py-3.5 px-4">{tt('staff.shifts.colVenue')}</th>
                    <th className="py-3.5 px-4">{tt('staff.shifts.colRole')}</th>
                    <th className="py-3.5 px-4">{tt('staff.shifts.colStatus')}</th>
                    <th className="py-3.5 px-4">{tt('staff.shifts.colNotes')}</th>
                    <th className="py-3.5 px-4 text-right">{tt('staff.shifts.colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                  {filteredShifts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                        {tt('staff.shifts.empty')}
                      </td>
                    </tr>
                  ) : (
                    filteredShifts.map((shift) => (
                      <tr
                        key={shift.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition"
                      >
                        <td className="py-3.5 px-4 font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                          <div>{shift.staffName}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{shift.roleTitle}</div>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {formatAdminDateShort(adminLanguage, shift.date)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                          {shift.startTime} - {shift.endTime}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span>{cleanVenueShortName(shift.venueName, shift.venueId)}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 text-[10px] font-bold">
                            {shiftTypeLabels[shift.shiftType]}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${
                              resolveShiftStatus(shift) === 'active'
                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                : resolveShiftStatus(shift) === 'completed'
                                ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                                : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border border-[#8B5CF6]/30'
                            }`}
                          >
                            {getShiftStatusLabel(resolveShiftStatus(shift))}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-[11px] max-w-[260px] break-words leading-relaxed">
                          {shift.notes || '—'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditShiftModal(shift)}
                              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                              title={tt('staff.shifts.editAria')}
                              aria-label={tt('staff.shifts.editAria')}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setShiftToDelete(shift)}
                              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                              title={tt('staff.shifts.deleteAria')}
                              aria-label={tt('staff.shifts.deleteAria')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          TAB 3: CONTROL DE ACCIONES & AUDITORÍA EN TIEMPO REAL
          ====================================================================== */}
      {activeTab === 'auditoria' && (
        <div className="space-y-4 mb-8">
          {/* Barra de Filtros de Auditoría */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                placeholder={tt('staff.audit.searchPh')}
                className="w-full min-h-[44px] pl-10 pr-10 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-full text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
              />
              {auditSearchQuery && (
                <button
                  type="button"
                  onClick={() => setAuditSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={auditActionFilter}
                onChange={(e) => setAuditActionFilter(e.target.value)}
                className="min-h-[44px] px-3.5 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
              >
                <option value="all">{tt('staff.audit.allActions')}</option>
                <option value="Tarifas">{tt('staff.audit.actRates')}</option>
                <option value="Reserva">{tt('staff.audit.actBooking')}</option>
                <option value="Iluminación">{tt('staff.audit.actLighting')}</option>
                <option value="Empleado">{tt('staff.audit.actStaff')}</option>
                <option value="Turno">{tt('staff.audit.actShift')}</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  addAuditLog({
                    action: 'Verificación de Seguridad',
                    target: 'Consola de Administración',
                    details: 'Auditoría del sistema validada satisfactoriamente por el administrador.',
                  });
                  triggerDemoToast(tt('staff.toast.auditTestTitle'), tt('staff.toast.auditTestDesc'), 'info');
                }}
                className="min-h-[44px] px-4 py-2 rounded-full bg-slate-100 dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-300 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{tt('staff.audit.testTrace')}</span>
              </button>
            </div>
          </div>

          {/* Logs de Auditoría (Tarjetas en móvil, Tabla en escritorio) */}
          <div className="bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-[20px] overflow-hidden shadow-2xs">
            <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
              {filteredAuditLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  {tt('staff.audit.empty')}
                </div>
              ) : (
                filteredAuditLogs.map((log) => {
                  const logVenueLabel = getAuditVenueLabel(log as { venueId?: string; actor?: string; target?: string; details?: string });
                  return (
                  <div key={log.id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-[#B7F229] leading-snug">
                          {log.action}
                        </div>
                        <div className="font-semibold text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                          {log.target}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                        {isMultiVenueActive && isAllVenuesSelected && logVenueLabel && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span>{logVenueLabel}</span>
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-slate-700 dark:text-slate-300 text-[10px] font-bold shrink-0">
                          {getRoleLabel(log.role)}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed break-words">
                      {log.details}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{log.actor}</span>
                      <span>{localizeRelativeTimestamp(log.timestamp, adminLanguage)}</span>
                    </div>
                  </div>
                  );
                })
              )}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1A314D] bg-slate-50/70 dark:bg-[#071220] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4">{tt('staff.audit.colDateTime')}</th>
                    <th className="py-3.5 px-4">{tt('staff.audit.colActor')}</th>
                    <th className="py-3.5 px-4">{tt('staff.audit.colSystemRole')}</th>
                    <th className="py-3.5 px-4">{tt('staff.audit.colAction')}</th>
                    <th className="py-3.5 px-4">{tt('staff.audit.colTarget')}</th>
                    <th className="py-3.5 px-4">{tt('staff.audit.colDetails')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D] font-medium">
                  {filteredAuditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                        {tt('staff.audit.empty')}
                      </td>
                    </tr>
                  ) : (
                    filteredAuditLogs.map((log) => {
                      const logVenueLabel = getAuditVenueLabel(log as { venueId?: string; actor?: string; target?: string; details?: string });
                      return (
                      <tr
                        key={log.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition"
                      >
                        <td className="py-3.5 px-4 tabular-nums font-bold text-slate-500 whitespace-nowrap">
                          {localizeRelativeTimestamp(log.timestamp, adminLanguage)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                          {log.actor}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                            {getRoleLabel(log.role)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                          {log.action}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span>{log.target}</span>
                            {isMultiVenueActive && isAllVenuesSelected && logVenueLabel && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                <span>{logVenueLabel}</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                          {log.details}
                        </td>
                      </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          TAB 4: ASIGNACIÓN DE CLASES Y CALENDARIO FILTRADO POR PROFESOR
          ====================================================================== */}
      {activeTab === 'asignaciones' && (
        <div className="space-y-4 mb-8">
          <div className="p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div>
              <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                {tt('staff.assign.title')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {tt('staff.assign.desc')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAdminTab('academy')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer whitespace-nowrap shadow-2xs"
            >
              {tt('staff.assign.goSchool')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {venueScopedStaff
              .filter((s) => s.role === 'COACH' || s.role === ('HEAD_COACH' as any))
              .map((coach) => {
                const venueGroups = academyGroups.filter(
                  (g) => isAllVenuesSelected || g.venueId === selectedVenueId
                );
                const assigned = venueGroups.filter((g) =>
                  coach.assignedGroupIds?.includes(g.id) ||
                  g.coachId === coach.id ||
                  g.coachName === coach.name
                );

                return (
                  <div
                    key={coach.id}
                    className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={coach.avatarUrl}
                          alt={coach.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-[#1A314D] shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-snug break-words">
                            {coach.name}
                          </h4>
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block truncate">
                            {coach.roleTitle}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenAssignModal(coach)}
                        className="min-h-[40px] px-3.5 py-2 rounded-full bg-slate-100/80 dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {tt('staff.assign.manage')}
                      </button>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        {tt('staff.assign.coursesTitle', { count: assigned.length })}
                      </span>

                      {assigned.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">{tt('staff.assign.noGroups')}</p>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                          {assigned.map((g) => (
                            <div
                              key={g.id}
                              className="py-2.5 flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{g.name}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {g.schedule || tt('staff.assign.defaultDays')} · {tt('staff.det.maxStudents', { max: g.maxStudents })}
                                </div>
                              </div>
                              <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                                {tt(isSingleClassAcademyGroup(g) ? 'staff.det.perSession' : 'staff.det.perMonth', { amount: formatAdminCurrency(adminLanguage, g.monthlyFee, 'EUR', 0) })}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
        </>
      )}

      {/* ======================================================================
          SHEET 2: CREAR / EDITAR TURNO LABORAL
          ====================================================================== */}
      <AdminFormSheet
        isOpen={isShiftModalOpen}
        onClose={() => {
          setIsShiftModalOpen(false);
          setEditingShiftId(null);
        }}
        title={editingShiftId ? tt('staff.shiftModal.editTitle') : tt('staff.shiftModal.createTitle')}
        eyebrow={tt('staff.title')}
        formId="staff-shift-form"
        cancelLabel={tt('common.cancel')}
        submitLabel={editingShiftId ? tt('staff.shiftModal.updateBtn') : tt('staff.shiftModal.saveBtn')}
        maxWidthClass="sm:max-w-lg"
      >
        <form id="staff-shift-form" onSubmit={handleSaveShift} className="space-y-4">
          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.shiftModal.empField')}
              </label>
              <select
                required
                value={shiftStaffId}
                onChange={(e) => setShiftStaffId(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="">{tt('staff.shiftModal.empPlaceholder')}</option>
                {shiftModalStaffOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.roleTitle}
                  </option>
                ))}
              </select>
            </div>

            {isMultiVenue && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('staff.shiftModal.venueField')}
                </label>
                <select
                  value={shiftVenueId}
                  onChange={(e) => {
                    const nextVenueId = e.target.value;
                    setShiftVenueId(nextVenueId);
                    const currentStaff = staffList.find((s) => s.id === shiftStaffId);
                    if (currentStaff && !staffMatchesVenueId(currentStaff, nextVenueId)) {
                      setShiftStaffId('');
                    }
                  }}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {localizeVenueName(v.name, adminLanguage)} ({localizeVenueName(v.shortName, adminLanguage)})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </AdminFormSection>

          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>{tt('staff.shiftModal.dateField')}</label>
              <input
                type="date"
                required
                value={shiftDate}
                onChange={(e) => setShiftDate(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} w-full tabular-nums`}
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('staff.shiftModal.startField')}</label>
                <input
                  type="time"
                  required
                  value={shiftStartTime}
                  onChange={(e) => setShiftStartTime(e.target.value)}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{tt('staff.shiftModal.endField')}</label>
                <input
                  type="time"
                  required
                  value={shiftEndTime}
                  onChange={(e) => setShiftEndTime(e.target.value)}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>
            </div>
          </AdminFormSection>

          <AdminFormSection>
            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.shiftModal.roleField')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['clases_pista', 'recepcion', 'coordinacion', 'cierre'] as const).map((fid) => (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => setShiftType(fid)}
                    className={`min-h-[44px] px-3 py-2.5 rounded-[14px] text-[13px] font-bold transition border text-left cursor-pointer ${
                      shiftType === fid
                        ? 'bg-[#0B1A2D] dark:bg-[#B7F229] border-[#0B1A2D] dark:border-[#B7F229] text-white dark:text-[#0B1A2D]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
                    }`}
                  >
                    {shiftTypeLabels[fid]}
                  </button>
                ))}
              </div>
            </div>

            {editingShiftId && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {tt('staff.shiftModal.statusField')}
                </label>
                <select
                  value={shiftStatus}
                  onChange={(e) => setShiftStatus(e.target.value as StaffShift['status'])}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="scheduled">{tt('staff.shiftStatus.scheduled')}</option>
                  <option value="active">{tt('staff.shiftStatus.active')}</option>
                  <option value="completed">{tt('staff.shiftStatus.completed')}</option>
                </select>
              </div>
            )}

            <div>
              <label className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.shiftModal.notesField')}
              </label>
              <input
                type="text"
                placeholder={tt('staff.shiftModal.notesPh')}
                value={shiftNotes}
                onChange={(e) => setShiftNotes(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </AdminFormSection>
        </form>
      </AdminFormSheet>

      {/* ======================================================================
          MODAL CONFIRMACIÓN ELIMINAR TURNO
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(shiftToDelete)}
        onClose={() => setShiftToDelete(null)}
        onConfirm={handleConfirmDeleteShift}
        title={tt('staff.shiftDel.title')}
        description={
          shiftToDelete
            ? tt('staff.shiftDel.desc', {
                name: shiftToDelete.staffName,
                date: formatAdminDate(adminLanguage, shiftToDelete.date),
                start: shiftToDelete.startTime,
                end: shiftToDelete.endTime,
              })
            : ''
        }
        confirmLabel={tt('staff.shiftDel.confirm')}
        cancelLabel={tt('common.cancel')}
        tone="danger"
      />

      {/* ======================================================================
          SHEET 3: ASIGNAR GRUPOS A PROFESOR
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedStaffForAssignment)}
        onClose={() => setSelectedStaffForAssignment(null)}
        title={selectedStaffForAssignment ? tt('staff.assignModal.title', { name: selectedStaffForAssignment.name }) : tt('staff.assignModal.defaultTitle')}
        subtitle={tt('staff.assignModal.subtitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedStaffForAssignment(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer text-xs"
            >
              {tt('common.cancel')}
            </button>
            <button
              type="button"
              onClick={handleSaveAssignments}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold transition cursor-pointer shadow-2xs text-xs"
            >
              {tt('staff.assignModal.save')}
            </button>
          </div>
        }
      >
        <div className="space-y-1.5 text-xs">
          {academyGroups
            .filter((g) => isAllVenuesSelected || g.venueId === selectedVenueId)
            .map((g) => {
            const isChecked = assignedGroupsTemp.includes(g.id);
            return (
              <label
                key={g.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer select-none ${
                  isChecked
                    ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 border-[#B7F229] text-[#0B1A2D] dark:text-white font-bold'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <AdminCheckbox
                    checked={isChecked}
                    onChange={(checked) => {
                      if (checked) {
                        setAssignedGroupsTemp((prev) => [...prev, g.id]);
                      } else {
                        setAssignedGroupsTemp((prev) => prev.filter((id) => id !== g.id));
                      }
                    }}
                    size="sm"
                  />
                  <div>
                    <div className="font-bold">{g.name}</div>
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-normal">
                      {tt(isSingleClassAcademyGroup(g) ? 'staff.assignModal.feeLineSession' : 'staff.assignModal.feeLine', {
                        schedule: g.schedule || tt('staff.det.officialSchedule'),
                        fee: formatAdminCurrency(adminLanguage, g.monthlyFee, 'EUR', 0),
                      })}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] tabular-nums font-bold text-[#64748B] dark:text-slate-400">
                  {tt('staff.det.studentsCount', { current: g.currentStudents, max: g.maxStudents })}
                </span>
              </label>
            );
          })}
        </div>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET 4: EDITAR SEDES ASIGNADAS DE UN EMPLEADO
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(editingVenuesStaff)}
        onClose={() => setEditingVenuesStaff(null)}
        title={editingVenuesStaff ? tt('staff.venuesModal.title', { name: editingVenuesStaff.name }) : tt('staff.venuesModal.defaultTitle')}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingVenuesStaff(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer text-xs sm:text-sm"
            >
              {tt('common.cancel')}
            </button>
            <button
              type="button"
              onClick={handleSaveStaffVenues}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold transition cursor-pointer shadow-2xs text-xs sm:text-sm"
            >
              {tt('staff.venuesModal.save')}
            </button>
          </div>
        }
      >
        <div className="space-y-2 rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] p-3">
          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer py-1.5">
            <AdminCheckbox
              checked={editStaffVenueIds.includes('all')}
              onChange={(checked) => {
                if (checked) {
                  setEditStaffVenueIds(['all']);
                } else {
                  setEditStaffVenueIds([realVenues[0]?.id || 'venue-san-mateo']);
                }
              }}
              size="sm"
            />
            <span>{tt('staff.allVenuesCount', { count: realVenues.length })}</span>
          </label>

          <div className="grid grid-cols-1 gap-1.5 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            {realVenues.map((v) => {
              const checked = editStaffVenueIds.includes('all') || editStaffVenueIds.includes(v.id);
              return (
                <label
                  key={v.id}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#0B1A2D] dark:text-slate-200 cursor-pointer py-1.5"
                >
                  <AdminCheckbox
                    checked={checked}
                    onChange={(isChecked) => {
                      const allRealIds = realVenues.map((rv) => rv.id);
                      const current = editStaffVenueIds.includes('all') ? allRealIds : editStaffVenueIds;
                      const next = isChecked
                        ? Array.from(new Set([...current, v.id]))
                        : current.filter((id) => id !== v.id);
                      if (next.length === 0) return;
                      setEditStaffVenueIds(next.length >= allRealIds.length ? ['all'] : next);
                    }}
                    size="sm"
                  />
                  <span>{localizeVenueName(v.shortName || v.name, adminLanguage)}</span>
                </label>
              );
            })}
          </div>
        </div>
      </AdminTaskSheet>

      <NewStaffSheet
        isOpen={isNewStaffSheetOpen}
        onClose={() => {
          setIsNewStaffSheetOpen(false);
          if (onNewStaffBack) {
            onNewStaffBack();
            return;
          }
          if (typeof window !== 'undefined' && window.location.pathname.endsWith('/personal/nuevo')) {
            setAdminTab('staff');
            window.history.replaceState({}, '', buildClubAdminPath('/gestion/personal', currentTenant.slug));
          }
          const savedY = consumeScrollSnapshot('origin:staff');
          if (typeof savedY === 'number' && typeof window !== 'undefined') {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
              });
            });
          }
        }}
        onCreated={(member) => setStaffList((prev) => [member, ...prev])}
      />
    </div>
  );
};

export interface NewStaffSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (member: StaffMember) => void;
}

export const NewStaffSheet: React.FC<NewStaffSheetProps> = ({ isOpen, onClose, onCreated }) => {
  const {
    currentTenant,
    venues,
    selectedVenueId,
    isMultiVenue,
    addAuditLog,
    triggerDemoToast,
    adminLanguage,
  } = useApp();

  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('+34 600 00 00 00');
  const [newStaffRole, setNewStaffRole] = useState<UserRole>('COACH');
  const [newStaffRoleTitle, setNewStaffRoleTitle] = useState(() => tt('staff.new.defaultTitleCoach'));
  const [newStaffVenueIds, setNewStaffVenueIds] = useState<string[]>([effectiveVenueId]);
  const [newStaffHourlyRate, setNewStaffHourlyRate] = useState('30');
  const [newStaffContract, setNewStaffContract] = useState<'indefinido' | 'temporal' | 'autonomo' | 'parcial'>('indefinido');
  const [newStaffWeeklyHours, setNewStaffWeeklyHours] = useState('35');
  const [newStaffPermissions, setNewStaffPermissions] = useState<string[]>(() =>
    getDefaultPermissionsForRole('COACH')
  );
  const [newStaffShowOnWeb, setNewStaffShowOnWeb] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPhone('+34 600 00 00 00');
      setNewStaffRole('COACH');
      setNewStaffRoleTitle(tt('staff.new.defaultTitleCoach'));
      setNewStaffVenueIds([effectiveVenueId]);
      setNewStaffHourlyRate('30');
      setNewStaffContract('indefinido');
      setNewStaffWeeklyHours('35');
      setNewStaffPermissions(getDefaultPermissionsForRole('COACH'));
      setNewStaffShowOnWeb(true);
      setFormErrors({});
    }
  }, [isOpen, effectiveVenueId, adminLanguage]);

  const cleanedVenueIds = newStaffVenueIds.includes('all')
    ? ['all']
    : newStaffVenueIds.length > 0
    ? newStaffVenueIds
    : [effectiveVenueId];
  const isAllSelected = cleanedVenueIds.includes('all') || (realVenues.length > 0 && cleanedVenueIds.length >= realVenues.length);
  const targetVenues = isAllSelected
    ? realVenues
    : realVenues.filter((v) => cleanedVenueIds.includes(v.id));
  const resolvedVenueSummary = isAllSelected
    ? tt('staff.allVenuesCount', { count: realVenues.length })
    : targetVenues.map((v) => cleanVenueShortName(v.shortName || v.name, v.id)).join(' · ');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (newStaffName.trim().length < 2) {
      errors.name = tt('staff.new.errName');
    }
    if (!newStaffEmail.trim().includes('@')) {
      errors.email = tt('staff.new.errEmail');
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const primaryVenue = targetVenues[0] || realVenues[0] || venues[0];
    const resolvedVenueName = isAllSelected
      ? `Todas las sedes (${realVenues.length})`
      : targetVenues.map((v) => v.shortName || v.name).join(' · ');

    const newMember: StaffMember = {
      id: `staff-${Date.now()}`,
      name: newStaffName.trim(),
      email: newStaffEmail.trim(),
      phone: newStaffPhone.trim() || '+34 600 000 000',
      role: newStaffRole,
      roleTitle: newStaffRoleTitle.trim() || tt('staff.new.defaultTitleStaff'),
      venueId: isAllSelected ? 'all' : primaryVenue?.id || effectiveVenueId,
      venueIds: isAllSelected ? ['all'] : cleanedVenueIds,
      venueName: resolvedVenueName || currentTenant.name,
      status: 'active',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      hourlyRate: parseFloat(newStaffHourlyRate) || 20,
      contractType: newStaffContract,
      weeklyHours: parseInt(newStaffWeeklyHours, 10) || 35,
      assignedGroupIds: [],
      permissions: newStaffPermissions,
      showOnPublicWeb: newStaffShowOnWeb,
    };

    try {
      const existing = readStoredStaffList();
      window.localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify([newMember, ...existing]));
    } catch {
      // Ignore storage errors
    }

    onCreated?.(newMember);

    addAuditLog({
      action: 'Alta de Empleado / Profesor',
      target: newMember.name,
      details: `Rol asignado: ${newMember.roleTitle} en ${newMember.venueName} · Horas: ${newMember.weeklyHours}h/sem.`,
    });

    triggerDemoToast(
      tt('staff.toast.createdTitle'),
      tt('staff.toast.createdDesc', { name: newMember.name, role: newMember.roleTitle }),
      'success'
    );

    onClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={onClose}
      title={tt('staff.new.title')}
      eyebrow={tt('staff.title')}
      formId="new-staff-sheet-form"
      summaryLeft={`${newStaffName.trim() || tt('staff.new.title')} · ${newStaffRoleTitle}${resolvedVenueSummary ? ` · ${resolvedVenueSummary}` : ''}`}
      summaryRight={tt('staff.new.hoursUnit', { hours: newStaffWeeklyHours })}
      submitLabel={tt('staff.new.submit')}
    >
      <form
        id="new-staff-sheet-form"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4 text-[#0B1A2D] dark:text-slate-100"
      >
        {/* 1. Datos personales */}
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{tt('staff.new.personalSection')}</h3>
          <div>
            <label htmlFor="ns-name" className={ADMIN_FORM_LABEL_CLASS}>
              {tt('staff.new.fullName')} <span className="text-rose-600">*</span>
            </label>
            <input
              id="ns-name"
              type="text"
              required
              placeholder={tt('staff.new.namePh')}
              value={newStaffName}
              onChange={(e) => {
                setNewStaffName(e.target.value);
                setFormErrors((prev) => ({ ...prev, name: '' }));
              }}
              className={`${ADMIN_INPUT_CLASS} font-semibold ${
                formErrors.name ? 'border-rose-500' : ''
              }`}
            />
            {formErrors.name && (
              <p className={ADMIN_FORM_ERROR_CLASS}>{formErrors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ns-email" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.corpEmail')} <span className="text-rose-600">*</span>
              </label>
              <input
                id="ns-email"
                type="email"
                required
                placeholder="nombre@padelsanmateo.es"
                value={newStaffEmail}
                onChange={(e) => {
                  setNewStaffEmail(e.target.value);
                  setFormErrors((prev) => ({ ...prev, email: '' }));
                }}
                className={`${ADMIN_INPUT_CLASS} ${
                  formErrors.email ? 'border-rose-500' : ''
                }`}
              />
              {formErrors.email && (
                <p className={ADMIN_FORM_ERROR_CLASS}>{formErrors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="ns-phone" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.phone')}
              </label>
              <input
                id="ns-phone"
                type="tel"
                value={newStaffPhone}
                onChange={(e) => setNewStaffPhone(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>
        </section>

        {/* 2. Rol y Sedes */}
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{tt('staff.new.roleSection')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ns-role" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.roleDept')}
              </label>
              <select
                id="ns-role"
                value={newStaffRole}
                onChange={(e) => {
                  const r = e.target.value as UserRole;
                  setNewStaffRole(r);
                  setNewStaffPermissions(getDefaultPermissionsForRole(r as string));
                  if (r === 'COACH') setNewStaffRoleTitle(tt('staff.new.defaultTitleCoach'));
                  else if (r === 'RECEPTION') setNewStaffRoleTitle(tt('staff.new.defaultTitleReception'));
                  else if (r === 'STORE_MANAGER') setNewStaffRoleTitle(tt('staff.new.defaultTitleStore'));
                  else if (r === 'ACADEMY_MANAGER') setNewStaffRoleTitle(tt('staff.new.defaultTitleAcademy'));
                  else setNewStaffRoleTitle(tt('staff.new.defaultTitleStaff'));
                }}
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              >
                <option value="COACH">{tt('staff.role.COACH')}</option>
                <option value="RECEPTION">{tt('staff.role.RECEPTION_FILTER')}</option>
                <option value="STORE_MANAGER">{tt('staff.role.STORE_FILTER')}</option>
                <option value="ACADEMY_MANAGER">{tt('staff.role.ACADEMY_MANAGER')}</option>
                <option value="STAFF">{tt('staff.role.STAFF')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="ns-role-title" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.visibleTitle')}
              </label>
              <input
                id="ns-role-title"
                type="text"
                required
                value={newStaffRoleTitle}
                onChange={(e) => setNewStaffRoleTitle(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              />
            </div>
          </div>

          {isMultiVenueActive && (
            <div className="space-y-2 pt-1">
              <span className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.venuesField')}
              </span>
              <div className="space-y-2 rounded-[16px] border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] p-3">
                <label className="flex items-center gap-2.5 text-[13px] font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer py-1">
                  <AdminCheckbox
                    checked={newStaffVenueIds.includes('all')}
                    onChange={(checked) => {
                      if (checked) {
                        setNewStaffVenueIds(['all']);
                      } else {
                        setNewStaffVenueIds([realVenues[0]?.id || 'venue-san-mateo']);
                      }
                    }}
                    size="sm"
                  />
                  <span>{tt('staff.allVenuesCount', { count: realVenues.length })}</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  {realVenues.map((v) => {
                    const checked = newStaffVenueIds.includes('all') || newStaffVenueIds.includes(v.id);
                    return (
                      <label
                        key={v.id}
                        className="flex items-center gap-2.5 text-[13px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer py-1"
                      >
                        <AdminCheckbox
                          checked={checked}
                          onChange={(isChecked) => {
                            const allRealIds = realVenues.map((rv) => rv.id);
                            const current = newStaffVenueIds.includes('all') ? allRealIds : newStaffVenueIds;
                            const next = isChecked
                              ? Array.from(new Set([...current, v.id]))
                              : current.filter((id) => id !== v.id);
                            if (next.length === 0) return;
                            setNewStaffVenueIds(next.length >= allRealIds.length ? ['all'] : next);
                          }}
                          size="sm"
                        />
                        <span>{cleanVenueShortName(v.shortName || v.name, v.id)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                {tt('staff.new.permsLabel')}
              </span>
              <label className="inline-flex items-center gap-2 text-[12px] font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer">
                <AdminCheckbox
                  checked={newStaffShowOnWeb}
                  onChange={(e) => setNewStaffShowOnWeb(e.target.checked)}
                  size="sm"
                />
                <span>{tt('staff.det.visiblePublicWeb')}</span>
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STAFF_MODULE_PERMISSIONS.map((mod) => {
                const enabled = newStaffPermissions.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() =>
                      setNewStaffPermissions((prev) =>
                        prev.includes(mod.id) ? prev.filter((p) => p !== mod.id) : [...prev, mod.id]
                      )
                    }
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                      enabled
                        ? 'bg-[#0B1A2D] text-[#B7F229] border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {tt(`staff.perm.${mod.id}`)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Condiciones */}
        <section className={ADMIN_FORM_SECTION_CLASS}>
          <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{tt('staff.new.condSection')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="ns-rate" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.hourlyRate')}
              </label>
              <input
                id="ns-rate"
                type="number"
                step="1"
                value={newStaffHourlyRate}
                onChange={(e) => setNewStaffHourlyRate(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
            <div>
              <label htmlFor="ns-contract" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.contract')}
              </label>
              <select
                id="ns-contract"
                value={newStaffContract}
                onChange={(e) => setNewStaffContract(e.target.value as StaffMember['contractType'])}
                className={`${ADMIN_INPUT_CLASS} font-semibold`}
              >
                <option value="indefinido">{tt('staff.contract.indefinido')}</option>
                <option value="temporal">{tt('staff.contract.temporal')}</option>
                <option value="autonomo">{tt('staff.contract.autonomo')}</option>
                <option value="parcial">{tt('staff.contract.parcial')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="ns-hours" className={ADMIN_FORM_LABEL_CLASS}>
                {tt('staff.new.weeklyHours')}
              </label>
              <input
                id="ns-hours"
                type="number"
                value={newStaffWeeklyHours}
                onChange={(e) => setNewStaffWeeklyHours(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
          </div>
        </section>
      </form>
    </AdminFormSheet>
  );
};

export interface NewStaffPageProps {
  onBack?: () => void;
}

export const NewStaffPage: React.FC<NewStaffPageProps> = ({ onBack }) => {
  return <AdminStaff defaultOpenNewStaff={true} onNewStaffBack={onBack} />;
};

