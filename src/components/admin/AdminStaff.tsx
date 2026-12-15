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
  AdminCollapsibleTitle,
  AdminConfirmModal,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  useScrollResetOnOpen,
} from './AdminUI';
import { formatDateDdMmYyyy, formatEuro, formatQuantity, getRelativeIsoDate } from '../../lib/format';
import { buildClubAdminPath, cleanVenueShortName } from '../../lib/bookingStatus';
import { getRoleLabelEs } from '../../lib/adminNavigation';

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

const INITIAL_STAFF_MEMBERS: StaffMember[] = [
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
    assignedGroupIds: ['group-1'],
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
    assignedGroupIds: ['group-2'],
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
    assignedGroupIds: ['group-3'],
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
    status: 'break',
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
    assignedGroupIds: [],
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
];

const STAFF_STORAGE_KEY = 'setmio_demo_staff_list_v1';

function readStoredStaffList(): StaffMember[] {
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
    setUserAssignedVenues,
    can,
    academyGroups,
    auditLogs,
    addAuditLog,
    triggerDemoToast,
    setAdminTab,
    saveScrollSnapshot,
    consumeScrollSnapshot,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'directorio' | 'turnos' | 'asignaciones' | 'auditoria'>('directorio');
  const [staffList, setStaffList] = useState<StaffMember[]>(readStoredStaffList);
  const [shifts, setShifts] = useState<StaffShift[]>(INITIAL_SHIFTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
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

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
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
      if (actorStaff.venueId === 'all' || actorStaff.venueIds?.includes('all')) return 'Todas las sedes';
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

  const staffMatchesActiveVenue = (s: StaffMember) => {
    if (isAllVenuesSelected) return true;
    const assigned = s.venueIds?.length ? s.venueIds : [s.venueId];
    return assigned.includes('all') || assigned.includes(selectedVenueId) || s.venueId === selectedVenueId;
  };

  // Filtrado de Personal sincronizado con selector estándar de sede
  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      const matchesVenue = staffMatchesActiveVenue(s);
      const matchesRole = roleFilter === 'all' || s.role === roleFilter;
      const term = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !term ||
        s.name.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.roleTitle.toLowerCase().includes(term);
      return matchesVenue && matchesRole && matchesSearch;
    });
  }, [staffList, isAllVenuesSelected, selectedVenueId, roleFilter, searchQuery]);

  // Filtrado de Turnos sincronizado con selector estándar de sede
  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      const matchesVenue = isAllVenuesSelected || s.venueId === selectedVenueId;
      const matchesStaff = selectedCoachForCalendar === 'all' || s.staffId === selectedCoachForCalendar;
      return matchesVenue && matchesStaff;
    });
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
      return true;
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
  const activeStaffCount = venueScopedStaff.filter((s) => s.status === 'active').length;
  const coachesCount = venueScopedStaff.filter((s) => s.role === 'COACH' || s.role === ('HEAD_COACH' as any)).length;
  const todayShiftsCount = filteredShifts.filter((s) => s.date === TODAY_SHIFT_ISO).length;
  const totalAuditActionsCount = venueScopedAuditLogs.length;

  const accessibleRealVenues = getAccessibleVenues().filter((v) => v.id !== 'all');
  const activeVenuePermissionTarget = isAllVenuesSelected ? undefined : selectedVenueId;
  const permissionPreviewList = [
    { label: 'Reservas y agenda', res: can('manage_bookings', activeVenuePermissionTarget) },
    { label: 'TPV y Cafetería', res: can('manage_pos_cafe', activeVenuePermissionTarget) },
    { label: 'Configuración', res: can('manage_settings', activeVenuePermissionTarget) },
    { label: 'Facturación club', res: can('manage_billing', activeVenuePermissionTarget) },
  ];

  // Handlers
  const handleOpenCreateShiftModal = (preselectedStaffId?: string) => {
    setEditingShiftId(null);
    const targetStaffId = preselectedStaffId || staffList[0]?.id || 'staff-1';
    const targetStaff = staffList.find((s) => s.id === targetStaffId);
    setShiftStaffId(targetStaffId);
    const defaultStaffVenue =
      targetStaff?.venueId && targetStaff.venueId !== 'all'
        ? targetStaff.venueId
        : effectiveVenueId;
    setShiftVenueId(defaultStaffVenue);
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
    setShiftStatus(shift.status);
    setShiftNotes(shift.notes || '');
    setIsShiftModalOpen(true);
  };

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    const staff = staffList.find((s) => s.id === shiftStaffId) || staffList[0];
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
        'Turno Actualizado',
        `Cambios guardados para el turno de ${staff.name} (${shiftStartTime} - ${shiftEndTime}).`,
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
        'Turno Configurado',
        `Turno asignado a ${staff.name} para el ${shiftDate} (${shiftStartTime} - ${shiftEndTime}).`,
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
      'Turno Eliminado',
      `Se ha eliminado el turno de ${shiftToDelete.staffName} del ${shiftToDelete.date}.`,
      'info'
    );
    setShiftToDelete(null);
  };

  const handleToggleStaffStatus = (staff: StaffMember, nextStatus: StaffMember['status']) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === staff.id ? { ...s, status: nextStatus } : s))
    );
    const statusLabel = nextStatus === 'active' ? 'En Turno' : nextStatus === 'break' ? 'Descanso' : 'Fuera';
    addAuditLog({
      action: 'Cambio de Estado de Personal',
      target: staff.name,
      details: `Estado actualizado a "${statusLabel}".`,
    });
    triggerDemoToast('Estado Actualizado', `${staff.name} ahora figura como "${statusLabel}".`, 'success');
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
      'Grupos Asignados',
      `Se han actualizado los grupos y clases asignados a ${selectedStaffForAssignment.name}.`,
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

    triggerDemoToast(
      'Sedes actualizadas',
      `${editingVenuesStaff.name} ahora está asociado a ${resolvedVenueName}.`,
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
    const nowTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    if (updates.role) {
      setRoleAccessHistory((prev) => [
        {
          id: `rh-${Date.now()}`,
          staffId,
          timestamp: `Hoy · ${nowTime}`,
          action: 'Cambio de rol de sistema',
          details: `Rol actualizado a ${getRoleLabelEs(updates.role)} con permisos predeterminados.`,
          actor: currentUser?.name || 'Administrador Club',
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
          actor: currentUser?.name || 'Administrador Club',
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
    const label = STAFF_MODULE_PERMISSIONS.find((m) => m.id === permId)?.label || permId;
    const nowTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    handleUpdateStaffRoleAndPermissions(staff.id, { permissions: next });
    setRoleAccessHistory((prev) => [
      {
        id: `rh-${Date.now()}`,
        staffId: staff.id,
        timestamp: `Hoy · ${nowTime}`,
        action: next.includes(permId) ? 'Acceso concedido' : 'Acceso revocado',
        details: `${next.includes(permId) ? 'Habilitado' : 'Deshabilitado'} módulo "${label}".`,
        actor: currentUser?.name || 'Administrador Club',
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
      'Web actualizada',
      `${publicTeam.length} miembros del equipo sincronizados con la web pública del club.`,
      'success'
    );
  };

  const contractLabels: Record<StaffMember['contractType'], string> = {
    indefinido: 'Indefinido',
    temporal: 'Temporal',
    autonomo: 'Autónomo',
    parcial: 'Tiempo Parcial',
  };

  const shiftTypeLabels: Record<StaffShift['shiftType'], string> = {
    recepcion: 'Recepción & Caja',
    clases_pista: 'Clases en Pista',
    coordinacion: 'Coordinación',
    mantenimiento: 'Mantenimiento',
    cierre: 'Cierre & Domótica',
  };

  return (
    <div className="max-w-7xl mx-auto pb-32 sm:pb-20 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          VISTA DE DETALLE DE SEGUNDO NIVEL (EMPLEADO SELECCIONADO)
          ====================================================================== */}
      {selectedStaffDetail ? (
        (() => {
          const detailGroups = academyGroups.filter(
            (g) => selectedStaffDetail.assignedGroupIds?.includes(g.id) || g.coachName === selectedStaffDetail.name
          );
          const detailShifts = shifts.filter((sh) => sh.staffId === selectedStaffDetail.id);

          return (
            <div className="space-y-6 sm:space-y-7 mb-8 animate-in fade-in duration-150 motion-reduce:animate-none">
              <AdminCollapsibleTitle
                variant="detalle"
                eyebrow="Personal"
                title={selectedStaffDetail.name}
                onBack={closeStaffDetail}
                badge={
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${
                      selectedStaffDetail.status === 'active'
                        ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                        : selectedStaffDetail.status === 'break'
                          ? 'bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#C4B5FD] border-[#8B5CF6]/35'
                          : 'bg-slate-100 dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                    }`}
                  >
                    {selectedStaffDetail.status === 'active'
                      ? 'En Turno'
                      : selectedStaffDetail.status === 'break'
                        ? 'Descanso'
                        : 'Fuera'}
                  </span>
                }
                rightSlot={
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncStaffToPublicWeb}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>Actualizar web</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal(selectedStaffDetail)}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <GraduationCap className="w-4 h-4 text-[#64748B] dark:text-[#B7F229]" />
                      <span className="hidden sm:inline">Asignar Grupos</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenCreateShiftModal(selectedStaffDetail.id)}
                      className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-2xs whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nuevo Turno</span>
                    </button>
                  </div>
                }
              />

              {/* Cabecera del Perfil */}
              <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={selectedStaffDetail.avatarUrl}
                    alt={selectedStaffDetail.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[#E5E7EB] dark:border-[#1A314D] shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-bold text-[#0B1A2D] dark:text-white truncate">
                      {selectedStaffDetail.roleTitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5" />
                        {selectedStaffDetail.venueName}
                      </span>
                      {isMultiVenueActive && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditStaffVenues(selectedStaffDetail)}
                          className="text-[12px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                        >
                          Editar sedes
                        </button>
                      )}
                      {selectedStaffDetail.certifications && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                            {selectedStaffDetail.certifications}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Selector rápido de estado operativo */}
                <div className="flex items-center gap-1 p-1 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full self-start sm:self-center shrink-0">
                  {[
                    { id: 'active', label: 'En Turno' },
                    { id: 'break', label: 'Descanso' },
                    { id: 'off', label: 'Fuera' },
                  ].map((st) => {
                    const isCurrent = selectedStaffDetail.status === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleToggleStaffStatus(selectedStaffDetail, st.id as StaffMember['status'])}
                        className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                          isCurrent
                            ? st.id === 'active'
                              ? 'bg-[#B7F229] text-[#0B1A2D] shadow-xs'
                              : st.id === 'break'
                              ? 'bg-[#8B5CF6] text-white shadow-xs'
                              : 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detalles contractuales y grupos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                {/* Información profesional y contacto */}
                <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                  <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                    Información Profesional y Contacto
                  </h2>
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs sm:text-sm">
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                        <Mail className="w-3.5 h-3.5" /> Email
                      </span>
                      <span className="font-medium text-[#0B1A2D] dark:text-slate-200 truncate">
                        {selectedStaffDetail.email}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                        <Phone className="w-3.5 h-3.5" /> Teléfono
                      </span>
                      <span className="tabular-nums font-medium text-[#0B1A2D] dark:text-slate-200">
                        {selectedStaffDetail.phone}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">Contrato</span>
                      <span className="font-bold text-[#0B1A2D] dark:text-white">
                        {contractLabels[selectedStaffDetail.contractType]}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">Jornada & Tarifa</span>
                      <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {selectedStaffDetail.weeklyHours}h/sem
                        {selectedStaffDetail.hourlyRate !== undefined && ` · ${formatEuro(selectedStaffDetail.hourlyRate)}/h`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Grupos asignados */}
                <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      Grupos de Escuela ({detailGroups.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal(selectedStaffDetail)}
                      className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                    >
                      Editar asignaciones
                    </button>
                  </div>

                  {detailGroups.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                      Sin grupos de academia asignados actualmente.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                      {detailGroups.map((g) => (
                        <div key={g.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                          <div className="min-w-0">
                            <div className="font-bold text-[#0B1A2D] dark:text-white truncate">{g.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {g.schedule || 'Horario oficial'} · {g.currentStudents}/{g.maxStudents} alumnos
                            </div>
                          </div>
                          <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                            {g.monthlyFee} €/mes
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Rol, permisos de módulo y visibilidad web pública */}
              <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#8B5CF6]" />
                      <span>Rol, permisos y visibilidad en la web</span>
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                      Controla el acceso a módulos de gestión y publica el perfil en la web marca blanca del club.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 cursor-pointer px-3 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                      <Globe className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>Visible en web</span>
                      <input
                        type="checkbox"
                        checked={selectedStaffDetail.showOnPublicWeb !== false}
                        onChange={(e) =>
                          handleUpdateStaffRoleAndPermissions(selectedStaffDetail.id, {
                            showOnPublicWeb: e.target.checked,
                          })
                        }
                        className="rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleSyncStaffToPublicWeb}
                      className="min-h-[36px] px-3.5 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Actualizar web</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1">
                      Rol del sistema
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
                          details: `Rol actualizado a ${getRoleLabelEs(nextRole)}.`,
                        });
                      }}
                      className="w-full min-h-[42px] px-3 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[#0B1A2D] dark:text-white"
                    >
                      <option value="ADMIN">Administrador Club</option>
                      <option value="HEAD_COACH">Director Deportivo</option>
                      <option value="COACH">Profesor / Monitor</option>
                      <option value="ACADEMY_MANAGER">Coordinador Escuela</option>
                      <option value="RECEPTION">Recepción & TPV</option>
                      <option value="STORE_MANAGER">Responsable Tienda</option>
                      <option value="STAFF">Personal General</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-[11px] font-semibold text-[#64748B] dark:text-slate-400 mb-1.5">
                      Permisos activos por área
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
                            {mod.label}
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
                    timestamp: 'Alta inicial',
                    action: `Rol ${selectedStaffDetail.roleTitle}`,
                    details: `Acceso configurado en ${selectedStaffDetail.venueName}.`,
                    actor: 'Sistema Setmio',
                  },
                ];

                return (
                  <div className="p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                        <span>Historial de roles y accesos ({combinedHistory.length})</span>
                      </h2>
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                        Trazabilidad de permisos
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
                            <div className="font-semibold text-[#0B1A2D] dark:text-slate-200">{item.timestamp}</div>
                            <div>Por {item.actor}</div>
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
                    Turnos Programados ({detailShifts.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleOpenCreateShiftModal(selectedStaffDetail.id)}
                    className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir turno</span>
                  </button>
                </div>

                {detailShifts.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">
                    Este miembro no tiene turnos programados todavía.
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
                                {formatDateDdMmYyyy(shift.date)} · <span className="text-[#0B1A2D] dark:text-[#B7F229]">{shift.startTime} - {shift.endTime}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                                {shift.venueName}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide shrink-0 ${
                                shift.status === 'active'
                                  ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                  : shift.status === 'completed'
                                  ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                                  : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD]'
                              }`}
                            >
                              {shift.status === 'active' ? 'En Curso' : shift.status === 'completed' ? 'Completado' : 'Programado'}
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
                                title="Editar turno"
                                aria-label="Editar turno"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setShiftToDelete(shift)}
                                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                                title="Eliminar turno"
                                aria-label="Eliminar turno"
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
                            <th className="py-3.5 px-4">Fecha</th>
                            <th className="py-3.5 px-4">Horario</th>
                            <th className="py-3.5 px-4">Sede</th>
                            <th className="py-3.5 px-4">Función</th>
                            <th className="py-3.5 px-4">Estado</th>
                            <th className="py-3.5 px-4 text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                          {detailShifts.map((shift) => (
                            <tr key={shift.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition">
                              <td className="py-3.5 px-4 tabular-nums font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {formatDateDdMmYyyy(shift.date)}
                              </td>
                              <td className="py-3.5 px-4 tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                                {shift.startTime} - {shift.endTime}
                              </td>
                              <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                {shift.venueName}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 text-[10px] font-bold">
                                  {shiftTypeLabels[shift.shiftType]}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${
                                    shift.status === 'active'
                                      ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                      : shift.status === 'completed'
                                      ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                                      : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD]'
                                  }`}
                                >
                                  {shift.status === 'active' ? 'En Curso' : shift.status === 'completed' ? 'Completado' : 'Programado'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditShiftModal(shift)}
                                    className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                                    title="Editar turno"
                                    aria-label="Editar turno"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setShiftToDelete(shift)}
                                    className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                                    title="Eliminar turno"
                                    aria-label="Eliminar turno"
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
      ) : (
        <>
          {/* ======================================================================
              1. CABECERA LIMPIA CON BOTÓN DESPLEGABLE "+" Y SELECTOR DE SEDE UNIFICADO
              ====================================================================== */}
          <AdminSectionHeader
            title="Personal"
            allowAllVenues={true}
            rightSlot={
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSyncStaffToPublicWeb}
                  className="min-h-[44px] px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>Actualizar web</span>
                </button>

                <div className="relative shrink-0" ref={actionMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsActionMenuOpen((prev) => !prev)}
                    className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                    title="Añadir Personal o Nuevo Turno"
                    aria-label="Añadir Personal o Nuevo Turno"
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
                        <span>Añadir Personal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsActionMenuOpen(false);
                          handleOpenCreateShiftModal();
                        }}
                        className="w-full px-3.5 py-2.5 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <span>Nuevo Turno</span>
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
                label: 'Plantilla',
                value: venueScopedStaff.length,
                hint: formatQuantity(activeStaffCount, 'activo hoy', 'activos hoy'),
                tone: 'delta',
              },
              {
                id: 'staff-coaches',
                label: 'Profesores',
                value: coachesCount,
                hint: 'Docencia y competición',
              },
              {
                id: 'staff-shifts',
                label: 'Turnos hoy',
                value: todayShiftsCount,
                hint: 'Cuadrante activo',
                tone: 'accent',
              },
              {
                id: 'staff-audit',
                label: 'Auditoría',
                value: totalAuditActionsCount,
                hint: 'Trazabilidad activa',
              },
            ]}
          />

          {/* Alcance de permisos globales y sedes asignadas de la sesión */}
          {isMultiVenueActive && (
            <div className="py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="min-w-0 space-y-0.5">
                <div className="font-bold text-[#0B1A2D] dark:text-white flex flex-wrap items-center gap-2">
                  <span>Alcance de tu sesión ({getRoleLabelEs(currentUser.role)})</span>
                  <span className="text-[#64748B] dark:text-slate-400 font-semibold">
                    · {accessibleRealVenues.length} {accessibleRealVenues.length === 1 ? 'sede accesible' : 'sedes accesibles'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B] dark:text-slate-400">
                  {permissionPreviewList.map((perm) => (
                    <span
                      key={perm.label}
                      className={
                        perm.res.allowed
                          ? 'font-semibold text-[#0B1A2D] dark:text-slate-200'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {perm.res.allowed ? '✓' : '✕'} {perm.label}
                    </span>
                  ))}
                </div>
              </div>

              <AdminHorizontalScroll
                fadeSurface="card"
                activeKey={currentUser.assignedVenueIds?.join(',') || 'all'}
                className="min-w-0 shrink-0 max-w-full"
                trackClassName="flex items-center gap-1.5"
              >
                <button
                  type="button"
                  aria-pressed={!currentUser.assignedVenueIds?.length || currentUser.assignedVenueIds.includes('all')}
                  onClick={() => setUserAssignedVenues(['all'])}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                    !currentUser.assignedVenueIds?.length || currentUser.assignedVenueIds.includes('all')
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                      : 'border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  Todas las sedes
                </button>
                {realVenues.map((rv) => {
                  const isAssignedSingle =
                    Boolean(currentUser.assignedVenueIds?.length === 1 && currentUser.assignedVenueIds[0] === rv.id);
                  return (
                    <button
                      key={rv.id}
                      type="button"
                      aria-pressed={isAssignedSingle}
                      onClick={() => setUserAssignedVenues([rv.id])}
                      className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                        isAssignedSingle
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                          : 'border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {cleanVenueShortName(rv.shortName || rv.name, rv.id)}
                    </button>
                  );
                })}
              </AdminHorizontalScroll>
            </div>
          )}

          {/* ======================================================================
              3. NAVEGACIÓN POR PESTAÑAS DEL MÓDULO (DESLIZABLE TÁCTIL)
              ====================================================================== */}
          <AdminHorizontalScroll
            fadeSurface="track"
            activeKey={activeTab}
            className="p-1 bg-[#E5E7EB]/60 dark:bg-[#071220] rounded-full border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs overflow-hidden"
            trackClassName="flex items-center gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'directorio'}
              onClick={() => setActiveTab('directorio')}
              className={`flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'directorio'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Equipo ({filteredStaff.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'turnos'}
              onClick={() => setActiveTab('turnos')}
              className={`flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'turnos'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Turnos</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'asignaciones'}
              onClick={() => setActiveTab('asignaciones')}
              className={`flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'asignaciones'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>Asignaciones</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'auditoria'}
              onClick={() => setActiveTab('auditoria')}
              className={`flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'auditoria'
                  ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>Auditoría</span>
            </button>
          </AdminHorizontalScroll>

      {/* ======================================================================
          TAB 1: DIRECTORIO DE PERSONAL (TARJETAS LIGERAS + ACCESO A DETALLE)
          ====================================================================== */}
      {activeTab === 'directorio' && (
        <div className="space-y-4 mb-8">
          {/* Barra de Filtros y Búsqueda */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, cargo, email..."
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-full text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full sm:w-auto min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
              >
                <option value="all">Todos los Roles</option>
                <option value="HEAD_COACH">Director Deportivo</option>
                <option value="COACH">Profesor / Monitor</option>
                <option value="RECEPTION">Recepción y Caja</option>
                <option value="STORE_MANAGER">Gestión de Tienda</option>
              </select>
            </div>
          </div>

          {/* Grid de Fichas Ligeras (Avatar, Nombre, Cargo, Sede, Estado) */}
          {filteredStaff.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-center text-xs text-slate-500 dark:text-slate-400 mb-8">
              No se encontraron miembros del equipo con los filtros actuales.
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
                            title={staff.venueName}
                          >
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span className="truncate">
                              {staff.venueId === 'all' || staff.venueIds?.includes('all')
                                ? 'Todas las sedes'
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
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide whitespace-nowrap ${
                        staff.status === 'active'
                          ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                          : staff.status === 'break'
                          ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD]'
                          : 'bg-slate-100 dark:bg-[#071220] text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {staff.status === 'active' ? 'En Turno' : staff.status === 'break' ? 'Descanso' : 'Fuera'}
                    </span>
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
                Cuadrante de Turnos Laborales
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs text-slate-500 font-medium">Empleado:</label>
              <select
                value={selectedCoachForCalendar}
                onChange={(e) => setSelectedCoachForCalendar(e.target.value)}
                className="min-h-[44px] px-3.5 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-slate-200"
              >
                <option value="all">Todo el Personal</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.roleTitle})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleOpenCreateShiftModal()}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-2xs whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#B7F229] dark:text-[#0B1A2D]" />
                <span>Planificar Turno</span>
              </button>
            </div>
          </div>

          {/* Turnos Programados (Tarjetas en móvil, Tabla en escritorio) */}
          <div className="bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-2xl overflow-hidden shadow-2xs mb-8">
            <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
              {filteredShifts.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No hay turnos programados para los filtros seleccionados.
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
                          shift.status === 'active'
                            ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                            : shift.status === 'completed'
                            ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                            : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD]'
                        }`}
                      >
                        {shift.status === 'active' ? 'En Curso' : shift.status === 'completed' ? 'Completado' : 'Programado'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                      <div className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {formatDateDdMmYyyy(shift.date)} · {shift.startTime} - {shift.endTime}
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
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShiftToDelete(shift)}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                        title="Eliminar turno"
                        aria-label="Eliminar turno"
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
                    <th className="py-3.5 px-4">Empleado / Cargo</th>
                    <th className="py-3.5 px-4">Fecha</th>
                    <th className="py-3.5 px-4">Horario</th>
                    <th className="py-3.5 px-4">Sede / Ubicación</th>
                    <th className="py-3.5 px-4">Función / Puesto</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-4">Observaciones</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                  {filteredShifts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                        No hay turnos programados para los filtros seleccionados.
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
                          {formatDateDdMmYyyy(shift.date)}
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
                              shift.status === 'active'
                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                                : shift.status === 'completed'
                                ? 'bg-slate-100 dark:bg-[#071220] text-slate-600 dark:text-slate-400'
                                : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD]'
                            }`}
                          >
                            {shift.status === 'active' ? 'En Curso' : shift.status === 'completed' ? 'Completado' : 'Programado'}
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
                              title="Editar turno"
                              aria-label="Editar turno"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setShiftToDelete(shift)}
                              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                              title="Eliminar turno"
                              aria-label="Eliminar turno"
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
                placeholder="Buscar por usuario, acción, target o detalle..."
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
                <option value="all">Todas las Acciones</option>
                <option value="Tarifas">Tarifas y Precios</option>
                <option value="Reserva">Reservas y Cancelaciones</option>
                <option value="Iluminación">Domótica & Luces</option>
                <option value="Empleado">Altas de Empleados</option>
                <option value="Turno">Turnos Laborales</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  addAuditLog({
                    action: 'Verificación de Seguridad',
                    target: 'Consola de Administración',
                    details: 'Auditoría del sistema validada satisfactoriamente por el administrador.',
                  });
                  triggerDemoToast('Entrada de Auditoría Registrada', 'Nueva traza de auditoría generada.', 'info');
                }}
                className="min-h-[44px] px-4 py-2 rounded-full bg-slate-100 dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-300 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Traza Test</span>
              </button>
            </div>
          </div>

          {/* Logs de Auditoría (Tarjetas en móvil, Tabla en escritorio) */}
          <div className="bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-[20px] overflow-hidden shadow-2xs">
            <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
              {filteredAuditLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No hay registros de auditoría que coincidan con los filtros aplicados.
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
                          {getRoleLabelEs(log.role)}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed break-words">
                      {log.details}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">{log.actor}</span>
                      <span>{log.timestamp}</span>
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
                    <th className="py-3.5 px-4">Fecha / Hora</th>
                    <th className="py-3.5 px-4">Responsable (Actor)</th>
                    <th className="py-3.5 px-4">Rol en el Sistema</th>
                    <th className="py-3.5 px-4">Acción Realizada</th>
                    <th className="py-3.5 px-4">Elemento Afectado</th>
                    <th className="py-3.5 px-4">Detalles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D] font-medium">
                  {filteredAuditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                        No hay registros de auditoría que coincidan con los filtros aplicados.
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
                          {log.timestamp}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                          {log.actor}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#071220] text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                            {getRoleLabelEs(log.role)}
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
                Distribución de Alumnos y Cursos de Escuela
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Asigna cursos a cada monitor y visualiza el calendario de pistas reservadas para docencia.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAdminTab('academy')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] font-bold text-xs transition cursor-pointer whitespace-nowrap shadow-2xs"
            >
              Ir a Escuela
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffList
              .filter((s) => s.role === 'COACH' || s.role === ('HEAD_COACH' as any))
              .map((coach) => {
                const assigned = academyGroups.filter((g) =>
                  coach.assignedGroupIds?.includes(g.id) || g.coachName === coach.name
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
                        Gestionar Asignaciones
                      </button>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-[#1A314D]">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        Cursos Impartidos ({assigned.length})
                      </span>

                      {assigned.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No tiene grupos asignados.</p>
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
                                  {g.schedule || 'Martes y Jueves'} · Máx {g.maxStudents} alumnos
                                </div>
                              </div>
                              <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                                {g.monthlyFee} €/mes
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
      <AdminTaskSheet
        isOpen={isShiftModalOpen}
        onClose={() => {
          setIsShiftModalOpen(false);
          setEditingShiftId(null);
        }}
        title={editingShiftId ? 'Editar turno laboral' : 'Planificar turno laboral'}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsShiftModalOpen(false);
                setEditingShiftId(null);
              }}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="staff-shift-form"
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold transition cursor-pointer shadow-2xs text-xs"
            >
              {editingShiftId ? 'Actualizar Turno' : 'Guardar Turno'}
            </button>
          </div>
        }
      >
        <form id="staff-shift-form" onSubmit={handleSaveShift} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Empleado / Profesor Asignado
            </label>
            <select
              value={shiftStaffId}
              onChange={(e) => setShiftStaffId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white"
            >
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.roleTitle}
                </option>
              ))}
            </select>
          </div>

          {isMultiVenue && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Sede del Turno
              </label>
              <select
                value={shiftVenueId}
                onChange={(e) => setShiftVenueId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white"
              >
                {realVenues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.shortName})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={shiftDate}
                onChange={(e) => setShiftDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Inicio</label>
              <input
                type="time"
                required
                value={shiftStartTime}
                onChange={(e) => setShiftStartTime(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs tabular-nums font-bold text-[#0B1A2D] dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fin</label>
              <input
                type="time"
                required
                value={shiftEndTime}
                onChange={(e) => setShiftEndTime(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs tabular-nums font-bold text-[#0B1A2D] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Función / Puesto Asignado
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'clases_pista', label: 'Clases en Pista' },
                { id: 'recepcion', label: 'Recepción & TPV' },
                { id: 'coordinacion', label: 'Coordinación' },
                { id: 'cierre', label: 'Cierre & Domótica' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setShiftType(f.id as any)}
                  className={`min-h-[44px] p-2.5 rounded-[15px] text-xs font-bold transition border text-left cursor-pointer ${
                    shiftType === f.id
                      ? 'bg-[#0B1A2D] dark:bg-[#B7F229] border-[#0B1A2D] dark:border-[#B7F229] text-white dark:text-[#0B1A2D]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {editingShiftId && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Estado del Turno
              </label>
              <select
                value={shiftStatus}
                onChange={(e) => setShiftStatus(e.target.value as StaffShift['status'])}
                className="w-full min-h-[44px] px-3.5 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white"
              >
                <option value="scheduled">Programado</option>
                <option value="active">En Curso</option>
                <option value="completed">Completado</option>
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Notas / Instrucciones del Turno
            </label>
            <input
              type="text"
              placeholder="Ej. Revisar luces pista 4 y arqueo de caja..."
              value={shiftNotes}
              onChange={(e) => setShiftNotes(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white"
            />
          </div>
        </form>
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL CONFIRMACIÓN ELIMINAR TURNO
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(shiftToDelete)}
        onClose={() => setShiftToDelete(null)}
        onConfirm={handleConfirmDeleteShift}
        title="Eliminar turno"
        description={
          shiftToDelete
            ? `¿Confirmas que deseas eliminar el turno de ${shiftToDelete.staffName} para el ${formatDateDdMmYyyy(shiftToDelete.date)} (${shiftToDelete.startTime} - ${shiftToDelete.endTime})?`
            : ''
        }
        confirmLabel="Eliminar Turno"
        tone="danger"
      />

      {/* ======================================================================
          SHEET 3: ASIGNAR GRUPOS A PROFESOR
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedStaffForAssignment)}
        onClose={() => setSelectedStaffForAssignment(null)}
        title={selectedStaffForAssignment ? `Asignar cursos a ${selectedStaffForAssignment.name}` : 'Asignar cursos'}
        subtitle="Selecciona los grupos de escuela vinculados a su perfil docente"
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedStaffForAssignment(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer text-xs"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveAssignments}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold transition cursor-pointer shadow-2xs text-xs"
            >
              Guardar Asignaciones
            </button>
          </div>
        }
      >
        <div className="space-y-1.5 text-xs">
          {academyGroups.map((g) => {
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
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setAssignedGroupsTemp((prev) => [...prev, g.id]);
                      } else {
                        setAssignedGroupsTemp((prev) => prev.filter((id) => id !== g.id));
                      }
                    }}
                    className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                  />
                  <div>
                    <div className="font-bold">{g.name}</div>
                    <div className="text-[10px] text-[#64748B] dark:text-slate-400 font-normal">
                      {g.schedule || 'Horario oficial'} · Cuota: {g.monthlyFee}€/mes
                    </div>
                  </div>
                </div>
                <span className="text-[10px] tabular-nums font-bold text-[#64748B] dark:text-slate-400">
                  {g.currentStudents}/{g.maxStudents} alumnos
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
        title={editingVenuesStaff ? `Sedes de ${editingVenuesStaff.name}` : 'Sedes asignadas'}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingVenuesStaff(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] transition cursor-pointer text-xs sm:text-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveStaffVenues}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold transition cursor-pointer shadow-2xs text-xs sm:text-sm"
            >
              Guardar sedes
            </button>
          </div>
        }
      >
        <div className="space-y-2 rounded-2xl border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] p-3">
          <label className="flex items-center gap-2.5 text-sm font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer py-1.5">
            <input
              type="checkbox"
              checked={editStaffVenueIds.includes('all')}
              onChange={(e) => {
                if (e.target.checked) {
                  setEditStaffVenueIds(['all']);
                } else {
                  setEditStaffVenueIds([realVenues[0]?.id || 'venue-san-mateo']);
                }
              }}
              className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
            />
            <span>Todas las sedes ({realVenues.length})</span>
          </label>

          <div className="grid grid-cols-1 gap-1.5 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
            {realVenues.map((v) => {
              const checked = editStaffVenueIds.includes('all') || editStaffVenueIds.includes(v.id);
              return (
                <label
                  key={v.id}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#0B1A2D] dark:text-slate-200 cursor-pointer py-1.5"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const allRealIds = realVenues.map((rv) => rv.id);
                      const current = editStaffVenueIds.includes('all') ? allRealIds : editStaffVenueIds;
                      const next = e.target.checked
                        ? Array.from(new Set([...current, v.id]))
                        : current.filter((id) => id !== v.id);
                      if (next.length === 0) return;
                      setEditStaffVenueIds(next.length >= allRealIds.length ? ['all'] : next);
                    }}
                    className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                  />
                  <span>{v.shortName || v.name}</span>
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
  } = useApp();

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
  const [newStaffRoleTitle, setNewStaffRoleTitle] = useState('Profesor de Pádel');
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
      setNewStaffRoleTitle('Profesor de Pádel');
      setNewStaffVenueIds([effectiveVenueId]);
      setNewStaffHourlyRate('30');
      setNewStaffContract('indefinido');
      setNewStaffWeeklyHours('35');
      setNewStaffPermissions(getDefaultPermissionsForRole('COACH'));
      setNewStaffShowOnWeb(true);
      setFormErrors({});
    }
  }, [isOpen, effectiveVenueId]);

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
    ? `Todas las sedes (${realVenues.length})`
    : targetVenues.map((v) => cleanVenueShortName(v.shortName || v.name, v.id)).join(' · ');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (newStaffName.trim().length < 2) {
      errors.name = 'Introduce el nombre completo del empleado.';
    }
    if (!newStaffEmail.trim().includes('@')) {
      errors.email = 'Introduce un email corporativo válido.';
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
      roleTitle: newStaffRoleTitle.trim() || 'Personal Club',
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
      'Empleado registrado',
      `${newMember.name} ha sido dado de alta como ${newMember.roleTitle}.`,
      'success'
    );

    onClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Nuevo empleado"
      eyebrow="Personal"
      formId="new-staff-sheet-form"
      summaryLeft={`${newStaffName.trim() || 'Nuevo empleado'} · ${newStaffRoleTitle}${resolvedVenueSummary ? ` · ${resolvedVenueSummary}` : ''}`}
      summaryRight={`${newStaffWeeklyHours} h/sem`}
      submitLabel="Confirmar empleado"
    >
      <form
        id="new-staff-sheet-form"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4 text-[#0B1A2D] dark:text-slate-100"
      >
        {/* 1. Datos personales */}
        <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4 shadow-2xs">
          <div>
            <label htmlFor="ns-name" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
              Nombre completo <span className="text-rose-600">*</span>
            </label>
            <input
              id="ns-name"
              type="text"
              required
              placeholder="Ej. Rodrigo Álvarez"
              value={newStaffName}
              onChange={(e) => {
                setNewStaffName(e.target.value);
                setFormErrors((prev) => ({ ...prev, name: '' }));
              }}
              className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-[15px] px-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] ${
                formErrors.name ? 'border-rose-500' : 'border-slate-200/90 dark:border-[#1A314D]'
              }`}
            />
            {formErrors.name && (
              <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">{formErrors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ns-email" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Email corporativo <span className="text-rose-600">*</span>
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
                className={`w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border rounded-[15px] px-3.5 py-2.5 text-[15px] text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229] ${
                  formErrors.email ? 'border-rose-500' : 'border-slate-200/90 dark:border-[#1A314D]'
                }`}
              />
              {formErrors.email && (
                <p className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 mt-1">{formErrors.email}</p>
              )}
            </div>
            <div>
              <label htmlFor="ns-phone" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Teléfono móvil
              </label>
              <input
                id="ns-phone"
                type="tel"
                value={newStaffPhone}
                onChange={(e) => setNewStaffPhone(e.target.value)}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] px-3.5 py-2.5 text-[15px] tabular-nums text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              />
            </div>
          </div>
        </section>

        {/* 2. Rol y Sedes */}
        <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ns-role" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Rol / Departamento
              </label>
              <select
                id="ns-role"
                value={newStaffRole}
                onChange={(e) => {
                  const r = e.target.value as UserRole;
                  setNewStaffRole(r);
                  setNewStaffPermissions(getDefaultPermissionsForRole(r as string));
                  if (r === 'COACH') setNewStaffRoleTitle('Profesor de Pádel');
                  else if (r === 'RECEPTION') setNewStaffRoleTitle('Recepción y Atención');
                  else if (r === 'STORE_MANAGER') setNewStaffRoleTitle('Responsable de Tienda');
                  else if (r === 'ACADEMY_MANAGER') setNewStaffRoleTitle('Coordinador Escuela');
                  else setNewStaffRoleTitle('Personal del Club');
                }}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] px-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              >
                <option value="COACH">Profesor / Monitor</option>
                <option value="RECEPTION">Recepción y Caja</option>
                <option value="STORE_MANAGER">Responsable de Tienda</option>
                <option value="ACADEMY_MANAGER">Coordinador Escuela</option>
                <option value="STAFF">Personal General</option>
              </select>
            </div>
            <div>
              <label htmlFor="ns-role-title" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Cargo visible
              </label>
              <input
                id="ns-role-title"
                type="text"
                required
                value={newStaffRoleTitle}
                onChange={(e) => setNewStaffRoleTitle(e.target.value)}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] px-3.5 py-2.5 text-[15px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              />
            </div>
          </div>

          {isMultiVenueActive && (
            <div className="space-y-2 pt-1">
              <span className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                Sedes asignadas (1, varias o todas)
              </span>
              <div className="space-y-2 rounded-[16px] border border-slate-200/90 dark:border-[#1A314D] bg-slate-50 dark:bg-[#071220] p-3">
                <label className="flex items-center gap-2.5 text-[14px] font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={newStaffVenueIds.includes('all')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewStaffVenueIds(['all']);
                      } else {
                        setNewStaffVenueIds([realVenues[0]?.id || 'venue-san-mateo']);
                      }
                    }}
                    className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                  />
                  <span>Todas las sedes ({realVenues.length})</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-slate-200/70 dark:border-[#1A314D]">
                  {realVenues.map((v) => {
                    const checked = newStaffVenueIds.includes('all') || newStaffVenueIds.includes(v.id);
                    return (
                      <label
                        key={v.id}
                        className="flex items-center gap-2.5 text-[13.5px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer py-1"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const allRealIds = realVenues.map((rv) => rv.id);
                            const current = newStaffVenueIds.includes('all') ? allRealIds : newStaffVenueIds;
                            const next = e.target.checked
                              ? Array.from(new Set([...current, v.id]))
                              : current.filter((id) => id !== v.id);
                            if (next.length === 0) return;
                            setNewStaffVenueIds(next.length >= allRealIds.length ? ['all'] : next);
                          }}
                          className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                        />
                        <span>{cleanVenueShortName(v.shortName || v.name, v.id)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-[#1A314D]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200">
                Permisos de acceso en gestión
              </span>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newStaffShowOnWeb}
                  onChange={(e) => setNewStaffShowOnWeb(e.target.checked)}
                  className="rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                />
                <span>Visible en web pública</span>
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
                        : 'bg-slate-50 dark:bg-[#071220] text-slate-500 dark:text-slate-400 border-slate-200/90 dark:border-[#1A314D]'
                    }`}
                  >
                    {mod.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Condiciones */}
        <section className="bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="ns-rate" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Tarifa hora (€)
              </label>
              <input
                id="ns-rate"
                type="number"
                step="1"
                value={newStaffHourlyRate}
                onChange={(e) => setNewStaffHourlyRate(e.target.value)}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] px-3.5 py-2.5 text-[15px] tabular-nums font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              />
            </div>
            <div>
              <label htmlFor="ns-contract" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Contrato
              </label>
              <select
                id="ns-contract"
                value={newStaffContract}
                onChange={(e) => setNewStaffContract(e.target.value as StaffMember['contractType'])}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] px-3.5 py-2.5 text-[14.5px] font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
              >
                <option value="indefinido">Indefinido</option>
                <option value="temporal">Temporal</option>
                <option value="autonomo">Autónomo</option>
                <option value="parcial">Tiempo parcial</option>
              </select>
            </div>
            <div>
              <label htmlFor="ns-hours" className="block text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1">
                Horas / semana
              </label>
              <input
                id="ns-hours"
                type="number"
                value={newStaffWeeklyHours}
                onChange={(e) => setNewStaffWeeklyHours(e.target.value)}
                className="w-full min-h-[48px] bg-slate-50 dark:bg-[#071220] border border-slate-200/90 dark:border-[#1A314D] rounded-[15px] px-3.5 py-2.5 text-[15px] tabular-nums font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B7F229]"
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

