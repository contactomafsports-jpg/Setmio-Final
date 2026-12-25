import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
  MoreHorizontal,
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
import { getTodayIso } from '../../lib/format';
import { buildClubAdminPath, cleanVenueShortName, localizeCourtName } from '../../lib/bookingStatus';
import {
  areAllFemaleNames,
  extractBookingDateIso,
  extractBookingTimeHm,
  findScheduleOverlaps,
  formatAdminPlayersCount,
  inferSpanishGenderByName,
} from '../../lib/demoMetrics';
import {
  adminT,
  formatAdminCurrency,
  formatAdminDate,
  formatAdminDateShort,
  formatAdminLevel,
  formatAdminMonthShort,
  formatAdminNumber,
  formatAdminTime,
  formatAdminWeekdayShort,
} from '../../lib/adminI18n';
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
    currentUser,
    isMultiVenue,
    venues,
    getAccessibleVenues,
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
    adminLanguage,
  } = useApp();

  const mt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const { isSidebarCollapsed } = useAdminShell();

  const clubHostname =
    currentTenant.domains?.find((d) => d.isPrimary)?.hostname ||
    currentTenant.domains?.[0]?.hostname ||
    `${currentTenant.slug || 'club'}.es`;

  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';
  const realVenues = (getAccessibleVenues() || venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = !isReception && Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isReception &&
    (!isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all');
  const concreteVenueId = isReception
    ? (selectedVenueId && selectedVenueId !== 'all' ? selectedVenueId : (realVenues[0]?.id || 'venue-san-mateo'))
    : (!isAllVenues ? selectedVenueId : 'all');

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
  const matchMoreMenuRef = useRef<HTMLDivElement>(null);
  const matchMoreBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showMatchMoreActions) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setShowMatchMoreActions(false);
        matchMoreBtnRef.current?.focus({ preventScroll: true });
      }
    };
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (target.closest?.('[data-match-more-backdrop]')) return;
      if (matchMoreMenuRef.current && !matchMoreMenuRef.current.contains(target)) {
        setShowMatchMoreActions(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('click', handleOutsideClick, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('click', handleOutsideClick, true);
    };
  }, [showMatchMoreActions]);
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
  const [restrictedGroupName, setRestrictedGroupName] = useState(() =>
    adminT(adminLanguage, 'matches.defaults.restrictedGroup')
  );
  const [audienceCategory, setAudienceCategory] = useState<'groups' | 'teams'>('groups');
  const [convocatoriaAudienceCategory, setConvocatoriaAudienceCategory] = useState<'groups' | 'teams'>('teams');
  const [gender, setGender] = useState<'male' | 'female' | 'mixed'>('male');
  const [paymentMode, setPaymentMode] = useState<'split' | 'single'>('split');
  const [paymentPolicy, setPaymentPolicy] = useState<'online_only' | 'counter_only' | 'both'>('both');

  // Helper minimalista para formateo de hora y duración: "10:00 - 11:30 (1h 30m)"
  const formatMatchTimeWithDuration = (startTimeStr: string, durationMinutes: number = 90) =>
    formatMatchTimeWithDurationSafe(startTimeStr, durationMinutes);

  // Helper simplificado para fechas legibles según idioma activo (sin "Invalid Date")
  const formatSimplifiedMatchDate = (startTimeStr: string) => {
    const { hasExplicitDate, dateObj } = parseSafeDateParts(startTimeStr);
    const timePart = formatAdminTime(adminLanguage, extractTimeHmSafe(startTimeStr, '19:30'));
    const weekday = formatAdminWeekdayShort(adminLanguage, dateObj);
    const capWeekday = (weekday.charAt(0).toUpperCase() + weekday.slice(1)).replace('.', '');
    const cleanMonth = formatAdminMonthShort(adminLanguage, dateObj).toLowerCase().replace('.', '');
    const dayNum = dateObj.getDate();
    if (!hasExplicitDate) {
      return `${mt('matches.today')} · ${capWeekday}, ${dayNum} ${cleanMonth} · ${timePart}`;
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
  const [externalPlayerName, setExternalPlayerName] = useState(() =>
    adminT(adminLanguage, 'matches.defaults.externalPlayer')
  );
  React.useEffect(() => {
    setRestrictedGroupName((prev) => {
      const defaults = ['es', 'es-AR', 'gl', 'en', 'it', 'pt', 'sv'].map((l) =>
        adminT(l, 'matches.defaults.restrictedGroup')
      );
      return defaults.includes(prev)
        ? adminT(adminLanguage, 'matches.defaults.restrictedGroup')
        : prev;
    });
    setExternalPlayerName((prev) => {
      const defaults = ['es', 'es-AR', 'gl', 'en', 'it', 'pt', 'sv'].map((l) =>
        adminT(l, 'matches.defaults.externalPlayer')
      );
      return defaults.includes(prev)
        ? adminT(adminLanguage, 'matches.defaults.externalPlayer')
        : prev;
    });
  }, [adminLanguage]);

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

  const registeredClubMembers: ClubPlayerOption[] = useMemo(() => {
    const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
    const scopedCustomers = isReception
      ? customers.filter((c) => (c.venueId || defaultVenueId) === concreteVenueId)
      : customers;
    return scopedCustomers.slice(0, 16).map((c) => {
      const isFemale = inferSpanishGenderByName(c.name) === 'f';
      const num = (c.memberNum || '').replace(/^#/, '') || mt('matches.addModal.clubTag');
      const roleTag = c.isMember
        ? mt(isFemale ? 'matches.addModal.memberTagFemale' : 'matches.addModal.memberTagMale', { num })
        : mt(isFemale ? 'matches.addModal.guestTagFemale' : 'matches.addModal.guestTagMale');
      return {
        name: c.name,
        level: Number(c.level || 3.5),
        memberNum: c.isMember ? `#${(c.memberNum || '').replace(/^#/, '')}` : 'Inv',
        isMember: Boolean(c.isMember),
        label: mt('matches.addModal.memberOptionLabel', {
          name: c.name,
          role: roleTag,
          level: formatAdminLevel(adminLanguage, Number(c.level || 3.5)),
        }),
      };
    });
  }, [customers, adminLanguage, isReception, concreteVenueId, realVenues]);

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
          name: titularCust?.name || mt('matches.titularPlayerFallback'),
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
      lang: adminLanguage,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast(mt('matches.conflictTitle'), overlapCheck.message, 'warning');
      return;
    }

    invitedSlotIds.forEach((slotInfo) => {
      const cust = customers.find((c) => c.id === slotInfo.id);
      if (cust) {
        const slotPrice = cust.isMember ? memberPricePerPlayer : pricePerPlayer;
        sendNotification({
          title: mt('matches.notif.title'),
          message: mt('matches.notif.body', {
            organizer: finalCreatorName,
            date: formatAdminDate(adminLanguage, matchDate),
            time: formatAdminTime(adminLanguage, matchTime),
            duration: matchDuration,
            court: localizeCourtName(court.name, adminLanguage),
            price: formatAdminCurrency(adminLanguage, slotPrice),
          }),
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
      mt('matches.toast.createdTitle'),
      notifiedPlayerNames.length > 0
        ? mt('matches.toast.createdNotified', {
            court: localizeCourtName(court.name, adminLanguage),
            duration: matchDuration,
            names: notifiedPlayerNames.join(', '),
          })
        : isClubCreator && adminCreationMode === 'empty'
          ? mt('matches.toast.createdOpen', { court: localizeCourtName(court.name, adminLanguage), duration: matchDuration })
          : mt('matches.toast.createdGeneric', {
              court: localizeCourtName(court.name, adminLanguage),
              duration: matchDuration,
              gender: mt(`matches.gender.${gender}`),
            }),
      'success'
    );
  };

  const handleCreateAndNotifyGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const court = courts.find((c) => c.id === selectedCourtId) || courts[0];
    const startISO = `${matchDate}T${matchTime}:00`;
    const finalCreatorName = isClubCreator
      ? `${currentTenant.name} ${mt('matches.officialClubFullSuffix')}`
      : creatorName.trim() || mt('matches.organizerFallback');

    const initialPlayers: OpenMatch['players'] = [];

    if (isClubCreator) {
      if (adminCreationMode === 'assign_titular') {
        const titularCust = customers.find((c) => c.id === titularCustomerId) || customers[0];
        const titularPrice = titularCust?.isMember ? memberPricePerPlayer : pricePerPlayer;
        initialPlayers.push({
          id: `p-${Date.now()}-titular`,
          name: titularCust?.name || mt('matches.titularPlayerFallback'),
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
      lang: adminLanguage,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast(mt('matches.conflictTitle'), overlapCheck.message, 'warning');
      return;
    }

    invitedSlotIds.forEach((slotInfo) => {
      const cust = customers.find((c) => c.id === slotInfo.id);
      if (cust) {
        const slotPrice = cust.isMember ? memberPricePerPlayer : pricePerPlayer;
        sendNotification({
          title: mt('matches.notif.title'),
          message: mt('matches.notif.body', {
            organizer: finalCreatorName,
            date: formatAdminDate(adminLanguage, matchDate),
            time: formatAdminTime(adminLanguage, matchTime),
            duration: matchDuration,
            court: localizeCourtName(court.name, adminLanguage),
            price: formatAdminCurrency(adminLanguage, slotPrice),
          }),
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
      mt('matches.toast.createdTitle'),
      notifiedPlayerNames.length > 0
        ? mt('matches.toast.createdNotifiedShort', {
            court: localizeCourtName(court.name, adminLanguage),
            duration: matchDuration,
            names: notifiedPlayerNames.join(', '),
          })
        : mt('matches.toast.createdConfigureGroup', {
            court: localizeCourtName(court.name, adminLanguage),
            duration: matchDuration,
          }),
      'success'
    );
    handleOpenNotifyGroup(newMatchData);
  };

  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatchForAdd) return;

    let finalName = '';
    let finalLevel = guestLevel;
    const customFee =
      !isReception && customPlayerFee ? parseFloat(customPlayerFee) : selectedMatchForAdd.pricePerPlayer;

    if (inviteTab === 'registered') {
      const found = registeredClubMembers.find((m) => m.name === selectedMemberOption);
      finalName = found ? found.name : selectedMemberOption;
      if (found) finalLevel = found.level;
    } else if (inviteTab === 'external') {
      finalName = externalPlayerName.trim() || mt('matches.defaults.externalGuest');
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
        lang: adminLanguage,
      });
      if (playerOverlap.hasOverlap) {
        triggerDemoToast(mt('matches.conflictTitle'), playerOverlap.message, 'warning');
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
        mt('matches.toast.inviteSentTitle'),
        mt('matches.toast.inviteSentDesc', {
          channel: externalChannel === 'whatsapp' ? 'WhatsApp' : mt('matches.hub.chEmail'),
          name: finalName,
          contact: externalContact,
          url: shareUrl,
        }),
        'success'
      );
    } else {
      triggerDemoToast(
        mt('matches.toast.playerAddedTitle'),
        mt('matches.toast.playerAddedDesc', {
          name: finalName,
          court: localizeCourtName(selectedMatchForAdd.courtName, adminLanguage),
          price: formatAdminCurrency(adminLanguage, customFee),
        }),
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
      lang: adminLanguage,
    });
    if (overlapCheck.hasOverlap) {
      triggerDemoToast(mt('matches.conflictTitle'), overlapCheck.message, 'warning');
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
      pricePerPlayer: isReception ? editingMatch.pricePerPlayer : editFormData.pricePerPlayer,
      gender: editFormData.gender,
      mode: editFormData.mode,
    });
    setEditingMatch(null);
    triggerDemoToast(mt('matches.toast.updatedTitle'), mt('matches.toast.updatedDesc'), 'success');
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
      requestedAt: mt('matches.reqModal.justNow'),
      paid: false,
    };

    const existingReqs = slotRequestTargetMatch.slotRequests || [];
    updateOpenMatch(slotRequestTargetMatch.id, {
      slotRequests: [...existingReqs, newRequest],
    });

    triggerDemoToast(
      mt('matches.toast.reqCreatedTitle'),
      mt('matches.toast.reqCreatedDesc', {
        name: reqPlayerName,
        level: formatAdminLevel(adminLanguage, reqPlayerLevel),
        court: localizeCourtName(slotRequestTargetMatch.courtName, adminLanguage),
      }),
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
      triggerDemoToast(mt('matches.toast.fullTitle'), mt('matches.toast.fullDesc'), 'warning');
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
        lang: adminLanguage,
      });
      if (playerOverlap.hasOverlap) {
        triggerDemoToast(mt('matches.conflictTitle'), playerOverlap.message, 'warning');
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
      mt('matches.toast.reqAcceptedTitle'),
      mt('matches.toast.reqAcceptedDesc', { name: request.playerName }),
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
    triggerDemoToast(mt('matches.toast.reqRejectedTitle'), mt('matches.toast.reqRejectedDesc'), 'info');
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
      mt('matches.toast.paidTitle'),
      mt('matches.toast.paidDesc', {
        name: playerName,
        price: formatAdminCurrency(adminLanguage, match.pricePerPlayer),
      }),
      'success'
    );
  };

  // Copy share match link
  const handleCopyMatchLink = (matchId: string) => {
    const url = `https://${clubHostname}/partida/${matchId}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        triggerDemoToast(mt('matches.toast.linkCopied'), url, 'success');
      });
    } else {
      triggerDemoToast(mt('matches.toast.linkCopiedShort'), url, 'success');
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
    const dateFormatted = match.startTime ? formatAdminDate(adminLanguage, match.startTime) : mt('matches.today');
    const timeFormatted = match.startTime ? formatAdminTime(adminLanguage, match.startTime) : formatAdminTime(adminLanguage, '19:30');

    setConvocatoriaCustomSubject(
      mt(openSlots === 1 ? 'matches.share.subjectOne' : 'matches.share.subjectMany', {
        count: openSlots,
        court: localizeCourtName(match.courtName, adminLanguage),
      })
    );
    setConvocatoriaCustomMessage(
      mt(openSlots === 1 ? 'matches.share.bodyOne' : 'matches.share.bodyMany', {
        min: formatAdminLevel(adminLanguage, match.minLevel),
        max: formatAdminLevel(adminLanguage, match.maxLevel),
        date: dateFormatted,
        time: timeFormatted,
        court: localizeCourtName(match.courtName, adminLanguage),
        count: openSlots,
        price: formatAdminCurrency(adminLanguage, match.pricePerPlayer),
      })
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
    const text = mt('matches.share.waFullText', {
      club: currentTenant.name.toUpperCase(),
      subject: convocatoriaCustomSubject,
      body: convocatoriaCustomMessage,
      url: actionUrl,
    });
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
    const dateFormatted = formatModalDateEs(match.startTime, { compact: true, language: adminLanguage });
    const timeFormatted = formatAdminTime(adminLanguage, extractTimeHmSafe(match.startTime, '19:30'));

    setHubSubject(
      mt(openSlots === 1 ? 'matches.share.subjectOne' : 'matches.share.subjectMany', {
        count: openSlots,
        court: localizeCourtName(match.courtName, adminLanguage),
      })
    );
    setHubMessage(
      mt(openSlots === 1 ? 'matches.share.bodyOne' : 'matches.share.bodyMany', {
        min: formatAdminLevel(adminLanguage, match.minLevel),
        max: formatAdminLevel(adminLanguage, match.maxLevel),
        date: dateFormatted,
        time: timeFormatted,
        court: localizeCourtName(match.courtName, adminLanguage),
        count: openSlots,
        price: formatAdminCurrency(adminLanguage, match.pricePerPlayer),
      })
    );
  };

  const handleSendShareNotifyHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareNotifyMatch) return;
    const actionUrl = `https://${clubHostname}/partida/${shareNotifyMatch.id}`;

    let targetSummary = '';
    let recipientsCount = 1;

    if (segmentType === 'individual') {
      targetSummary = mt('matches.hub.targetPlayer', { name: selectedIndividualPlayer });
      recipientsCount = 1;
    } else if (segmentType === 'group') {
      const grp = playerGroups.find((g) => g.id === selectedGroupId) || playerGroups[0];
      targetSummary = mt('matches.hub.targetGroup', { name: grp?.name || mt('matches.hub.targetGroupFallback') });
      recipientsCount = grp?.memberCount || 12;
    } else {
      targetSummary = mt('matches.hub.targetLevel', {
        min: formatAdminLevel(adminLanguage, shareNotifyMatch.minLevel),
        max: formatAdminLevel(adminLanguage, shareNotifyMatch.maxLevel),
        eloMin: formatAdminNumber(adminLanguage, Math.round(shareNotifyMatch.minLevel * 350)),
        eloMax: formatAdminNumber(adminLanguage, Math.round(shareNotifyMatch.maxLevel * 350)),
      });
      recipientsCount = 18;
    }

    if (shareChannel === 'whatsapp') {
      const text = mt('matches.share.waHubText', {
        club: currentTenant.name.toUpperCase(),
        subject: hubSubject,
        body: hubMessage,
        url: actionUrl,
      });
      const encoded = encodeURIComponent(text);
      if (typeof window !== 'undefined') {
        window.open(`https://wa.me/?text=${encoded}`, '_blank');
      }
      triggerDemoToast(
        mt('matches.hub.toastWaTitle'),
        mt('matches.hub.toastWaDesc', { target: targetSummary, count: recipientsCount }),
        'success'
      );
    } else if (shareChannel === 'email') {
      triggerDemoToast(
        mt('matches.hub.toastEmailTitle'),
        mt('matches.hub.toastEmailDesc', { target: targetSummary, count: recipientsCount }),
        'success'
      );
    } else {
      triggerDemoToast(
        mt('matches.hub.toastPushTitle'),
        mt('matches.hub.toastPushDesc', { target: targetSummary }),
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
    <div
      className={`max-w-7xl mx-auto font-sans text-[#0B1A2D] dark:text-slate-100 antialiased ${
        liveDetailMatch ? 'pb-0 space-y-0' : 'pb-24 sm:pb-16 space-y-7 sm:space-y-8'
      }`}
    >
      {liveDetailMatch ? (
        (() => {
          const matchDetailSocioPrice =
            liveDetailMatch.memberPricePerPlayer !== undefined && liveDetailMatch.memberPricePerPlayer > 0
              ? liveDetailMatch.memberPricePerPlayer
              : Math.max(0, liveDetailMatch.pricePerPlayer - 1.5);
          const matchDetailRequests = liveDetailMatch.slotRequests || [];
          const pendingRequests = matchDetailRequests.filter((r) => r.status === 'pending');
          const resolvedRequests = matchDetailRequests.filter((r) => r.status !== 'pending');
          const liveFinished = isMatchFinished(liveDetailMatch);
          const isMatchFull = liveDetailMatch.players.length >= 4;
          const openSlotsCount = Math.max(0, 4 - liveDetailMatch.players.length);
          const matchStatusLabel =
            liveDetailMatch.status === 'canceled'
              ? mt('matches.status.canceled')
              : liveFinished
                ? mt('matches.status.finished')
                : isMatchFull
                  ? mt('matches.status.full')
                  : mt('matches.status.open');
          const matchStatusToneClass =
            liveDetailMatch.status === 'canceled'
              ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/30'
              : liveFinished
                ? 'bg-[#F5F7F8] dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                : isMatchFull
                  ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55'
                  : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-slate-200/90 dark:border-[#1A314D]';
          const startHmRaw = extractTimeHmSafe(liveDetailMatch.startTime);
          const matchStartHour = formatAdminTime(adminLanguage, startHmRaw);
          const [startH, startM] = startHmRaw.split(':').map(Number);
          const endTotalMins =
            (Number.isFinite(startH) ? startH : 19) * 60 +
            (Number.isFinite(startM) ? startM : 30) +
            (liveDetailMatch.durationMinutes || 90);
          const endHmRaw = `${String(Math.floor(endTotalMins / 60) % 24).padStart(2, '0')}:${String(
            endTotalMins % 60
          ).padStart(2, '0')}`;
          const matchEndHour = formatAdminTime(adminLanguage, endHmRaw);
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
          const detailGenderLabel = mt(`matches.gender.${liveDetailMatch.gender || 'male'}`);
          const detailModeLabel = mt(`matches.mode.${liveDetailMatch.mode === 'friendly' ? 'friendly' : 'competitive'}`);
          const allPlayersFemale =
            liveDetailMatch.gender === 'female' ||
            (liveDetailMatch.players.length > 0 &&
              liveDetailMatch.players.every((pl) => inferSpanishGenderByName(pl.name) === 'f'));
          const playersNoun = mt(allPlayersFemale ? 'matches.detail.playersNounFemale' : 'matches.detail.playersNounMale');

          const matchConditions: string[] = [];
          if (liveDetailMatch.visibility === 'group') {
            matchConditions.push(
              mt('matches.detail.condGroupOnly', {
                name: liveDetailMatch.restrictedGroupName || mt('matches.detail.condGroupFallback'),
              })
            );
          } else if (liveDetailMatch.visibility === 'private') {
            matchConditions.push(mt('matches.detail.condPrivate'));
          }
          if (liveDetailMatch.paymentPolicy === 'online_only') {
            matchConditions.push(mt('matches.detail.condOnlineOnly'));
          } else if (liveDetailMatch.paymentPolicy === 'counter_only') {
            matchConditions.push(mt('matches.detail.condCounterOnly'));
          }
          if (liveDetailMatch.paymentMode === 'single') {
            matchConditions.push(mt('matches.detail.condSinglePay'));
          }

          const courtDisplayTitle = localizeCourtName(liveDetailMatch.courtName, adminLanguage);

          return (
            <div className="max-w-3xl mx-auto w-full text-[#0B1A2D] dark:text-slate-100 pb-10 sm:pb-24 space-y-4">
              <AdminCollapsibleTitle
                variant="detalle"
                eyebrow={mt('matches.eyebrowOpenMatch')}
                title={courtDisplayTitle}
                compactTitle={`${courtDisplayTitle} · ${matchStartHour}`}
                onBack={closeMatchDetail}
                badge={
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11.5px] font-bold shrink-0 whitespace-nowrap ${matchStatusToneClass}`}
                  >
                    {matchStatusLabel}
                  </span>
                }
              />

              {/* Hero marino agrupando Partido y Precio (sin repetir el nombre de la pista) */}
              <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_30px_rgba(11,26,45,0.18)] space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#B7F229]">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="break-words">{detailVenueLabel}</span>
                    </div>
                    <div className="flex items-start gap-2 text-[15px] font-bold text-white leading-snug">
                      <Calendar className="w-4 h-4 text-[#B7F229] shrink-0 mt-0.5" />
                      <span>{formatModalDateEs(liveDetailMatch.startTime, { language: adminLanguage })}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-[13px] font-semibold text-slate-200 tabular-nums leading-snug">
                      <Clock className="w-3.5 h-3.5 text-[#B7F229] shrink-0 mt-0.5" />
                      <span>
                        {`${matchStartHour}–${matchEndHour} · ${mt('matches.minShort', {
                          min: liveDetailMatch.durationMinutes,
                        })}`}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 space-y-0.5">
                    <div className="text-[26px] leading-tight font-extrabold tabular-nums text-white">
                      {formatAdminCurrency(adminLanguage, liveDetailMatch.pricePerPlayer)}
                    </div>
                    <div className="text-[11px] font-medium text-slate-300">
                      {mt('matches.detail.nonMember')}
                    </div>
                    <div className="pt-1.5 flex items-baseline justify-end gap-1.5 tabular-nums">
                      <span className="text-[11px] font-medium text-slate-300">
                        {mt('matches.detail.member')}
                      </span>
                      <span className="text-[13.5px] font-extrabold text-[#B7F229]">
                        {formatAdminCurrency(adminLanguage, matchDetailSocioPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[12.5px]">
                  <div className="flex items-center gap-1.5 font-semibold text-white tabular-nums">
                    <Trophy className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                    <span>
                      {mt('matches.detail.level')} {formatAdminLevel(adminLanguage, liveDetailMatch.minLevel)} –{' '}
                      {formatAdminLevel(adminLanguage, liveDetailMatch.maxLevel)}
                    </span>
                  </div>
                  <span className="text-slate-200 font-medium">
                    {detailGenderLabel} · {detailModeLabel}
                  </span>
                </div>

                {matchConditions.length > 0 && (
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12px]">
                    <span className="font-bold uppercase tracking-wider text-slate-300 text-[10.5px]">
                      {mt('matches.detail.conditions')}
                    </span>
                    <span className="font-semibold text-white leading-snug">
                      {matchConditions.join(' · ')}
                    </span>
                  </div>
                )}
              </section>

              {/* Tarjeta: Plazas y jugadores */}
              <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    {mt('matches.detail.slotsTitle')}
                  </h3>
                  <span className="text-[12px] font-bold text-[#0B1A2D] dark:text-slate-200 tabular-nums shrink-0">
                    {isMatchFull
                      ? mt('matches.detail.slotsFull', { count: liveDetailMatch.players.length, noun: playersNoun })
                      : mt('matches.detail.slotsOpen', {
                          count: liveDetailMatch.players.length,
                          free: openSlotsCount,
                          slotNoun: mt(openSlotsCount === 1 ? 'matches.detail.slotWordOne' : 'matches.detail.slotWordMany'),
                        })}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-5">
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
                          className="!rounded-full dark:!bg-[#16304E]"
                        />
                        <span className="mt-2 text-[13.5px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words group-hover:underline">
                          {p.name}
                        </span>
                      </button>

                      <span className="mt-0.5 text-[12px] font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
                        {mt('nm.levelLabel', { level: formatAdminLevel(adminLanguage, p.level) })}
                      </span>

                      {!p.paid && (
                        <button
                          type="button"
                          onClick={() => handlePayPlayerShare(liveDetailMatch.id, p.name)}
                          className="mt-2 min-h-[36px] px-3.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#132A45] dark:hover:bg-[#1A3554] dark:text-[#B7F229] dark:border dark:border-[#B7F229]/45 font-bold text-[11.5px] transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                          title={mt('matches.detail.chargeTitle')}
                        >
                          <Wallet className="w-3.5 h-3.5 shrink-0" />
                          <span>{mt('matches.detail.charge')}</span>
                        </button>
                      )}

                      {(liveDetailMatch.status === 'open' || liveDetailMatch.players.length < 4) && (
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => {
                              setReplacingPlayerName(p.name);
                              setSelectedMatchForAdd(liveDetailMatch);
                            }}
                            className="min-h-[36px] px-3 rounded-full bg-[#F5F7F8] hover:bg-slate-200/80 dark:bg-[#071220] dark:hover:bg-[#132A45] border border-slate-200/90 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-100 text-[11.5px] font-bold transition cursor-pointer"
                          >
                            {mt('matches.detail.change')}
                          </button>
                          <button
                            type="button"
                            onClick={() => leaveOpenMatch(liveDetailMatch.id, p.name)}
                            className="min-h-[36px] px-3 rounded-full bg-[#F5F7F8] hover:bg-rose-50 dark:bg-[#071220] dark:hover:bg-rose-950/40 border border-slate-200/90 dark:border-[#1A314D] text-rose-600 dark:text-rose-400 text-[11.5px] font-bold transition cursor-pointer"
                          >
                            {mt('matches.detail.remove')}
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
                          {mt('matches.detail.add')}
                        </span>
                        <span className="mt-0.5 text-[12px] font-medium text-[#64748B] dark:text-slate-400">
                          {mt('matches.detail.freeSlot')}
                        </span>
                      </button>
                    ))}
                </div>
              </section>

              {/* Tarjeta: Solicitudes pendientes (neutro y lima, sin morado) */}
              {pendingRequests.length > 0 && (
                <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Clock className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                      <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wide sm:tracking-wider text-[#64748B] dark:text-slate-400 tabular-nums leading-tight">
                        {mt('matches.detail.pendingReqs', { count: pendingRequests.length })}
                      </span>
                    </div>
                    {!isMatchFull && (
                      <button
                        type="button"
                        onClick={() => setSlotRequestTargetMatch(liveDetailMatch)}
                        className="min-h-[36px] px-2.5 sm:px-3 rounded-full bg-[#F5F7F8] hover:bg-slate-200/80 dark:bg-[#071220] dark:hover:bg-[#132A45] border border-slate-200/90 dark:border-[#1A314D] text-[11px] sm:text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 transition cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        {mt('matches.detail.newRequest')}
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {pendingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <PlayerAvatar
                            name={req.playerName}
                            customers={customers}
                            size="sm"
                            className="!rounded-full dark:!bg-[#16304E]"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMatchForDetail(null);
                                navigateToPlayerProfile(req.playerName, 'matches');
                              }}
                              className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white hover:underline text-left break-words block cursor-pointer"
                            >
                              {req.playerName}
                            </button>
                            <div className="text-[11.5px] text-[#64748B] dark:text-slate-300 tabular-nums leading-snug break-words">
                              {mt('nm.levelLabel', { level: formatAdminLevel(adminLanguage, req.playerLevel) })} ·{' '}
                              {mt(`matches.pos.${req.position === 'reves' ? 'reves' : req.position === 'both' ? 'both' : 'drive'}`)} ·{' '}
                              {req.requestedAt}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAcceptSlotRequest(liveDetailMatch.id, req.id)}
                            className="min-h-[38px] px-4 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#132A45] dark:hover:bg-[#1A3554] dark:text-[#B7F229] dark:border dark:border-[#B7F229]/45 font-bold text-xs transition cursor-pointer"
                          >
                            {mt('matches.detail.accept')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectSlotRequest(liveDetailMatch.id, req.id)}
                            className="min-h-[38px] px-4 rounded-full bg-[#F5F7F8] hover:bg-slate-200/80 dark:bg-[#071220] dark:hover:bg-[#132A45] border border-slate-200/90 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer"
                          >
                            {mt('matches.detail.reject')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Tarjeta: Solicitudes por nivel e historial */}
              {(!isMatchFull || resolvedRequests.length > 0) && (
                <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 tabular-nums">
                      {mt('matches.detail.levelReqs', { count: resolvedRequests.length })}
                    </span>
                    {!isMatchFull && (
                      <button
                        type="button"
                        onClick={() => setSlotRequestTargetMatch(liveDetailMatch)}
                        className="min-h-[36px] px-3 rounded-full bg-[#F5F7F8] hover:bg-slate-200/80 dark:bg-[#071220] dark:hover:bg-[#132A45] border border-slate-200/90 dark:border-[#1A314D] text-[11.5px] font-bold text-[#0B1A2D] dark:text-slate-200 transition cursor-pointer shrink-0"
                      >
                        {mt('matches.detail.requestLevel')}
                      </button>
                    )}
                  </div>

                  {resolvedRequests.length === 0 ? (
                    <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                      {mt('matches.detail.noPendingReqs')}
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                      {resolvedRequests.map((req) => (
                        <div key={req.id} className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3 min-w-0">
                            <PlayerAvatar
                              name={req.playerName}
                              customers={customers}
                              size="sm"
                              className="!rounded-full dark:!bg-[#16304E]"
                            />
                            <div className="min-w-0">
                              <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-words block">
                                {req.playerName}
                              </span>
                              <span className="text-[11.5px] text-[#64748B] dark:text-slate-400 tabular-nums">
                                {mt('nm.levelLabel', { level: formatAdminLevel(adminLanguage, req.playerLevel) })} ·{' '}
                                {mt(`matches.pos.${req.position === 'reves' ? 'reves' : req.position === 'both' ? 'both' : 'drive'}`)}
                              </span>
                            </div>
                          </div>
                          {req.status === 'accepted' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229]/20 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold shrink-0">
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              <span>{mt('matches.detail.reqAccepted')}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 text-[11px] font-bold shrink-0">
                              {mt('matches.detail.reqRejected')}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Barra inferior fija de detalle (mismo patrón que Detalle de Reserva) */}
              <footer
                className={`fixed bottom-0 left-0 right-0 ${
                  isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
                } z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1A314D] px-3.5 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] transition-[left] duration-200`}
              >
                <div className="max-w-3xl mx-auto flex items-center gap-1.5 sm:gap-2 relative">
                  <button
                    type="button"
                    onClick={() => {
                      const m = liveDetailMatch;
                      const freeCount = Math.max(1, 4 - m.players.length);
                      const timeStr = formatAdminTime(adminLanguage, extractTimeHmSafe(m.startTime, '19:30'));
                      const dateStr = formatModalDateEs(m.startTime, { compact: true, language: adminLanguage });
                      const url = `https://${clubHostname}/partida/${m.id}`;
                      const text = mt('matches.detail.whatsappText', {
                        club: currentTenant.name.toUpperCase(),
                        court: localizeCourtName(m.courtName, adminLanguage),
                        date: dateStr,
                        time: timeStr,
                        min: formatAdminLevel(adminLanguage, m.minLevel),
                        max: formatAdminLevel(adminLanguage, m.maxLevel),
                        filled: m.players.length,
                        free: freeCount,
                        memberPrice: formatAdminCurrency(adminLanguage, matchDetailSocioPrice),
                        price: formatAdminCurrency(adminLanguage, m.pricePerPlayer),
                        url,
                      });
                      if (typeof window !== 'undefined') {
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                      }
                      triggerDemoToast(
                        mt('matches.detail.whatsappReadyTitle'),
                        mt('matches.detail.whatsappReadyDesc', { court: localizeCourtName(m.courtName, adminLanguage) }),
                        'success'
                      );
                    }}
                    className="flex-1 min-w-0 min-h-[48px] px-3.5 sm:px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-[12.5px] sm:text-sm leading-tight transition flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <WhatsAppMark className="w-4 h-4 shrink-0" />
                    <span className="text-center">{mt('matches.detail.shareWhatsApp')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMatchMoreActions(false);
                      openEditMatchSheet(liveDetailMatch.id);
                    }}
                    className="min-h-[48px] px-3.5 sm:px-4 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-4 h-4 text-[#64748B] dark:text-slate-300 shrink-0" />
                    <span>{mt('rd.footer.edit')}</span>
                  </button>

                  <div ref={matchMoreMenuRef} className="relative shrink-0">
                    <button
                      ref={matchMoreBtnRef}
                      type="button"
                      onClick={() => setShowMatchMoreActions((v) => !v)}
                      aria-expanded={showMatchMoreActions}
                      aria-haspopup="menu"
                      className={`relative z-50 w-12 h-12 min-h-[48px] min-w-[48px] rounded-full border flex items-center justify-center transition cursor-pointer ${
                        showMatchMoreActions
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#132A45] dark:border-[#B7F229]/50'
                          : 'bg-[#F5F7F8] hover:bg-slate-100 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200'
                      }`}
                      title={mt('matches.moreOptions')}
                      aria-label={mt('matches.moreOptions')}
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>

                    {showMatchMoreActions && (
                      <>
                        {typeof document !== 'undefined' &&
                          createPortal(
                            <div
                              data-match-more-backdrop="true"
                              className="fixed inset-0 z-20"
                              aria-hidden="true"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setShowMatchMoreActions(false);
                              }}
                            />,
                            document.body
                          )}
                        <div
                          role="menu"
                          className="absolute right-0 bottom-full mb-3 w-60 max-w-[calc(100vw-2rem)] rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] shadow-xl p-1.5 space-y-0.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleOpenShareNotifyHub(liveDetailMatch);
                            }}
                            className="w-full min-h-[44px] text-left px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Share2 className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                            <span>{mt('matches.detail.otherChannels')}</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleCopyMatchLink(liveDetailMatch.id);
                            }}
                            className="w-full min-h-[44px] text-left px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Copy className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                            <span>{mt('matches.detail.copyLink')}</span>
                          </button>
                          {liveDetailMatch.players.length < 4 && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setShowMatchMoreActions(false);
                                handleOpenNotifyGroup(liveDetailMatch);
                              }}
                              className="w-full min-h-[44px] text-left px-3 rounded-[14px] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                            >
                              <Megaphone className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
                              <span>{mt('matches.detail.notifyGroup')}</span>
                            </button>
                          )}
                          {!isReception && (
                            <>
                              <div className="h-px bg-slate-100 dark:bg-[#1A314D] my-1" />
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setShowMatchMoreActions(false);
                                  setMatchToDelete(liveDetailMatch);
                                }}
                                className="w-full min-h-[44px] text-left px-3 rounded-[14px] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 shrink-0" />
                                <span>{mt('matches.detail.deleteMatch')}</span>
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </footer>
            </div>
          );
        })()
      ) : (
        <>
          {/* 1. CABECERA LIMPIA Y SIMÉTRICA CON SELECTOR DE SEDE ÚNICO */}
          <AdminSectionHeader
            title={mt('matches.title')}
            allowAllVenues={!isReception}
            rightSlot={
              <button
                type="button"
                onClick={() =>
                  openNewMatchSheet({
                    defaultVenueId: selectedVenueId !== 'all' ? selectedVenueId : undefined,
                  })
                }
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                title={mt('matches.newMatch')}
                aria-label={mt('matches.newMatch')}
              >
                <Plus className="w-5 h-5 stroke-2" />
              </button>
            }
          />

      <AdminKPIStrip
        mobileColumns={3}
        items={[
          {
            label: mt('matches.kpi.matches'),
            value: dateFilteredMatches.length,
            hint: mt(fullMatchesCount === 1 ? 'matches.kpi.fullOne' : 'matches.kpi.fullMany', { count: fullMatchesCount }),
            icon: Calendar,
          },
          {
            label: mt('matches.kpi.openSlots'),
            value: totalOpenSlots,
            hint: formatAdminPlayersCount(
              dateFilteredMatches.flatMap((m) => m.players.map((p) => p.name)),
              adminLanguage,
              activePlayersCount
            ),
            icon: UserPlus,
          },
          {
            label: mt('matches.kpi.requests'),
            value: pendingRequestsTotal,
            hint: pendingRequestsTotal > 0 ? mt('matches.kpi.toApprove') : mt('matches.kpi.upToDate'),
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
              placeholder={mt('matches.searchPlaceholder')}
              className="w-full h-12 pl-10.5 pr-10 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-sm font-medium text-[#0B1A2D] dark:text-white placeholder-slate-400 shadow-xs focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                title={mt('matches.clearSearch')}
                aria-label={mt('matches.clearSearch')}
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
            title={mt('matches.moreFilters')}
            aria-label={mt('matches.moreFilters')}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">{mt('matches.filtersBtn')}</span>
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
            <span>{mt('matches.tabAll', { count: dateFilteredMatches.length })}</span>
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
            <span>{mt('matches.tabOpen', { count: openMatchesCount })}</span>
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
            <span>{mt('matches.tabFull', { count: fullMatchesCount })}</span>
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
            <span>{mt('matches.tabFinished', { count: finishedMatchesCount })}</span>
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
            { id: 'all' as const, label: mt('matches.allDates') },
            { id: 'today' as const, label: mt('matches.today') },
            { id: 'tomorrow' as const, label: mt('matches.tomorrow') },
            { id: 'week' as const, label: mt('matches.next7Days') },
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
              {mt('matches.activeFiltersLabel')}
            </span>
            {search && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                "{search}"
                <button type="button" onClick={() => setSearch('')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {dateFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {dateFilter === 'today' ? mt('matches.today') : dateFilter === 'tomorrow' ? mt('matches.tomorrow') : mt('matches.next7Days')}
                <button type="button" onClick={() => setDateFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {levelFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {mt(`matches.levelChip.${levelFilter}`)}
                <button type="button" onClick={() => setLevelFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {genderFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {mt(`matches.gender.${genderFilter}`)}
                <button type="button" onClick={() => setGenderFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            {visibilityFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {visibilityFilter === 'public' ? mt('matches.vis.public') : mt('matches.vis.privateGroupFilter')}
                <button type="button" onClick={() => setVisibilityFilter('all')} className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer">×</button>
              </span>
            )}
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[11px] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white underline ml-1 cursor-pointer"
            >
              {mt('matches.clearAll')}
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
            {mt('matches.emptyTitle')}
          </h3>
          <p className="text-sm text-[#64748B] dark:text-slate-300 max-w-sm mx-auto">
            {mt('matches.emptyDesc')}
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
            <span>{mt('matches.createFirstBtn')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredMatches.map((m) => {
            const isFull = m.players.length >= 4;
            const isFinished = isMatchFinished(m);
            const openSlots = Math.max(0, 4 - m.players.length);

            const pendingReqsCount = (m.slotRequests || []).filter((r) => r.status === 'pending').length;
            const socioPrice = (m.memberPricePerPlayer !== undefined && m.memberPricePerPlayer > 0)
              ? m.memberPricePerPlayer
              : Math.max(0, m.pricePerPlayer - 1.5);
            const noSocioPrice = m.pricePerPlayer;
            const organizerDisplay = m.isClubCreated && m.players.length > 0
              ? mt('matches.orgLabel', { name: m.players[0].name })
              : m.isClubCreated
              ? mt('matches.orgClubOfficial')
              : mt('matches.orgLabel', { name: m.creatorName });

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
                      {mt('matches.minShort', { min: m.durationMinutes || 90 })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                    {isFinished ? (
                      <span className="inline-flex items-center gap-1 bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap shrink-0">
                        <span>{mt('matches.status.finished')}</span>
                      </span>
                    ) : isFull ? (
                      <span className="inline-flex items-center gap-1 bg-[#B7F229]/22 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#B7F229]/55 whitespace-nowrap shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5] shrink-0" />
                        <span>{mt('matches.status.full')}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap shrink-0 tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0"></span>
                        <span>{mt(openSlots === 1 ? 'matches.slotsFreeOne' : 'matches.slotsFreeMany', { count: openSlots })}</span>
                      </span>
                    )}

                    <span className="bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-semibold px-2 py-0.5 sm:py-1 rounded-md whitespace-nowrap shrink-0">
                      {mt(`matches.gender.${m.gender || 'male'}`)}
                    </span>
                  </div>
                </div>

                {/* 2. Pista y Organizador */}
                <div className="space-y-1 min-w-0">
                  <h2
                    className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white tracking-tight line-clamp-2 break-words group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition"
                    title={localizeCourtName(m.courtName, adminLanguage)}
                  >
                    {localizeCourtName(m.courtName, adminLanguage)}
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
                    <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold whitespace-nowrap">{mt('matches.levelColon')}</span>{' '}
                    <span className="text-[#0B1A2D] dark:text-white font-bold bg-white dark:bg-[#0E2239] px-2 py-0.5 rounded-md border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs text-xs sm:text-[13px] whitespace-nowrap tabular-nums">
                      {formatAdminLevel(adminLanguage, m.minLevel)} – {formatAdminLevel(adminLanguage, m.maxLevel)}
                    </span>
                  </div>

                  <div className="text-right flex flex-col items-end leading-tight space-y-0.5 shrink-0">
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{mt('matches.memberColon')}</span>{' '}
                      <span className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                        {formatAdminCurrency(adminLanguage, socioPrice)}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">{mt('matches.nonMemberColon')}</span>{' '}
                      <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                        {formatAdminCurrency(adminLanguage, noSocioPrice)}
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
                          title={mt('matches.avatarTitle', {
                            name: p.name,
                            level: formatAdminLevel(adminLanguage, p.level),
                            pos: mt(`matches.pos.${p.position === 'drive' ? 'drive' : p.position === 'reves' ? 'reves' : 'both'}`),
                          })}
                        >
                          <div
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${
                              idx === 0 ? 'bg-[#0B1A2D]' : 'bg-slate-700 dark:bg-slate-800'
                            } text-white font-bold text-xs flex items-center justify-center shadow-xs border border-white/20`}
                          >
                            {getInitials(p.name)}
                          </div>
                          <span className="absolute -bottom-1 -right-1 bg-slate-700 text-[9px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-slate-900">
                            {mt(`matches.posCode.${p.position === 'drive' ? 'drive' : p.position === 'reves' ? 'reves' : 'both'}`)}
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
                              ? mt('matches.addFemaleSlot')
                              : mt('matches.addMaleSlot')
                          }
                          aria-label={
                            m.gender === 'female' ||
                            (m.players.length > 0 && m.players.every((pl) => inferSpanishGenderByName(pl.name) === 'f'))
                              ? mt('matches.addFemaleSlot')
                              : mt('matches.addMaleSlot')
                          }
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      ))}
                    </div>

                    <span className="text-xs sm:text-sm font-bold text-[#0B1A2D] dark:text-slate-200 hover:text-slate-600 dark:hover:text-slate-400 inline-flex items-center gap-1 transition-colors group/detail whitespace-nowrap shrink-0">
                      <span>{mt('matches.viewDetail')}</span>
                      <span aria-hidden="true" className="group-hover/detail:translate-x-0.5 transition-transform">
                        →
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                    <span>{mt('matches.posLegend')}</span>
                    {pendingReqsCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                        <Clock className="w-3 h-3 text-[#8B5CF6] shrink-0" />
                        <span>{mt(pendingReqsCount === 1 ? 'matches.pendingReqOne' : 'matches.pendingReqMany', { count: pendingReqsCount })}</span>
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
                        ? mt('matches.payPolicy.online')
                        : m.paymentPolicy === 'counter_only'
                        ? mt('matches.payPolicy.counter')
                        : mt('matches.payPolicy.both')}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <button
                      aria-label={mt('matches.copyLinkAria')}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyMatchLink(m.id);
                      }}
                      className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title={mt('matches.copyLinkTitle')}
                    >
                      <Copy className="w-4 h-4" />
                    </button>

                    <button
                      aria-label={mt('matches.shareNotifyAria')}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenShareNotifyHub(m);
                      }}
                      className="w-11 h-11 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title={mt('matches.shareNotifyAria')}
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
                        <span>{mt('matches.enrollBtn')}</span>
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
        title={mt('matches.filterSheet.title')}
        subtitle={mt('matches.filterSheet.subtitle')}
      >
        <div className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="block font-bold text-slate-700 dark:text-slate-300">
              {mt('matches.filterSheet.searchLabel')}
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={tempSearch}
                onChange={(e) => setTempSearch(e.target.value)}
                placeholder={mt('matches.filterSheet.searchPlaceholder')}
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
              {mt('matches.filterSheet.levelLabel')}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: mt('matches.filterSheet.levelAll') },
                { id: 'iniciacion', label: mt('matches.filterSheet.levelBeginner', { max: formatAdminLevel(adminLanguage, 3.25) }) },
                { id: 'intermedio', label: mt('matches.filterSheet.levelMid', { min: formatAdminLevel(adminLanguage, 3.0), max: formatAdminLevel(adminLanguage, 4.25) }) },
                { id: 'avanzado', label: mt('matches.filterSheet.levelAdv', { min: formatAdminLevel(adminLanguage, 4.0) }) },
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
              {mt('matches.filterSheet.genderLabel')}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: mt('matches.filterSheet.genderAll') },
                { id: 'male', label: mt('matches.gender.male') },
                { id: 'female', label: mt('matches.gender.female') },
                { id: 'mixed', label: mt('matches.gender.mixed') },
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
              {mt('matches.filterSheet.typeLabel')}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'all', label: mt('matches.filterSheet.typeAll') },
                { id: 'public', label: mt('matches.vis.public') },
                { id: 'private_group', label: mt('matches.vis.groupsPrivatePlural') },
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
              {mt('matches.filterSheet.clearBtn')}
            </button>

            <button
              type="button"
              onClick={handleApplyFilters}
              className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs shadow-sm transition cursor-pointer active:scale-95"
            >
              {mt('matches.filterSheet.applyBtn')}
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
        title={mt('matches.addModal.title')}
        subtitle={
          selectedMatchForAdd
            ? mt('matches.addModal.subtitle', {
                court: localizeCourtName(selectedMatchForAdd.courtName, adminLanguage),
                min: formatAdminLevel(adminLanguage, selectedMatchForAdd.minLevel),
                max: formatAdminLevel(adminLanguage, selectedMatchForAdd.maxLevel),
              })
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
                {mt('matches.addModal.tabRegistered')}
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
                {mt('matches.addModal.tabExternal')}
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
                {mt('matches.addModal.tabGuest')}
              </button>
            </div>

            <form onSubmit={handleAddPlayerSubmit} className="space-y-4 text-xs">
              {inviteTab === 'registered' && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {mt('matches.addModal.selectMember')}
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
                      {mt('matches.addModal.externalNameLabel')}
                    </label>
                    <input
                      type="text"
                      value={externalPlayerName}
                      onChange={(e) => setExternalPlayerName(e.target.value)}
                      placeholder={mt('matches.addModal.externalNamePlaceholder')}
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
                      <span>{mt('matches.addModal.channelEmail')}</span>
                      {externalChannel === 'email' && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                    </button>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      {externalChannel === 'whatsapp'
                        ? mt('matches.addModal.phoneLabel')
                        : mt('matches.addModal.channelEmail')}
                    </label>
                    <input
                      type={externalChannel === 'whatsapp' ? 'tel' : 'email'}
                      value={externalContact}
                      onChange={(e) => setExternalContact(e.target.value)}
                      placeholder={externalChannel === 'whatsapp' ? '+34 600 000 000' : 'player@email.com'}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      required
                    />
                  </div>
                </div>
              )}

              {inviteTab === 'guest' && (
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {mt('matches.addModal.guestNameLabel')}
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={mt('matches.addModal.guestNamePlaceholder')}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white font-bold focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {mt('matches.addModal.levelLabel')}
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
                    {mt('matches.addModal.positionLabel')}
                  </label>
                  <select
                    value={guestPosition}
                    onChange={(e) => setGuestPosition(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  >
                    <option value="both">{mt('matches.pos.bothLong')}</option>
                    <option value="drive">{mt('matches.pos.driveLong')}</option>
                    <option value="reves">{mt('matches.pos.revesLong')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {isReception ? 'Tarifa por plaza' : mt('matches.addModal.customFeeLabel')}
                </label>
                {isReception ? (
                  <div className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums flex items-center justify-between">
                    <span>{formatAdminCurrency(adminLanguage, selectedMatchForAdd.pricePerPlayer)}</span>
                    <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Tarifa del club</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      placeholder={mt('matches.addModal.customFeePlaceholder', {
                        price: formatAdminCurrency(adminLanguage, selectedMatchForAdd.pricePerPlayer),
                      })}
                      value={customPlayerFee}
                      onChange={(e) => setCustomPlayerFee(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                    />
                    <span className="text-xs text-slate-400 font-bold shrink-0">€</span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedMatchForAdd(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  {mt('matches.cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs shadow-sm transition cursor-pointer active:scale-95"
                >
                  {inviteTab === 'external'
                    ? mt('matches.addModal.submitExternal')
                    : mt('matches.addModal.submitPlayer')}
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
        title={mt('matches.reqModal.title')}
        subtitle={
          slotRequestTargetMatch
            ? mt('matches.reqModal.subtitle', {
                court: localizeCourtName(slotRequestTargetMatch.courtName, adminLanguage),
                min: formatAdminLevel(adminLanguage, slotRequestTargetMatch.minLevel),
                max: formatAdminLevel(adminLanguage, slotRequestTargetMatch.maxLevel),
              })
            : undefined
        }
      >
        {slotRequestTargetMatch && (
          <div className="space-y-4">
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              {mt('matches.reqModal.desc')}
            </p>

            <form onSubmit={handleRequestSlotSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.reqModal.playerName')}
                </label>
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
                  label={mt('matches.reqModal.currentLevel')}
                  value={reqPlayerLevel}
                  onChange={(next) => setReqPlayerLevel(next)}
                />

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {mt('matches.reqModal.position')}
                  </label>
                  <select
                    value={reqPlayerPosition}
                    onChange={(e) => setReqPlayerPosition(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                  >
                    <option value="drive">{mt('matches.pos.drive')}</option>
                    <option value="reves">{mt('matches.pos.reves')}</option>
                    <option value="both">{mt('matches.pos.indifferent')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.reqModal.phone')}
                </label>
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
                  {mt('matches.cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold shadow-sm cursor-pointer active:scale-95"
                >
                  {mt('matches.reqModal.submit')}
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
        title={mt('matches.editModal.title')}
        subtitle={mt('matches.editModal.subtitle')}
      >
        {editingMatch && (
          <form onSubmit={handleSaveEditMatch} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {mt('matches.editModal.court')}
              </label>
              <select
                value={editFormData.courtId}
                onChange={(e) => setEditFormData({ ...editFormData, courtId: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
              >
                {courts.map((court) => (
                  <option key={court.id} value={court.id}>
                    {localizeCourtName(court.name, adminLanguage)} ({court.courtType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.editModal.date')}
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
                  {mt('matches.editModal.time')}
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
                  {mt('matches.editModal.duration')}
                </label>
                <select
                  value={editFormData.durationMinutes}
                  onChange={(e) => setEditFormData({ ...editFormData, durationMinutes: parseInt(e.target.value) })}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                >
                  <option value={60}>{mt('matches.minShort', { min: 60 })}</option>
                  <option value={90}>{mt('matches.minShort', { min: 90 })}</option>
                  <option value={120}>{mt('matches.minShort', { min: 120 })}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.editModal.minLevel')}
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
                  {mt('matches.editModal.maxLevel')}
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
                  {mt('matches.editModal.pricePerPlayer')}
                </label>
                {isReception ? (
                  <div className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums flex items-center">
                    {formatAdminCurrency(adminLanguage, editFormData.pricePerPlayer)}
                  </div>
                ) : (
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={editFormData.pricePerPlayer}
                    onChange={(e) => setEditFormData({ ...editFormData, pricePerPlayer: parseFloat(e.target.value) })}
                    className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
                  />
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.editModal.gender')}
                </label>
                <select
                  value={editFormData.gender}
                  onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value as any })}
                  className="w-full min-h-[44px] px-2.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                >
                  <option value="male">{mt('matches.gender.male')}</option>
                  <option value="female">{mt('matches.gender.female')}</option>
                  <option value="mixed">{mt('matches.gender.mixed')}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.editModal.mode')}
                </label>
                <select
                  value={editFormData.mode}
                  onChange={(e) => setEditFormData({ ...editFormData, mode: e.target.value as any })}
                  className="w-full min-h-[44px] px-2.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                >
                  <option value="competitive">{mt('matches.mode.competitive')}</option>
                  <option value="friendly">{mt('matches.mode.friendly')}</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMatch(null)}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
              >
                {mt('matches.cancel')}
              </button>
              <button
                type="submit"
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold shadow-sm cursor-pointer active:scale-95"
              >
                {mt('matches.editModal.save')}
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
        title={mt('matches.deleteModal.title')}
        description={
          matchToDelete &&
          (matchToDelete.gender === 'female' ||
            areAllFemaleNames(matchToDelete.players.map((p) => p.name)))
            ? mt('matches.deleteModal.descFemale')
            : mt('matches.deleteModal.descMale')
        }
        confirmLabel={mt('matches.deleteModal.confirm')}
        tone="danger"
        detailContent={
          matchToDelete ? (
            <div className="text-rose-700 dark:text-rose-300 tabular-nums">
              <strong>{localizeCourtName(matchToDelete.courtName, adminLanguage)}</strong> · {formatAdminTime(adminLanguage, matchToDelete.startTime)} ({formatAdminDate(adminLanguage, matchToDelete.startTime)}) · {formatAdminPlayersCount(matchToDelete.players.map((p) => p.name), adminLanguage)}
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
        title={mt('matches.groupModal.title')}
        subtitle={mt('matches.groupModal.subtitle')}
      >
        {notifyGroupMatch && (
          <div className="space-y-4">
            {/* Ficha Resumen de la Partida */}
            <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-[#0B1A2D] dark:text-white">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>
                    {localizeCourtName(notifyGroupMatch.courtName, adminLanguage)} · {formatAdminDateShort(adminLanguage, notifyGroupMatch.startTime)} · {formatAdminTime(adminLanguage, notifyGroupMatch.startTime)}
                  </span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#0B1A2D] dark:text-white font-bold text-[10px] tabular-nums">
                  {mt('matches.groupModal.freeSlots', { count: 4 - notifyGroupMatch.players.length })}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/80 dark:border-[#1A314D]">
                <span>
                  {mt('matches.groupModal.requiredRange')}{' '}
                  <strong className="tabular-nums">
                    {formatAdminLevel(adminLanguage, notifyGroupMatch.minLevel)} - {formatAdminLevel(adminLanguage, notifyGroupMatch.maxLevel)}
                  </strong>
                </span>
                <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                  {notifyGroupMatch.gender === 'female' ||
                  areAllFemaleNames(notifyGroupMatch.players.map((p) => p.name))
                    ? mt('matches.groupModal.perPlayerFemale', {
                        price: formatAdminCurrency(adminLanguage, notifyGroupMatch.pricePerPlayer),
                      })
                    : mt('matches.groupModal.perPlayerMale', {
                        price: formatAdminCurrency(adminLanguage, notifyGroupMatch.pricePerPlayer),
                      })}
                </span>
              </div>
            </div>

            <form onSubmit={handleSendMatchConvocatoria} className="space-y-4 text-xs">
              {/* Selección de Audiencia: Separación Visual entre Grupos y Equipos */}
              <div className="space-y-3 p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D]">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 text-xs">
                    {mt('matches.groupModal.audienceLabel')}
                  </label>
                  <span className="text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/22 border border-[#B7F229]/55 px-2 py-0.5 rounded">
                    {mt('matches.groupModal.officialBadge')}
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
                    <span className="truncate">{mt('matches.groupModal.groupsTab', { count: playerGroups.length })}</span>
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
                    <span className="truncate">{mt('matches.groupModal.teamsTab')}</span>
                  </button>
                </div>

                {convocatoriaAudienceCategory === 'groups' ? (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-[#0B1A2D] dark:text-slate-300">
                      {mt('matches.groupModal.groupsSelectLabel')}
                    </label>
                    <select
                      value={selectedGroupIdForNotification}
                      onChange={(e) => setSelectedGroupIdForNotification(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] font-bold"
                    >
                      {playerGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {mt('matches.groupModal.groupOption', {
                            name: g.name,
                            count: g.memberCount,
                            cat: g.category.toUpperCase(),
                          })}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-[#0B1A2D] dark:text-slate-300">
                      {mt('matches.groupModal.teamsSelectLabel')}
                    </label>
                    <select
                      value={selectedGroupIdForNotification}
                      onChange={(e) => setSelectedGroupIdForNotification(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] font-bold"
                    >
                      <option value="team-masc-1">{mt('matches.groupModal.teamOption1')}</option>
                      <option value="team-fem-2">{mt('matches.groupModal.teamOption2')}</option>
                      <option value="team-vet-45">{mt('matches.groupModal.teamOption3')}</option>
                      <option value="team-promesas">{mt('matches.groupModal.teamOption4')}</option>
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0" />
                  <span>
                    {notifyGroupMatch.gender === 'female' ||
                    areAllFemaleNames(notifyGroupMatch.players.map((p) => p.name)) ||
                    (convocatoriaAudienceCategory === 'teams' &&
                      selectedGroupIdForNotification === 'team-fem-2')
                      ? mt('matches.groupModal.hintFemale')
                      : mt('matches.groupModal.hintMale')}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {mt('matches.groupModal.subjectLabel')}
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
                    ? mt('matches.groupModal.msgLabelFemale')
                    : mt('matches.groupModal.msgLabelMale')}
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
                  {mt('matches.groupModal.linkLabel')}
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
                  {mt('matches.groupModal.channelsLabel')}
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
                    <span className="text-[11px] font-bold">{mt('matches.groupModal.chPush')}</span>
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
                    <span className="text-[11px] font-bold">{mt('matches.groupModal.chEmail')}</span>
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
                    <span className="text-[11px] font-bold">{mt('matches.groupModal.chWhatsApp')}</span>
                  </label>
                </div>
              </div>

              {/* Botón WhatsApp opcional */}
              <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#0B1A2D] dark:text-slate-200">
                  <WhatsAppMark className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-bold">
                    {mt('matches.groupModal.waBoxText')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleMatchWhatsAppShare}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white font-bold text-[11px] transition shrink-0 cursor-pointer"
                >
                  {mt('matches.groupModal.openWa')}
                </button>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setNotifyGroupMatch(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
                >
                  {mt('matches.cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>{mt('matches.groupModal.submit')}</span>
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
        title={mt('matches.hub.title')}
        subtitle={
          shareNotifyMatch
            ? `${localizeCourtName(shareNotifyMatch.courtName, adminLanguage)} · Play! #${shareNotifyMatch.id.slice(-6).toUpperCase()}`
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
                    <span>{formatModalDateEs(shareNotifyMatch.startTime, { compact: true, language: adminLanguage })}</span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="tabular-nums">
                      {formatMatchTimeWithDuration(shareNotifyMatch.startTime, shareNotifyMatch.durationMinutes)}
                    </span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                    {mt('matches.groupModal.freeSlots', {
                      count: Math.max(0, 4 - shareNotifyMatch.players.length),
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-[#1A314D]">
                  <span className="tabular-nums">
                    {mt('matches.detail.level')}{' '}
                    <strong className="text-[#0B1A2D] dark:text-white">
                      {formatAdminLevel(adminLanguage, shareNotifyMatch.minLevel)} - {formatAdminLevel(adminLanguage, shareNotifyMatch.maxLevel)}
                    </strong>
                  </span>
                  <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                    {shareNotifyMatch.gender === 'female' ||
                    areAllFemaleNames(shareNotifyMatch.players.map((p) => p.name))
                      ? mt('matches.groupModal.perPlayerFemale', {
                          price: formatAdminCurrency(adminLanguage, shareNotifyMatch.pricePerPlayer),
                        })
                      : mt('matches.groupModal.perPlayerMale', {
                          price: formatAdminCurrency(adminLanguage, shareNotifyMatch.pricePerPlayer),
                        })}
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
                      {mt('matches.hub.enrolledCount', { count: shareNotifyMatch.players.length })}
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
                  <span>{mt('matches.copy')}</span>
                </button>
              </div>

              <form id="share-notify-form" onSubmit={handleSendShareNotifyHub} className="space-y-4 text-xs">
                {/* 1. Canal de Difusión */}
                <div>
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    {mt('matches.hub.step1')}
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
                      <span>{mt('matches.hub.chEmail')}</span>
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
                      <span>{mt('matches.hub.chPush')}</span>
                    </button>
                  </div>
                </div>

                {/* 2. Segmentación de Destinatarios */}
                <div>
                  <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    {mt('matches.hub.step2')}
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
                      {mt('matches.hub.segLevel')}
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
                      {mt('matches.hub.segGroup')}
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
                      {mt('matches.hub.segTeams')}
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
                      {mt('matches.hub.segIndividual')}
                    </button>
                  </div>

                  {segmentType === 'level' && (
                    <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#0E2239]/40 border border-slate-200/80 dark:border-[#1A314D] space-y-1">
                      <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center justify-between">
                        <span>{mt('matches.hub.selectedRange')}</span>
                        <span className="tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                          {formatAdminLevel(adminLanguage, shareNotifyMatch.minLevel)} - {formatAdminLevel(adminLanguage, shareNotifyMatch.maxLevel)}
                        </span>
                      </span>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {mt('matches.hub.autoSendDesc', { count: 18 })}
                      </p>
                    </div>
                  )}

                  {segmentType === 'group' && (
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {mt('matches.hub.groupLabel')}
                      </label>
                      <select
                        value={selectedGroupId}
                        onChange={(e) => setSelectedGroupId(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/50 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      >
                        {playerGroups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {mt('matches.groupModal.groupOption', {
                              name: g.name,
                              count: g.memberCount,
                              cat: g.category.toUpperCase(),
                            })}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {segmentType === 'teams' && (
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {mt('matches.hub.teamLabel')}
                      </label>
                      <select
                        value={selectedTeamName}
                        onChange={(e) => setSelectedTeamName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#0E2239]/50 border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                      >
                        <option value="Equipo A Masculino (Federado 1ª)">{mt('matches.hub.teamOption1')}</option>
                        <option value="Equipo B Femenino (Federado 2ª)">{mt('matches.hub.teamOption2')}</option>
                        <option value="Veteranos +45 (Liga Autonómica)">{mt('matches.hub.teamOption3')}</option>
                        <option value="Equipo Menores / Júnior">{mt('matches.hub.teamOption4')}</option>
                      </select>
                    </div>
                  )}

                  {segmentType === 'individual' && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {mt('matches.hub.individualLabel')}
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
                              {mt('matches.hub.individualOption', {
                                name: p.name,
                                level: formatAdminLevel(adminLanguage, p.level),
                                phone: p.phone,
                              })}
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
                    {mt('matches.hub.subjectLabel')}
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
                    {mt('matches.hub.msgLabel')}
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
                    {mt('matches.hub.sendBtn', {
                      channel:
                        shareChannel === 'whatsapp'
                          ? 'WhatsApp'
                          : shareChannel === 'email'
                            ? mt('matches.hub.chEmail')
                            : mt('matches.hub.chNamePush'),
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShareNotifyMatch(null)}
                  className="min-h-[48px] h-12 px-5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer transition shrink-0"
                >
                  {mt('matches.cancel')}
                </button>
              </div>
          </div>
        )}
      </AdminTaskSheet>
    </div>
  );
};

export default AdminMatches;
