import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { OpenMatch, OpenMatchSlotRequest } from '../../types/database';
import { INITIAL_OPEN_MATCHES } from '../../data/initialData';
import {
  Trophy,
  Users,
  Plus,
  Calendar,
  Clock,
  Search,
  Filter,
  ArrowRight,
  X,
  UserPlus,
  Share2,
  Mail,
  Copy,
  Check,
  CreditCard,
  Wallet,
  Building2,
  Trash2,
  Edit3,
  Megaphone,
  Send,
  Smartphone,
  MoreVertical,
  ClipboardCheck,
} from 'lucide-react';
import { NewMatchModal } from './NewMatchModal';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  AdminCheckbox,
  AdminCollapsibleTitle,
  AdminConfirmModal,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminPlayerLevelSelector,
  AdminTaskSheet,
  useAdminShell,
  useScrollResetOnOpen,
} from './AdminUI';
import { formatEuro, formatDateDdMmYyyy, formatLevelEs, formatTime24h, getTodayIso } from '../../lib/format';
import { buildClubAdminPath, cleanVenueShortName } from '../../lib/bookingStatus';
import {
  areAllFemaleNames,
  extractBookingDateIso,
  extractBookingTimeHm,
  findScheduleOverlaps,
  formatPlayersCountEs,
  inferSpanishGenderByName,
} from '../../lib/demoMetrics';
import {
  PlayerAvatar,
  WhatsAppMark,
  extractTimeHmSafe,
  formatMatchTimeWithDurationSafe,
  formatModalDateEs,
  getInitials,
  parseSafeDateParts,
} from './modalShared';

type MatchDatePreset = 'all' | 'today' | 'tomorrow' | 'week';

const addDaysIsoLocal = (baseIso: string, deltaDays: number): string => {
  const parts = baseIso.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const AdminMatches: React.FC = () => {
  const {
    openMatches,
    bookings,
    createOpenMatch,
    updateOpenMatch,
    deleteOpenMatch,
    joinOpenMatch,
    leaveOpenMatch,
    courts,
    currentTenant,
    isMultiVenue,
    venues,
    selectedVenueId,
    isConsolidatedView,
    triggerDemoToast,
    navigateToPlayerProfile,
    playerGroups,
    sendGroupConvocatoria,
    customers,
    sendNotification,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    openNewMatchSheet,
    openEditMatchSheet,
    pendingMatchDetailId,
    matchDetailReturnTab,
    clearPendingMatchDetail,
    clearMatchDetailReturnTab,
    setAdminTab,
    t,
  } = useApp();

  const { isSidebarCollapsed } = useAdminShell();

  const clubHostname =
    currentTenant.domains?.find((d) => d.isPrimary)?.hostname ||
    currentTenant.domains?.[0]?.hostname ||
    `${currentTenant.slug || 'club'}.es`;

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all';
  const concreteVenueId = !isAllVenues ? selectedVenueId : 'all';

  // Filters State (Sede única + filtros locales de fecha y estado)
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<MatchDatePreset>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'full' | 'finished'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'iniciacion' | 'intermedio' | 'avanzado'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female' | 'mixed'>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private_group'>('all');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Temporary filter states for the Clean Filter Modal
  const [tempSearch, setTempSearch] = useState('');
  const [tempLevelFilter, setTempLevelFilter] = useState<'all' | 'iniciacion' | 'intermedio' | 'avanzado'>('all');
  const [tempGenderFilter, setTempGenderFilter] = useState<'all' | 'male' | 'female' | 'mixed'>('all');
  const [tempVisibilityFilter, setTempVisibilityFilter] = useState<'all' | 'public' | 'private_group'>('all');

  const openFilterModal = () => {
    setTempSearch(search);
    setTempLevelFilter(levelFilter);
    setTempGenderFilter(genderFilter);
    setTempVisibilityFilter(visibilityFilter);
    setIsFilterModalOpen(true);
  };

  const handleApplyFilters = () => {
    setSearch(tempSearch);
    setLevelFilter(tempLevelFilter);
    setGenderFilter(tempGenderFilter);
    setVisibilityFilter(tempVisibilityFilter);
    setIsFilterModalOpen(false);
  };

  const handleClearFilters = () => {
    setTempSearch('');
    setTempLevelFilter('all');
    setTempGenderFilter('all');
    setTempVisibilityFilter('all');
    setSearch('');
    setDateFilter('all');
    setLevelFilter('all');
    setGenderFilter('all');
    setVisibilityFilter('all');
    setIsFilterModalOpen(false);
  };

  const activeFiltersCount =
    (search ? 1 : 0) +
    (dateFilter !== 'all' ? 1 : 0) +
    (levelFilter !== 'all' ? 1 : 0) +
    (genderFilter !== 'all' ? 1 : 0) +
    (visibilityFilter !== 'all' ? 1 : 0);

  // Modals & Action States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMatchForAdd, setSelectedMatchForAdd] = useState<OpenMatch | null>(null);
  const [selectedMatchForDetail, setSelectedMatchForDetail] = useState<OpenMatch | null>(null);
  const [showMatchMoreActions, setShowMatchMoreActions] = useState(false);
  const [slotRequestTargetMatch, setSlotRequestTargetMatch] = useState<OpenMatch | null>(null);
  const [editingMatch, setEditingMatch] = useState<OpenMatch | null>(null);
  const [matchToDelete, setMatchToDelete] = useState<OpenMatch | null>(null);
  const [replacingPlayerName, setReplacingPlayerName] = useState<string | null>(null);

  // Hub Unificado: Compartir / Notificar
  const [shareNotifyMatch, setShareNotifyMatch] = useState<OpenMatch | null>(null);
  const [shareChannel, setShareChannel] = useState<'email' | 'whatsapp' | 'push'>('whatsapp');
  const [segmentType, setSegmentType] = useState<'individual' | 'group' | 'teams' | 'level'>('level');
  const [selectedIndividualPlayer, setSelectedIndividualPlayer] = useState<string>('Carlos Méndez');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [selectedTeamName, setSelectedTeamName] = useState<string>('Equipo A Masculino (Federado 1ª)');
  const [hubSubject, setHubSubject] = useState<string>('');
  const [hubMessage, setHubMessage] = useState<string>('');

  const CLUB_PLAYERS_LIST = useMemo(
    () =>
      customers.slice(0, 12).map((c) => ({
        id: c.id,
        name: c.name,
        level: Number(c.level || 3.5),
        phone: c.phone,
        email: c.email,
      })),
    [customers]
  );

  // Deep Link & URL Sync para /gestion/partidas/:id
  React.useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        const match = path.match(/\/(?:admin|gestion)\/partidas\/([^/]+)\/?$/);
        if (match?.[1] && match[1] !== 'nueva') {
          const found = openMatches.find((m) => m.id === match[1]);
          if (found) {
            setSelectedMatchForDetail(found);
          }
        } else if (/\/(?:admin|gestion)\/partidas\/?$/.test(path)) {
          setSelectedMatchForDetail(null);
          clearMatchDetailReturnTab();
        }
      }
    };
    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, [openMatches, clearMatchDetailReturnTab]);

  React.useEffect(() => {
    if (!pendingMatchDetailId) return;
    const found = openMatches.find((m) => m.id === pendingMatchDetailId);
    if (found) {
      setSelectedMatchForDetail(found);
      setShowMatchMoreActions(false);
    }
    clearPendingMatchDetail();
  }, [pendingMatchDetailId, openMatches, clearPendingMatchDetail]);

  React.useEffect(() => {
    return () => {
      clearMatchDetailReturnTab();
    };
  }, [clearMatchDetailReturnTab]);

  const openMatchDetail = (m: OpenMatch) => {
    saveScrollSnapshot('origin:matches_detail');
    clearMatchDetailReturnTab();
    setSelectedMatchForDetail(m);
    setShowMatchMoreActions(false);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', buildClubAdminPath(`/gestion/partidas/${m.id}`, currentTenant.slug));
    }
  };

  const closeMatchDetail = () => {
    const returnTab = matchDetailReturnTab;
    setSelectedMatchForDetail(null);
    setShowMatchMoreActions(false);
    clearMatchDetailReturnTab();
    if (returnTab && returnTab !== 'matches') {
      setAdminTab(returnTab);
      if (typeof window !== 'undefined') {
        const subPath =
          returnTab === 'dashboard'
            ? '/gestion'
            : returnTab === 'customers'
            ? '/gestion/clientes'
            : '/gestion/partidas';
        window.history.pushState(null, '', buildClubAdminPath(subPath, currentTenant.slug));
      }
      return;
    }
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', buildClubAdminPath('/gestion/partidas', currentTenant.slug));
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const y = consumeScrollSnapshot('origin:matches_detail');
          if (y !== null) {
            window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
          }
        });
      });
    }
  };

  // Convocatoria a Grupo de Jugadores (Sustituto de WhatsApp)
  const [notifyGroupMatch, setNotifyGroupMatch] = useState<OpenMatch | null>(null);
  const [selectedGroupIdForNotification, setSelectedGroupIdForNotification] = useState<string>('');
  const [convocatoriaCustomSubject, setConvocatoriaCustomSubject] = useState('');
  const [convocatoriaCustomMessage, setConvocatoriaCustomMessage] = useState('');
  const [convocatoriaChannels, setConvocatoriaChannels] = useState<('push' | 'email' | 'whatsapp')[]>([
    'push',
    'email',
    'whatsapp',
  ]);

  // Edit match form state
  const [editFormData, setEditFormData] = useState<{
    courtId: string;
    date: string;
    time: string;
    durationMinutes: number;
    minLevel: number;
    maxLevel: number;
    pricePerPlayer: number;
    gender: 'male' | 'female' | 'mixed';
    mode: 'competitive' | 'friendly';
  }>({
    courtId: courts[0]?.id || '',
    date: getTodayIso(),
    time: '19:30',
    durationMinutes: 90,
    minLevel: 3.0,
    maxLevel: 4.5,
    pricePerPlayer: 7.5,
    gender: 'male',
    mode: 'competitive',
  });

  // New match form state
  const [isClubCreator, setIsClubCreator] = useState(true);
  const [creatorName, setCreatorName] = useState('Club ' + (currentTenant?.name || 'Pádel San Mateo'));
  const [creatorLevel, setCreatorLevel] = useState(4.0);
  const [creatorPosition, setCreatorPosition] = useState<'drive' | 'reves' | 'both'>('drive');
  const [selectedCreatorCustomerId, setSelectedCreatorCustomerId] = useState<string>('c-1');
  const [creatorSearchQuery, setCreatorSearchQuery] = useState('');
  const [isCreatorDropdownOpen, setIsCreatorDropdownOpen] = useState(false);
  const [modalVenueId, setModalVenueId] = useState<string>(
    venues.find((v) => v.id !== 'all')?.id || 'venue-san-mateo'
  );
  const [selectedCourtId, setSelectedCourtId] = useState(courts[0]?.id || 'court-1');
  const [matchDate, setMatchDate] = useState(() => getTodayIso());
  const [matchTime, setMatchTime] = useState('19:30');
  const [matchDuration, setMatchDuration] = useState<60 | 90 | 120>(90);
  const [allowPlayerCustomDurations, setAllowPlayerCustomDurations] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('setmio_allow_player_durations') === 'true';
    }
    return false;
  });
  const [adminCreationMode, setAdminCreationMode] = useState<'empty' | 'assign_titular'>('empty');
  const [titularCustomerId, setTitularCustomerId] = useState<string>('c-1');
  const [titularPaymentChoice, setTitularPaymentChoice] = useState<'split' | 'full'>('split');
  const [positionAssignmentMode, setPositionAssignmentMode] = useState<'recommended' | 'fixed'>('recommended');
  const [slot1Pos, setSlot1Pos] = useState<'drive' | 'reves'>('drive');
  const [slot2Pos, setSlot2Pos] = useState<'drive' | 'reves'>('reves');
  const [slot3Pos, setSlot3Pos] = useState<'drive' | 'reves'>('drive');
  const [slot4Pos, setSlot4Pos] = useState<'drive' | 'reves'>('reves');
  const [minLevel, setMinLevel] = useState(3.0);
  const [maxLevel, setMaxLevel] = useState(4.25);
  const [pricePerPlayer, setPricePerPlayer] = useState(7.5);
  const [memberPricePerPlayer, setMemberPricePerPlayer] = useState(6.0);
  const [matchMode, setMatchMode] = useState<'competitive' | 'friendly'>('competitive');
  const [visibility, setVisibility] = useState<'public' | 'private' | 'group'>('public');
  const [restrictedGroupName, setRestrictedGroupName] = useState('Comunidad Nivel 3,50 - 4,25');
  const [audienceCategory, setAudienceCategory] = useState<'groups' | 'teams'>('groups');
  const [convocatoriaAudienceCategory, setConvocatoriaAudienceCategory] = useState<'groups' | 'teams'>('teams');
  const [gender, setGender] = useState<'male' | 'female' | 'mixed'>('male');
  const [paymentMode, setPaymentMode] = useState<'split' | 'single'>('split');
  const [paymentPolicy, setPaymentPolicy] = useState<'online_only' | 'counter_only' | 'both'>('both');

  // Helper minimalista para formateo de hora y duración: "10:00 - 11:30 (1h 30m)"
  const formatMatchTimeWithDuration = (startTimeStr: string, durationMinutes: number = 90) =>
    formatMatchTimeWithDurationSafe(startTimeStr, durationMinutes);

  // Helper simplificado para fechas legibles estilo "Jue, 1 oct · 19:30" (sin "Invalid Date")
  const formatSimplifiedMatchDate = (startTimeStr: string) => {
    const { hasExplicitDate, dateObj } = parseSafeDateParts(startTimeStr);
    const timePart = extractTimeHmSafe(startTimeStr, '19:30');
    const weekday = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
    const capWeekday = (weekday.charAt(0).toUpperCase() + weekday.slice(1)).replace('.', '');
    const month = dateObj.toLocaleDateString('es-ES', { month: 'short' });
    const cleanMonth = month.toLowerCase().replace('.', '');
    const dayNum = dateObj.getDate();
    if (!hasExplicitDate) {
      return `Hoy · ${capWeekday}, ${dayNum} ${cleanMonth} · ${timePart}`;
    }
    return `${capWeekday}, ${dayNum} ${cleanMonth} · ${timePart}`;
  };

  const isMatchFinished = (m: OpenMatch): boolean => {
    if (m.status === 'canceled') return false;
    const todayIso = getTodayIso();
    const matchDateIso = m.startTime?.includes('T')
      ? m.startTime.split('T')[0]
      : (m.startTime || '').slice(0, 10);
    if (!matchDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(matchDateIso)) return false;
    if (matchDateIso < todayIso) return true;
    if (matchDateIso > todayIso) return false;
    const startHm = extractTimeHmSafe(m.startTime, '19:30');
    const [hh, mm] = startHm.split(':').map(Number);
    const endMinutes =
      (Number.isFinite(hh) ? hh : 19) * 60 +
      (Number.isFinite(mm) ? mm : 30) +
      (m.durationMinutes || 90);
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return endMinutes <= nowMinutes;
  };

  // Pistas filtradas por la sede seleccionada en el formulario de creación
  const availableModalCourts = useMemo(() => {
    if (isMultiVenue && isClubCreator && modalVenueId) {
      const filtered = courts.filter(
        (c) => c.venueId === modalVenueId || (!c.venueId && modalVenueId === 'venue-san-mateo')
      );
      return filtered.length > 0 ? filtered : courts;
    }
    return courts;
  }, [courts, isMultiVenue, isClubCreator, modalVenueId]);

  // Initial slot assignments during match creation
  const [slot2PlayerId, setSlot2PlayerId] = useState<string>('none');
  const [slot3PlayerId, setSlot3PlayerId] = useState<string>('none');
  const [slot4PlayerId, setSlot4PlayerId] = useState<string>('none');

  // ELO Scale standard
  const ELO_SCALE = useMemo(
    () => [
      1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75,
      4.0, 4.25, 4.5, 4.75, 5.0, 5.25, 5.5, 5.75, 6.0, 6.25, 6.5, 6.75, 7.0,
    ],
    []
  );

  // Add / Invite player form state
  const [inviteTab, setInviteTab] = useState<'registered' | 'external' | 'guest'>('registered');
  const [selectedMemberOption, setSelectedMemberOption] = useState<string>('Carlos Méndez');
  const [customPlayerFee, setCustomPlayerFee] = useState<string>('');
  const [guestName, setGuestName] = useState('');
  const [guestLevel, setGuestLevel] = useState(3.75);
  const [guestPosition, setGuestPosition] = useState<'drive' | 'reves' | 'both'>('both');
  const [externalChannel, setExternalChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [externalContact, setExternalContact] = useState('+34 654 321 987');
  const [externalPlayerName, setExternalPlayerName] = useState('Invitado Pro');

  // Request slot by level state
  const [reqPlayerName, setReqPlayerName] = useState('Marcos Soto');
  const [reqPlayerLevel, setReqPlayerLevel] = useState(3.4);
  const [reqPlayerPosition, setReqPlayerPosition] = useState<'drive' | 'reves' | 'both'>('drive');
  const [reqPlayerPhone, setReqPlayerPhone] = useState('+34 689 123 456');

  // Registered club members database for searchable select
  interface ClubPlayerOption {
    name: string;
    level: number;
    memberNum: string;
    isMember: boolean;
    label: string;
  }

  const registeredClubMembers: ClubPlayerOption[] = useMemo(
    () =>
      customers.slice(0, 16).map((c) => {
        const isFemale = inferSpanishGenderByName(c.name) === 'f';
        const roleTag = c.isMember
          ? `${isFemale ? 'Socia' : 'Socio'} #${(c.memberNum || '').replace(/^#/, '') || 'Club'}`
          : isFemale
          ? 'Invitada'
          : 'Invitado';
        return {
          name: c.name,
          level: Number(c.level || 3.5),
          memberNum: c.isMember ? `#${(c.memberNum || '').replace(/^#/, '')}` : 'Inv',
          isMember: Boolean(c.isMember),
          label: `${c.name} (${roleTag} · Nivel ${formatLevelEs(Number(c.level || 3.5))})`,
        };
      }),
    [customers]
  );

  // Source of matches: if openMatches happens to be empty, always ensure fallback to INITIAL_OPEN_MATCHES
  const effectiveMatches = useMemo(() => {
    return Array.isArray(openMatches) && openMatches.length > 0 ? openMatches : INITIAL_OPEN_MATCHES;
  }, [openMatches]);

  // Venue-filtered matches for KPIs and base list (Todas o sede concreta)
  const venueFilteredMatches = useMemo(() => {
    if (isAllVenues) return effectiveMatches;
    const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
    return effectiveMatches.filter((m) => {
      const court = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
      const matchVenueId = (m as { venueId?: string }).venueId || court?.venueId || defaultVenueId;
      return matchVenueId === concreteVenueId;
    });
  }, [effectiveMatches, concreteVenueId, isAllVenues, courts, realVenues]);

  // Date Filter (Hoy / Mañana / Próx. 7 días) applied before KPIs & status chips
  const dateFilteredMatches = useMemo(() => {
    const todayIso = getTodayIso();
    return venueFilteredMatches.filter((m) => {
      const matchDateIso = extractBookingDateIso(m.startTime) || todayIso;
      if (dateFilter === 'today') return matchDateIso === todayIso;
      if (dateFilter === 'tomorrow') return matchDateIso === addDaysIsoLocal(todayIso, 1);
      if (dateFilter === 'week') {
        const weekEndIso = addDaysIsoLocal(todayIso, 7);
        return matchDateIso >= todayIso && matchDateIso <= weekEndIso;
      }
      return true;
    });
  }, [venueFilteredMatches, dateFilter]);

  const totalOpenSlots = dateFilteredMatches.reduce(
    (acc, m) =>
      acc +
      (isMatchFinished(m) || m.status === 'canceled' || m.status === 'full'
        ? 0
        : Math.max(0, 4 - m.players.length)),
    0
  );
  const openMatchesCount = dateFilteredMatches.filter(
    (m) => !isMatchFinished(m) && m.players.length < 4 && m.status !== 'canceled'
  ).length;
  const fullMatchesCount = dateFilteredMatches.filter(
    (m) => !isMatchFinished(m) && m.players.length >= 4 && m.status !== 'canceled'
  ).length;
  const finishedMatchesCount = dateFilteredMatches.filter((m) => isMatchFinished(m)).length;
  const activePlayersCount = dateFilteredMatches.reduce((acc, m) => acc + m.players.length, 0);
  const pendingRequestsTotal = dateFilteredMatches.reduce(
    (acc, m) => acc + (m.slotRequests ? m.slotRequests.filter((r) => r.status === 'pending').length : 0),
    0
  );

  const matchWithPendingRequest = useMemo(() => {
    return (
      dateFilteredMatches.find((m) => m.slotRequests?.some((r) => r.status === 'pending')) ||
      venueFilteredMatches.find((m) => m.slotRequests?.some((r) => r.status === 'pending')) ||
      effectiveMatches.find((m) => m.slotRequests?.some((r) => r.status === 'pending'))
    );
  }, [dateFilteredMatches, venueFilteredMatches, effectiveMatches]);

  // Filter logic: uses dateFilteredMatches as base so counters, KPIs and list are 100% in sync
  const filteredMatches = useMemo(() => {
    return dateFilteredMatches.filter((m) => {
      const isFull = m.players.length >= 4;
      const isFinished = isMatchFinished(m);

      // Search term
      const searchLower = search.toLowerCase();
      const matchSearch =
        !search ||
        m.courtName.toLowerCase().includes(searchLower) ||
        m.creatorName.toLowerCase().includes(searchLower) ||
        (m.restrictedGroupName && m.restrictedGroupName.toLowerCase().includes(searchLower)) ||
        m.players.some((p) => p.name.toLowerCase().includes(searchLower));

      // Status
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'open' && !isFinished && !isFull && m.status !== 'canceled') ||
        (statusFilter === 'full' && !isFinished && isFull && m.status !== 'canceled') ||
        (statusFilter === 'finished' && isFinished);

      // Level
      const matchLevel =
        levelFilter === 'all' ||
        (levelFilter === 'iniciacion' && m.maxLevel <= 3.25) ||
        (levelFilter === 'intermedio' && m.minLevel >= 3.0 && m.maxLevel <= 4.25) ||
        (levelFilter === 'avanzado' && m.minLevel >= 4.0);

      // Gender
      const matchGender =
        genderFilter === 'all' ||
        m.gender === genderFilter ||
        (!m.gender && genderFilter === 'male');

      // Visibility
      const matchVis =
        visibilityFilter === 'all' ||
        (visibilityFilter === 'public' && (m.visibility === 'public' || !m.visibility)) ||
        (visibilityFilter === 'private_group' && (m.visibility === 'private' || m.visibility === 'group'));

      return matchSearch && matchStatus && matchLevel && matchGender && matchVis;
    });
  }, [dateFilteredMatches, search, statusFilter, levelFilter, genderFilter, visibilityFilter]);

  const liveDetailMatch = useMemo(() => {
    if (!selectedMatchForDetail) return null;
    return openMatches.find((m) => m.id === selectedMatchForDetail.id) || selectedMatchForDetail;
  }, [selectedMatchForDetail, openMatches]);

  useScrollResetOnOpen(Boolean(liveDetailMatch));

  // Handlers
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const court = courts.find((c) => c.id === selectedCourtId) || courts[0];
    const startISO = `${matchDate}T${matchTime}:00`;
    const finalCreatorName = isClubCreator
      ? `${currentTenant.name} (Club Oficial)`
      : creatorName.trim() || 'Organizador';

    // Build initial players list: Admin NEVER occupies a slot
    const initialPlayers: OpenMatch['players'] = [];

    if (isClubCreator) {
      if (adminCreationMode === 'assign_titular') {
        const titularCust = customers.find((c) => c.id === titularCustomerId) || customers[0];
        const titularPrice = titularCust?.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-titular`,
          name: titularCust?.name || 'Jugador Titular',
          level: titularCust?.level || 4.0,
          position: slot1Pos,
          paid: true,
          customPrice: titularPaymentChoice === 'full' ? titularPrice * 4 : titularPrice,
          pair: 1,
          isPositionFixed: positionAssignmentMode === 'fixed',
        });
      }
      // If adminCreationMode === 'empty', initialPlayers starts with 0 players!
    } else {
      // Non-club organizer
      initialPlayers.push({
        id: `p-${Date.now()}-creator`,
        name: finalCreatorName,
        level: Number(creatorLevel) || 4.0,
        position: creatorPosition,
        paid: true,
        pair: 1,
        isPositionFixed: positionAssignmentMode === 'fixed',
      });
    }

    const invitedSlotIds = [
      { id: slot2PlayerId, pair: 1 as const, pos: slot2Pos, slotNum: 2 },
      { id: slot3PlayerId, pair: 2 as const, pos: slot3Pos, slotNum: 3 },
      { id: slot4PlayerId, pair: 2 as const, pos: slot4Pos, slotNum: 4 },
    ].filter((s) => s.id && s.id !== 'none');

    const notifiedPlayerNames: string[] = [];

    invitedSlotIds.forEach((slotInfo, idx) => {
      const cust = customers.find((c) => c.id === slotInfo.id);
      if (cust) {
        notifiedPlayerNames.push(cust.name);
        const slotPrice = cust.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-${idx + 2}`,
          name: cust.name,
          level: cust.level || 3.5,
          position: slotInfo.pos,
          paid: false,
          customPrice: slotPrice,
          pair: slotInfo.pair,
          isPositionFixed: positionAssignmentMode === 'fixed',
        });
      }
    });

    const overlapCheck = findScheduleOverlaps({
      date: matchDate,
      startHm: matchTime,
      durationMinutes: matchDuration,
      courtId: court.id,
      participantNames: initialPlayers.map((p) => p.name),
      bookings,
      openMatches,
      courts,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast('Conflicto de horario', overlapCheck.message, 'warning');
      return;
    }

    invitedSlotIds.forEach((slotInfo) => {
      const cust = customers.find((c) => c.id === slotInfo.id);
      if (cust) {
        const slotPrice = cust.isMember ? memberPricePerPlayer : pricePerPlayer;
        sendNotification({
          title: 'Convocatoria de Partida: Plaza Asignada',
          message: `${finalCreatorName} te ha asignado una plaza en la partida del ${formatDateDdMmYyyy(matchDate)} a las ${formatTime24h(matchTime, true)} (${matchDuration} min) en ${court.name}. Importe: ${formatEuro(slotPrice)}. Entra para confirmar y abonar tu plaza.`,
          type: 'match',
          actionUrl: '/admin/partidas',
        });
      }
    });

    const chosenVenue = isMultiVenue && isClubCreator
      ? (venues.find((v) => v.id === modalVenueId) || venues[1] || venues[0])
      : (court.venueId ? venues.find((v) => v.id === court.venueId) : venues[1] || venues[0]);

    createOpenMatch({
      courtId: court.id,
      courtName: court.name,
      venueId: isMultiVenue ? chosenVenue?.id : court.venueId,
      venueName: isMultiVenue ? chosenVenue?.name : court.venueName,
      venueShortName: isMultiVenue ? chosenVenue?.shortName : undefined,
      creatorName: finalCreatorName,
      creatorLevel: Number(creatorLevel) || 4.0,
      startTime: startISO,
      durationMinutes: matchDuration,
      minLevel: Number(minLevel),
      maxLevel: Number(maxLevel),
      pricePerPlayer: Number(pricePerPlayer),
      memberPricePerPlayer: Number(memberPricePerPlayer),
      status: initialPlayers.length >= 4 ? 'full' : 'open',
      mode: matchMode,
      visibility,
      restrictedGroupName: visibility === 'group' ? restrictedGroupName : undefined,
      gender,
      isClubCreated: isClubCreator,
      paymentMode: isClubCreator && adminCreationMode === 'assign_titular' && titularPaymentChoice === 'full' ? 'single' : paymentMode,
      paymentPolicy,
      positionMode: positionAssignmentMode,
      players: initialPlayers,
    });

    setShowCreateModal(false);
    setSlot2PlayerId('none');
    setSlot3PlayerId('none');
    setSlot4PlayerId('none');

    triggerDemoToast(
      t('matches.toastCreatedTitle', 'Partida Publicada con Éxito'),
      notifiedPlayerNames.length > 0
        ? `Partida creada en ${court.name} (${matchDuration} min). Notificación automática remitida a ${notifiedPlayerNames.join(', ')} para confirmar su plaza.`
        : isClubCreator && adminCreationMode === 'empty'
          ? `Partida 100% abierta creada en ${court.name} (${matchDuration} min, 4 plazas disponibles). El admin no ocupa plaza.`
          : `Partida en ${court.name} (${matchDuration} min, ${gender === 'male' ? 'Masculina' : gender === 'female' ? 'Femenina' : 'Mixta'}).`,
      'success'
    );
  };

  const handleCreateAndNotifyGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const court = courts.find((c) => c.id === selectedCourtId) || courts[0];
    const startISO = `${matchDate}T${matchTime}:00`;
    const finalCreatorName = isClubCreator
      ? `${currentTenant.name} (Club Oficial)`
      : creatorName.trim() || 'Organizador';

    const initialPlayers: OpenMatch['players'] = [];

    if (isClubCreator) {
      if (adminCreationMode === 'assign_titular') {
        const titularCust = customers.find((c) => c.id === titularCustomerId) || customers[0];
        const titularPrice = titularCust?.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-titular`,
          name: titularCust?.name || 'Jugador Titular',
          level: titularCust?.level || 4.0,
          position: slot1Pos,
          paid: true,
          customPrice: titularPaymentChoice === 'full' ? titularPrice * 4 : titularPrice,
          pair: 1,
          isPositionFixed: positionAssignmentMode === 'fixed',
        });
      }
    } else {
      initialPlayers.push({
        id: `p-${Date.now()}-creator`,
        name: finalCreatorName,
        level: Number(creatorLevel) || 4.0,
        position: creatorPosition,
        paid: true,
        pair: 1,
        isPositionFixed: positionAssignmentMode === 'fixed',
      });
    }

    const invitedSlotIds = [
      { id: slot2PlayerId, pair: 1 as const, pos: slot2Pos, slotNum: 2 },
      { id: slot3PlayerId, pair: 2 as const, pos: slot3Pos, slotNum: 3 },
      { id: slot4PlayerId, pair: 2 as const, pos: slot4Pos, slotNum: 4 },
    ].filter((s) => s.id && s.id !== 'none');

    const notifiedPlayerNames: string[] = [];

    invitedSlotIds.forEach((slotInfo, idx) => {
      const cust = customers.find((c) => c.id === slotInfo.id);
      if (cust) {
        notifiedPlayerNames.push(cust.name);
        const slotPrice = cust.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-${idx + 2}`,
          name: cust.name,
          level: cust.level || 3.5,
          position: slotInfo.pos,
          paid: false,
          customPrice: slotPrice,
          pair: slotInfo.pair,
          isPositionFixed: positionAssignmentMode === 'fixed',
        });
      }
    });

    const overlapCheck = findScheduleOverlaps({
      date: matchDate,
      startHm: matchTime,
      durationMinutes: matchDuration,
      courtId: court.id,
      participantNames: initialPlayers.map((p) => p.name),
      bookings,
      openMatches,
      courts,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast('Conflicto de horario', overlapCheck.message, 'warning');
      return;
    }

    invitedSlotIds.forEach((slotInfo) => {
      const cust = customers.find((c) => c.id === slotInfo.id);
      if (cust) {
        const slotPrice = cust.isMember ? memberPricePerPlayer : pricePerPlayer;
        sendNotification({
          title: 'Convocatoria de Partida: Plaza Asignada',
          message: `${finalCreatorName} te ha asignado una plaza en la partida del ${formatDateDdMmYyyy(matchDate)} a las ${formatTime24h(matchTime, true)} (${matchDuration} min) en ${court.name}. Importe: ${formatEuro(slotPrice)}. Entra para confirmar y abonar tu plaza.`,
          type: 'match',
          actionUrl: '/admin/partidas',
        });
      }
    });

    const newMatchData: OpenMatch = {
      id: `match-${Date.now()}`,
      tenantId: currentTenant.id,
      courtId: court.id,
      courtName: court.name,
      creatorName: finalCreatorName,
      creatorLevel: Number(creatorLevel) || 4.0,
      startTime: startISO,
      durationMinutes: matchDuration,
      minLevel: Number(minLevel),
      maxLevel: Number(maxLevel),
      pricePerPlayer: Number(pricePerPlayer),
      memberPricePerPlayer: Number(memberPricePerPlayer),
      status: initialPlayers.length >= 4 ? 'full' : 'open',
      mode: matchMode,
      visibility,
      restrictedGroupName: visibility === 'group' ? restrictedGroupName : undefined,
      gender,
      isClubCreated: isClubCreator,
      paymentMode: isClubCreator && adminCreationMode === 'assign_titular' && titularPaymentChoice === 'full' ? 'single' : paymentMode,
      paymentPolicy,
      positionMode: positionAssignmentMode,
      players: initialPlayers,
    };

    createOpenMatch(newMatchData);
    setShowCreateModal(false);
    setSlot2PlayerId('none');
    setSlot3PlayerId('none');
    setSlot4PlayerId('none');

    triggerDemoToast(
      t('matches.toastCreatedTitle', 'Partida Publicada con Éxito'),
      notifiedPlayerNames.length > 0
        ? `Partida creada en ${court.name} (${matchDuration} min). Notificación automática remitida a ${notifiedPlayerNames.join(', ')}.`
        : `Partida creada en ${court.name} (${matchDuration} min). Configura la convocatoria para el grupo o equipo.`,
      'success'
    );
    handleOpenNotifyGroup(newMatchData);
  };

  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatchForAdd) return;

    let finalName = '';
    let finalLevel = guestLevel;
    const customFee = customPlayerFee ? parseFloat(customPlayerFee) : selectedMatchForAdd.pricePerPlayer;

    if (inviteTab === 'registered') {
      const found = registeredClubMembers.find((m) => m.name === selectedMemberOption);
      finalName = found ? found.name : selectedMemberOption;
      if (found) finalLevel = found.level;
    } else if (inviteTab === 'external') {
      finalName = externalPlayerName.trim() || 'Invitado Externo';
      finalLevel = guestLevel;
    } else {
      if (!guestName.trim()) return;
      finalName = guestName.trim();
    }

    const matchDateStr = extractBookingDateIso(selectedMatchForAdd.startTime);
    const matchStartHm = extractBookingTimeHm(selectedMatchForAdd.startTime);
    if (matchDateStr && matchStartHm) {
      const playerOverlap = findScheduleOverlaps({
        date: matchDateStr,
        startHm: matchStartHm,
        durationMinutes: selectedMatchForAdd.durationMinutes || 90,
        courtId: '',
        participantNames: [finalName],
        excludeMatchId: selectedMatchForAdd.id,
        bookings,
        openMatches,
        courts,
      });
      if (playerOverlap.hasOverlap) {
        triggerDemoToast('Conflicto de horario', playerOverlap.message, 'warning');
        return;
      }
    }

    if (replacingPlayerName) {
      leaveOpenMatch(selectedMatchForAdd.id, replacingPlayerName);
      setReplacingPlayerName(null);
    }

    joinOpenMatch(selectedMatchForAdd.id, {
      name: finalName,
      level: Number(finalLevel),
      position: guestPosition,
    });

    // If custom price specified, update through updateOpenMatch
    if (customFee !== selectedMatchForAdd.pricePerPlayer) {
      const currentMatch = openMatches.find((m) => m.id === selectedMatchForAdd.id);
      if (currentMatch) {
        const updatedPlayers = currentMatch.players.map((p) =>
          p.name === finalName ? { ...p, customPrice: customFee } : p
        );
        updateOpenMatch(selectedMatchForAdd.id, { players: updatedPlayers });
      }
    }

    if (inviteTab === 'external') {
      const shareUrl = `https://${clubHostname}/partida/${selectedMatchForAdd.id}`;
      triggerDemoToast(
        'Invitación Enviada',
        `Se ha generado la reserva y enviado invitación por ${externalChannel === 'whatsapp' ? 'WhatsApp' : 'Correo'} a ${finalName} (${externalContact}): ${shareUrl}`,
        'success'
      );
    } else {
      triggerDemoToast(
        t('matches.toastPlayerAddedTitle', 'Jugador Añadido a la Partida'),
        `${finalName} añadido a ${selectedMatchForAdd.courtName} (Cuota: ${formatEuro(customFee)}).`,
        'success'
      );
    }

    setSelectedMatchForAdd(null);
    setGuestName('');
    setCustomPlayerFee('');
  };

  const handleOpenEditMatch = (match: OpenMatch) => {
    setEditingMatch(match);
    const datePart = match.startTime.split('T')[0] || getTodayIso();
    const timePart = match.startTime.includes('T') ? match.startTime.split('T')[1].slice(0, 5) : '19:30';
    setEditFormData({
      courtId: match.courtId,
      date: datePart,
      time: timePart,
      durationMinutes: match.durationMinutes,
      minLevel: match.minLevel,
      maxLevel: match.maxLevel,
      pricePerPlayer: match.pricePerPlayer,
      gender: match.gender || 'male',
      mode: match.mode || 'competitive',
    });
  };

  const handleSaveEditMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMatch) return;
    const selectedCourt = courts.find((c) => c.id === editFormData.courtId) || courts[0];
    const overlapCheck = findScheduleOverlaps({
      date: editFormData.date,
      startHm: editFormData.time,
      durationMinutes: editFormData.durationMinutes,
      courtId: selectedCourt.id,
      participantNames: editingMatch.players.map((p) => p.name),
      excludeMatchId: editingMatch.id,
      bookings,
      openMatches,
      courts,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast('Conflicto de horario', overlapCheck.message, 'warning');
      return;
    }
    const newStartTime = `${editFormData.date}T${editFormData.time}:00`;
    updateOpenMatch(editingMatch.id, {
      courtId: selectedCourt.id,
      courtName: selectedCourt.name,
      startTime: newStartTime,
      durationMinutes: editFormData.durationMinutes,
      minLevel: editFormData.minLevel,
      maxLevel: editFormData.maxLevel,
      pricePerPlayer: editFormData.pricePerPlayer,
      gender: editFormData.gender,
      mode: editFormData.mode,
    });
    setEditingMatch(null);
    triggerDemoToast('Partida Actualizada', 'Los datos de la partida han sido actualizados con éxito.', 'success');
  };

  // Submit slot request by level
  const handleRequestSlotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotRequestTargetMatch) return;

    const newRequest: OpenMatchSlotRequest = {
      id: `req-${Date.now()}`,
      playerName: reqPlayerName.trim(),
      playerLevel: Number(reqPlayerLevel),
      playerPhone: reqPlayerPhone.trim(),
      position: reqPlayerPosition,
      status: 'pending',
      requestedAt: 'Ahora mismo',
      paid: false,
    };

    const existingReqs = slotRequestTargetMatch.slotRequests || [];
    updateOpenMatch(slotRequestTargetMatch.id, {
      slotRequests: [...existingReqs, newRequest],
    });

    triggerDemoToast(
      'Solicitud de Plaza Registrada',
      `Solicitud de ${reqPlayerName} (Nivel ${formatLevelEs(reqPlayerLevel)}) enviada al organizador para ${slotRequestTargetMatch.courtName}.`,
      'success'
    );

    setSlotRequestTargetMatch(null);
  };

  // Accept a slot request by level
  const handleAcceptSlotRequest = (matchId: string, reqId: string) => {
    const match = openMatches.find((m) => m.id === matchId);
    if (!match) return;

    const request = match.slotRequests?.find((r) => r.id === reqId);
    if (!request) return;

    // Check if slots available
    if (match.players.length >= 4) {
      triggerDemoToast('Partida Completa', 'No hay plazas libres para aceptar esta solicitud.', 'warning');
      return;
    }

    const matchDateStr = extractBookingDateIso(match.startTime);
    const matchStartHm = extractBookingTimeHm(match.startTime);
    if (matchDateStr && matchStartHm) {
      const playerOverlap = findScheduleOverlaps({
        date: matchDateStr,
        startHm: matchStartHm,
        durationMinutes: match.durationMinutes || 90,
        courtId: '',
        participantNames: [request.playerName],
        excludeMatchId: match.id,
        bookings,
        openMatches,
        courts,
      });
      if (playerOverlap.hasOverlap) {
        triggerDemoToast('Conflicto de horario', playerOverlap.message, 'warning');
        return;
      }
    }

    // Add player to match
    const updatedPlayers = [
      ...match.players,
      {
        id: `p-${Date.now()}`,
        name: request.playerName,
        level: request.playerLevel,
        position: request.position || 'drive',
        paid: false,
      },
    ];

    const updatedRequests = (match.slotRequests || []).map((r) =>
      r.id === reqId ? { ...r, status: 'accepted' as const } : r
    );

    updateOpenMatch(matchId, {
      players: updatedPlayers,
      slotRequests: updatedRequests,
      status: updatedPlayers.length >= 4 ? 'full' : 'open',
    });

    triggerDemoToast(
      'Solicitud Aceptada',
      `${request.playerName} ha sido incorporado a la partida. Se le ha notificado con botón "Pagar mi parte".`,
      'success'
    );
  };

  // Reject a slot request by level
  const handleRejectSlotRequest = (matchId: string, reqId: string) => {
    const match = openMatches.find((m) => m.id === matchId);
    if (!match) return;

    const updatedRequests = (match.slotRequests || []).map((r) =>
      r.id === reqId ? { ...r, status: 'rejected' as const } : r
    );

    updateOpenMatch(matchId, { slotRequests: updatedRequests });
    triggerDemoToast('Solicitud Declinada', 'La petición ha sido rechazada.', 'info');
  };

  // Pay player's share
  const handlePayPlayerShare = (matchId: string, playerName: string) => {
    const match = openMatches.find((m) => m.id === matchId);
    if (!match) return;

    const updatedPlayers = match.players.map((p) =>
      p.name === playerName ? { ...p, paid: true } : p
    );

    updateOpenMatch(matchId, { players: updatedPlayers });
    triggerDemoToast(
      'Pago Confirmado',
      `Pago de la plaza de ${playerName} (${formatEuro(match.pricePerPlayer)}) procesado con éxito en el monedero/TPV del club.`,
      'success'
    );
  };

  // Copy share match link
  const handleCopyMatchLink = (matchId: string) => {
    const url = `https://${clubHostname}/partida/${matchId}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        triggerDemoToast(t('matches.linkCopied', 'Enlace copiado al portapapeles'), url, 'success');
      });
    } else {
      triggerDemoToast(t('matches.linkCopied', 'Enlace copiado'), url, 'success');
    }
  };

  // Convocatoria a Grupo de Jugadores
  const handleOpenNotifyGroup = (match: OpenMatch) => {
    setNotifyGroupMatch(match);
    const bestMatchingGroup =
      playerGroups.find(
        (g) =>
          g.minLevel !== undefined &&
          g.maxLevel !== undefined &&
          match.minLevel >= g.minLevel - 0.25 &&
          match.maxLevel <= g.maxLevel + 0.25
      ) || playerGroups[0];

    const targetGroupId = bestMatchingGroup ? bestMatchingGroup.id : playerGroups[0]?.id || '';
    setSelectedGroupIdForNotification(targetGroupId);

    const openSlots = Math.max(1, 4 - match.players.length);
    const dateFormatted = match.startTime ? formatDateDdMmYyyy(match.startTime) : 'Hoy';
    const timeFormatted = match.startTime ? formatTime24h(match.startTime) : '19:30';

    setConvocatoriaCustomSubject(
      `🏆 Convocatoria de Pádel: ${openSlots} plaza${openSlots > 1 ? 's' : ''} libre${openSlots > 1 ? 's' : ''} en ${match.courtName}`
    );
    setConvocatoriaCustomMessage(
      `Partida abierta nivel ${formatLevelEs(match.minLevel)} - ${formatLevelEs(match.maxLevel)} el ${dateFormatted} a las ${timeFormatted} h en ${match.courtName}. Quedan ${openSlots} ${openSlots === 1 ? 'plaza disponible' : 'plazas disponibles'}. Cuota individual: ${formatEuro(match.pricePerPlayer)} (Pago con monedero o tarjeta).`
    );
    setConvocatoriaChannels(['push', 'email', 'whatsapp']);
  };

  const handleSendMatchConvocatoria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyGroupMatch) return;
    const targetGroup =
      playerGroups.find((g) => g.id === selectedGroupIdForNotification) || playerGroups[0];
    if (!targetGroup) return;

    const actionUrl = `https://${clubHostname}/partida/${notifyGroupMatch.id}`;

    sendGroupConvocatoria({
      groupId: targetGroup.id,
      groupName: targetGroup.name,
      type: 'match',
      relatedId: notifyGroupMatch.id,
      title: convocatoriaCustomSubject.trim(),
      message: convocatoriaCustomMessage.trim(),
      actionUrl,
      recipientsCount: targetGroup.memberCount,
      channels: convocatoriaChannels,
    });

    setNotifyGroupMatch(null);
  };

  const handleMatchWhatsAppShare = () => {
    if (!notifyGroupMatch) return;
    const actionUrl = `https://${clubHostname}/partida/${notifyGroupMatch.id}`;
    const text = `🎾 *CONVOCATORIA OFICIAL DE PARTIDA EN ${currentTenant.name.toUpperCase()}*\n\n📢 *${convocatoriaCustomSubject}*\n${convocatoriaCustomMessage}\n\n👉 *Reserva y paga tu plaza directamente aquí:* ${actionUrl}`;
    const encoded = encodeURIComponent(text);
    if (typeof window !== 'undefined') {
      window.open(`https://wa.me/?text=${encoded}`, '_blank');
    }
  };

  // Hub Unificado: Compartir / Notificar
  const handleOpenShareNotifyHub = (match: OpenMatch) => {
    setShareNotifyMatch(match);
    const bestMatchingGroup =
      playerGroups.find(
        (g) =>
          g.minLevel !== undefined &&
          g.maxLevel !== undefined &&
          match.minLevel >= g.minLevel - 0.25 &&
          match.maxLevel <= g.maxLevel + 0.25
      ) || playerGroups[0];

    setSelectedGroupId(bestMatchingGroup ? bestMatchingGroup.id : playerGroups[0]?.id || '');
    setShareChannel('whatsapp');
    setSegmentType('level');
    setSelectedIndividualPlayer(CLUB_PLAYERS_LIST[0]?.name || 'Carlos Méndez');

    const openSlots = Math.max(1, 4 - match.players.length);
    const dateFormatted = formatModalDateEs(match.startTime, { compact: true });
    const timeFormatted = extractTimeHmSafe(match.startTime, '19:30');

    setHubSubject(
      `🏆 Convocatoria de Pádel: ${openSlots} plaza${openSlots > 1 ? 's' : ''} libre${openSlots > 1 ? 's' : ''} en ${match.courtName}`
    );
    setHubMessage(
      `Partida abierta nivel ${formatLevelEs(match.minLevel)} - ${formatLevelEs(match.maxLevel)} el ${dateFormatted} a las ${timeFormatted} h en ${match.courtName}. Quedan ${openSlots} ${openSlots === 1 ? 'plaza disponible' : 'plazas disponibles'}. Cuota individual: ${formatEuro(match.pricePerPlayer)} (Pago con monedero o tarjeta).`
    );
  };

  const handleSendShareNotifyHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareNotifyMatch) return;
    const actionUrl = `https://${clubHostname}/partida/${shareNotifyMatch.id}`;

    let targetSummary = '';
    let recipientsCount = 1;

    if (segmentType === 'individual') {
      targetSummary = `Jugador: ${selectedIndividualPlayer}`;
      recipientsCount = 1;
    } else if (segmentType === 'group') {
      const grp = playerGroups.find((g) => g.id === selectedGroupId) || playerGroups[0];
      targetSummary = `Grupo: ${grp?.name || 'Grupo de socios'}`;
      recipientsCount = grp?.memberCount || 12;
    } else {
      targetSummary = `Nivel ${formatLevelEs(shareNotifyMatch.minLevel)} - ${formatLevelEs(shareNotifyMatch.maxLevel)} (ELO ${(shareNotifyMatch.minLevel * 350).toFixed(0)} - ${(shareNotifyMatch.maxLevel * 350).toFixed(0)})`;
      recipientsCount = 18;
    }

    if (shareChannel === 'whatsapp') {
      const text = `🎾 *CONVOCATORIA EN ${currentTenant.name.toUpperCase()}*\n\n📢 *${hubSubject}*\n${hubMessage}\n\n👉 *Reserva y paga tu plaza a 1/4:* ${actionUrl}`;
      const encoded = encodeURIComponent(text);
      if (typeof window !== 'undefined') {
        window.open(`https://wa.me/?text=${encoded}`, '_blank');
      }
      triggerDemoToast(
        'WhatsApp Enviado',
        `Convocatoria enviada vía WhatsApp a ${targetSummary} (${recipientsCount} destinatarios).`,
        'success'
      );
    } else if (shareChannel === 'email') {
      triggerDemoToast(
        'Email Corporativo Enviado',
        `Plantilla oficial del club enviada a ${targetSummary} (${recipientsCount} destinatarios).`,
        'success'
      );
    } else {
      triggerDemoToast(
        'Notificación Push Emitida',
        `Aviso instantáneo push enviado a la app de los socios de ${targetSummary}.`,
        'success'
      );
    }

    sendGroupConvocatoria({
      groupId: selectedGroupId || 'general',
      groupName: targetSummary,
      type: 'match',
      relatedId: shareNotifyMatch.id,
      title: hubSubject.trim(),
      message: hubMessage.trim(),
      actionUrl,
      recipientsCount,
      channels: [shareChannel],
    });

    setShareNotifyMatch(null);
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-7 sm:space-y-8 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {liveDetailMatch ? (
        (() => {
          const matchDetailSocioPrice =
            liveDetailMatch.memberPricePerPlayer !== undefined && liveDetailMatch.memberPricePerPlayer > 0
              ? liveDetailMatch.memberPricePerPlayer
              : Math.max(0, liveDetailMatch.pricePerPlayer - 1.5);
          const matchDetailRequests = liveDetailMatch.slotRequests || [];
          const pendingRequests = matchDetailRequests.filter((r) => r.status === 'pending');
          const liveFinished = isMatchFinished(liveDetailMatch);
          const isMatchFull = liveDetailMatch.players.length >= 4;
          const openSlotsCount = Math.max(0, 4 - liveDetailMatch.players.length);
          const matchStatusLabel =
            liveDetailMatch.status === 'canceled'
              ? 'Cancelada'
              : liveFinished
                ? 'Finalizada'
                : isMatchFull
                  ? 'Completa'
                  : 'Abierta';
          const matchStatusToneClass =
            liveDetailMatch.status === 'canceled'
              ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/30'
              : liveFinished
                ? 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                : isMatchFull
                  ? 'bg-[#B7F229] text-[#0B1A2D] border-[#B7F229]'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]';
          const matchStartHour = extractTimeHmSafe(liveDetailMatch.startTime);
          const matchedCourt = courts.find(
            (c) => c.id === liveDetailMatch.courtId || c.name === liveDetailMatch.courtName
          );
          const resolvedVenueId = liveDetailMatch.venueId || matchedCourt?.venueId || 'venue-san-mateo';
          const matchedVenue = venues.find((v) => v.id === resolvedVenueId);
          const detailVenueLabel = cleanVenueShortName(
            liveDetailMatch.venueShortName ||
              liveDetailMatch.venueName ||
              matchedVenue?.shortName ||
              matchedVenue?.name,
            resolvedVenueId
          );
          const detailGenderLabel =
            liveDetailMatch.gender === 'female'
              ? 'Femenina'
              : liveDetailMatch.gender === 'mixed'
                ? 'Mixta'
                : 'Masculina';
          const detailModeLabel = liveDetailMatch.mode === 'friendly' ? 'Amistoso' : 'Competitivo';
          const allPlayersFemale =
            liveDetailMatch.gender === 'female' ||
            (liveDetailMatch.players.length > 0 &&
              liveDetailMatch.players.every((pl) => inferSpanishGenderByName(pl.name) === 'f'));
          const playersNoun = allPlayersFemale ? 'jugadoras' : 'jugadores';

          const matchConditions: string[] = [];
          if (liveDetailMatch.visibility === 'group') {
            matchConditions.push(`Solo grupo: ${liveDetailMatch.restrictedGroupName || 'Grupo del club'}`);
          } else if (liveDetailMatch.visibility === 'private') {
            matchConditions.push('Partida privada');
          }
          if (liveDetailMatch.paymentPolicy === 'online_only') {
            matchConditions.push('Pago online obligatorio');
          } else if (liveDetailMatch.paymentPolicy === 'counter_only') {
            matchConditions.push('Pago en club');
          }
          if (liveDetailMatch.paymentMode === 'single') {
            matchConditions.push('Pago único');
          }

          return (
            <div className="max-w-3xl mx-auto space-y-6 pb-28">
              <AdminCollapsibleTitle
                variant="detalle"
                eyebrow="Partida abierta"
                title={liveDetailMatch.courtName}
                compactTitle={liveDetailMatch.courtName}
                onBack={closeMatchDetail}
                badge={
                  <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${matchStatusToneClass}`}>
                    {matchStatusLabel}
                  </span>
                }
              />

              {/* Bloque 1: Partido (sin tarjetas por dato ni contenedor envolvente) */}
              <section className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Partido
                  </h3>
                  <span className="text-[12px] font-medium text-[#64748B] dark:text-slate-400">
                    {detailGenderLabel} · {detailModeLabel}
                  </span>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3.5">
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Fecha
                    </dt>
                    <dd className="text-[14px] sm:text-[15px] font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {formatModalDateEs(liveDetailMatch.startTime)}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Hora
                    </dt>
                    <dd className="text-[14px] sm:text-[15px] tabular-nums font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {matchStartHour} h
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Pista
                    </dt>
                    <dd className="text-[14px] sm:text-[15px] font-bold text-[#0B1A2D] dark:text-white mt-0.5 break-words">
                      {liveDetailMatch.courtName}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Sede
                    </dt>
                    <dd className="text-[14px] sm:text-[15px] font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {detailVenueLabel}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Duración
                    </dt>
                    <dd className="text-[14px] sm:text-[15px] tabular-nums font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {liveDetailMatch.durationMinutes} min
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Nivel
                    </dt>
                    <dd className="text-[14px] sm:text-[15px] tabular-nums font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                      {formatLevelEs(liveDetailMatch.minLevel)} – {formatLevelEs(liveDetailMatch.maxLevel)}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Bloque 2: Precio (sin tarjetas por dato ni contenedor envolvente) */}
              <section className="pt-5 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Precio
                </h3>

                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3.5">
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Socio
                    </dt>
                    <dd className="text-[15px] tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] mt-0.5">
                      {formatEuro(matchDetailSocioPrice)}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      No socio
                    </dt>
                    <dd className="text-[15px] tabular-nums font-extrabold text-[#0B1A2D] dark:text-white mt-0.5">
                      {formatEuro(liveDetailMatch.pricePerPlayer)}
                    </dd>
                  </div>
                  {matchConditions.length > 0 && (
                    <div className="col-span-2 sm:col-span-1 min-w-0">
                      <dt className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        Condiciones
                      </dt>
                      <dd className="text-[13.5px] font-semibold text-[#0B1A2D] dark:text-slate-200 mt-0.5 leading-snug">
                        {matchConditions.join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              {/* Bloque 3: Plazas y jugadores (título y conteo fuera; 4 plazas alineadas en una tarjeta blanca) */}
              <section className="pt-5 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                    Plazas y jugadores
                  </h3>
                  <span className="text-[12.5px] font-bold text-[#64748B] dark:text-slate-300 tabular-nums shrink-0">
                    {isMatchFull
                      ? `${liveDetailMatch.players.length}/4 ${playersNoun}`
                      : `${liveDetailMatch.players.length}/4 · ${openSlotsCount} ${openSlotsCount === 1 ? 'plaza libre' : 'plazas libres'}`}
                  </span>
                </div>

                <div className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-4 sm:p-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-5">
                    {liveDetailMatch.players.map((p, idx) => (
                      <div key={p.id || idx} className="flex flex-col items-center text-center min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMatchForDetail(null);
                            navigateToPlayerProfile(p.name, 'matches');
                          }}
                          className="group flex flex-col items-center text-center min-w-0 w-full cursor-pointer"
                        >
                          <PlayerAvatar
                            name={p.name}
                            avatar={(p as { avatar?: string }).avatar}
                            customers={customers}
                            size="lg"
                            className="rounded-full"
                          />
                          <span
                            className="mt-2 text-[13.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug line-clamp-2 break-words group-hover:underline"
                            title={p.name}
                          >
                            {p.name}
                          </span>
                        </button>

                        <span className="mt-0.5 text-[12px] font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
                          Nivel {formatLevelEs(p.level)}
                        </span>

                        {!p.paid && (
                          <button
                            type="button"
                            onClick={() => handlePayPlayerShare(liveDetailMatch.id, p.name)}
                            className="mt-2 min-h-[32px] px-3 py-1 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-[11px] transition cursor-pointer inline-flex items-center gap-1"
                            title="Cobrar cuota en TPV o saldo"
                          >
                            <Wallet className="w-3 h-3" />
                            <span>Cobrar</span>
                          </button>
                        )}

                        {(liveDetailMatch.status === 'open' || liveDetailMatch.players.length < 4) && (
                          <div className="mt-1.5 inline-flex items-center justify-center gap-2.5 text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                            <button
                              type="button"
                              onClick={() => {
                                setReplacingPlayerName(p.name);
                                setSelectedMatchForAdd(liveDetailMatch);
                              }}
                              className="hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer py-1"
                            >
                              Cambiar
                            </button>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => leaveOpenMatch(liveDetailMatch.id, p.name)}
                              className="hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer py-1"
                            >
                              Quitar
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    {!isMatchFull &&
                      Array.from({ length: openSlotsCount }).map((_, emptyIdx) => (
                        <button
                          key={`slot-${emptyIdx}`}
                          type="button"
                          onClick={() => setSelectedMatchForAdd(liveDetailMatch)}
                          className="group flex flex-col items-center text-center min-w-0 w-full cursor-pointer"
                        >
                          <span className="w-11 h-11 rounded-full border-2 border-dashed border-[#0B1A2D]/30 dark:border-[#B7F229]/55 group-hover:border-[#0B1A2D] dark:group-hover:border-[#B7F229] bg-[#F5F7F8] dark:bg-[#071220] flex items-center justify-center text-[#0B1A2D] dark:text-[#B7F229] transition shrink-0">
                            <Plus className="w-5 h-5" />
                          </span>
                          <span className="mt-2 text-[13.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug">
                            Añadir
                          </span>
                          <span className="mt-0.5 text-[12px] font-medium text-[#64748B] dark:text-slate-400">
                            Plaza libre
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </section>

              {pendingRequests.length > 0 && (
                <section className="pt-5 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B1A2D] dark:text-white truncate tabular-nums">
                        Solicitudes pendientes ({pendingRequests.length})
                      </span>
                    </div>
                    {!isMatchFull && (
                      <button
                        type="button"
                        onClick={() => setSlotRequestTargetMatch(liveDetailMatch)}
                        className="text-[11px] font-bold text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer shrink-0"
                      >
                        + Nueva solicitud
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-[#8B5CF6]/20 rounded-[20px] border border-[#8B5CF6]/30 bg-[#8B5CF6]/8 dark:bg-[#8B5CF6]/15 overflow-hidden">
                    {pendingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <PlayerAvatar
                            name={req.playerName}
                            customers={customers}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMatchForDetail(null);
                                navigateToPlayerProfile(req.playerName, 'matches');
                              }}
                              className="font-bold text-[#0B1A2D] dark:text-white hover:underline text-left line-clamp-2 break-words block"
                              title={req.playerName}
                            >
                              {req.playerName}
                            </button>
                            <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums truncate">
                              Nivel {formatLevelEs(req.playerLevel)} · {req.position === 'reves' ? 'Revés' : req.position === 'both' ? 'Ambas' : 'Drive'} · {req.requestedAt}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAcceptSlotRequest(liveDetailMatch.id, req.id)}
                            className="min-h-[40px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer"
                          >
                            Aceptar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectSlotRequest(liveDetailMatch.id, req.id)}
                            className="min-h-[40px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-slate-700 dark:text-slate-300 font-bold text-xs transition cursor-pointer"
                          >
                            Rechazar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(!isMatchFull || matchDetailRequests.some((r) => r.status !== 'pending')) && (
                <section className="pt-5 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Solicitudes de nivel ({matchDetailRequests.length})
                    </span>
                    {!isMatchFull && (
                      <button
                        type="button"
                        onClick={() => setSlotRequestTargetMatch(liveDetailMatch)}
                        className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer shrink-0"
                      >
                        + Solicitar nivel
                      </button>
                    )}
                  </div>

                  {matchDetailRequests.filter((r) => r.status !== 'pending').length === 0 ? (
                    <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                      No hay solicitudes pendientes.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
                      {matchDetailRequests
                        .filter((r) => r.status !== 'pending')
                        .map((req) => (
                          <div key={req.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span className="font-semibold text-[#0B1A2D] dark:text-white line-clamp-2 break-words block" title={req.playerName}>{req.playerName}</span>
                              <span className="text-[11px] text-[#64748B] tabular-nums">
                                Nivel {formatLevelEs(req.playerLevel)} · {req.position === 'reves' ? 'Revés' : req.position === 'both' ? 'Ambas' : 'Drive'}
                              </span>
                            </div>
                            {req.status === 'accepted' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#B7F229]/22 dark:bg-[#B7F229]/20 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold">
                                <Check className="w-3 h-3 stroke-[2.5]" />
                                <span>Aceptada</span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0E2239] text-[#64748B] text-[11px] font-bold">
                                Rechazada
                              </span>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </section>
              )}

              {/* Barra inferior fija de detalle */}
              <div
                className={`fixed inset-x-0 ${
                  isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
                } bottom-0 z-40 px-4 sm:px-6 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#E5E7EB] dark:border-[#1A314D] bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md transition-[left] duration-200`}
              >
                <div className="max-w-3xl mx-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const m = liveDetailMatch;
                      const openSlotsCount = Math.max(1, 4 - m.players.length);
                      const timeStr = extractTimeHmSafe(m.startTime, '19:30');
                      const dateStr = formatModalDateEs(m.startTime, { compact: true });
                      const url = `https://${clubHostname}/partida/${m.id}`;
                      const text = `🎾 *PARTIDA EN ${currentTenant.name.toUpperCase()}*\n📍 ${m.courtName}\n🗓 ${dateStr} · ${timeStr} h\n🎯 Nivel ${formatLevelEs(m.minLevel)} – ${formatLevelEs(m.maxLevel)}\n👥 Plazas: ${m.players.length}/4 (${openSlotsCount} libre${openSlotsCount > 1 ? 's' : ''})\n💳 Socio ${formatEuro(matchDetailSocioPrice)} · No socio ${formatEuro(m.pricePerPlayer)}\n\n👉 Apúntate aquí: ${url}`;
                      if (typeof window !== 'undefined') {
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                      }
                      triggerDemoToast('WhatsApp listo', `Enlace de convocatoria preparado para ${m.courtName}.`, 'success');
                    }}
                    className="flex-1 min-w-0 min-h-[48px] h-12 px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
                  >
                    <WhatsAppMark className="w-4 h-4 shrink-0" />
                    <span className="truncate">Compartir por WhatsApp</span>
                  </button>

                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowMatchMoreActions(!showMatchMoreActions)}
                      className={`h-12 w-12 rounded-full border flex items-center justify-center transition cursor-pointer ${
                        showMatchMoreActions
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D]'
                          : 'bg-slate-50 hover:bg-slate-100 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
                      }`}
                      title="Más opciones"
                      aria-label="Más opciones"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    {showMatchMoreActions && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setShowMatchMoreActions(false)}
                        />
                        <div className="absolute right-0 bottom-full mb-2 w-60 max-w-[calc(100vw-2rem)] rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleOpenShareNotifyHub(liveDetailMatch);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Share2 className="w-4 h-4 text-[#64748B]" />
                            <span>Difundir por otros canales</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleCopyMatchLink(liveDetailMatch.id);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Copy className="w-4 h-4 text-[#64748B]" />
                            <span>Copiar enlace</span>
                          </button>
                          {liveDetailMatch.players.length < 4 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowMatchMoreActions(false);
                                handleOpenNotifyGroup(liveDetailMatch);
                              }}
                              className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                            >
                              <Megaphone className="w-4 h-4 text-[#64748B]" />
                              <span>Notificar a grupo</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              openEditMatchSheet(liveDetailMatch.id);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4 text-[#64748B]" />
                            <span>Editar partida</span>
                          </button>
                          <div className="h-px bg-[#E5E7EB] dark:bg-[#1A314D] my-1" />
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              setMatchToDelete(liveDetailMatch);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Eliminar partida</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        <>
          {/* 1. CABECERA LIMPIA Y SIMÉTRICA CON SELECTOR DE SEDE ÚNICO */}
          <AdminSectionHeader
            title="Partidas"
            allowAllVenues={true}
            rightSlot={
              <button
                type="button"
                onClick={() =>
                  openNewMatchSheet({
                    defaultVenueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
                  })
                }
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                title="Nueva partida"
                aria-label="Nueva partida"
              >
                <Plus className="w-5 h-5 stroke-2" />
              </button>
            }
          />

      <AdminKPIStrip
        mobileColumns={3}
        items={[
          {
            label: 'Partidas',
            value: dateFilteredMatches.length,
            hint: `${fullMatchesCount} ${fullMatchesCount === 1 ? 'completa' : 'completas'}`,
            icon: Calendar,
          },
          {
            label: 'Plazas libres',
            value: totalOpenSlots,
            hint: formatPlayersCountEs(
              dateFilteredMatches.flatMap((m) => m.players.map((p) => p.name)),
              activePlayersCount
            ),
            icon: UserPlus,
          },
          {
            label: 'Solicitudes',
            value: pendingRequestsTotal,
            hint: pendingRequestsTotal > 0 ? 'Por aprobar' : 'Al día',
            icon: ClipboardCheck,
            accent: true,
            onClick: matchWithPendingRequest ? () => openMatchDetail(matchWithPendingRequest) : undefined,
          },
        ]}
      />

      {/* 3. Filtros Horizontales Modernos */}
      <section className="space-y-3.5" data-purpose="filtering-section">
        {/* Fila 1: Barra de búsqueda superior con icono de filtro */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar partida, pista o nivel"
              className="w-full h-12 pl-10.5 pr-10 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-sm font-medium text-[#0B1A2D] dark:text-white placeholder-slate-400 shadow-xs focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                title="Limpiar búsqueda"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openFilterModal}
            className={`min-h-[48px] h-12 px-4 sm:px-5 bg-white dark:bg-[#0E2239] border rounded-full shadow-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 text-sm font-semibold ${
              activeFiltersCount > 0
                ? 'border-[#0B1A2D] text-[#0B1A2D] dark:border-[#B7F229] dark:text-[#B7F229]'
                : 'border-slate-200/80 dark:border-[#1A314D] text-slate-700 dark:text-slate-200 hover:text-[#0B1A2D] dark:hover:text-white hover:border-slate-300'
            }`}
            title="Más filtros"
            aria-label="Más filtros"
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filtros</span>
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] text-xs flex items-center justify-center font-bold">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Fila 2: Pestañas de estado unificadas (misma línea de píldoras que toda la app) */}
        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={statusFilter}
          trackClassName="flex items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
            className={`${ADMIN_CHIP_BASE} ${
              statusFilter === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
            }`}
          >
            <span>Todas ({dateFilteredMatches.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'open'}
            onClick={() => setStatusFilter('open')}
            className={`${ADMIN_CHIP_BASE} ${
              statusFilter === 'open' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
            }`}
          >
            <span>Buscando ({openMatchesCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'full'}
            onClick={() => setStatusFilter('full')}
            className={`${ADMIN_CHIP_BASE} ${
              statusFilter === 'full' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0" />
            <span>Completa ({fullMatchesCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'finished'}
            onClick={() => setStatusFilter('finished')}
            className={`${ADMIN_CHIP_BASE} ${
              statusFilter === 'finished' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
            }`}
          >
            <span>Finalizadas ({finishedMatchesCount})</span>
          </button>
        </AdminHorizontalScroll>

        {/* Fila 3: Filtro local de fecha */}
        <AdminHorizontalScroll
          fadeSurface="page"
          bleedOnMobile
          activeKey={dateFilter}
          trackClassName="flex items-center gap-2"
        >
          {[
            { id: 'all' as const, label: 'Todas las fechas' },
            { id: 'today' as const, label: 'Hoy' },
            { id: 'tomorrow' as const, label: 'Mañana' },
            { id: 'week' as const, label: 'Próx. 7 días' },
          ].map((opt) => {
            const active = dateFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDateFilter(opt.id)}
                className={`${ADMIN_CHIP_BASE} ${
                  active ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </AdminHorizontalScroll>

        {/* Chips de filtros activos para borrado rápido */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Filtros activos:
            </span>
            {search && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                "{search}"
                <button type="button" onClick={() => setSearch('')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {dateFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {dateFilter === 'today' ? 'Hoy' : dateFilter === 'tomorrow' ? 'Mañana' : 'Próx. 7 días'}
                <button type="button" onClick={() => setDateFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {levelFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {levelFilter === 'iniciacion' ? 'Iniciación' : levelFilter === 'intermedio' ? 'Intermedio' : 'Avanzado'}
                <button type="button" onClick={() => setLevelFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {genderFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {genderFilter === 'male' ? 'Masculina' : genderFilter === 'female' ? 'Femenina' : 'Mixta'}
                <button type="button" onClick={() => setGenderFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {visibilityFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {visibilityFilter === 'public' ? 'Pública' : 'Grupo/Privada'}
                <button type="button" onClick={() => setVisibilityFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[11px] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white underline ml-1 cursor-pointer"
            >
              Limpiar todos
            </button>
          </div>
        )}
      </section>

      {/* 4. Listado de Partidas con Tarjetas Estándar Pro */}
      {filteredMatches.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] mx-auto flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white">
            {t('matches.emptyTitle', 'No se encontraron partidas abiertas')}
          </h3>
          <p className="text-sm text-[#64748B] dark:text-slate-300 max-w-sm mx-auto">
            {t(
              'matches.emptyDesc',
              'Crea una nueva partida abierta para dinamizar la ocupación de pistas y fomentar el juego nivelado entre los socios.'
            )}
          </p>
          <button
            type="button"
            onClick={() =>
              openNewMatchSheet({
                defaultVenueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
              })
            }
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] font-extrabold text-sm transition cursor-pointer active:scale-95 shadow-md"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('matches.createFirstBtn', 'Crear Primera Partida')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredMatches.map((m) => {
            const isFull = m.players.length >= 4;
            const isFinished = isMatchFinished(m);
            const openSlots = Math.max(0, 4 - m.players.length);
            const startTimeFormatted = m.startTime.includes('T')
              ? m.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || '19:30'
              : m.startTime;
            const startDateFormatted = m.startTime.includes('T')
              ? m.startTime.split('T')[0]
              : getTodayIso();

            const pendingReqsCount = (m.slotRequests || []).filter((r) => r.status === 'pending').length;
            const socioPrice = (m.memberPricePerPlayer !== undefined && m.memberPricePerPlayer > 0)
              ? m.memberPricePerPlayer
              : Math.max(0, m.pricePerPlayer - 1.5);
            const noSocioPrice = m.pricePerPlayer;
            const organizerDisplay = m.isClubCreated && m.players.length > 0
              ? `Org: ${m.players[0].name}`
              : m.isClubCreated
              ? 'Org: Club Oficial'
              : `Org: ${m.creatorName}`;

            return (
              <article
                key={m.id}
                onClick={() => openMatchDetail(m)}
                className={`w-full min-w-0 overflow-hidden p-5 sm:p-6 rounded-[22px] bg-white dark:bg-[#0E2239] border transition-all duration-200 shadow-xs hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/50 flex flex-col justify-between cursor-pointer group space-y-4 ${
                  isFull
                    ? 'border-[#E5E7EB] dark:border-[#1A314D]'
                    : 'border-[#E5E7EB] dark:border-[#1A314D] hover:shadow-md'
                }`}
              >
                {/* 1. Fila Superior: Fecha y Hora Completa sin truncar + Badges de Plazas y Género */}
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
                    <span className="text-[#0B1A2D] dark:text-white font-bold whitespace-nowrap tabular-nums">
                      {formatSimplifiedMatchDate(m.startTime)}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[11px] font-bold text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0">
                      {m.durationMinutes || 90} min
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                    {isFinished ? (
                      <span className="inline-flex items-center gap-1 bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap shrink-0">
                        <span>Finalizada</span>
                      </span>
                    ) : isFull ? (
                      <span className="inline-flex items-center gap-1 bg-[#B7F229]/22 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#B7F229]/55 whitespace-nowrap shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5] shrink-0" />
                        <span>Completa</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap shrink-0 tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0"></span>
                        <span>{openSlots} {openSlots === 1 ? 'libre' : 'libres'}</span>
                      </span>
                    )}

                    <span className="bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-semibold px-2 py-0.5 sm:py-1 rounded-md whitespace-nowrap shrink-0">
                      {m.gender === 'female' ? 'Femenina' : m.gender === 'mixed' ? 'Mixta' : 'Masculina'}
                    </span>
                  </div>
                </div>

                {/* 2. Pista y Organizador */}
                <div className="space-y-1 min-w-0">
                  <h2
                    className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight line-clamp-2 break-words group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition"
                    title={m.courtName}
                  >
                    {m.courtName}
                  </h2>
                  <div className="flex items-center gap-2 min-w-0">
                    <p
                      className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 font-medium line-clamp-2 break-words min-w-0"
                      title={organizerDisplay}
                    >
                      {organizerDisplay}
                    </p>
                    {isMultiVenueActive && (() => {
                      const matchedCourt = courts.find((c) => c.id === m.courtId || c.name === m.courtName);
                      const vId = (m as { venueId?: string }).venueId || matchedCourt?.venueId;
                      const matchedVenue = vId ? realVenues.find((v) => v.id === vId) : undefined;
                      const vLabel = cleanVenueShortName(
                        m.venueShortName || m.venueName || matchedVenue?.shortName || matchedVenue?.name,
                        vId
                      );
                      return vLabel ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                          <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                          <span>{vLabel}</span>
                        </span>
                      ) : null;
                    })()}
                  </div>
                </div>

                {/* 3. Nivel ELO & Desglose de Precios (Socio / No socio) */}
                <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-[#F5F7F8] dark:bg-[#071220] rounded-xl text-xs sm:text-sm border border-[#E5E7EB] dark:border-[#1A314D] min-w-0">
                  <div className="font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 min-w-0">
                    <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold whitespace-nowrap">Nivel:</span>{' '}
                    <span className="text-[#0B1A2D] dark:text-white font-bold bg-white dark:bg-[#0E2239] px-2 py-0.5 rounded-md border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs text-xs sm:text-[13px] whitespace-nowrap tabular-nums">
                      {formatLevelEs(m.minLevel)} – {formatLevelEs(m.maxLevel)}
                    </span>
                  </div>

                  <div className="text-right flex flex-col items-end leading-tight space-y-0.5 shrink-0">
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Socio:</span>{' '}
                      <span className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                        {formatEuro(socioPrice)}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">No socio:</span>{' '}
                      <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                        {formatEuro(noSocioPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. Avatares de Jugadores, Leyenda D/R/A y Plazas Libres */}
                <div className="space-y-2 pt-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                      {m.players.map((p, idx) => (
                        <div
                          key={idx}
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToPlayerProfile(p.name, 'matches');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.stopPropagation();
                              navigateToPlayerProfile(p.name, 'matches');
                            }
                          }}
                          className="relative group/avatar cursor-pointer hover:scale-105 transition-transform shrink-0"
                          title={`${p.name} · Nivel ${formatLevelEs(p.level)} (${p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambas'})`}
                        >
                          <div
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${
                              idx === 0 ? 'bg-[#0B1A2D]' : 'bg-slate-700 dark:bg-slate-800'
                            } text-white font-bold text-xs flex items-center justify-center shadow-xs border border-white/20`}
                          >
                            {getInitials(p.name)}
                          </div>
                          <span className="absolute -bottom-1 -right-1 bg-slate-700 text-[9px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-slate-900">
                            {p.position === 'drive' ? 'D' : p.position === 'reves' ? 'R' : 'A'}
                          </span>
                        </div>
                      ))}

                      {/* Plazas libres con indicador sutil interactivo */}
                      {Array.from({ length: openSlots }).map((_, emptyIdx) => (
                        <button
                          key={`empty-${emptyIdx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMatchForAdd(m);
                          }}
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-400 hover:border-[#0B1A2D] hover:text-[#0B1A2D] dark:hover:border-[#B7F229] dark:hover:text-[#B7F229] transition-colors cursor-pointer bg-slate-50/70 dark:bg-slate-800/40 shrink-0"
                          title={
                            m.gender === 'female' ||
                            (m.players.length > 0 && m.players.every((pl) => inferSpanishGenderByName(pl.name) === 'f'))
                              ? 'Inscribir jugadora en esta plaza'
                              : 'Inscribir jugador en esta plaza'
                          }
                          aria-label={
                            m.gender === 'female' ||
                            (m.players.length > 0 && m.players.every((pl) => inferSpanishGenderByName(pl.name) === 'f'))
                              ? 'Inscribir jugadora en esta plaza'
                              : 'Inscribir jugador en esta plaza'
                          }
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      ))}
                    </div>

                    <span className="text-xs sm:text-sm font-bold text-[#0B1A2D] dark:text-slate-200 hover:text-slate-600 dark:hover:text-slate-400 inline-flex items-center gap-1 transition-colors group/detail whitespace-nowrap shrink-0">
                      <span>ver detalle</span>
                      <span aria-hidden="true" className="group-hover/detail:translate-x-0.5 transition-transform">
                        →
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                    <span>D Drive · R Revés · A Ambas</span>
                    {pendingReqsCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                        <Clock className="w-3 h-3 text-[#8B5CF6] shrink-0" />
                        <span>{pendingReqsCount} solicitud{pendingReqsCount > 1 ? 'es' : ''} pendiente{pendingReqsCount > 1 ? 's' : ''}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* 5. Footer de Acciones Rápidas (Fluido 100% ancho sin desbordamiento) */}
                <div className="w-full flex items-center justify-between gap-2 pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] min-w-0">
                  <div className="flex items-center gap-1.5 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 font-medium min-w-0 flex-1">
                    <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
                    <span className="truncate whitespace-nowrap">
                      {m.paymentPolicy === 'online_only'
                        ? 'Online'
                        : m.paymentPolicy === 'counter_only'
                        ? 'Mostrador'
                        : 'Online/Mostrador'}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <button
                      aria-label="Copiar enlace de partida"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyMatchLink(m.id);
                      }}
                      className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title="Copiar enlace"
                    >
                      <Copy className="w-4 h-4" />
                    </button>

                    <button
                      aria-label="Compartir o notificar"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenShareNotifyHub(m);
                      }}
                      className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title="Compartir o notificar"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    {!isFull && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMatchForAdd(m);
                        }}
                        className="inline-flex items-center justify-center min-h-[44px] h-11 px-4 bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] rounded-full text-xs sm:text-[13px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Inscribir</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* ======================================================================
          SHEET DE FILTROS AVANZADOS LIMPIO
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        title="Filtros de Partidas"
        subtitle="Personaliza los parámetros de búsqueda y visualización"
      >
        <div className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              Buscar por texto:
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={tempSearch}
                onChange={(e) => setTempSearch(e.target.value)}
                placeholder="Buscar pista, grupo o persona"
                className="w-full h-11 pl-10 pr-10 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
              />
              {tempSearch && (
                <button
                  type="button"
                  onClick={() => setTempSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              Nivel de Juego:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: 'Todos los niveles' },
                { id: 'iniciacion', label: 'Iniciación (≤3,25)' },
                { id: 'intermedio', label: 'Intermedio (3,00 - 4,25)' },
                { id: 'avanzado', label: 'Avanzado (≥4,00)' },
              ].map((lvl) => {
                const selected = tempLevelFilter === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setTempLevelFilter(lvl.id as any)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold transition text-left border flex items-center justify-between gap-1 cursor-pointer ${
                      selected
                        ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white shadow-2xs'
                        : 'bg-slate-50 dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{lvl.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              Categoría de Género:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: 'Todas las categorías' },
                { id: 'male', label: 'Masculina' },
                { id: 'female', label: 'Femenina' },
                { id: 'mixed', label: 'Mixta' },
              ].map((g) => {
                const selected = tempGenderFilter === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setTempGenderFilter(g.id as any)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold transition text-left border flex items-center justify-between gap-1 cursor-pointer ${
                      selected
                        ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white shadow-2xs'
                        : 'bg-slate-50 dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{g.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              Tipo de Partida:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'all', label: 'Todas' },
                { id: 'public', label: 'Pública' },
                { id: 'private_group', label: 'Grupos / Privadas' },
              ].map((vis) => {
                const selected = tempVisibilityFilter === vis.id;
                return (
                  <button
                    key={vis.id}
                    type="button"
                    onClick={() => setTempVisibilityFilter(vis.id as any)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-full text-[11px] font-bold transition text-center border flex items-center justify-center gap-1 cursor-pointer ${
                      selected
                        ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white shadow-2xs'
                        : 'bg-slate-50 dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{vis.label}</span>
                    {selected && <Check className="w-3 h-3 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleClearFilters}
              className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1A314D] font-bold text-xs transition cursor-pointer"
            >
              Limpiar filtros
            </button>

            <button
              type="button"
              onClick={handleApplyFilters}
              className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs shadow-sm transition cursor-pointer active:scale-95"
            >
              Aplicar filtros
            </button>
          </div>
        </div>
      </AdminTaskSheet>

      <NewMatchModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        variant="sheet"
        defaultVenueId={concreteVenueId !== 'all' ? concreteVenueId : undefined}
      />

      {/* ======================================================================
          MODAL 3: INSCRIBIR O INVITAR JUGADOR (AdminTaskSheet)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedMatchForAdd)}
        onClose={() => setSelectedMatchForAdd(null)}
        title="Inscribir o Invitar Jugador"
        subtitle={
          selectedMatchForAdd
            ? `${selectedMatchForAdd.courtName} · Nivel ${formatLevelEs(selectedMatchForAdd.minLevel)} - ${formatLevelEs(selectedMatchForAdd.maxLevel)}`
            : undefined
        }
      >
        {selectedMatchForAdd && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#071220] text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setInviteTab('registered')}
                className={`min-h-[38px] py-1.5 px-2 rounded-full transition cursor-pointer ${
                  inviteTab === 'registered'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229] shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Socio Registrado
              </button>
              <button
                type="button"
                onClick={() => setInviteTab('external')}
                className={`min-h-[38px] py-1.5 px-2 rounded-full transition cursor-pointer ${
                  inviteTab === 'external'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229] shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                WhatsApp / Email
              </button>
              <button
                type="button"
                onClick={() => setInviteTab('guest')}
                className={`min-h-[38px] py-1.5 px-2 rounded-full transition cursor-pointer ${
                  inviteTab === 'guest'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-[#B7F229] shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Invitado Libre
              </button>
            </div>

            <form onSubmit={handleAddPlayerSubmit} className="space-y-4 text-xs">
              {inviteTab === 'registered' && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Seleccionar Socio del Club
                  </label>
                  <select
                    value={selectedMemberOption}
                    onChange={(e) => {
                      setSelectedMemberOption(e.target.value);
                      const found = registeredClubMembers.find((m) => m.name === e.target.value);
                      if (found) setGuestLevel(found.level);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white font-bold focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  >
                    {registeredClubMembers.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {inviteTab === 'external' && (
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Nombre del Jugador Invitado
                    </label>
                    <input
                      type="text"
                      value={externalPlayerName}
                      onChange={(e) => setExternalPlayerName(e.target.value)}
                      placeholder="Ej. Lucas Rey"
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setExternalChannel('whatsapp')}
                      className={`min-h-[42px] px-3.5 py-2 rounded-full border text-center transition cursor-pointer font-bold flex items-center justify-center gap-1.5 ${
                        externalChannel === 'whatsapp'
                          ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white shadow-2xs'
                          : 'bg-slate-50 dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <WhatsAppMark className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                      {externalChannel === 'whatsapp' && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExternalChannel('email')}
                      className={`min-h-[42px] px-3.5 py-2 rounded-full border text-center transition cursor-pointer font-bold flex items-center justify-center gap-1.5 ${
                        externalChannel === 'email'
                          ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white shadow-2xs'
                          : 'bg-slate-50 dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>Correo Electrónico</span>
                      {externalChannel === 'email' && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                    </button>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      {externalChannel === 'whatsapp' ? 'Teléfono Móvil (WhatsApp)' : 'Correo Electrónico'}
                    </label>
                    <input
                      type={externalChannel === 'whatsapp' ? 'tel' : 'email'}
                      value={externalContact}
                      onChange={(e) => setExternalContact(e.target.value)}
                      placeholder={externalChannel === 'whatsapp' ? '+34 600 000 000' : 'jugador@email.com'}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      required
                    />
                  </div>
                </div>
              )}

              {inviteTab === 'guest' && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Nombre del Jugador
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ej. Lucas Rey Domínguez"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white font-bold focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Nivel FEP Decimal
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    min="1.0"
                    max="7.0"
                    value={guestLevel}
                    onChange={(e) => setGuestLevel(parseFloat(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Posición Preferida
                  </label>
                  <select
                    value={guestPosition}
                    onChange={(e) => setGuestPosition(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  >
                    <option value="both">Indiferente / Ambas</option>
                    <option value="drive">Drive (Derecha)</option>
                    <option value="reves">Revés (Izquierda)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {t('matches.adjustPricePerPlayer', 'Cobro específico para este jugador (€)')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder={`Por defecto (${formatEuro(selectedMatchForAdd.pricePerPlayer)})`}
                    value={customPlayerFee}
                    onChange={(e) => setCustomPlayerFee(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                  <span className="text-xs text-slate-400 font-bold shrink-0">€</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedMatchForAdd(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  {t('matches.cancelBtn', 'Cancelar')}
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs shadow-sm transition cursor-pointer active:scale-95"
                >
                  {inviteTab === 'external' ? 'Enviar Invitación' : 'Confirmar Jugador'}
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL 4: SOLICITUD DE PLAZA POR NIVEL (AdminTaskSheet)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(slotRequestTargetMatch)}
        onClose={() => setSlotRequestTargetMatch(null)}
        title={t('matches.requestSlotModalTitle', 'Solicitud de Plaza por Nivel')}
        subtitle={
          slotRequestTargetMatch
            ? `${slotRequestTargetMatch.courtName} · Rango ${formatLevelEs(slotRequestTargetMatch.minLevel)} - ${formatLevelEs(slotRequestTargetMatch.maxLevel)}`
            : undefined
        }
      >
        {slotRequestTargetMatch && (
          <div className="space-y-4">
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              Si tu nivel actual difiere del rango fijado para la partida, puedes enviar una solicitud formal. El club u organizador recibirá tu propuesta para aceptarla o rechazarla.
            </p>

            <form onSubmit={handleRequestSlotSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nombre del Jugador</label>
                <input
                  type="text"
                  required
                  value={reqPlayerName}
                  onChange={(e) => setReqPlayerName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                />
              </div>

              <div className="space-y-3.5">
                <AdminPlayerLevelSelector
                  id="match-req-player-level"
                  label="Nivel ELO actual"
                  value={reqPlayerLevel}
                  onChange={(next) => setReqPlayerLevel(next)}
                />

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Posición</label>
                  <select
                    value={reqPlayerPosition}
                    onChange={(e) => setReqPlayerPosition(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                  >
                    <option value="drive">Drive</option>
                    <option value="reves">Revés</option>
                    <option value="both">Indiferente</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Teléfono Móvil (Avisos WhatsApp)</label>
                <input
                  type="tel"
                  value={reqPlayerPhone}
                  onChange={(e) => setReqPlayerPhone(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSlotRequestTargetMatch(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold shadow-sm cursor-pointer active:scale-95"
                >
                  Enviar Solicitud
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL 5: EDICIÓN DE PARTIDA ABIERTA (AdminTaskSheet)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(editingMatch)}
        onClose={() => setEditingMatch(null)}
        title="Editar Datos de la Partida"
        subtitle="Modifica pista, horario, nivel ELO y tarifas de la convocatoria"
      >
        {editingMatch && (
          <form onSubmit={handleSaveEditMatch} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Pista Asignada
              </label>
              <select
                value={editFormData.courtId}
                onChange={(e) => setEditFormData({ ...editFormData, courtId: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
              >
                {courts.map((court) => (
                  <option key={court.id} value={court.id}>
                    {court.name} ({court.courtType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Fecha
                </label>
                <input
                  type="date"
                  required
                  value={editFormData.date}
                  onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Hora de Inicio
                </label>
                <input
                  type="time"
                  required
                  value={editFormData.time}
                  onChange={(e) => setEditFormData({ ...editFormData, time: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Duración
                </label>
                <select
                  value={editFormData.durationMinutes}
                  onChange={(e) => setEditFormData({ ...editFormData, durationMinutes: parseInt(e.target.value) })}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                >
                  <option value={60}>60 min</option>
                  <option value={90}>90 min</option>
                  <option value={120}>120 min</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nivel Mín
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="1.0"
                  max="7.0"
                  value={editFormData.minLevel}
                  onChange={(e) => setEditFormData({ ...editFormData, minLevel: parseFloat(e.target.value) })}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nivel Máx
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="1.0"
                  max="7.0"
                  value={editFormData.maxLevel}
                  onChange={(e) => setEditFormData({ ...editFormData, maxLevel: parseFloat(e.target.value) })}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Precio/Jug. (€)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={editFormData.pricePerPlayer}
                  onChange={(e) => setEditFormData({ ...editFormData, pricePerPlayer: parseFloat(e.target.value) })}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Género
                </label>
                <select
                  value={editFormData.gender}
                  onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value as any })}
                  className="w-full min-h-[44px] px-2.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                >
                  <option value="male">Masculina</option>
                  <option value="female">Femenina</option>
                  <option value="mixed">Mixta</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Modo
                </label>
                <select
                  value={editFormData.mode}
                  onChange={(e) => setEditFormData({ ...editFormData, mode: e.target.value as any })}
                  className="w-full min-h-[44px] px-2.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                >
                  <option value="competitive">Competitivo</option>
                  <option value="friendly">Amistoso</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMatch(null)}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold shadow-sm cursor-pointer active:scale-95"
              >
                Guardar Cambios
              </button>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL 6: CONFIRMACIÓN PREVIA PARA ELIMINAR PARTIDA ABIERTA
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(matchToDelete)}
        onClose={() => setMatchToDelete(null)}
        onConfirm={() => {
          if (!matchToDelete) return;
          deleteOpenMatch(matchToDelete.id);
          setMatchToDelete(null);
          closeMatchDetail();
        }}
        title="¿Eliminar Partida Abierta?"
        description={
          matchToDelete &&
          (matchToDelete.gender === 'female' ||
            areAllFemaleNames(matchToDelete.players.map((p) => p.name)))
            ? 'Esta acción no se puede deshacer. Se liberará el hueco en el cuadrante y se notificará la cancelación a las jugadoras convocadas.'
            : 'Esta acción no se puede deshacer. Se liberará el hueco en el cuadrante y se notificará la cancelación a los jugadores convocados.'
        }
        confirmLabel="Sí, Eliminar Partida"
        tone="danger"
        detailContent={
          matchToDelete ? (
            <div className="text-rose-700 dark:text-rose-300 tabular-nums">
              <strong>{matchToDelete.courtName}</strong> · {formatTime24h(matchToDelete.startTime)} ({formatDateDdMmYyyy(matchToDelete.startTime)}) · {formatPlayersCountEs(matchToDelete.players.map((p) => p.name))}
            </div>
          ) : undefined
        }
      />

      {/* ======================================================================
          MODAL 7: CONVOCATORIA INSTANTÁNEA A GRUPO DE JUGADORES (AdminTaskSheet)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(notifyGroupMatch)}
        onClose={() => setNotifyGroupMatch(null)}
        title="Notificar a Grupo de Jugadores"
        subtitle="Sustituto oficial de grupos de WhatsApp con reserva y cobro directo a 1/4."
      >
        {notifyGroupMatch && (
          <div className="space-y-4">
            {/* Ficha Resumen de la Partida */}
            <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-[#0B1A2D] dark:text-white">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{notifyGroupMatch.courtName} · {notifyGroupMatch.startTime.replace('T', ' ')}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white font-bold text-[10px] tabular-nums">
                  {4 - notifyGroupMatch.players.length} plazas libres
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/80 dark:border-[#1A314D]">
                <span>Rango requerido: <strong className="tabular-nums">{formatLevelEs(notifyGroupMatch.minLevel)} - {formatLevelEs(notifyGroupMatch.maxLevel)}</strong></span>
                <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                  {formatEuro(notifyGroupMatch.pricePerPlayer)}/
                  {notifyGroupMatch.gender === 'female' ||
                  areAllFemaleNames(notifyGroupMatch.players.map((p) => p.name))
                    ? 'jugadora'
                    : 'jugador'}
                </span>
              </div>
            </div>

            <form onSubmit={handleSendMatchConvocatoria} className="space-y-4 text-xs">
              {/* Selección de Audiencia: Separación Visual entre Grupos y Equipos */}
              <div className="space-y-3 p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D]">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 text-xs">
                    Audiencia Destinataria de la Convocatoria *
                  </label>
                  <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/22 border border-[#B7F229]/55 px-2 py-0.5 rounded">
                    Sustituto Oficial WhatsApp
                  </span>
                </div>

                {/* Tabs de Selección Visual */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-slate-100 dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D]">
                  <button
                    type="button"
                    onClick={() => {
                      setConvocatoriaAudienceCategory('groups');
                      setSelectedGroupIdForNotification(playerGroups[0]?.id || 'g-1');
                    }}
                    className={`min-h-[38px] py-1.5 px-3 rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      convocatoriaAudienceCategory === 'groups'
                        ? 'bg-[#0B1A2D] dark:bg-[#132A45] text-white dark:text-[#B7F229] shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Users className="w-4 h-4 shrink-0" />
                    <span className="truncate">Grupos ({playerGroups.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConvocatoriaAudienceCategory('teams');
                      setSelectedGroupIdForNotification('team-masc-1');
                    }}
                    className={`min-h-[38px] py-1.5 px-3 rounded-full text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      convocatoriaAudienceCategory === 'teams'
                        ? 'bg-[#0B1A2D] dark:bg-[#132A45] text-white dark:text-[#B7F229] shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span className="truncate">Equipos (4)</span>
                  </button>
                </div>

                {convocatoriaAudienceCategory === 'groups' ? (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-[#0B1A2D] dark:text-slate-300">
                      Grupos Sociales y de Nivel del Club:
                    </label>
                    <select
                      value={selectedGroupIdForNotification}
                      onChange={(e) => setSelectedGroupIdForNotification(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] font-bold"
                    >
                      {playerGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.memberCount} socios · {g.category.toUpperCase()})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-[#0B1A2D] dark:text-slate-300">
                      Equipos Federados e Interclubs:
                    </label>
                    <select
                      value={selectedGroupIdForNotification}
                      onChange={(e) => setSelectedGroupIdForNotification(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] font-bold"
                    >
                      <option value="team-masc-1">Equipo A Masculino (1ª Categoría Federada · 12 jug.)</option>
                      <option value="team-fem-2">Equipo B Femenino (2ª Categoría Federada · 10 jug.)</option>
                      <option value="team-vet-45">Equipo Veteranos +45 (Liga Autonómica Social · 14 jug.)</option>
                      <option value="team-promesas">Equipo Menores / Júnior Promesas (8 jug.)</option>
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0" />
                  <span>
                    Convocatoria oficial con enlace directo para que{' '}
                    {notifyGroupMatch.gender === 'female' ||
                    areAllFemaleNames(notifyGroupMatch.players.map((p) => p.name)) ||
                    (convocatoriaAudienceCategory === 'teams' &&
                      selectedGroupIdForNotification === 'team-fem-2')
                      ? 'las jugadoras'
                      : 'los jugadores'}{' '}
                    acepten plaza y paguen su 1/4 parte.
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Asunto de la Notificación *
                </label>
                <input
                  type="text"
                  required
                  value={convocatoriaCustomSubject}
                  onChange={(e) => setConvocatoriaCustomSubject(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {notifyGroupMatch.gender === 'female' ||
                  areAllFemaleNames(notifyGroupMatch.players.map((p) => p.name)) ||
                  (convocatoriaAudienceCategory === 'teams' &&
                    selectedGroupIdForNotification === 'team-fem-2')
                    ? 'Mensaje para las Jugadoras *'
                    : 'Mensaje para los Jugadores *'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={convocatoriaCustomMessage}
                  onChange={(e) => setConvocatoriaCustomMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Enlace Directo de Reserva / Pago de Plaza
                </label>
                <input
                  type="text"
                  readOnly
                  value={`https://${clubHostname}/partida/${notifyGroupMatch.id}`}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-100 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-[#B7F229] select-all tabular-nums"
                />
              </div>

              {/* Canales Simultáneos */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Canales de Envío Simultáneos
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <label className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2 cursor-pointer">
                    <AdminCheckbox
                      checked={convocatoriaChannels.includes('push')}
                      onChange={(e) => {
                        if (e.target.checked) setConvocatoriaChannels([...convocatoriaChannels, 'push']);
                        else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'push'));
                      }}
                      size="sm"
                    />
                    <span className="text-[11px] font-bold">App Push</span>
                  </label>

                  <label className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2 cursor-pointer">
                    <AdminCheckbox
                      checked={convocatoriaChannels.includes('email')}
                      onChange={(e) => {
                        if (e.target.checked) setConvocatoriaChannels([...convocatoriaChannels, 'email']);
                        else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'email'));
                      }}
                      size="sm"
                    />
                    <span className="text-[11px] font-bold">Email Club</span>
                  </label>

                  <label className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2 cursor-pointer">
                    <AdminCheckbox
                      checked={convocatoriaChannels.includes('whatsapp')}
                      onChange={(e) => {
                        if (e.target.checked) setConvocatoriaChannels([...convocatoriaChannels, 'whatsapp']);
                        else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'whatsapp'));
                      }}
                      size="sm"
                    />
                    <span className="text-[11px] font-bold">WhatsApp</span>
                  </label>
                </div>
              </div>

              {/* Botón WhatsApp opcional */}
              <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#0B1A2D] dark:text-slate-200">
                  <WhatsAppMark className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-bold">
                    ¿Quieres compartirlo también en WhatsApp Web?
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleMatchWhatsAppShare}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white font-bold text-[11px] transition shrink-0 cursor-pointer"
                >
                  Abrir WhatsApp
                </button>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setNotifyGroupMatch(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>Lanzar Convocatoria a Grupo</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL 8: COMPARTIR Y NOTIFICAR PARTIDA (AdminTaskSheet)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(shareNotifyMatch)}
        onClose={() => setShareNotifyMatch(null)}
        title="Compartir / Notificar"
        subtitle={
          shareNotifyMatch
            ? `${shareNotifyMatch.courtName} · Play! #${shareNotifyMatch.id.slice(-6).toUpperCase()}`
            : undefined
        }
      >
        {shareNotifyMatch && (
          <div className="space-y-4 text-xs">
            {/* Resumen de la Partida + Jugadores Inscritos */}
            <div className="p-3.5 rounded-[20px] bg-slate-50/80 dark:bg-[#0E2239]/50 border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="flex items-center gap-1.5 font-bold text-[#0B1A2D] dark:text-white">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{formatModalDateEs(shareNotifyMatch.startTime, { compact: true })}</span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="tabular-nums">
                      {formatMatchTimeWithDuration(shareNotifyMatch.startTime, shareNotifyMatch.durationMinutes)}
                    </span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                    {Math.max(0, 4 - shareNotifyMatch.players.length)} plazas libres
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <span className="tabular-nums">
                    Nivel <strong className="text-[#0B1A2D] dark:text-white">{formatLevelEs(shareNotifyMatch.minLevel)} - {formatLevelEs(shareNotifyMatch.maxLevel)}</strong>
                  </span>
                  <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                    {formatEuro(shareNotifyMatch.pricePerPlayer)}/
                    {shareNotifyMatch.gender === 'female' ||
                    areAllFemaleNames(shareNotifyMatch.players.map((p) => p.name))
                      ? 'jugadora'
                      : 'jugador'}
                  </span>
                </div>

                {shareNotifyMatch.players.length > 0 && (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-[#1A314D]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="flex items-center -space-x-1.5 shrink-0">
                        {shareNotifyMatch.players.map((p, idx) => (
                          <PlayerAvatar
                            key={idx}
                            name={p.name}
                            avatar={(p as { avatar?: string }).avatar}
                            customers={customers}
                            size="xs"
                            className="ring-2 ring-white dark:ring-[#071220]"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate ml-1">
                        {shareNotifyMatch.players.map((p) => p.name.split(' ')[0]).join(', ')}
                      </span>
                    </div>
                    <span className="text-[10px] tabular-nums text-slate-400 shrink-0">
                      {shareNotifyMatch.players.length}/4 inscritos
                    </span>
                  </div>
                )}
              </div>

              {/* Enlace Directo Copiable */}
              <div className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#0E2239]/40 border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate select-all px-1">
                  https://{clubHostname}/partida/{shareNotifyMatch.id}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyMatchLink(shareNotifyMatch.id)}
                  className="min-h-[36px] h-9 px-3.5 rounded-full bg-white dark:bg-[#071220] hover:bg-slate-100 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D] text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Copy className="w-3 h-3 text-slate-500" />
                  <span>Copiar</span>
                </button>
              </div>

              <form id="share-notify-form" onSubmit={handleSendShareNotifyHub} className="space-y-4 text-xs">
                {/* 1. Canal de Difusión */}
                <div>
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    1. Canal de Difusión
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setShareChannel('whatsapp')}
                      className={`p-3 rounded-[20px] border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        shareChannel === 'whatsapp'
                          ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white'
                          : 'bg-white dark:bg-[#0E2239]/30 border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#0E2239]/60'
                      }`}
                    >
                      <WhatsAppMark className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShareChannel('email')}
                      className={`p-3 rounded-[20px] border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        shareChannel === 'email'
                          ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white'
                          : 'bg-white dark:bg-[#0E2239]/30 border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#0E2239]/60'
                      }`}
                    >
                      <Mail className="w-4 h-4" />
                      <span>Email</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShareChannel('push')}
                      className={`p-3 rounded-[20px] border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        shareChannel === 'push'
                          ? 'bg-[#0B1A2D] dark:bg-[#132A45] border-[#0B1A2D] dark:border-[#B7F229] text-white'
                          : 'bg-white dark:bg-[#0E2239]/30 border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#0E2239]/60'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Push App</span>
                    </button>
                  </div>
                </div>

                {/* 2. Segmentación de Destinatarios */}
                <div>
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    2. Segmentar Destinatarios
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-full bg-slate-100 dark:bg-[#0E2239] border border-slate-200/60 dark:border-[#1A314D] mb-2.5">
                    <button
                      type="button"
                      onClick={() => setSegmentType('level')}
                      className={`min-h-[36px] py-1.5 px-2 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        segmentType === 'level'
                          ? 'bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Nivel ELO
                    </button>
                    <button
                      type="button"
                      onClick={() => setSegmentType('group')}
                      className={`min-h-[36px] py-1.5 px-2 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        segmentType === 'group'
                          ? 'bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Grupos
                    </button>
                    <button
                      type="button"
                      onClick={() => setSegmentType('teams')}
                      className={`min-h-[36px] py-1.5 px-2 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        segmentType === 'teams'
                          ? 'bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Equipos
                    </button>
                    <button
                      type="button"
                      onClick={() => setSegmentType('individual')}
                      className={`min-h-[36px] py-1.5 px-2 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        segmentType === 'individual'
                          ? 'bg-white dark:bg-[#071220] text-[#0B1A2D] dark:text-[#B7F229] shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Individual
                    </button>
                  </div>

                  {segmentType === 'level' && (
                    <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#0E2239]/40 border border-slate-200/80 dark:border-[#1A314D] space-y-1">
                      <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center justify-between">
                        <span>Rango ELO seleccionado</span>
                        <span className="tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                          {formatLevelEs(shareNotifyMatch.minLevel)} - {formatLevelEs(shareNotifyMatch.maxLevel)}
                        </span>
                      </span>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Envío automático a los <strong className="tabular-nums">18 socios</strong> cuyo nivel coincide con esta partida.
                      </p>
                    </div>
                  )}

                  {segmentType === 'group' && (
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Grupo o Comunidad del Club
                      </label>
                      <select
                        value={selectedGroupId}
                        onChange={(e) => setSelectedGroupId(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/50 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      >
                        {playerGroups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name} ({g.memberCount} socios · {g.category.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {segmentType === 'teams' && (
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Equipo Federado Oficial
                      </label>
                      <select
                        value={selectedTeamName}
                        onChange={(e) => setSelectedTeamName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/50 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      >
                        <option value="Equipo A Masculino (Federado 1ª)">Equipo A Masculino (Federado 1ª Gallega · 12 jug.)</option>
                        <option value="Equipo B Femenino (Federado 2ª)">Equipo B Femenino (Federado 2ª Gallega · 10 jug.)</option>
                        <option value="Veteranos +45 (Liga Autonómica)">Veteranos +45 (Liga Autonómica · 14 jug.)</option>
                        <option value="Equipo Menores / Júnior">Equipo Menores / Promesas (Júnior · 8 jug.)</option>
                      </select>
                    </div>
                  )}

                  {segmentType === 'individual' && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Socio / Jugador Individual
                      </label>
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar
                          name={selectedIndividualPlayer}
                          customers={customers}
                          size="md"
                        />
                        <select
                          value={selectedIndividualPlayer}
                          onChange={(e) => setSelectedIndividualPlayer(e.target.value)}
                          className="flex-1 min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/50 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                        >
                          {CLUB_PLAYERS_LIST.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name} (Nivel {formatLevelEs(p.level)} · {p.phone})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Mensaje Personalizable */}
                <div>
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Asunto del aviso
                  </label>
                  <input
                    type="text"
                    required
                    value={hubSubject}
                    onChange={(e) => setHubSubject(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/40 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1">
                    Texto del Mensaje
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={hubMessage}
                    onChange={(e) => setHubMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/40 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] leading-relaxed resize-none"
                  />
                </div>
              </form>

              <div className="pt-2 flex items-center gap-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                <button
                  type="submit"
                  form="share-notify-form"
                  className="flex-1 min-h-[48px] h-12 px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm transition shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <Send className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                  <span className="truncate">
                    Enviar por {shareChannel === 'whatsapp' ? 'WhatsApp' : shareChannel === 'email' ? 'Email' : 'Push'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShareNotifyMatch(null)}
                  className="min-h-[48px] h-12 px-5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer transition shrink-0"
                >
                  Cancelar
                </button>
              </div>
          </div>
        )}
      </AdminTaskSheet>
    </div>
  );
};

export default AdminMatches;
