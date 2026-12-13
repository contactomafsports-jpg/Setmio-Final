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
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  DollarSign,
  ArrowRight,
  Shield,
  Layers,
  Zap,
  X,
  UserCheck,
  UserPlus,
  Lock,
  Globe,
  Share2,
  Mail,
  Copy,
  Check,
  CreditCard,
  Wallet,
  Building2,
  ExternalLink,
  Trash2,
  Edit3,
  Megaphone,
  Send,
  Smartphone,
  Target,
  ChevronDown,
  MoreVertical,
} from 'lucide-react';
import { NewMatchModal } from './NewMatchModal';
import { AdminSectionHeader } from './AdminSectionHeader';
import { formatEuro, formatDateDdMmYyyy, formatTime24h } from '../../lib/format';
import { buildClubAdminPath } from '../../lib/bookingStatus';
import {
  PlayerAvatar,
  WhatsAppMark,
  extractTimeHmSafe,
  formatMatchTimeWithDurationSafe,
  formatModalDateEs,
  parseSafeDateParts,
} from './modalShared';

export const AdminMatches: React.FC = () => {
  const {
    openMatches,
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
    selectedVenue,
    setSelectedVenueId,
    isConsolidatedView,
    isClubOpen,
    toggleClubOpenState,
    triggerDemoToast,
    setAdminTab,
    navigateToPlayerProfile,
    playerGroups,
    sendGroupConvocatoria,
    customers,
    sendNotification,
    t,
  } = useApp();

  const clubHostname =
    currentTenant.domains?.find((d) => d.isPrimary)?.hostname ||
    currentTenant.domains?.[0]?.hostname ||
    `${currentTenant.slug || 'club'}.es`;

  // Filters State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'full'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'iniciacion' | 'intermedio' | 'avanzado'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female' | 'mixed'>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private_group'>('all');
  const [venueFilter, setVenueFilter] = useState<string>('all');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Temporary filter states for the Clean Filter Modal
  const [tempSearch, setTempSearch] = useState('');
  const [tempLevelFilter, setTempLevelFilter] = useState<'all' | 'iniciacion' | 'intermedio' | 'avanzado'>('all');
  const [tempGenderFilter, setTempGenderFilter] = useState<'all' | 'male' | 'female' | 'mixed'>('all');
  const [tempVisibilityFilter, setTempVisibilityFilter] = useState<'all' | 'public' | 'private_group'>('all');
  const [tempVenueFilter, setTempVenueFilter] = useState<string>('all');

  const openFilterModal = () => {
    setTempSearch(search);
    setTempLevelFilter(levelFilter);
    setTempGenderFilter(genderFilter);
    setTempVisibilityFilter(visibilityFilter);
    setTempVenueFilter(venueFilter);
    setIsFilterModalOpen(true);
  };

  const handleApplyFilters = () => {
    setSearch(tempSearch);
    setLevelFilter(tempLevelFilter);
    setGenderFilter(tempGenderFilter);
    setVisibilityFilter(tempVisibilityFilter);
    setVenueFilter(tempVenueFilter);
    setIsFilterModalOpen(false);
  };

  const handleClearFilters = () => {
    setTempSearch('');
    setTempLevelFilter('all');
    setTempGenderFilter('all');
    setTempVisibilityFilter('all');
    setTempVenueFilter('all');
    setSearch('');
    setLevelFilter('all');
    setGenderFilter('all');
    setVisibilityFilter('all');
    setVenueFilter('all');
    setIsFilterModalOpen(false);
  };

  const activeFiltersCount =
    (search ? 1 : 0) +
    (levelFilter !== 'all' ? 1 : 0) +
    (genderFilter !== 'all' ? 1 : 0) +
    (visibilityFilter !== 'all' ? 1 : 0) +
    (venueFilter !== 'all' ? 1 : 0);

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

  const CLUB_PLAYERS_LIST = [
    { id: 'p-1', name: 'Carlos Méndez', level: 3.85, phone: '+34 611 22 33 44', email: 'carlos.mendez@galiciapadel.com' },
    { id: 'p-2', name: 'Diego Soto', level: 3.90, phone: '+34 622 33 44 55', email: 'diego.soto@email.es' },
    { id: 'p-3', name: 'Brais Quintana', level: 4.20, phone: '+34 633 44 55 66', email: 'brais.padel@email.es' },
    { id: 'p-4', name: 'Lucía Casal', level: 3.65, phone: '+34 644 55 66 77', email: 'lucia.casal@email.es' },
    { id: 'p-5', name: 'Marcos Seijo', level: 4.10, phone: '+34 655 66 77 88', email: 'marcos.seijo@email.es' },
    { id: 'p-6', name: 'Mateo Varela', level: 4.10, phone: '+34 666 77 88 99', email: 'mateo.varela@email.es' },
    { id: 'p-7', name: 'Lucas Piñeiro', level: 3.85, phone: '+34 677 88 99 00', email: 'lucas.pineiro@email.es' },
  ];

  // Deep Link & URL Sync para /admin/partidas/:id
  React.useEffect(() => {
    const handleUrlSync = () => {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path.startsWith('/admin/partidas/') || path.startsWith('/gestion/partidas/')) {
          const id = path.split('/').pop();
          if (id && id !== 'partidas') {
            const found = openMatches.find((m) => m.id === id);
            if (found) {
              setSelectedMatchForDetail(found);
            }
          }
        }
      }
    };
    handleUrlSync();
    window.addEventListener('popstate', handleUrlSync);
    return () => window.removeEventListener('popstate', handleUrlSync);
  }, [openMatches]);

  const openMatchDetail = (m: OpenMatch) => {
    setSelectedMatchForDetail(m);
    setShowMatchMoreActions(false);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `/admin/partidas/${m.id}`);
    }
  };

  const closeMatchDetail = () => {
    setSelectedMatchForDetail(null);
    setShowMatchMoreActions(false);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/admin/partidas');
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
    date: '2026-10-10',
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
  const [matchDate, setMatchDate] = useState('2026-10-10');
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
  const [restrictedGroupName, setRestrictedGroupName] = useState('Comunidad Nivel 3.5 - 4.25');
  const [audienceCategory, setAudienceCategory] = useState<'groups' | 'teams'>('groups');
  const [convocatoriaAudienceCategory, setConvocatoriaAudienceCategory] = useState<'groups' | 'teams'>('teams');
  const [gender, setGender] = useState<'male' | 'female' | 'mixed'>('male');
  const [paymentMode, setPaymentMode] = useState<'split' | 'single'>('split');
  const [paymentPolicy, setPaymentPolicy] = useState<'online_only' | 'counter_only' | 'both'>('both');

  // Helper minimalista para formateo de hora y duración: "10:00 - 11:30 (1h 30m)"
  const formatMatchTimeWithDuration = (startTimeStr: string, durationMinutes: number = 90) =>
    formatMatchTimeWithDurationSafe(startTimeStr, durationMinutes);

  // Helper simplificado para fechas legibles estilo "Jue, 1 Oct · 19:30" (sin "Invalid Date")
  const formatSimplifiedMatchDate = (startTimeStr: string) => {
    const { hasExplicitDate, dateObj } = parseSafeDateParts(startTimeStr);
    const timePart = extractTimeHmSafe(startTimeStr, '19:30');
    const weekday = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
    const capWeekday = (weekday.charAt(0).toUpperCase() + weekday.slice(1)).replace('.', '');
    const month = dateObj.toLocaleDateString('es-ES', { month: 'short' });
    const capMonth = (month.charAt(0).toUpperCase() + month.slice(1)).replace('.', '');
    const dayNum = dateObj.getDate();
    if (!hasExplicitDate) {
      return `Hoy · ${capWeekday}, ${dayNum} ${capMonth} · ${timePart}`;
    }
    return `${capWeekday}, ${dayNum} ${capMonth} · ${timePart}`;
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

  const registeredClubMembers: ClubPlayerOption[] = useMemo(() => [
    { name: 'Carlos Méndez', level: 4.85, memberNum: '#108', isMember: true, label: 'Carlos Méndez (Socio #108 · Nivel 4.85)' },
    { name: 'Pablo Vello', level: 4.80, memberNum: '#019', isMember: true, label: 'Pablo Vello (Socio #019 · Nivel 4.80)' },
    { name: 'Laura Senra', level: 5.00, memberNum: 'Pro', isMember: true, label: 'Laura Senra (Socia Pro · Nivel 5.00)' },
    { name: 'Rosa Carballo', level: 3.90, memberNum: '#042', isMember: true, label: 'Rosa Carballo (Socia #042 · Nivel 3.90)' },
    { name: 'Mateo Varela', level: 4.15, memberNum: '#055', isMember: true, label: 'Mateo Varela (Socio #055 · Nivel 4.15)' },
    { name: 'Iván Gómez', level: 3.45, memberNum: '#087', isMember: true, label: 'Iván Gómez (Socio #087 · Nivel 3.45)' },
    { name: 'Lucas Piñeiro', level: 3.85, memberNum: 'Inv', isMember: false, label: 'Lucas Piñeiro (Invitado Frecuente · Nivel 3.85)' },
    { name: 'David Castro', level: 4.10, memberNum: 'Inv', isMember: false, label: 'David Castro (Invitado Regular · Nivel 4.10)' },
    { name: 'Elena Permuy', level: 2.75, memberNum: '#033', isMember: true, label: 'Elena Permuy (Socia #033 · Nivel 2.75)' },
    { name: 'Carla Noche', level: 3.00, memberNum: '#061', isMember: true, label: 'Carla Noche (Socia #061 · Nivel 3.00)' },
  ], []);

  // Source of matches: if openMatches happens to be empty, always ensure fallback to INITIAL_OPEN_MATCHES
  const effectiveMatches = useMemo(() => {
    return Array.isArray(openMatches) && openMatches.length > 0 ? openMatches : INITIAL_OPEN_MATCHES;
  }, [openMatches]);

  // Venue-filtered matches for KPIs and base list
  const venueFilteredMatches = useMemo(() => {
    const list = effectiveMatches.filter((m) => {
      if (isConsolidatedView || selectedVenueId === 'all' || !isMultiVenue) return true;
      const court = courts.find((c) => c.id === m.courtId);
      const matchVenueId = (m as any).venueId || court?.venueId;
      return !matchVenueId || matchVenueId === selectedVenueId;
    });
    return list.length > 0 ? list : effectiveMatches;
  }, [effectiveMatches, selectedVenueId, isConsolidatedView, isMultiVenue, courts]);

  const totalOpenSlots = venueFilteredMatches.reduce((acc, m) => acc + Math.max(0, 4 - m.players.length), 0);
  const fullMatchesCount = venueFilteredMatches.filter((m) => m.players.length >= 4).length;
  const activePlayersCount = venueFilteredMatches.reduce((acc, m) => acc + m.players.length, 0);
  const pendingRequestsTotal = venueFilteredMatches.reduce(
    (acc, m) => acc + (m.slotRequests ? m.slotRequests.filter((r) => r.status === 'pending').length : 0),
    0
  );

  const matchWithPendingRequest = useMemo(() => {
    return (
      venueFilteredMatches.find((m) => m.slotRequests?.some((r) => r.status === 'pending')) ||
      effectiveMatches.find((m) => m.slotRequests?.some((r) => r.status === 'pending'))
    );
  }, [venueFilteredMatches, effectiveMatches]);

  // Filter logic: uses venueFilteredMatches as base so counters and list are 100% in sync
  const filteredMatches = useMemo(() => {
    return venueFilteredMatches.filter((m) => {
      const isFull = m.players.length >= 4;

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
        (statusFilter === 'open' && !isFull) ||
        (statusFilter === 'full' && isFull);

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

      // Venue Filter
      const court = courts.find((c) => c.id === m.courtId);
      const matchVenueId = (m as any).venueId || court?.venueId;
      const matchVenue = venueFilter === 'all' || matchVenueId === venueFilter;

      return matchSearch && matchStatus && matchLevel && matchGender && matchVis && matchVenue;
    });
  }, [venueFilteredMatches, search, statusFilter, levelFilter, genderFilter, visibilityFilter, venueFilter, courts]);

  // Handlers
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const court = courts.find((c) => c.id === selectedCourtId) || courts[0];
    const startISO = `${matchDate}T${matchTime}:00Z`;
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

        // Enviar automáticamente notificación a cada jugador añadido para aceptar y pagar su plaza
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
    const startISO = `${matchDate}T${matchTime}:00Z`;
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

        sendNotification({
          title: 'Convocatoria de Partida: Plaza Asignada',
          message: `${finalCreatorName} te ha asignado una plaza en la partida del ${formatDateDdMmYyyy(matchDate)} a las ${formatTime24h(matchTime, true)} (${matchDuration} min) en ${court.name}. Importe: ${formatEuro(slotPrice)}. Entra para aceptar y pagar tu plaza.`,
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
    const datePart = match.startTime.split('T')[0] || '2026-10-10';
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
      `Solicitud de ${reqPlayerName} (Nivel ${reqPlayerLevel.toFixed(2)}) enviada al organizador para ${slotRequestTargetMatch.courtName}.`,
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
      `Partida abierta nivel ${match.minLevel.toFixed(2)} - ${match.maxLevel.toFixed(2)} el ${dateFormatted} a las ${timeFormatted} h en ${match.courtName}. Quedan ${openSlots} plaza(s) disponible(s). Cuota individual: ${formatEuro(match.pricePerPlayer)} (Pago con monedero o tarjeta).`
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
    setSelectedIndividualPlayer(CLUB_PLAYERS_LIST[0].name);

    const openSlots = Math.max(1, 4 - match.players.length);
    const dateFormatted = formatModalDateEs(match.startTime, { compact: true });
    const timeFormatted = extractTimeHmSafe(match.startTime, '19:30');

    setHubSubject(
      `🏆 Convocatoria de Pádel: ${openSlots} plaza${openSlots > 1 ? 's' : ''} libre${openSlots > 1 ? 's' : ''} en ${match.courtName}`
    );
    setHubMessage(
      `Partida abierta nivel ${match.minLevel.toFixed(2)} - ${match.maxLevel.toFixed(2)} el ${dateFormatted} a las ${timeFormatted} h en ${match.courtName}. Quedan ${openSlots} plaza(s) disponible(s). Cuota individual: ${formatEuro(match.pricePerPlayer)} (Pago con monedero o tarjeta).`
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
      targetSummary = `Nivel ${shareNotifyMatch.minLevel.toFixed(2)} - ${shareNotifyMatch.maxLevel.toFixed(2)} (ELO ${(shareNotifyMatch.minLevel * 350).toFixed(0)} - ${(shareNotifyMatch.maxLevel * 350).toFixed(0)})`;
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
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          1. CABECERA LIMPIA Y SIMÉTRICA CON SELECTOR DE SEDE UNIFICADO
          ====================================================================== */}
      <AdminSectionHeader
        title="Partidas"
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setAdminTab('new_match');
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', buildClubAdminPath('/gestion/partidas/nueva', currentTenant.slug));
              }
            }}
            className="w-12 h-12 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Nueva partida"
            aria-label="Nueva partida"
          >
            <Plus className="w-[22px] h-[22px] stroke-[2.5]" />
          </button>
        }
      />

      {/* 2. KPIs Compactos de Partidas (3 columnas en móvil y desktop) */}
      <section className="grid grid-cols-3 gap-2.5 sm:gap-3.5" data-purpose="bento-metrics">
        {/* Partidas */}
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3 sm:p-4 border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-col justify-between min-h-[82px] min-w-0">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
            Partidas
          </p>
          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-xl sm:text-2xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight tabular-nums">
              {venueFilteredMatches.length}
            </span>
          </div>
          <p className="text-[10.5px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate tabular-nums">
            {fullMatchesCount} completas
          </p>
        </div>

        {/* Plazas libres */}
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-3 sm:p-4 border border-[#B7F229]/55 dark:border-[#B7F229]/40 shadow-2xs flex flex-col justify-between min-h-[82px] min-w-0">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
              Plazas libres
            </p>
            <span className="w-2 h-2 rounded-full bg-[#B7F229] shrink-0" />
          </div>
          <div className="my-1">
            <span className="text-xl sm:text-2xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight tabular-nums">
              {totalOpenSlots}
            </span>
          </div>
          <p className="text-[10.5px] sm:text-xs font-semibold text-[#0B1A2D] dark:text-[#B7F229] truncate tabular-nums">
            {activePlayersCount} jugadores
          </p>
        </div>

        {/* Solicitudes */}
        <div
          onClick={() => {
            if (matchWithPendingRequest) {
              openMatchDetail(matchWithPendingRequest);
            }
          }}
          className={`bg-white dark:bg-[#0E2239] rounded-[20px] p-3 sm:p-4 border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-col justify-between min-h-[82px] transition-all min-w-0 ${
            matchWithPendingRequest ? 'cursor-pointer hover:border-[#8B5CF6]/60' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-1 min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
              Solicitudes
            </p>
            {pendingRequestsTotal > 0 ? (
              <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
            ) : (
              <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            )}
          </div>
          <div className="my-1">
            <span
              className={`text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums ${
                pendingRequestsTotal > 0 ? 'text-[#8B5CF6] dark:text-[#C4B5FD]' : 'text-[#0B1A2D] dark:text-white'
              }`}
            >
              {pendingRequestsTotal}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1 min-w-0">
            {pendingRequestsTotal > 0 ? (
              <span className="inline-flex items-center gap-1 text-[10.5px] sm:text-xs font-bold text-[#6D28D9] dark:text-[#C4B5FD] truncate">
                <span>Por aprobar</span>
                <ArrowRight className="w-3 h-3 shrink-0" />
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#B7F229]/22 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[10px] font-bold truncate">
                Al día
              </span>
            )}
          </div>
        </div>
      </section>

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
              placeholder="Buscar por pista, jugador, nivel o fecha..."
              className="w-full h-12 pl-10.5 pr-10 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-sm font-medium text-[#0B1A2D] dark:text-white placeholder-slate-400 shadow-xs focus:outline-none focus:border-[#8B5CF6] transition-colors"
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
                ? 'border-[#8B5CF6] text-[#8B5CF6]'
                : 'border-slate-200/80 dark:border-[#1A314D] text-slate-700 dark:text-slate-200 hover:text-[#0B1A2D] dark:hover:text-white hover:border-slate-300'
            }`}
            title="Más filtros"
            aria-label="Más filtros"
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filtros</span>
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#8B5CF6] text-white text-xs flex items-center justify-center font-bold">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Fila 2: Pestañas de estado simétricas y cómodas en 360px */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] w-full">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`w-full min-h-[40px] px-2 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm transition cursor-pointer font-bold flex items-center justify-center gap-1 text-center min-w-0 ${
              statusFilter === 'all'
                ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Todas</span>
            <span className="text-[11px] opacity-75 tabular-nums shrink-0">({venueFilteredMatches.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('open')}
            className={`w-full min-h-[40px] px-2 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm transition cursor-pointer font-bold flex items-center justify-center gap-1 text-center min-w-0 ${
              statusFilter === 'open'
                ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Buscando</span>
            <span className="text-[11px] opacity-75 tabular-nums shrink-0">({venueFilteredMatches.filter((m) => m.players.length < 4).length})</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('full')}
            className={`w-full min-h-[40px] px-2 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm transition cursor-pointer font-bold flex items-center justify-center gap-1 text-center min-w-0 ${
              statusFilter === 'full'
                ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0" />
            <span>Completa</span>
            <span className="text-[11px] opacity-75 tabular-nums shrink-0">({fullMatchesCount})</span>
          </button>
        </div>

        {/* Chips de filtros activos para borrado rápido */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Filtros activos:
            </span>
            {search && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                "{search}"
                <button type="button" onClick={() => setSearch('')} className="hover:text-rose-500 cursor-pointer">×</button>
              </span>
            )}
            {venueFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                Sede: {venues.find((v) => v.id === venueFilter)?.shortName || venueFilter}
                <button type="button" onClick={() => setVenueFilter('all')} className="hover:text-rose-500 cursor-pointer">×</button>
              </span>
            )}
            {levelFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {levelFilter === 'iniciacion' ? 'Iniciación' : levelFilter === 'intermedio' ? 'Intermedio' : 'Avanzado'}
                <button type="button" onClick={() => setLevelFilter('all')} className="hover:text-rose-500 cursor-pointer">×</button>
              </span>
            )}
            {genderFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {genderFilter === 'male' ? 'Masculina' : genderFilter === 'female' ? 'Femenina' : 'Mixta'}
                <button type="button" onClick={() => setGenderFilter('all')} className="hover:text-rose-500 cursor-pointer">×</button>
              </span>
            )}
            {visibilityFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-white/10 text-[#0B1A2D] dark:text-white border border-slate-200 dark:border-[#1A314D] text-[11px] font-medium">
                {visibilityFilter === 'public' ? 'Pública' : 'Grupo/Privada'}
                <button type="button" onClick={() => setVisibilityFilter('all')} className="hover:text-rose-500 cursor-pointer">×</button>
              </span>
            )}
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[11px] text-slate-500 hover:text-rose-500 underline ml-1 cursor-pointer"
            >
              Limpiar todos
            </button>
          </div>
        )}
      </section>

      {/* ======================================================================
          MODAL DE FILTROS AVANZADOS LIMPIO
          ====================================================================== */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header del Modal de Filtros */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1A314D] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-[#132A45] text-[#0B1A2D] dark:text-[#B7F229]">
                  <Filter className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#0B1A2D] dark:text-white leading-none">
                    Filtros de Partidas
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Personaliza los parámetros de búsqueda y visualización
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="w-11 h-11 rounded-full bg-slate-100/80 dark:bg-[#132A45]/70 text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Opciones Avanzadas */}
            <div className="space-y-4 text-xs">
              {/* Buscador */}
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
                    placeholder="Buscar por pista, grupo o jugador..."
                    className="w-full h-11 pl-10 pr-10 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-full text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#8B5CF6]"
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

              {/* Sede del Club (si es multi-sede) */}
              {isMultiVenue && (
                <div className="space-y-1">
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    Sede del Club:
                  </label>
                  <select
                    value={tempVenueFilter}
                    onChange={(e) => setTempVenueFilter(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6] font-bold"
                  >
                    <option value="all">Todas las Sedes</option>
                    {venues
                      .filter((v) => v.id !== 'all')
                      .map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.shortName}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Nivel de Juego */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  Nivel de Juego:
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'all', label: 'Todos los niveles' },
                    { id: 'iniciacion', label: 'Iniciación (≤3.25)' },
                    { id: 'intermedio', label: 'Intermedio (3.0 - 4.25)' },
                    { id: 'avanzado', label: 'Avanzado (≥4.0)' },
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
                            : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{lvl.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Categoría de Género */}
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
                            : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{g.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tipo de Partida */}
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
                            : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{vis.label}</span>
                        {selected && <Check className="w-3 h-3 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Acciones Claras: Limpiar filtros & Aplicar filtros */}
            <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-2">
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
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-xs shadow-sm transition cursor-pointer active:scale-95"
              >
                Aplicar filtros
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Listado de Partidas con Tarjetas Estándar Pro */}
      {filteredMatches.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('matches.emptyTitle', 'No se encontraron partidas abiertas')}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
            {t(
              'matches.emptyDesc',
              'Crea una nueva partida abierta para dinamizar la ocupación de pistas y fomentar el juego nivelado entre los socios.'
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setAdminTab('new_match');
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/gestion/partidas/nueva');
              }
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db22] text-white dark:text-[#0B1A2D] font-extrabold text-sm transition cursor-pointer active:scale-95 shadow-md"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('matches.createFirstBtn', 'Crear Primera Partida')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredMatches.map((m) => {
            const isFull = m.players.length >= 4;
            const openSlots = Math.max(0, 4 - m.players.length);
            const startTimeFormatted = m.startTime.includes('T')
              ? m.startTime.replace('Z', '').split('T')[1]?.slice(0, 5) || '19:30'
              : m.startTime;
            const startDateFormatted = m.startTime.includes('T')
              ? m.startTime.split('T')[0]
              : '2026-10-10';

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
                className={`w-full min-w-0 overflow-hidden p-5 sm:p-6 rounded-[22px] bg-white dark:bg-slate-900 border transition-all duration-200 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 flex flex-col justify-between cursor-pointer group space-y-4 ${
                  isFull
                    ? 'border-slate-300/80 dark:border-slate-700'
                    : 'border-slate-200/80 dark:border-slate-800 hover:shadow-md'
                }`}
              >
                {/* 1. Fila Superior: Fecha y Hora Simplificada + Badges de Plazas y Género (Una sola línea) */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 min-w-0 flex-1">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
                    <span className="text-[#0B1A2D] dark:text-white font-bold truncate whitespace-nowrap">
                      {formatSimplifiedMatchDate(m.startTime)}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                      {m.durationMinutes || 90} min
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isFull ? (
                      <span className="inline-flex items-center gap-1 bg-[#B7F229]/22 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-[#B7F229]/55 whitespace-nowrap shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5] shrink-0" />
                        <span>Completa</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0 tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B7F229] shrink-0"></span>
                        <span>{openSlots} {openSlots === 1 ? 'libre' : 'libres'}</span>
                      </span>
                    )}

                    <span className="bg-[#8B5CF6]/10 text-[#8B5CF6] dark:text-[#a78bfa] text-[11px] font-semibold px-2 py-0.5 sm:py-1 rounded-md whitespace-nowrap shrink-0">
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
                      className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium line-clamp-2 break-words min-w-0"
                      title={organizerDisplay}
                    >
                      {organizerDisplay}
                    </p>
                    {isMultiVenue && (m.venueShortName || m.venueName) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B1A2D]/5 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[11px] border border-slate-200/80 dark:border-[#B7F229]/30 shrink-0 whitespace-nowrap">
                        <Building2 className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                        <span className="truncate max-w-[90px]">{m.venueShortName || m.venueName}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* 3. Nivel ELO & Desglose de Precios (Socio / No socio) */}
                <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-slate-50 dark:bg-slate-950/70 rounded-xl text-xs sm:text-sm border border-slate-100 dark:border-slate-800/80 min-w-0">
                  <div className="font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 min-w-0">
                    <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold whitespace-nowrap">Nivel:</span>
                    <span className="text-[#0B1A2D] dark:text-white font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200/60 dark:border-slate-800 shadow-2xs text-xs sm:text-[13px] whitespace-nowrap tabular-nums">
                      {m.minLevel.toFixed(2)} – {m.maxLevel.toFixed(2)}
                    </span>
                  </div>

                  <div className="text-right flex flex-col items-end leading-tight space-y-0.5 shrink-0">
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Socio:</span>
                      <span className="text-sm sm:text-base font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                        {formatEuro(socioPrice)}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">No socio:</span>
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
                          title={`${p.name} · Nivel ${p.level.toFixed(2)} (${p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambas'})`}
                        >
                          <div
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${
                              idx === 0 ? 'bg-[#0B1A2D]' : 'bg-slate-700 dark:bg-slate-800'
                            } text-white font-bold text-xs flex items-center justify-center shadow-xs border border-white/20`}
                          >
                            {p.name.slice(0, 2).toUpperCase()}
                          </div>
                          <span className="absolute -bottom-1 -right-1 bg-slate-700 text-[9px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-slate-900">
                            {p.position === 'drive' ? 'D' : p.position === 'reves' ? 'R' : 'A'}
                          </span>
                        </div>
                      ))}

                      {/* Plazas libres con placeholder circular interactivo */}
                      {Array.from({ length: openSlots }).map((_, emptyIdx) => (
                        <button
                          key={`empty-${emptyIdx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMatchForAdd(m);
                          }}
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:border-slate-400 dark:hover:border-slate-500 transition-colors cursor-pointer bg-slate-50/50 dark:bg-slate-800/40 shrink-0"
                          title="Inscribir jugador en esta plaza"
                        >
                          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 stroke-[2.5]" />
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
                      <span className="inline-flex items-center gap-1 font-bold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{pendingReqsCount} solicitud{pendingReqsCount > 1 ? 'es' : ''} pendiente{pendingReqsCount > 1 ? 's' : ''}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* 5. Footer de Acciones Rápidas (Fluido 100% ancho sin desbordamiento) */}
                <div className="w-full flex items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800/80 min-w-0">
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
                      className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/60 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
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
                      className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/60 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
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
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] h-11 px-4 bg-[#0B1A2D] hover:bg-[#132A45] text-white rounded-full text-xs sm:text-[13px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[2.5] shrink-0" />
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

      {/* ======================================================================
          MODAL 1: DETALLE COMPLETO DE PARTIDA Y GESTIÓN DE SOLICITUDES (MINIMALISTA)
          ====================================================================== */}
      {selectedMatchForDetail && (() => {
        const matchDetailSocioPrice =
          selectedMatchForDetail.memberPricePerPlayer !== undefined && selectedMatchForDetail.memberPricePerPlayer > 0
            ? selectedMatchForDetail.memberPricePerPlayer
            : Math.max(0, selectedMatchForDetail.pricePerPlayer - 1.5);
        const matchDetailRequests = selectedMatchForDetail.slotRequests || [];
        const pendingRequests = matchDetailRequests.filter((r) => r.status === 'pending');

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Detalles de Partida"
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-slate-950/70 dark:bg-black/85 backdrop-blur-md p-0 sm:p-4 lg:p-6 overflow-hidden animate-in fade-in duration-200"
            onClick={closeMatchDetail}
          >
            <div
              className="w-full sm:max-w-2xl max-h-[92dvh] sm:max-h-[90vh] bg-white dark:bg-[#071220] border-t sm:border border-slate-200/90 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-slate-100 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Barra de arrastre en móvil */}
              <div className="w-11 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 mb-0.5 sm:hidden shrink-0" />

              {/* Cabecera limpia */}
              <header className="px-5 sm:px-6 py-3.5 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-4 bg-white dark:bg-[#071220] shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0B1A2D] dark:text-white leading-tight truncate">
                      {selectedMatchForDetail.courtName}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#0E2239] text-[11px] font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                      {selectedMatchForDetail.players.length}/4
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {formatModalDateEs(selectedMatchForDetail.startTime)} · {formatMatchTimeWithDuration(selectedMatchForDetail.startTime, selectedMatchForDetail.durationMinutes)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeMatchDetail}
                  className="w-11 h-11 rounded-full bg-slate-50 dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer active:scale-95 shrink-0"
                  aria-label="Cerrar detalles de partida"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>

              {/* Cuerpo scrollable separado por espacio y líneas finas */}
              <div className="px-5 sm:px-6 py-4 sm:py-5 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-[#1A314D] text-xs flex-1">
                {/* BLOQUE PRIORITARIO AL PRINCIPIO: SOLICITUDES PENDIENTES */}
                {pendingRequests.length > 0 && (
                  <section className="pb-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Clock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD] truncate tabular-nums">
                          Solicitudes pendientes ({pendingRequests.length})
                        </span>
                      </div>
                      {selectedMatchForDetail.players.length < 4 && (
                        <button
                          type="button"
                          onClick={() => setSlotRequestTargetMatch(selectedMatchForDetail)}
                          className="text-[11px] font-bold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer shrink-0"
                        >
                          + Nueva solicitud
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-[#8B5CF6]/20 rounded-[20px] border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/15 overflow-hidden">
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
                                Nivel {req.playerLevel.toFixed(2)} · {req.position === 'reves' ? 'Revés' : req.position === 'both' ? 'Ambas' : 'Drive'} · {req.requestedAt}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAcceptSlotRequest(selectedMatchForDetail.id, req.id)}
                              className="min-h-[40px] px-4 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition cursor-pointer"
                            >
                              Aceptar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectSlotRequest(selectedMatchForDetail.id, req.id)}
                              className="min-h-[40px] px-4 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-slate-700 dark:text-slate-300 font-bold text-xs transition cursor-pointer"
                            >
                              Rechazar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* METADATOS, NIVEL, PLAZAS Y TARIFAS SOCIO / NO SOCIO */}
                <section className={`${pendingRequests.length > 0 ? 'py-4' : 'pb-4'} space-y-3`}>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {isMultiVenue && (selectedMatchForDetail.venueShortName || selectedMatchForDetail.venueName) && (
                      <>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#0B1A2D] dark:text-slate-200">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{selectedMatchForDetail.venueShortName || selectedMatchForDetail.venueName}</span>
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                      </>
                    )}
                    <span>
                      {selectedMatchForDetail.gender === 'female' ? 'Femenina' : selectedMatchForDetail.gender === 'mixed' ? 'Mixta' : 'Masculina'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {selectedMatchForDetail.mode === 'friendly' ? 'Amistoso' : 'Competitivo (ELO)'}
                    </span>
                    {selectedMatchForDetail.visibility === 'group' && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                          {selectedMatchForDetail.restrictedGroupName || 'Grupo'}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Plazas</span>
                      <span className="text-base tabular-nums font-extrabold text-[#0B1A2D] dark:text-white mt-0.5 block">
                        {selectedMatchForDetail.players.length} / 4
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Nivel ELO</span>
                      <span className="text-base tabular-nums font-extrabold text-[#0B1A2D] dark:text-white mt-0.5 block">
                        {selectedMatchForDetail.minLevel.toFixed(2)} – {selectedMatchForDetail.maxLevel.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Precio Socio</span>
                      <span className="text-base tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] mt-0.5 block">
                        {formatEuro(matchDetailSocioPrice)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Precio No socio</span>
                      <span className="text-base tabular-nums font-extrabold text-slate-700 dark:text-slate-200 mt-0.5 block">
                        {formatEuro(selectedMatchForDetail.pricePerPlayer)}
                      </span>
                    </div>
                  </div>
                </section>

                {/* JUGADORES INSCRITOS Y PLAZAS LIBRES */}
                <section className="py-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Jugadores ({selectedMatchForDetail.players.length} / 4)
                    </span>
                    {selectedMatchForDetail.players.length < 4 && (
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                        {4 - selectedMatchForDetail.players.length} {4 - selectedMatchForDetail.players.length === 1 ? 'plaza libre' : 'plazas libres'}
                      </span>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {selectedMatchForDetail.players.map((p, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedMatchForDetail(null);
                            navigateToPlayerProfile(p.name, 'matches');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              setSelectedMatchForDetail(null);
                              navigateToPlayerProfile(p.name, 'matches');
                            }
                          }}
                          className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
                        >
                          <PlayerAvatar
                            name={p.name}
                            avatar={(p as { avatar?: string }).avatar}
                            customers={customers}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#0B1A2D] dark:text-white group-hover:underline line-clamp-2 break-words" title={p.name}>
                              {p.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                              Nivel {p.level.toFixed(2)} · {p.position === 'reves' ? 'Revés' : p.position === 'drive' ? 'Drive' : 'Ambas'}
                              {p.customPrice ? ` · ${formatEuro(p.customPrice)}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {p.paid ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#B7F229]/22 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/55 flex items-center gap-1">
                              <Check className="w-3 h-3 stroke-[2.5]" />
                              <span>Pagado</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handlePayPlayerShare(selectedMatchForDetail.id, p.name)}
                              className="min-h-[40px] px-3.5 py-1 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white font-bold text-[11px] transition cursor-pointer flex items-center gap-1.5"
                              title="Cobrar cuota en TPV o saldo"
                            >
                              <Wallet className="w-3 h-3" />
                              <span>Cobrar</span>
                            </button>
                          )}

                          {(selectedMatchForDetail.status === 'open' || selectedMatchForDetail.players.length < 4) && (
                            <div className="flex items-center gap-1 pl-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const m = selectedMatchForDetail;
                                  setReplacingPlayerName(p.name);
                                  setSelectedMatchForDetail(null);
                                  setSelectedMatchForAdd(m);
                                }}
                                className="w-11 h-11 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-[#0E2239] flex items-center justify-center transition cursor-pointer"
                                title={`Reemplazar a ${p.name}`}
                                aria-label={`Reemplazar a ${p.name}`}
                              >
                                <UserPlus className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  leaveOpenMatch(selectedMatchForDetail.id, p.name);
                                  setSelectedMatchForDetail((prev) =>
                                    prev ? { ...prev, players: prev.players.filter((pl) => pl.name !== p.name), status: 'open' } : null
                                  );
                                }}
                                className="w-11 h-11 rounded-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition cursor-pointer"
                                title={`Quitar a ${p.name}`}
                                aria-label={`Quitar a ${p.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Plazas libres con botón Invitar */}
                    {Array.from({ length: Math.max(0, 4 - selectedMatchForDetail.players.length) }).map((_, emptyIdx) => (
                      <div
                        key={`slot-${emptyIdx}`}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center tabular-nums text-[11px] text-slate-400 shrink-0">
                            {selectedMatchForDetail.players.length + emptyIdx + 1}
                          </div>
                          <span className="font-medium text-slate-500 dark:text-slate-400">
                            Plaza libre
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const m = selectedMatchForDetail;
                            setSelectedMatchForDetail(null);
                            setSelectedMatchForAdd(m);
                          }}
                          className="min-h-[42px] px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-xs cursor-pointer active:scale-95 transition"
                        >
                          Invitar
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* HISTORIAL DE SOLICITUDES / NUEVA SOLICITUD (si no había pendientes arriba o ya se resolvieron) */}
                {(pendingRequests.length === 0 || matchDetailRequests.some((r) => r.status !== 'pending')) && (
                  <section className="pt-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Solicitudes de nivel ({matchDetailRequests.length})
                      </span>
                      {selectedMatchForDetail.players.length < 4 && (
                        <button
                          type="button"
                          onClick={() => setSlotRequestTargetMatch(selectedMatchForDetail)}
                          className="text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer shrink-0"
                        >
                          + Solicitar nivel
                        </button>
                      )}
                    </div>

                    {matchDetailRequests.filter((r) => r.status !== 'pending').length === 0 ? (
                      <p className="text-[11px] text-slate-400">
                        No hay solicitudes pendientes.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                        {matchDetailRequests
                          .filter((r) => r.status !== 'pending')
                          .map((req) => (
                            <div key={req.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                              <div className="min-w-0">
                                <span className="font-semibold text-[#0B1A2D] dark:text-white line-clamp-2 break-words block" title={req.playerName}>{req.playerName}</span>
                                <span className="text-[11px] text-slate-400 tabular-nums">
                                  Nivel {req.playerLevel.toFixed(2)} · {req.position === 'reves' ? 'Revés' : req.position === 'both' ? 'Ambas' : 'Drive'}
                                </span>
                              </div>
                              {req.status === 'accepted' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#B7F229]/22 dark:bg-[#B7F229]/20 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold">
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                  <span>Aceptada</span>
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0E2239] text-slate-500 text-[11px] font-bold">
                                  Rechazada
                                </span>
                              )}
                            </div>
                          ))}
                      </div>
                    )}
                  </section>
                )}
              </div>

              {/* Barra inferior: 1 botón principal ("Compartir por WhatsApp") + menú ··· */}
              <footer className="sticky bottom-0 px-5 sm:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-[#1A314D] bg-white dark:bg-[#071220] shrink-0">
                <div className="flex items-center gap-2 max-w-full">
                  <button
                    type="button"
                    onClick={() => {
                      const m = selectedMatchForDetail;
                      const openSlotsCount = Math.max(1, 4 - m.players.length);
                      const timeStr = extractTimeHmSafe(m.startTime, '19:30');
                      const dateStr = formatModalDateEs(m.startTime, { compact: true });
                      const url = `https://${clubHostname}/partida/${m.id}`;
                      const text = `🎾 *PARTIDA EN ${currentTenant.name.toUpperCase()}*\n📍 ${m.courtName}\n🗓 ${dateStr} · ${timeStr} h\n🎯 Nivel ${m.minLevel.toFixed(2)} – ${m.maxLevel.toFixed(2)}\n👥 Plazas: ${m.players.length}/4 (${openSlotsCount} libre${openSlotsCount > 1 ? 's' : ''})\n💳 Socio ${formatEuro(matchDetailSocioPrice)} · No socio ${formatEuro(m.pricePerPlayer)}\n\n👉 Apúntate aquí: ${url}`;
                      if (typeof window !== 'undefined') {
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                      }
                      triggerDemoToast('WhatsApp listo', `Enlace de convocatoria preparado para ${m.courtName}.`, 'success');
                    }}
                    className="flex-1 min-w-0 min-h-[48px] h-12 px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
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
                          : 'bg-slate-50 hover:bg-slate-100 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300'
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
                        <div className="absolute right-0 bottom-full mb-2 w-60 max-w-[calc(100vw-2rem)] rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/90 dark:border-[#1A314D] shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleOpenShareNotifyHub(selectedMatchForDetail);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Share2 className="w-4 h-4 text-slate-500" />
                            <span>Difundir por otros canales</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleCopyMatchLink(selectedMatchForDetail.id);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Copy className="w-4 h-4 text-slate-500" />
                            <span>Copiar enlace</span>
                          </button>
                          {selectedMatchForDetail.players.length < 4 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowMatchMoreActions(false);
                                handleOpenNotifyGroup(selectedMatchForDetail);
                              }}
                              className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                            >
                              <Megaphone className="w-4 h-4 text-slate-500" />
                              <span>Notificar a grupo</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              handleOpenEditMatch(selectedMatchForDetail);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 text-xs font-bold flex items-center gap-2.5 transition cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4 text-slate-500" />
                            <span>Editar partida</span>
                          </button>
                          <div className="h-px bg-slate-100 dark:bg-[#1A314D] my-1" />
                          <button
                            type="button"
                            onClick={() => {
                              setShowMatchMoreActions(false);
                              setMatchToDelete(selectedMatchForDetail);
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
              </footer>
            </div>
          </div>
        );
      })()}

      {/* ======================================================================
          MODAL A PANTALLA COMPLETA (FULL-SCREEN SHEET): NUEVA PARTIDA
          ====================================================================== */}
      <NewMatchModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        defaultVenueId={selectedVenueId !== 'all' ? selectedVenueId : undefined}
      />

      {/* ======================================================================
          MODAL 3: INSCRIBIR O INVITAR JUGADOR (Socio Registrado / WhatsApp / Email)
          ====================================================================== */}
      {selectedMatchForAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Inscribir o Invitar Jugador
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedMatchForAdd.courtName} · Nivel {selectedMatchForAdd.minLevel.toFixed(2)} - {selectedMatchForAdd.maxLevel.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatchForAdd(null)}
                className="w-11 h-11 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pestañas de modo de inscripción */}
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
              {/* Opción A: Desplegable con buscador de socios registrados */}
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white font-bold focus:outline-none focus:border-[#8B5CF6]"
                  >
                    {registeredClubMembers.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Opción B: Enviar invitación externa por WhatsApp o Email */}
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6]"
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
                          : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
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
                          : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Opción C: Invitado Manual */}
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white font-bold focus:outline-none focus:border-[#8B5CF6]"
                    required
                  />
                </div>
              )}

              {/* Nivel y Posición */}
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:border-[#8B5CF6]"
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                  >
                    <option value="both">Indiferente / Ambas</option>
                    <option value="drive">Drive (Derecha)</option>
                    <option value="reves">Revés (Izquierda)</option>
                  </select>
                </div>
              </div>

              {/* Ajuste de cobro específico por jugador (Requisito Bloque 2) */}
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white tabular-nums focus:outline-none focus:border-[#8B5CF6]"
                  />
                  <span className="text-xs text-slate-400 font-bold shrink-0">€</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedMatchForAdd(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full border border-slate-200 dark:border-[#1A314D] font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  {t('matches.cancelBtn', 'Cancelar')}
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-xs shadow-sm transition cursor-pointer active:scale-95"
                >
                  {inviteTab === 'external' ? 'Enviar Invitación' : 'Confirmar Jugador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL 4: SOLICITUD DE PLAZA POR NIVEL (Si nivel es diferente)
          ====================================================================== */}
      {slotRequestTargetMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {t('matches.requestSlotModalTitle', 'Solicitud de Plaza por Nivel')}
                </h3>
                <p className="text-xs text-slate-500">
                  {slotRequestTargetMatch.courtName} · Rango {slotRequestTargetMatch.minLevel.toFixed(2)} - {slotRequestTargetMatch.maxLevel.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlotRequestTargetMatch(null)}
                className="w-11 h-11 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[15px] font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Nivel ELO Actual</label>
                  <input
                    type="number"
                    step="0.05"
                    min="1.0"
                    max="7.0"
                    required
                    value={reqPlayerLevel}
                    onChange={(e) => setReqPlayerLevel(parseFloat(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Posición</label>
                  <select
                    value={reqPlayerPosition}
                    onChange={(e) => setReqPlayerPosition(e.target.value as any)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white"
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
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold shadow-sm cursor-pointer active:scale-95"
                >
                  Enviar Solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL 5: EDICIÓN COMPLETA DE PARTIDA ABIERTA
          ====================================================================== */}
      {editingMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] shadow-2xl p-6 sm:p-7 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1A314D] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-[#132A45] text-[#0B1A2D] dark:text-[#B7F229]">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0B1A2D] dark:text-white">
                    Editar Datos de la Partida
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Modifica pista, horario, nivel ELO y tarifas de la convocatoria
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingMatch(null)}
                className="w-11 h-11 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditMatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Pista Asignada
                </label>
                <select
                  value={editFormData.courtId}
                  onChange={(e) => setEditFormData({ ...editFormData, courtId: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white tabular-nums"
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
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white tabular-nums"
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
                    className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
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
                    className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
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
                    className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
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
                    className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Género
                  </label>
                  <select
                    value={editFormData.gender}
                    onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value as any })}
                    className="w-full min-h-[44px] px-2.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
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
                    className="w-full min-h-[44px] px-2.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] font-bold text-[#0B1A2D] dark:text-white"
                  >
                    <option value="competitive">Competitivo</option>
                    <option value="friendly">Amistoso</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMatch(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold shadow-sm cursor-pointer active:scale-95"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL 6: CONFIRMACIÓN PREVIA PARA ELIMINAR PARTIDA ABIERTA
          ====================================================================== */}
      {matchToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-[20px] bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  ¿Eliminar Partida Abierta?
                </h3>
                <p className="text-xs text-slate-500">
                  Esta acción no se puede deshacer
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-[20px] bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-xs text-rose-800 dark:text-rose-300 space-y-1 leading-relaxed">
              <p>
                Se cancelará la partida programada en <strong>{matchToDelete.courtName}</strong> a las <strong>{formatTime24h(matchToDelete.startTime)}</strong> ({formatDateDdMmYyyy(matchToDelete.startTime)}).
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                Se liberará el hueco en el cuadrante de reservas y se notificará la cancelación a los {matchToDelete.players.length} jugadores convocados.
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setMatchToDelete(null)}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteOpenMatch(matchToDelete.id);
                  setMatchToDelete(null);
                  setSelectedMatchForDetail(null);
                }}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-black shadow-md transition active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sí, Eliminar Partida</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL 7: CONVOCATORIA INSTANTÁNEA A GRUPO DE JUGADORES (SUSTITUTO WHATSAPP)
          ====================================================================== */}
      {notifyGroupMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] shadow-2xl p-6 sm:p-7 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1A314D] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] shadow-xs">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0B1A2D] dark:text-white">
                    Notificar a Grupo de Jugadores
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Sustituto oficial de grupos de WhatsApp con reserva y cobro directo a 1/4.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotifyGroupMatch(null)}
                className="w-11 h-11 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ficha Resumen de la Partida */}
            <div className="p-3.5 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-[#0B1A2D] dark:text-white">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>{notifyGroupMatch.courtName} · {notifyGroupMatch.startTime.replace('T', ' ')}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#C4B5FD] font-bold text-[10px] tabular-nums">
                  {4 - notifyGroupMatch.players.length} plazas libres
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/80 dark:border-[#1A314D]">
                <span>Rango requerido: <strong className="tabular-nums">{notifyGroupMatch.minLevel.toFixed(2)} - {notifyGroupMatch.maxLevel.toFixed(2)}</strong></span>
                <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                  {formatEuro(notifyGroupMatch.pricePerPlayer)}/jugador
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6] font-bold"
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
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6] font-bold"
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
                    Convocatoria oficial con enlace directo para que los jugadores acepten plaza y paguen su 1/4 parte.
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mensaje para los Jugadores *
                </label>
                <textarea
                  rows={3}
                  required
                  value={convocatoriaCustomMessage}
                  onChange={(e) => setConvocatoriaCustomMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#8B5CF6]"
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
                  <div className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={convocatoriaChannels.includes('push')}
                      onChange={(e) => {
                        if (e.target.checked) setConvocatoriaChannels([...convocatoriaChannels, 'push']);
                        else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'push'));
                      }}
                      className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                    />
                    <span className="text-[11px] font-bold">App Push</span>
                  </div>

                  <div className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={convocatoriaChannels.includes('email')}
                      onChange={(e) => {
                        if (e.target.checked) setConvocatoriaChannels([...convocatoriaChannels, 'email']);
                        else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'email'));
                      }}
                      className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                    />
                    <span className="text-[11px] font-bold">Email Club</span>
                  </div>

                  <div className="p-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={convocatoriaChannels.includes('whatsapp')}
                      onChange={(e) => {
                        if (e.target.checked) setConvocatoriaChannels([...convocatoriaChannels, 'whatsapp']);
                        else setConvocatoriaChannels(convocatoriaChannels.filter((c) => c !== 'whatsapp'));
                      }}
                      className="w-4 h-4 rounded accent-[#0B1A2D] dark:accent-[#B7F229]"
                    />
                    <span className="text-[11px] font-bold">WhatsApp</span>
                  </div>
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

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setNotifyGroupMatch(null)}
                  className="min-h-[48px] px-5 py-2.5 rounded-full bg-slate-100 dark:bg-[#132A45] text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>Lanzar Convocatoria a Grupo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL 8: COMPARTIR Y NOTIFICAR PARTIDA
          ====================================================================== */}
      {shareNotifyMatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compartir / Notificar Partida"
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/70 dark:bg-black/85 backdrop-blur-md p-0 sm:p-4 lg:p-6 overflow-hidden animate-in fade-in duration-200"
          onClick={() => setShareNotifyMatch(null)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[92dvh] sm:max-h-[90vh] bg-white dark:bg-[#071220] border-t sm:border border-slate-200/90 dark:border-[#1A314D] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-slate-100 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Barra de arrastre en móvil */}
            <div className="w-11 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2.5 mb-0.5 sm:hidden shrink-0" />

            {/* Cabecera limpia alineada con Panel de Control */}
            <header className="px-5 sm:px-6 py-3.5 border-b border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-4 bg-white dark:bg-[#071220] shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0B1A2D] dark:text-white leading-tight truncate">
                  Compartir / Notificar
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                  {shareNotifyMatch.courtName} · Play! #{shareNotifyMatch.id.slice(-6).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareNotifyMatch(null)}
                className="w-11 h-11 rounded-full bg-slate-50 dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer active:scale-95 shrink-0"
                aria-label="Cerrar compartir partida"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            {/* Cuerpo scrollable */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 overflow-y-auto overscroll-contain flex-1 space-y-4 text-xs">
              {/* Resumen de la Partida + Jugadores Inscritos */}
              <div className="p-3.5 rounded-[20px] bg-slate-50/80 dark:bg-[#0E2239]/50 border border-slate-200/80 dark:border-[#1A314D] space-y-2.5">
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
                    Nivel <strong className="text-[#0B1A2D] dark:text-white">{shareNotifyMatch.minLevel.toFixed(2)} - {shareNotifyMatch.maxLevel.toFixed(2)}</strong>
                  </span>
                  <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                    {formatEuro(shareNotifyMatch.pricePerPlayer)}/jugador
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
                          {shareNotifyMatch.minLevel.toFixed(2)} - {shareNotifyMatch.maxLevel.toFixed(2)}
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
                              {p.name} (Nivel {p.level.toFixed(2)} · {p.phone})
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
            </div>

            {/* Barra de acciones inferior coherente */}
            <footer className="px-5 sm:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-[#1A314D] bg-white dark:bg-[#071220] shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  form="share-notify-form"
                  className="flex-1 min-h-[48px] h-12 px-5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-sm transition shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <Send className="w-4 h-4 text-[#0B1A2D] shrink-0" />
                  <span className="truncate">
                    Enviar por {shareChannel === 'whatsapp' ? 'WhatsApp' : shareChannel === 'email' ? 'Email' : 'Push'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShareNotifyMatch(null)}
                  className="min-h-[48px] h-12 px-5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#0E2239] dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs cursor-pointer transition shrink-0"
                >
                  Cancelar
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMatches;
