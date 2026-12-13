import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Tournament, RegisteredPair } from '../../types/database';
import {
  Trophy,
  Plus,
  Calendar,
  Award,
  Users,
  Search,
  Eye,
  Clock,
  MapPin,
  ChevronRight,
  TrendingUp,
  ArrowRight,
  Shield,
  Medal,
  Radio,
  Edit3,
  TrendingDown,
  Minus,
  Save,
  Share2,
  FileText,
  List,
  GitBranch,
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
  ADMIN_INPUT_CLASS,
  ADMIN_SEARCH_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
  AdminCollapsibleTitle,
  AdminTaskSheet,
} from './AdminUI';
import { formatEuro, formatIntegerEs } from '../../lib/format';

export interface ProBracketMatch {
  id: string;
  category: string;
  round: 'Cuartos' | 'Semifinal' | 'Final';
  matchIndex: number;
  seed1?: string;
  team1: string;
  seed2?: string;
  team2: string;
  status: 'live' | 'completed' | 'scheduled';
  liveStatusLabel?: string;
  courtName: string;
  scheduledTime: string;
  set1Team1?: number;
  set1Team2?: number;
  set2Team1?: number;
  set2Team2?: number;
  set3Team1?: number;
  set3Team2?: number;
  winner?: 1 | 2;
}

const INITIAL_PRO_BRACKETS: ProBracketMatch[] = [
  // 1ª Categoría Masculina
  {
    id: 'b-1',
    category: '1ª Categoría Masculina',
    round: 'Cuartos',
    matchIndex: 1,
    seed1: 'CS1',
    team1: 'Carlos Méndez / Diego Soto',
    team2: 'Javier Fraga / Alberto Pena',
    status: 'completed',
    courtName: 'Pista 1 Central',
    scheduledTime: 'Viernes 18:00',
    set1Team1: 6,
    set1Team2: 4,
    set2Team1: 7,
    set2Team2: 5,
    winner: 1,
  },
  {
    id: 'b-2',
    category: '1ª Categoría Masculina',
    round: 'Cuartos',
    matchIndex: 2,
    seed1: 'CS4',
    team1: 'Lucas Gómez / Elena Permuy',
    team2: 'Lucas Dopico / Sara Fandiño',
    status: 'completed',
    courtName: 'Pista 2 Panorámica',
    scheduledTime: 'Viernes 19:30',
    set1Team1: 6,
    set1Team2: 3,
    set2Team1: 6,
    set2Team2: 2,
    winner: 1,
  },
  {
    id: 'b-3',
    category: '1ª Categoría Masculina',
    round: 'Cuartos',
    matchIndex: 3,
    seed1: 'CS2',
    team1: 'Mateo Varela / Rubén Loureiro',
    team2: 'Brais Barreiro / Marcos Castro',
    status: 'completed',
    courtName: 'Pista 1 Central',
    scheduledTime: 'Viernes 21:00',
    set1Team1: 6,
    set1Team2: 1,
    set2Team1: 6,
    set2Team2: 2,
    winner: 1,
  },
  {
    id: 'b-4',
    category: '1ª Categoría Masculina',
    round: 'Cuartos',
    matchIndex: 4,
    seed1: 'CS3',
    team1: 'Pablo Rey Jr. / Manuel Permuy Jr.',
    team2: 'David Morales / Iván Blanco',
    status: 'completed',
    courtName: 'Pista 3 Indoor Pro',
    scheduledTime: 'Sábado 10:00',
    set1Team1: 7,
    set1Team2: 6,
    set2Team1: 3,
    set2Team2: 6,
    set3Team1: 6,
    set3Team2: 4,
    winner: 1,
  },
  {
    id: 'b-5',
    category: '1ª Categoría Masculina',
    round: 'Semifinal',
    matchIndex: 1,
    seed1: 'CS1',
    team1: 'Carlos Méndez / Diego Soto',
    team2: 'Lucas Gómez / Elena Permuy',
    status: 'live',
    liveStatusLabel: 'Set 2 en juego (4-3)',
    courtName: 'Pista 1 Central',
    scheduledTime: 'Sábado 17:30',
    set1Team1: 6,
    set1Team2: 3,
    set2Team1: 4,
    set2Team2: 3,
  },
  {
    id: 'b-6',
    category: '1ª Categoría Masculina',
    round: 'Semifinal',
    matchIndex: 2,
    seed1: 'CS2',
    team1: 'Mateo Varela / Rubén Loureiro',
    team2: 'Pablo Rey Jr. / Manuel Permuy Jr.',
    status: 'scheduled',
    courtName: 'Pista 2 Panorámica',
    scheduledTime: 'Sábado 19:00',
  },
  {
    id: 'b-7',
    category: '1ª Categoría Masculina',
    round: 'Final',
    matchIndex: 1,
    team1: 'Ganador Semifinal 1',
    team2: 'Ganador Semifinal 2',
    status: 'scheduled',
    courtName: 'Pista 1 Central',
    scheduledTime: 'Domingo 12:00',
  },

  // 2ª Categoría Masculina
  {
    id: 'b-8',
    category: '2ª Categoría Masculina',
    round: 'Cuartos',
    matchIndex: 1,
    team1: 'Rodrigo Suárez / Hugo Paz',
    team2: 'Pedro Míguez / Lucas Ramos',
    status: 'completed',
    courtName: 'Pista 3 Indoor Pro',
    scheduledTime: 'Viernes 17:00',
    set1Team1: 6,
    set1Team2: 2,
    set2Team1: 6,
    set2Team2: 4,
    winner: 1,
  },
  {
    id: 'b-9',
    category: '2ª Categoría Masculina',
    round: 'Cuartos',
    matchIndex: 2,
    team1: 'Marcos Vello / Juan Freire',
    team2: 'Alejandro Ramos / Óscar Díaz',
    status: 'completed',
    courtName: 'Pista 4 Cubierta',
    scheduledTime: 'Viernes 18:30',
    set1Team1: 6,
    set1Team2: 4,
    set2Team1: 7,
    set2Team2: 5,
    winner: 1,
  },
  {
    id: 'b-10',
    category: '2ª Categoría Masculina',
    round: 'Semifinal',
    matchIndex: 1,
    team1: 'Rodrigo Suárez / Hugo Paz',
    team2: 'Marcos Vello / Juan Freire',
    status: 'scheduled',
    courtName: 'Pista 3 Indoor Pro',
    scheduledTime: 'Sábado 16:00',
  },
  {
    id: 'b-11',
    category: '2ª Categoría Masculina',
    round: 'Final',
    matchIndex: 1,
    team1: 'Ganador Semifinal 1',
    team2: 'Ganador Semifinal 2',
    status: 'scheduled',
    courtName: 'Pista 2 Panorámica',
    scheduledTime: 'Domingo 10:30',
  },
];

export const AdminTournaments: React.FC = () => {
  const {
    tournaments,
    courts,
    createBooking,
    triggerDemoToast,
    rankings,
    createRanking,
    customers,
    venues,
    isMultiVenue,
    selectedVenueId,
    t,
  } = useApp();

  const realVenues = (venues || []).filter((v) => v.id !== 'all');
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const venueCourts = courts.filter(
    (c) => !isMultiVenueActive || !c.venueId || c.venueId === effectiveVenueId
  );

  // Navigation tab: Competiciones vs Rankings
  const [activeTab, setActiveTab] = useState<'tournaments' | 'rankings'>('tournaments');
  const [selectedRankingCategoryFilter, setSelectedRankingCategoryFilter] = useState<string>('all');
  const [isCreateRankingModalOpen, setIsCreateRankingModalOpen] = useState(false);
  const [newRankingForm, setNewRankingForm] = useState({
    name: '',
    category: 'Absoluto',
    season: 'Temporada 2026',
    description: '',
  });

  // Selected tournament ID for detailed view
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);

  // Sub-tab inside the dedicated detail view
  const [detailSubTab, setDetailSubTab] = useState<'info' | 'draws' | 'schedule' | 'inscriptions'>('info');
  const [selectedDrawCategory, setSelectedDrawCategory] = useState<string>('1ª Categoría Masculina');
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState<'all' | 'live' | 'scheduled' | 'completed'>('all');

  // Modo de visualización de cuadro: 'horizontal' (árbol deslizante) vs 'list' (columnas)
  const [bracketViewMode, setBracketViewMode] = useState<'horizontal' | 'list'>('horizontal');

  // Modal de detalles del partido
  const [selectedBracketMatchForDetail, setSelectedBracketMatchForDetail] = useState<ProBracketMatch | null>(null);

  const [posterModalUrl, setPosterModalUrl] = useState<string | null>(null);
  const [tournamentSearch, setTournamentSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'registration_open' | 'in_progress' | 'completed'>('all');

  // Interactive Brackets State
  const [brackets, setBrackets] = useState<ProBracketMatch[]>(INITIAL_PRO_BRACKETS);
  const [editingScoreMatch, setEditingScoreMatch] = useState<ProBracketMatch | null>(null);
  const [scoreForm, setScoreForm] = useState({
    set1Team1: 6,
    set1Team2: 4,
    set2Team1: 6,
    set2Team2: 3,
    set3Team1: 0,
    set3Team2: 0,
    status: 'completed' as 'live' | 'completed' | 'scheduled',
    winner: 1 as 1 | 2,
  });

  // Global Inscription Modal State
  const [isInscriptionModalOpen, setIsInscriptionModalOpen] = useState(false);
  const [selectedTournamentForInscription, setSelectedTournamentForInscription] = useState<string>(
    tournaments[0]?.id || ''
  );
  const [pairCategory, setPairCategory] = useState<string>('1ª Categoría Masculina');
  const [player1Name, setPlayer1Name] = useState('Carlos Méndez');
  const [player2Name, setPlayer2Name] = useState('Diego Soto');
  const [pairPaymentMethod, setPairPaymentMethod] = useState<'online' | 'club' | 'wallet'>('club');

  // Create Tournament Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDates, setNewDates] = useState('18 al 21 Noviembre 2026');
  const [newFormat, setNewFormat] = useState<'elimination' | 'league' | 'pozo' | 'league_and_elimination'>('elimination');
  const [newEntryFee, setNewEntryFee] = useState(25.0);

  // Club simulated members database for autocomplete
  const clubMembers = [
    { name: 'Carlos Méndez', email: 'carlos.mendez@galiciapadel.com', phone: '+34 611 22 33 44', level: 3.85 },
    { name: 'Diego Soto', email: 'diego.soto@email.es', phone: '+34 622 33 44 55', level: 3.9 },
    { name: 'Mateo Varela', email: 'mateo@padelsanmateo.es', phone: '+34 600 11 22 33', level: 5.5 },
    { name: 'Rosa Carballo', email: 'rosa.carballo@email.es', phone: '+34 633 11 44 22', level: 4.5 },
    { name: 'Laura Senra', email: 'laura.senra@padelsanmateo.es', phone: '+34 655 44 33 22', level: 5.0 },
    { name: 'Javier Fraga', email: 'javi.fraga@email.es', phone: '+34 644 55 66 77', level: 4.1 },
    { name: 'Rubén Loureiro', email: 'ruben.loureiro@email.es', phone: '+34 666 77 88 99', level: 4.5 },
  ];

  // Demo pairs list
  const [registeredPairs, setRegisteredPairs] = useState<RegisteredPair[]>([
    {
      id: 'pair-1',
      player1: { id: 'p1', name: 'Carlos Méndez', email: 'carlos.mendez@galiciapadel.com', phone: '+34 611 22 33 44', level: 3.85 },
      player2: { id: 'p2', name: 'Diego Soto', email: 'diego.soto@email.es', phone: '+34 622 33 44 55', level: 3.9 },
      category: '1ª Categoría Masculina',
      paymentStatus: 'paid',
      paymentMethod: 'club',
      status: 'confirmed',
      createdAt: '01/10/2026',
    },
    {
      id: 'pair-2',
      player1: { id: 'p3', name: 'Mateo Varela', email: 'mateo@padelsanmateo.es', phone: '+34 600 11 22 33', level: 5.5 },
      player2: { id: 'p4', name: 'Rubén Loureiro', email: 'ruben.loureiro@email.es', phone: '+34 666 77 88 99', level: 4.5 },
      category: '1ª Categoría Masculina',
      paymentStatus: 'paid',
      paymentMethod: 'online',
      status: 'confirmed',
      createdAt: '01/10/2026',
    },
    {
      id: 'pair-3',
      player1: { id: 'p5', name: 'Rosa Carballo', email: 'rosa.carballo@email.es', phone: '+34 633 11 44 22', level: 4.5 },
      player2: { id: 'p6', name: 'Laura Senra', email: 'laura.senra@padelsanmateo.es', phone: '+34 655 44 33 22', level: 5.0 },
      category: '1ª Categoría Femenina',
      paymentStatus: 'pending',
      paymentMethod: 'club',
      status: 'pending_partner',
      createdAt: '02/10/2026',
    },
  ]);

  const DEMO_PLAYER_AVATARS: Record<string, string> = {
    'Carlos Méndez': 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
    'Diego Soto': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    'Javier Fraga': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    'Alberto Pena': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    'Lucas Gómez': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    'Elena Permuy': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    'Lucas Dopico': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    'Sara Fandiño': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    'Mateo Varela': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    'Rubén Loureiro': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    'Brais Barreiro': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    'Marcos Castro': 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
    'Pablo Rey Jr.': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    'Manuel Permuy Jr.': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    'David Morales': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    'Iván Blanco': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  };

  const getPlayerAvatar = (name: string): string => {
    const cleanName = name.trim();
    if (DEMO_PLAYER_AVATARS[cleanName]) return DEMO_PLAYER_AVATARS[cleanName];
    const found = customers?.find((c) => c.name.toLowerCase() === cleanName.toLowerCase());
    if (found?.avatarUrl) return found.avatarUrl;
    return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';
  };

  // URL Sync
  useEffect(() => {
    const handleUrlTournament = () => {
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
      if (
        pathname.startsWith('/admin/competiciones/') ||
        pathname.startsWith('/gestion/competiciones/') ||
        pathname.startsWith('/gestion/torneos/') ||
        pathname.startsWith('/admin/torneos/')
      ) {
        const idOrSlug = pathname
          .replace('/admin/competiciones/', '')
          .replace('/gestion/competiciones/', '')
          .replace('/gestion/torneos/', '')
          .replace('/admin/torneos/', '')
          .trim()
          .toLowerCase();

        if (idOrSlug) {
          const found = tournaments.find(
            (item) =>
              item.id.toLowerCase() === idOrSlug ||
              item.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') === idOrSlug ||
              item.title.toLowerCase().includes(idOrSlug.replace(/-/g, ' '))
          );
          if (found) {
            setSelectedTournamentId(found.id);
            return;
          }
        }
      }

      if (
        pathname === '/admin/competiciones' ||
        pathname === '/gestion/competiciones' ||
        pathname === '/admin/torneos' ||
        pathname === '/gestion/torneos'
      ) {
        setSelectedTournamentId(null);
      }
    };

    handleUrlTournament();
    window.addEventListener('popstate', handleUrlTournament);
    return () => window.removeEventListener('popstate', handleUrlTournament);
  }, [tournaments]);

  const selectedTournament = tournaments.find((item) => item.id === selectedTournamentId) || tournaments[0];

  // Available categories for currently selected tournament in inscription modal
  const inscriptionTournament = tournaments.find((t) => t.id === selectedTournamentForInscription) || tournaments[0];
  const inscriptionAvailableCategories = inscriptionTournament?.categories?.map((c) => c.name) || [
    '1ª Categoría Masculina',
    '2ª Categoría Masculina',
    '1ª Categoría Femenina',
    '3ª Mixta Open',
  ];

  // Handle opening tournament detail
  const handleOpenDetail = (tournament: Tournament) => {
    setSelectedTournamentId(tournament.id);
    setDetailSubTab('info');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `/admin/competiciones/${tournament.id}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle back to competitions list
  const handleBackToList = () => {
    setSelectedTournamentId(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/admin/competiciones');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Block courts in agenda (scoped to active operational venue)
  const handleBlockCourtsInAgenda = () => {
    const pool = venueCourts.length > 0 ? venueCourts : courts;
    brackets.forEach((match, index) => {
      const targetCourt = pool.find((c) => c.name === match.courtName) || pool[index % pool.length];
      createBooking({
        courtId: targetCourt.id,
        courtName: targetCourt.name,
        creatorId: 'sys-tournament-block',
        creatorName: `Competición: ${selectedTournament.title} (${match.round})`,
        startTime: `2026-10-10T18:00:00Z`,
        endTime: `2026-10-10T19:30:00Z`,
        status: 'confirmed',
        totalPrice: 0,
        paymentStatus: 'paid',
        isSplitPayment: false,
        participants: [
          { name: match.team1, paid: true, amount: 0 },
          { name: match.team2, paid: true, amount: 0 },
        ],
        accessPin: 'TORNEO',
        notes: `Bloqueo para ${match.round}: ${match.team1} vs ${match.team2}`,
      });
    });

    triggerDemoToast(
      'Pistas Bloqueadas en Agenda',
      `Se han reservado y bloqueado ${brackets.length} franjas en la agenda para los cruces oficiales.`,
      'success'
    );
  };

  // Register pair submit
  const handleRegisterPair = (e: React.FormEvent) => {
    e.preventDefault();
    const p1 = clubMembers.find((m) => m.name === player1Name) || clubMembers[0];
    const p2 = clubMembers.find((m) => m.name === player2Name) || clubMembers[1];

    const newPair: RegisteredPair = {
      id: `pair-${Date.now()}`,
      player1: { id: `u-${Date.now()}-1`, name: p1.name, email: p1.email, phone: p1.phone, level: p1.level },
      player2: { id: `u-${Date.now()}-2`, name: p2.name, email: p2.email, phone: p2.phone, level: p2.level },
      category: pairCategory,
      paymentStatus: pairPaymentMethod === 'online' ? 'paid' : 'pending',
      paymentMethod: pairPaymentMethod === 'wallet' ? 'club' : pairPaymentMethod,
      status: 'confirmed',
      createdAt: 'Hoy',
    };

    setRegisteredPairs([newPair, ...registeredPairs]);
    setIsInscriptionModalOpen(false);

    triggerDemoToast(
      'Inscripción Registrada',
      `Pareja ${p1.name} y ${p2.name} inscrita en ${pairCategory} para "${inscriptionTournament.title}".`,
      'success'
    );
  };

  // Open Score Editor for Match
  const handleOpenScoreEditor = (match: ProBracketMatch) => {
    setEditingScoreMatch(match);
    setScoreForm({
      set1Team1: match.set1Team1 ?? 6,
      set1Team2: match.set1Team2 ?? 4,
      set2Team1: match.set2Team1 ?? 6,
      set2Team2: match.set2Team2 ?? 3,
      set3Team1: match.set3Team1 ?? 0,
      set3Team2: match.set3Team2 ?? 0,
      status: match.status,
      winner: match.winner ?? 1,
    });
  };

  // Save Score Submit
  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingScoreMatch) return;

    setBrackets((prev) =>
      prev.map((m) =>
        m.id === editingScoreMatch.id
          ? {
              ...m,
              status: scoreForm.status,
              winner: scoreForm.status === 'completed' ? scoreForm.winner : undefined,
              set1Team1: Number(scoreForm.set1Team1),
              set1Team2: Number(scoreForm.set1Team2),
              set2Team1: Number(scoreForm.set2Team1),
              set2Team2: Number(scoreForm.set2Team2),
              set3Team1: Number(scoreForm.set3Team1),
              set3Team2: Number(scoreForm.set3Team2),
            }
          : m
      )
    );

    triggerDemoToast(
      t('tournaments.save_score', 'Marcador Guardado'),
      `Resultado del partido actualizado en el cuadro eliminatorio.`,
      'success'
    );
    setEditingScoreMatch(null);
  };

  // Filter tournaments list (with concrete venue check if venueId present)
  const filteredTournaments = tournaments.filter((item) => {
    const itemVenueId = (item as { venueId?: string }).venueId;
    const matchVenue = !isMultiVenueActive || !itemVenueId || itemVenueId === effectiveVenueId;
    const matchSearch =
      item.title.toLowerCase().includes(tournamentSearch.toLowerCase()) ||
      item.description.toLowerCase().includes(tournamentSearch.toLowerCase()) ||
      (item.rankingCategory && item.rankingCategory.toLowerCase().includes(tournamentSearch.toLowerCase())) ||
      item.categories.some((cat) => cat.name.toLowerCase().includes(tournamentSearch.toLowerCase()));

    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchVenue && matchSearch && matchStatus;
  });

  // Filter brackets by category
  const filteredCategoryBrackets = brackets.filter((b) => b.category === selectedDrawCategory);

  // Handle create new ranking submit
  const handleCreateRankingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRankingForm.name.trim()) return;

    createRanking({
      name: newRankingForm.name.trim(),
      category: newRankingForm.category,
      season: newRankingForm.season,
      description: newRankingForm.description.trim() || 'Ranking oficial de competición y partidas puntuables.',
      active: true,
      linkedTournamentIds: [],
      leaderboard: [
        {
          id: `rkp-${Date.now()}-1`,
          rank: 1,
          playerId: 'p-1',
          playerName: 'Carlos Méndez',
          isMember: true,
          level: 4.85,
          points: 1250,
          matchesWon: 14,
          matchesPlayed: 16,
          streak: '5V',
        },
        {
          id: `rkp-${Date.now()}-2`,
          rank: 2,
          playerId: 'p-2',
          playerName: 'Pablo Vello',
          isMember: true,
          level: 4.80,
          points: 1080,
          matchesWon: 12,
          matchesPlayed: 15,
          streak: '3V',
        },
        {
          id: `rkp-${Date.now()}-3`,
          rank: 3,
          playerId: 'p-3',
          playerName: 'Laura Senra',
          isMember: true,
          level: 5.00,
          points: 950,
          matchesWon: 11,
          matchesPlayed: 13,
          streak: '2V',
        },
        {
          id: `rkp-${Date.now()}-4`,
          rank: 4,
          playerId: 'p-4',
          playerName: 'Mateo Varela',
          isMember: true,
          level: 4.15,
          points: 780,
          matchesWon: 8,
          matchesPlayed: 12,
          streak: '1D',
        },
      ],
    });

    setNewRankingForm({
      name: '',
      category: 'Absoluto',
      season: 'Temporada 2026',
      description: '',
    });
    setIsCreateRankingModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* ======================================================================
          VISTA 1: LISTADO PRINCIPAL DE COMPETICIONES / RANKINGS
          ====================================================================== */}
      {!selectedTournamentId ? (
        <div className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
          <AdminSectionHeader
            title="Competiciones"
            allowAllVenues={false}
            rightSlot={
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="w-11 h-11 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                title="Nueva competición"
                aria-label="Nueva competición"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </button>
            }
          />

          {/* Selector de Pestañas Consistente: Competiciones vs Rankings */}
          <div className={`${ADMIN_TABS_TRACK} grid grid-cols-2 w-full sm:w-fit sm:inline-grid text-xs sm:text-sm`}>
            <button
              type="button"
              onClick={() => setActiveTab('tournaments')}
              className={`min-h-[40px] px-4 py-2 rounded-full font-bold transition text-center cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'tournaments' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              Competiciones ({filteredTournaments.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rankings')}
              className={`min-h-[40px] px-4 py-2 rounded-full font-bold transition text-center cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'rankings' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              Rankings ({rankings.length || 1})
            </button>
          </div>

          {/* ======================================================================
              CONTENIDO: LISTADO SIMPLIFICADO DE COMPETICIONES
              ====================================================================== */}
          {activeTab === 'tournaments' && (
            <div className="space-y-5">
              {/* Buscador y Filtros Locales */}
              <div className="flex flex-col gap-3">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder={t('tournaments.search_placeholder', 'Buscar competición por título o formato...')}
                    value={tournamentSearch}
                    onChange={(e) => setTournamentSearch(e.target.value)}
                    className={ADMIN_SEARCH_INPUT_CLASS}
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all', label: `Todos (${tournaments.length})` },
                    { id: 'registration_open', label: 'Inscripción Abierta' },
                    { id: 'in_progress', label: 'En Juego' },
                    { id: 'completed', label: 'Finalizados' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id as typeof statusFilter)}
                      className={`${ADMIN_CHIP_BASE} ${
                        statusFilter === f.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid de Competiciones */}
              {filteredTournaments.length === 0 ? (
                <div className={`${ADMIN_CARD_CLASS} mb-8 p-12 text-center space-y-3`}>
                  <Trophy className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    No se encontraron competiciones
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-sm mx-auto">
                    Prueba con otro filtro de estado o crea una nueva competición para esta sede.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-8">
                  {filteredTournaments.map((tournament) => {
                    const totalPairs = tournament.categories.reduce((acc, cat) => acc + cat.teamsCount, 0);
                    const maxPairs = tournament.categories.reduce((acc, cat) => acc + cat.maxTeams, 0);
                    const statusLabel =
                      tournament.status === 'registration_open'
                        ? 'Inscripción Abierta'
                        : tournament.status === 'in_progress'
                        ? 'En Juego'
                        : 'Finalizado';

                    return (
                      <article
                        key={tournament.id}
                        className={`${ADMIN_CARD_CLASS} hover:border-[#0B1A2D]/30 dark:hover:border-white/25 transition-all duration-200 shadow-2xs hover:shadow-md overflow-hidden flex flex-col justify-between group`}
                      >
                        {/* Imagen Superior con Etiqueta de Estado */}
                        <div
                          onClick={() => handleOpenDetail(tournament)}
                          className="relative w-full h-44 sm:h-48 overflow-hidden bg-[#0B1A2D] cursor-pointer"
                        >
                          <img
                            src={tournament.bannerUrl}
                            alt={tournament.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none opacity-90"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2D]/85 via-[#0B1A2D]/20 to-transparent" />

                          <div className="absolute top-3.5 left-3.5">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide shadow-xs ${
                                tournament.status === 'registration_open'
                                  ? 'bg-[#B7F229] text-[#0B1A2D]'
                                  : tournament.status === 'in_progress'
                                  ? 'bg-[#8B5CF6] text-white'
                                  : 'bg-[#0B1A2D]/90 text-slate-200'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                        </div>

                        {/* Cuerpo Simplificado */}
                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
                          <div className="space-y-2">
                            <h2
                              onClick={() => handleOpenDetail(tournament)}
                              className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white tracking-tight leading-snug hover:text-[#8B5CF6] dark:hover:text-[#B7F229] transition cursor-pointer"
                            >
                              {tournament.title}
                            </h2>
                            <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
                              {tournament.description}
                            </p>
                          </div>

                          {/* Datos Clave */}
                          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[#64748B] dark:text-slate-300">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1A2D] dark:text-slate-100 whitespace-nowrap tabular-nums">
                              <Calendar className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#B7F229] shrink-0" />
                              <span>{tournament.dates}</span>
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="capitalize whitespace-nowrap">
                              {tournament.format || 'Cuadro Eliminatorio'}
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                              {totalPairs}/{maxPairs} parejas ({formatEuro(tournament.entryFee)})
                            </span>
                          </div>

                          {/* Botonera Inferior */}
                          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center gap-2.5">
                            {tournament.status === 'registration_open' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTournamentForInscription(tournament.id);
                                  setIsInscriptionModalOpen(true);
                                }}
                                className="min-h-[44px] px-4 py-2.5 rounded-full bg-white dark:bg-[#071220] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
                              >
                                Inscribirse
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleOpenDetail(tournament)}
                              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a6df17] text-white dark:text-[#0B1A2D] font-bold text-xs sm:text-sm transition shadow-2xs flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] whitespace-nowrap"
                            >
                              <span>Ver competición</span>
                              <ArrowRight className="w-4 h-4 shrink-0" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ======================================================================
              CONTENIDO: MÓDULO INTEGRADO DE RANKINGS
              ====================================================================== */}
          {activeTab === 'rankings' && (
            <div className="space-y-6 mb-8 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className={`${ADMIN_CARD_CLASS} p-5 sm:p-6 shadow-2xs space-y-5`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <Medal className="w-5 h-5 text-[#8B5CF6] dark:text-[#B7F229]" />
                      <span>{t('tournaments.rankings_title', 'Rankings Oficiales')}</span>
                    </h2>
                    <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 mt-1">
                      Clasificaciones dinámicas acumuladas por victorias y competiciones puntuables.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCreateRankingModalOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition shadow-2xs self-start sm:self-auto whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('tournaments.btnCreateRanking', 'Crear Ranking')}</span>
                  </button>
                </div>

                {/* Segmented Controls de Rankings por Categoría */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                  {[
                    { id: 'all', label: 'General Absoluto' },
                    { id: 'masculino_1', label: '1ª Categoría Masculina' },
                    { id: 'masculino_2', label: '2ª Categoría Masculina' },
                    { id: 'femenino', label: 'Femenino Oro' },
                    { id: 'mixto', label: 'Mixto Open' },
                  ].map((rFilter) => (
                    <button
                      key={rFilter.id}
                      type="button"
                      onClick={() => setSelectedRankingCategoryFilter(rFilter.id)}
                      className={`${ADMIN_CHIP_BASE} ${
                        selectedRankingCategoryFilter === rFilter.id
                          ? ADMIN_CHIP_ACTIVE
                          : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {rFilter.label}
                    </button>
                  ))}
                </div>

                {/* Tabla Moderna de Rankings */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs sm:text-[13px] text-[#0B1A2D] dark:text-slate-200">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-semibold border-b border-[#E5E7EB] dark:border-[#1A314D]">
                      <tr>
                        <th className="py-3.5 px-4 w-16 whitespace-nowrap">Pos.</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Jugador / Socio</th>
                        <th className="py-3.5 px-4 text-center whitespace-nowrap">Nivel ELO</th>
                        <th className="py-3.5 px-4 text-center whitespace-nowrap">Partidos (G / J)</th>
                        <th className="py-3.5 px-4 text-center whitespace-nowrap">Racha</th>
                        <th className="py-3.5 px-4 text-right whitespace-nowrap">Puntos Oficiales</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                      {[
                        { pos: 1, trend: 'up', player: 'Carlos Méndez', level: 4.85, won: 18, played: 20, streak: '6V', points: 1420 },
                        { pos: 2, trend: 'same', player: 'Pablo Vello', level: 4.80, won: 15, played: 18, streak: '3V', points: 1210 },
                        { pos: 3, trend: 'up', player: 'Laura Senra', level: 5.00, won: 14, played: 16, streak: '4V', points: 1140 },
                        { pos: 4, trend: 'down', player: 'Mateo Varela', level: 5.50, won: 12, played: 15, streak: '1D', points: 980 },
                        { pos: 5, trend: 'up', player: 'Diego Soto', level: 3.90, won: 11, played: 14, streak: '2V', points: 870 },
                        { pos: 6, trend: 'same', player: 'Javier Fraga', level: 4.10, won: 9, played: 13, streak: '1V', points: 750 },
                      ].map((row) => (
                        <tr key={row.pos} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03] transition">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-1.5 font-bold tabular-nums">
                              <span className="text-[#0B1A2D] dark:text-white">#{row.pos}</span>
                              {row.trend === 'up' && <TrendingUp className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />}
                              {row.trend === 'down' && <TrendingDown className="w-3.5 h-3.5 text-rose-500" />}
                              {row.trend === 'same' && <Minus className="w-3.5 h-3.5 text-[#64748B]" />}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 font-bold flex items-center justify-center text-xs shrink-0 border border-[#E5E7EB] dark:border-[#1A314D]">
                                {row.player.charAt(0)}
                              </div>
                              <div>
                                <span className="font-bold text-[#0B1A2D] dark:text-white">{row.player}</span>
                                <span className="ml-2 text-[10px] font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/25 dark:bg-[#B7F229]/15 px-1.5 py-0.5 rounded">
                                  Socio
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-center tabular-nums font-bold text-[#0B1A2D] dark:text-slate-300">
                            {row.level.toFixed(2)}
                          </td>
                          <td className="py-4 px-4 text-center tabular-nums text-[#64748B] dark:text-slate-400">
                            {row.won} / {row.played}
                          </td>
                          <td className="py-4 px-4 text-center tabular-nums font-bold text-[#8B5CF6] dark:text-[#C4B5FD]">
                            {row.streak}
                          </td>
                          <td className="py-4 px-4 text-right tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">
                            {formatIntegerEs(row.points)} pts
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ======================================================================
            VISTA 2: PÁGINA DETALLE DEL TORNEO (/admin/competiciones/[id])
            ====================================================================== */
        <div className="space-y-6 pt-1 animate-in fade-in duration-150 motion-reduce:animate-none">
          <AdminCollapsibleTitle
            variant="detalle"
            eyebrow="Competiciones"
            title={selectedTournament.title}
            onBack={handleBackToList}
            badge={
              <span className="px-2.5 py-1 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] font-bold text-[10px] uppercase border border-[#B7F229]/40">
                {selectedTournament.status === 'registration_open'
                  ? 'Inscripción Abierta'
                  : selectedTournament.status === 'in_progress'
                  ? 'En Juego'
                  : 'Finalizado'}
              </span>
            }
            rightSlot={
              <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums font-semibold whitespace-nowrap">
                {selectedTournament.dates}
              </span>
            }
          />

          {/* Cabecera / Primer Contenedor del Torneo */}
          <div className={`${ADMIN_CARD_CLASS} shadow-sm overflow-hidden flex flex-col md:flex-row`}>
            <div className="relative w-full md:w-64 lg:w-72 h-40 md:h-auto shrink-0 bg-[#0B1A2D] overflow-hidden">
              <img
                src={selectedTournament.bannerUrl}
                alt={selectedTournament.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#0B1A2D]/80 via-transparent to-transparent" />

              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#B7F229] text-[#0B1A2D] text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                  {selectedTournament.status === 'registration_open' ? 'Inscripción Abierta' : 'En Curso'}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0B1A2D]/90 backdrop-blur-xs text-white text-[10px] font-bold border border-white/20">
                  {selectedTournament.rankingCategory || 'Circuito Oficial'}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs tabular-nums font-bold text-[#8B5CF6] dark:text-[#C4B5FD]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{selectedTournament.dates}</span>
                  <span>·</span>
                  <span className="text-[#64748B] dark:text-slate-400 font-medium">
                    {realVenues.find((v) => v.id === effectiveVenueId)?.name || 'Sede Oficial'}
                  </span>
                </div>

                <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
                  {selectedTournament.description}
                </p>
              </div>

              {/* Métricas Clave */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs">
                <div className="p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">Inscripción</span>
                  <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-white text-base">
                    {formatEuro(selectedTournament.entryFee)}
                  </span>
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block font-medium">por jugador</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">Parejas</span>
                  <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white text-sm">
                    {selectedTournament.categories.reduce((acc, c) => acc + c.teamsCount, 0)} inscritas
                  </span>
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block font-medium">en cuadros oficiales</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">Categorías</span>
                  <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white text-sm">
                    {selectedTournament.categories.length} divisiones
                  </span>
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block font-medium">Masc / Fem / Mixto</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold uppercase block">Premios</span>
                  <span className="tabular-nums font-bold text-[#8B5CF6] dark:text-[#C4B5FD] text-sm">
                    1.500 € + Trofeos
                  </span>
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block font-medium">y textil oficial</span>
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setPosterModalUrl(selectedTournament.bannerUrl)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs border border-[#E5E7EB] dark:border-[#1A314D] transition flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
                  title="Ver Cartel Oficial"
                >
                  <Eye className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>{t('tournaments.btn_view_poster', 'Ver cartel')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTournamentForInscription(selectedTournament.id);
                    setIsInscriptionModalOpen(true);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-extrabold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Users className="w-4 h-4" />
                  <span>{t('tournaments.btn_register_pair', 'Inscribir pareja')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sub-Tabs de Navegación del Detalle */}
          <div className={`${ADMIN_TABS_TRACK} text-xs font-semibold overflow-x-auto no-scrollbar`}>
            {[
              { id: 'info', label: t('tournaments.tab_info', 'Información Técnica & Bases'), icon: Award },
              { id: 'draws', label: t('tournaments.tab_brackets', 'Cuadros & Fases (Brackets)'), icon: Calendar },
              { id: 'schedule', label: t('tournaments.tab_schedule', 'Partidos & Horarios'), icon: Clock },
              { id: 'inscriptions', label: t('tournaments.tab_inscriptions', 'Inscripciones de Parejas'), icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = detailSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDetailSubTab(tab.id as typeof detailSubTab)}
                  className={`min-h-[40px] px-4 py-2 rounded-full transition flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0 ${
                    isActive ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* CONTENIDO PESTAÑA DETALLE 1: INFORMACIÓN TÉCNICA */}
          {detailSubTab === 'info' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className="md:col-span-2 space-y-6">
                <div className={`${ADMIN_CARD_CLASS} p-6 shadow-xs space-y-4`}>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#8B5CF6] dark:text-[#B7F229]" />
                    <span>Bases Técnicas y Reglamento de Competición</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                      <span className="text-[#64748B] dark:text-slate-400 text-[10px] uppercase font-bold">Formato de Juego</span>
                      <div className="font-bold text-[#0B1A2D] dark:text-white">
                        {selectedTournament.format || 'Cuadro Eliminatorio con Consolación'}
                      </div>
                      <span className="text-[11px] text-[#64748B] dark:text-slate-400">Mínimo 2 partidos garantizados por pareja.</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                      <span className="text-[#64748B] dark:text-slate-400 text-[10px] uppercase font-bold">Bola Oficial</span>
                      <div className="font-bold text-[#0B1A2D] dark:text-white">Bullpadel Next Pro</div>
                      <span className="text-[11px] text-[#64748B] dark:text-slate-400">Bolas nuevas en cada ronda del cuadro final.</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                      <span className="text-[#64748B] dark:text-slate-400 text-[10px] uppercase font-bold">Welcome Pack Oficial</span>
                      <div className="font-bold text-[#0B1A2D] dark:text-white">Camiseta Técnica Oficial + Overgrip</div>
                      <span className="text-[11px] text-[#64748B] dark:text-slate-400">Entrega en recepción el primer día de juego.</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1">
                      <span className="text-[#64748B] dark:text-slate-400 text-[10px] uppercase font-bold">Dotación de Premios</span>
                      <div className="font-bold text-[#8B5CF6] dark:text-[#B7F229] tabular-nums">1.500 € en Metálico + Paleteros</div>
                      <span className="text-[11px] text-[#64748B] dark:text-slate-400">Trofeos conmemorativos para campeones y subcampeones.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Columna Lateral con Categorías */}
              <div className="space-y-4">
                <div className={`${ADMIN_CARD_CLASS} p-5 shadow-xs space-y-3`}>
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white">
                    {t('tournaments.categories_title', 'Categorías de la Competición')}
                  </h3>
                  <div className="space-y-2 text-xs">
                    {selectedTournament.categories.map((c, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-[#0B1A2D] dark:text-white">{c.name}</div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400">Nivel Oficial</div>
                        </div>
                        <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                          {c.teamsCount} / {c.maxTeams}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CONTENIDO PESTAÑA DETALLE 2: CUADRO DE CRUCES / BRACKETS */}
          {detailSubTab === 'draws' && (
            <div className="space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className={`${ADMIN_CARD_CLASS} flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 shadow-xs`}>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {['1ª Categoría Masculina', '2ª Categoría Masculina', '1ª Categoría Femenina', '3ª Mixta Open'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedDrawCategory(cat)}
                      className={`${ADMIN_CHIP_BASE} ${
                        selectedDrawCategory === cat ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <div className={ADMIN_TABS_TRACK}>
                    <button
                      type="button"
                      onClick={() => setBracketViewMode('horizontal')}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        bracketViewMode === 'horizontal' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
                      }`}
                      title="Vista en árbol de cruces horizontal"
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>Cuadro Horizontal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBracketViewMode('list')}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        bracketViewMode === 'list' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
                      }`}
                      title="Vista en columnas / listado de partidos"
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>Formato Lista</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleBlockCourtsInAgenda}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Bloquear en Agenda</span>
                  </button>
                </div>
              </div>

              {bracketViewMode === 'horizontal' ? (
                <div className="rounded-3xl bg-[#0B1A2D] border border-[#1A314D] p-5 sm:p-6 shadow-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1A314D] pb-3 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-[#B7F229]/20 text-[#B7F229]">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-white block">
                          Cuadro Oficial Eliminatorio · {selectedDrawCategory}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Desplaza horizontalmente para ver las rondas. Haz clic sobre cualquier cruce para abrir el acta.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#B7F229] font-semibold">
                      <span className="w-2 h-2 rounded-full bg-[#B7F229]" />
                      <span>Interactivo · Clic para detalles o actas</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto pb-4 pt-2 scrollbar-thin">
                    <div className="flex items-stretch gap-6 min-w-[1020px] py-2">
                      {/* 1. CUARTOS DE FINAL */}
                      <div className="w-72 shrink-0 flex flex-col justify-between space-y-3">
                        <div className="p-2.5 rounded-xl bg-[#0E2239] border border-[#1A314D] flex items-center justify-between text-xs">
                          <span className="font-extrabold uppercase tracking-wider text-[#B7F229] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#B7F229]" />
                            Cuartos de Final
                          </span>
                          <span className="text-[10px] text-slate-400 tabular-nums">4 Partidos</span>
                        </div>

                        <div className="space-y-4 flex-1 flex flex-col justify-around">
                          {filteredCategoryBrackets
                            .filter((b) => b.round === 'Cuartos')
                            .map((m) => (
                              <div
                                key={m.id}
                                onClick={() => setSelectedBracketMatchForDetail(m)}
                                className={`p-3 rounded-2xl bg-[#0E2239] hover:bg-[#132A45] border transition-all cursor-pointer group shadow-sm hover:border-[#B7F229] active:scale-[0.99] ${
                                  m.status === 'live'
                                    ? 'border-[#B7F229] ring-2 ring-[#B7F229]/25'
                                    : 'border-[#1A314D]'
                                }`}
                                title="Haz clic para ver detalles y estadísticas del partido"
                              >
                                <div className="flex items-center justify-between text-[10px] tabular-nums border-b border-[#1A314D] pb-1 mb-1.5">
                                  <span className="text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-[#B7F229]" />
                                    {m.scheduledTime}
                                  </span>
                                  {m.status === 'live' ? (
                                    <span className="text-[#B7F229] font-extrabold uppercase text-[9px]">
                                      ● En Juego
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">{m.courtName}</span>
                                  )}
                                </div>

                                <div className="space-y-1 text-xs">
                                  <div
                                    className={`flex items-center justify-between p-1 rounded-lg transition ${
                                      m.winner === 1 ? 'bg-[#B7F229]/15 text-[#B7F229] font-bold' : 'text-slate-200'
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 truncate">
                                      {m.seed1 && (
                                        <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#071220] text-slate-300">
                                          {m.seed1}
                                        </span>
                                      )}
                                      <span className="truncate">{m.team1}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 tabular-nums font-bold ml-2">
                                      <span className="w-3 text-center">{m.set1Team1 ?? '-'}</span>
                                      <span className="w-3 text-center">{m.set2Team1 ?? '-'}</span>
                                      {m.set3Team1 ? <span className="w-3 text-center">{m.set3Team1}</span> : null}
                                    </div>
                                  </div>

                                  <div
                                    className={`flex items-center justify-between p-1 rounded-lg transition ${
                                      m.winner === 2 ? 'bg-[#B7F229]/15 text-[#B7F229] font-bold' : 'text-slate-400'
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 truncate">
                                      {m.seed2 && (
                                        <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#071220] text-slate-300">
                                          {m.seed2}
                                        </span>
                                      )}
                                      <span className="truncate">{m.team2}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 tabular-nums font-bold ml-2">
                                      <span className="w-3 text-center">{m.set1Team2 ?? '-'}</span>
                                      <span className="w-3 text-center">{m.set2Team2 ?? '-'}</span>
                                      {m.set3Team2 ? <span className="w-3 text-center">{m.set3Team2}</span> : null}
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-2 pt-1.5 border-t border-[#1A314D] flex items-center justify-between text-[10px]">
                                  <span className="text-slate-400 group-hover:text-[#B7F229] transition flex items-center gap-1 font-semibold">
                                    <span>Ver Detalles</span>
                                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenScoreEditor(m);
                                    }}
                                    className="text-[#B7F229] hover:text-[#c7f758] font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Marcador</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* CONECTOR CUARTOS -> SEMIFINAL */}
                      <div className="w-6 shrink-0 flex flex-col justify-around py-10 opacity-70">
                        <div className="h-44 border-r-2 border-t-2 border-b-2 border-[#B7F229]/40 rounded-r-2xl" />
                        <div className="h-44 border-r-2 border-t-2 border-b-2 border-[#B7F229]/40 rounded-r-2xl" />
                      </div>

                      {/* 2. SEMIFINALES */}
                      <div className="w-72 shrink-0 flex flex-col justify-between space-y-3">
                        <div className="p-2.5 rounded-xl bg-[#0E2239] border border-[#1A314D] flex items-center justify-between text-xs">
                          <span className="font-extrabold uppercase tracking-wider text-[#C4B5FD] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
                            Semifinales
                          </span>
                          <span className="text-[10px] text-slate-400 tabular-nums">2 Partidos</span>
                        </div>

                        <div className="space-y-8 flex-1 flex flex-col justify-around py-8">
                          {filteredCategoryBrackets
                            .filter((b) => b.round === 'Semifinal')
                            .map((m) => (
                              <div
                                key={m.id}
                                onClick={() => setSelectedBracketMatchForDetail(m)}
                                className={`p-3.5 rounded-2xl bg-[#0E2239] hover:bg-[#132A45] border transition-all cursor-pointer group shadow-sm hover:border-[#8B5CF6] active:scale-[0.99] ${
                                  m.status === 'live'
                                    ? 'border-[#B7F229] ring-2 ring-[#B7F229]/25'
                                    : 'border-[#1A314D]'
                                }`}
                                title="Haz clic para ver todos los detalles del partido"
                              >
                                <div className="flex items-center justify-between text-[10px] tabular-nums border-b border-[#1A314D] pb-1 mb-1.5">
                                  <span className="text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-[#C4B5FD]" />
                                    {m.scheduledTime}
                                  </span>
                                  <span className="text-[#C4B5FD] font-bold">{m.courtName}</span>
                                </div>

                                <div className="space-y-1 text-xs">
                                  <div
                                    className={`flex items-center justify-between p-1 rounded-lg transition ${
                                      m.winner === 1 ? 'bg-[#8B5CF6]/20 text-[#C4B5FD] font-bold' : 'text-slate-200'
                                    }`}
                                  >
                                    <span className="truncate">{m.team1}</span>
                                    <div className="flex items-center gap-1.5 tabular-nums font-bold ml-2">
                                      <span className="w-3 text-center">{m.set1Team1 ?? '-'}</span>
                                      <span className="w-3 text-center">{m.set2Team1 ?? '-'}</span>
                                    </div>
                                  </div>
                                  <div
                                    className={`flex items-center justify-between p-1 rounded-lg transition ${
                                      m.winner === 2 ? 'bg-[#8B5CF6]/20 text-[#C4B5FD] font-bold' : 'text-slate-400'
                                    }`}
                                  >
                                    <span className="truncate">{m.team2}</span>
                                    <div className="flex items-center gap-1.5 tabular-nums font-bold ml-2">
                                      <span className="w-3 text-center">{m.set1Team2 ?? '-'}</span>
                                      <span className="w-3 text-center">{m.set2Team2 ?? '-'}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-2 pt-1.5 border-t border-[#1A314D] flex items-center justify-between text-[10px]">
                                  <span className="text-slate-400 group-hover:text-[#C4B5FD] transition flex items-center gap-1 font-semibold">
                                    <span>Ver Detalles</span>
                                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenScoreEditor(m);
                                    }}
                                    className="text-[#C4B5FD] hover:text-white font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Marcador</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* CONECTOR SEMIFINAL -> FINAL */}
                      <div className="w-6 shrink-0 flex flex-col justify-center py-20 opacity-70">
                        <div className="h-64 border-r-2 border-t-2 border-b-2 border-[#8B5CF6]/50 rounded-r-2xl" />
                      </div>

                      {/* 3. GRAN FINAL */}
                      <div className="w-80 shrink-0 flex flex-col justify-between space-y-3">
                        <div className="p-2.5 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-between text-xs">
                          <span className="font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                            <Trophy className="w-4 h-4 text-[#B7F229]" />
                            Gran Final Oficial
                          </span>
                          <span className="text-[10px] text-[#C4B5FD] font-bold">Trofeo FEP</span>
                        </div>

                        <div className="flex-1 flex flex-col justify-center py-8">
                          {filteredCategoryBrackets
                            .filter((b) => b.round === 'Final')
                            .map((m) => (
                              <div
                                key={m.id}
                                onClick={() => setSelectedBracketMatchForDetail(m)}
                                className="p-5 rounded-3xl bg-gradient-to-br from-[#8B5CF6]/20 via-[#0E2239] to-[#071220] border-2 border-[#8B5CF6]/70 shadow-lg space-y-3 cursor-pointer group hover:border-[#B7F229] transition-all active:scale-[0.99]"
                                title="Haz clic para ver todos los detalles de la Final"
                              >
                                <div className="flex items-center justify-between text-[11px] text-[#C4B5FD] tabular-nums font-bold border-b border-[#8B5CF6]/30 pb-2">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {m.scheduledTime}
                                  </span>
                                  <span>{m.courtName}</span>
                                </div>

                                <div className="space-y-2 py-1">
                                  <div className="flex items-center justify-between font-bold text-white text-sm p-1.5 rounded-xl bg-white/5">
                                    <span className="truncate">{m.team1}</span>
                                    <Trophy className="w-4 h-4 text-[#B7F229] shrink-0" />
                                  </div>
                                  <div className="flex items-center justify-between text-slate-300 text-sm p-1.5">
                                    <span className="truncate">{m.team2}</span>
                                    <span className="tabular-nums text-slate-400">-</span>
                                  </div>
                                </div>

                                <div className="pt-2 border-t border-[#8B5CF6]/30 flex items-center justify-between text-xs">
                                  <span className="text-[#C4B5FD] group-hover:text-white transition font-bold flex items-center gap-1">
                                    <span>Ficha Oficial</span>
                                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenScoreEditor(m);
                                    }}
                                    className="px-3 py-1.5 rounded-full bg-[#B7F229] text-[#0B1A2D] font-bold text-[11px] hover:bg-[#a6df17] transition cursor-pointer flex items-center gap-1"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Marcador</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* 4. CAMPEONES / PODIO */}
                      <div className="w-64 shrink-0 flex flex-col justify-center">
                        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#B7F229]/15 via-[#0E2239] to-[#071220] border border-[#B7F229]/40 text-center space-y-3">
                          <div className="w-14 h-14 rounded-2xl bg-[#B7F229]/20 text-[#B7F229] flex items-center justify-center mx-auto ring-4 ring-[#B7F229]/20">
                            <Trophy className="w-7 h-7" />
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-[#B7F229] block">
                              Campeones Oficiales
                            </span>
                            <div className="font-extrabold text-white text-sm mt-1">
                              Carlos Méndez / Diego Soto
                            </div>
                            <span className="text-[11px] text-slate-400 mt-0.5 block">
                              1ª Categoría Masculina
                            </span>
                          </div>
                          <div className="pt-2 border-t border-[#1A314D] text-[10px] tabular-nums font-bold text-[#B7F229]">
                            Premio: 800 € + Trofeo Oro
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* MODO 2: FORMATO LISTA / COLUMNAS */
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* 1. Cuartos de Final */}
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#B7F229]" />
                        <span>{t('tournaments.roundQuarter', 'Cuartos de Final')}</span>
                      </div>
                      <span className="text-[10px] tabular-nums">4 Partidos</span>
                    </div>

                    {filteredCategoryBrackets
                      .filter((b) => b.round === 'Cuartos')
                      .map((m) => (
                        <div
                          key={m.id}
                          onClick={() => setSelectedBracketMatchForDetail(m)}
                          className={`${ADMIN_CARD_CLASS} p-4 shadow-xs space-y-2.5 text-xs transition cursor-pointer hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 hover:shadow-md ${
                            m.status === 'live' ? 'ring-2 ring-[#B7F229]/40 border-[#B7F229]' : ''
                          }`}
                          title="Haz clic para ver la ficha del partido"
                        >
                          <div className="flex items-center justify-between text-[11px] border-b border-[#E5E7EB] dark:border-[#1A314D] pb-1.5">
                            <span className="text-[#64748B] dark:text-slate-400 tabular-nums">{m.scheduledTime}</span>
                            <div className="flex items-center gap-1.5">
                              {m.status === 'live' ? (
                                <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#0B1A2D] dark:text-[#B7F229]">
                                  <Radio className="w-3 h-3" />
                                  {t('tournaments.match_live', 'En Directo')}
                                </span>
                              ) : m.status === 'completed' ? (
                                <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400">
                                  {t('tournaments.match_completed', 'Finalizado')}
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-[#8B5CF6] dark:text-[#C4B5FD]">
                                  {m.courtName}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-0.5">
                            <div
                              className={`flex items-center justify-between p-1.5 rounded-lg ${
                                m.winner === 1 ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 font-bold' : ''
                              }`}
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                {m.seed1 && (
                                  <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300">
                                    {m.seed1}
                                  </span>
                                )}
                                <span className="truncate text-[#0B1A2D] dark:text-white">{m.team1}</span>
                              </div>
                              <div className="flex items-center gap-2 tabular-nums font-bold">
                                <span>{m.set1Team1 ?? '-'}</span>
                                <span>{m.set2Team1 ?? '-'}</span>
                                {m.set3Team1 ? <span>{m.set3Team1}</span> : null}
                              </div>
                            </div>

                            <div
                              className={`flex items-center justify-between p-1.5 rounded-lg ${
                                m.winner === 2 ? 'bg-[#B7F229]/20 dark:bg-[#B7F229]/15 font-bold' : ''
                              }`}
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                {m.seed2 && (
                                  <span className="text-[9px] tabular-nums px-1 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300">
                                    {m.seed2}
                                  </span>
                                )}
                                <span className="truncate text-[#64748B] dark:text-slate-300">{m.team2}</span>
                              </div>
                              <div className="flex items-center gap-2 tabular-nums font-bold text-[#64748B]">
                                <span>{m.set1Team2 ?? '-'}</span>
                                <span>{m.set2Team2 ?? '-'}</span>
                                {m.set3Team2 ? <span>{m.set3Team2}</span> : null}
                              </div>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                            <span className="text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] transition flex items-center gap-1 font-semibold">
                              <span>Ficha de Partido</span>
                              <ChevronRight className="w-3 h-3" />
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenScoreEditor(m);
                              }}
                              className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>{t('tournaments.edit_score', 'Anotar Marcador')}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* 2. Semifinales */}
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]" />
                        <span>{t('tournaments.roundSemi', 'Semifinales')}</span>
                      </div>
                      <span className="text-[10px] tabular-nums">2 Partidos</span>
                    </div>

                    {filteredCategoryBrackets
                      .filter((b) => b.round === 'Semifinal')
                      .map((m) => (
                        <div
                          key={m.id}
                          onClick={() => setSelectedBracketMatchForDetail(m)}
                          className={`${ADMIN_CARD_CLASS} p-4 shadow-xs space-y-2.5 text-xs transition cursor-pointer hover:border-[#8B5CF6]/60 hover:shadow-md ${
                            m.status === 'live' ? 'border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20' : ''
                          }`}
                          title="Haz clic para ver la ficha del partido"
                        >
                          <div className="flex items-center justify-between text-[11px] border-b border-[#E5E7EB] dark:border-[#1A314D] pb-1.5">
                            <span className="text-[#64748B] dark:text-slate-400 tabular-nums">{m.scheduledTime}</span>
                            <span className="font-bold text-[#8B5CF6] dark:text-[#C4B5FD]">{m.courtName}</span>
                          </div>

                          <div className="space-y-1.5 pt-0.5">
                            <div className="flex items-center justify-between p-1.5 rounded-lg">
                              <span className="font-bold text-[#0B1A2D] dark:text-white truncate">{m.team1}</span>
                              <div className="flex items-center gap-2 tabular-nums font-bold text-[#8B5CF6] dark:text-[#C4B5FD]">
                                <span>{m.set1Team1 ?? '-'}</span>
                                <span>{m.set2Team1 ?? '-'}</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-1.5 rounded-lg">
                              <span className="text-[#64748B] dark:text-slate-300 truncate">{m.team2}</span>
                              <div className="flex items-center gap-2 tabular-nums text-[#64748B]">
                                <span>{m.set1Team2 ?? '-'}</span>
                                <span>{m.set2Team2 ?? '-'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between text-[11px]">
                            <span className="text-[#64748B] hover:text-[#8B5CF6] transition flex items-center gap-1 font-semibold">
                              <span>Ficha de Partido</span>
                              <ChevronRight className="w-3 h-3" />
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenScoreEditor(m);
                              }}
                              className="font-bold text-[#8B5CF6] dark:text-[#C4B5FD] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>{t('tournaments.edit_score', 'Anotar Marcador')}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* 3. Gran Final */}
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-1 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0B1A2D] dark:bg-white" />
                        <span>{t('tournaments.roundFinal', 'Gran Final')}</span>
                      </div>
                      <span className="text-[10px] text-[#8B5CF6] dark:text-[#B7F229] font-bold">Trofeo Oficial</span>
                    </div>

                    {filteredCategoryBrackets
                      .filter((b) => b.round === 'Final')
                      .map((m) => (
                        <div
                          key={m.id}
                          onClick={() => setSelectedBracketMatchForDetail(m)}
                          className="p-5 rounded-[20px] bg-gradient-to-br from-[#8B5CF6]/10 via-white to-white dark:from-[#8B5CF6]/20 dark:via-[#0E2239] dark:to-[#0E2239] border border-[#8B5CF6]/40 shadow-sm space-y-3 text-xs cursor-pointer hover:border-[#8B5CF6] hover:shadow-md transition"
                          title="Haz clic para ver la ficha del partido"
                        >
                          <div className="flex items-center justify-between text-[11px] text-[#8B5CF6] dark:text-[#C4B5FD] font-bold border-b border-[#8B5CF6]/20 pb-1.5 tabular-nums">
                            <span>{m.scheduledTime}</span>
                            <span>{m.courtName}</span>
                          </div>
                          <div className="space-y-2 pt-0.5">
                            <div className="flex items-center justify-between font-bold text-[#0B1A2D] dark:text-white text-sm">
                              <span className="truncate">{m.team1}</span>
                              <Trophy className="w-4 h-4 text-[#8B5CF6] dark:text-[#B7F229] shrink-0" />
                            </div>
                            <div className="flex items-center justify-between text-[#64748B] dark:text-slate-300">
                              <span className="truncate">{m.team2}</span>
                              <span className="tabular-nums">-</span>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#8B5CF6]/20 flex items-center justify-between text-[11px]">
                            <span className="text-[#8B5CF6] dark:text-[#C4B5FD] font-bold flex items-center gap-1">
                              <span>Ficha de la Final</span>
                              <ChevronRight className="w-3 h-3" />
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenScoreEditor(m);
                              }}
                              className="font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>{t('tournaments.edit_score', 'Anotar Marcador')}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CONTENIDO PESTAÑA DETALLE 3: PARTIDOS & HORARIOS */}
          {detailSubTab === 'schedule' && (
            <div className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all', label: `Todos (${brackets.length})` },
                    { id: 'live', label: 'En Directo' },
                    { id: 'scheduled', label: 'Programados' },
                    { id: 'completed', label: 'Finalizados' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setScheduleStatusFilter(f.id as typeof scheduleStatusFilter)}
                      className={`${ADMIN_CHIP_BASE} ${
                        scheduleStatusFilter === f.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleBlockCourtsInAgenda}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  Sincronizar con Agenda
                </button>
              </div>

              <div className={ADMIN_DIVIDER_LIST_CLASS}>
                {brackets
                  .filter((m) => scheduleStatusFilter === 'all' || m.status === scheduleStatusFilter)
                  .map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setSelectedBracketMatchForDetail(m)}
                      className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03] transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2.5 py-1 rounded-lg bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[11px] shrink-0">
                          {m.round}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                            {m.team1} vs {m.team2}
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                            {m.courtName} · {m.scheduledTime}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold tabular-nums ${
                            m.status === 'completed'
                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                              : m.status === 'live'
                              ? 'bg-[#8B5CF6] text-white'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          {m.status === 'completed'
                            ? `Finalizado (${m.set1Team1}-${m.set1Team2}, ${m.set2Team1}-${m.set2Team2})`
                            : m.status === 'live'
                            ? 'En Juego'
                            : 'Programado'}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* CONTENIDO PESTAÑA DETALLE 4: INSCRIPCIONES & PAREJAS */}
          {detailSubTab === 'inscriptions' && (
            <div className="space-y-4 animate-in fade-in duration-150 motion-reduce:animate-none">
              <div className={`${ADMIN_CARD_CLASS} flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 shadow-xs`}>
                <div>
                  <h3 className="font-bold text-sm text-[#0B1A2D] dark:text-white tabular-nums">
                    Parejas Registradas ({registeredPairs.length})
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">Validación de cobros online y en recepción.</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTournamentForInscription(selectedTournament.id);
                    setIsInscriptionModalOpen(true);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Añadir Pareja</span>
                </button>
              </div>

              <div className={`${ADMIN_CARD_CLASS} overflow-hidden shadow-xs`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#0B1A2D] dark:text-slate-200">
                    <thead className="bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 font-bold border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Jugador 1 (Capitán)</th>
                        <th className="py-3 px-4">Jugador 2</th>
                        <th className="py-3 px-4">Categoría</th>
                        <th className="py-3 px-4">Estado del Pago</th>
                        <th className="py-3 px-4">Canal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-medium">
                      {registeredPairs.map((p) => (
                        <tr key={p.id} className="hover:bg-[#F5F7F8] dark:hover:bg-white/[0.03]">
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#0B1A2D] dark:text-white">{p.player1.name}</div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400">{p.player1.email}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#0B1A2D] dark:text-white">{p.player2.name}</div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400">{p.player2.email}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-[#8B5CF6] dark:text-[#C4B5FD]">
                              {p.category}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                p.paymentStatus === 'paid'
                                  ? 'bg-[#B7F229]/25 text-[#0B1A2D] dark:bg-[#B7F229]/15 dark:text-[#B7F229]'
                                  : 'bg-[#8B5CF6]/15 text-[#8B5CF6] dark:text-[#C4B5FD]'
                              }`}
                            >
                              {p.paymentStatus === 'paid' ? 'Pagado' : 'Pendiente Recepción'}
                            </span>
                          </td>
                          <td className="py-3 px-4 uppercase text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                            {p.paymentMethod}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================================
          SHEET: ANOTAR / EDITAR MARCADOR DE PARTIDO EN CUADRO
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(editingScoreMatch)}
        onClose={() => setEditingScoreMatch(null)}
        title={t('tournaments.edit_score', 'Anotar Marcador')}
        subtitle={editingScoreMatch ? `${editingScoreMatch.round} · ${editingScoreMatch.category}` : undefined}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setEditingScoreMatch(null)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="tournament-score-form"
              className={`${ADMIN_BTN_PRIMARY} gap-1.5`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('tournaments.save_score', 'Guardar Resultado')}</span>
            </button>
          </div>
        }
      >
        {editingScoreMatch && (
          <form id="tournament-score-form" onSubmit={handleSaveScore} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
              <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Pareja 1: <strong className="text-[#0B1A2D] dark:text-white">{editingScoreMatch.team1}</strong>
              </div>
              <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Pareja 2: <strong className="text-[#0B1A2D] dark:text-white">{editingScoreMatch.team2}</strong>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 block uppercase">Set 1</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set1Team1}
                    onChange={(e) => setScoreForm({ ...scoreForm, set1Team1: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                  <span className="text-[#64748B]">-</span>
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set1Team2}
                    onChange={(e) => setScoreForm({ ...scoreForm, set1Team2: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 block uppercase">Set 2</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set2Team1}
                    onChange={(e) => setScoreForm({ ...scoreForm, set2Team1: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                  <span className="text-[#64748B]">-</span>
                  <input
                    type="number"
                    min="0"
                    max="7"
                    value={scoreForm.set2Team2}
                    onChange={(e) => setScoreForm({ ...scoreForm, set2Team2: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 block uppercase">Set 3 / STB</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={scoreForm.set3Team1}
                    onChange={(e) => setScoreForm({ ...scoreForm, set3Team1: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                  <span className="text-[#64748B]">-</span>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={scoreForm.set3Team2}
                    onChange={(e) => setScoreForm({ ...scoreForm, set3Team2: Number(e.target.value) })}
                    className={`${ADMIN_INPUT_CLASS} px-1.5 text-center tabular-nums font-bold`}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Estado del Partido
                </label>
                <select
                  value={scoreForm.status}
                  onChange={(e) => setScoreForm({ ...scoreForm, status: e.target.value as any })}
                  className={`${ADMIN_INPUT_CLASS} font-semibold`}
                >
                  <option value="completed">Finalizado</option>
                  <option value="live">En Directo</option>
                  <option value="scheduled">Programado</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Pareja Ganadora
                </label>
                <select
                  value={scoreForm.winner}
                  onChange={(e) => setScoreForm({ ...scoreForm, winner: Number(e.target.value) as 1 | 2 })}
                  className={`${ADMIN_INPUT_CLASS} font-semibold`}
                >
                  <option value={1}>Pareja 1 (Avanza)</option>
                  <option value={2}>Pareja 2 (Avanza)</option>
                </select>
              </div>
            </div>
          </form>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: INSCRIBIR PAREJA EN COMPETICIÓN
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isInscriptionModalOpen}
        onClose={() => setIsInscriptionModalOpen(false)}
        title="Inscribir Pareja en Competición"
        subtitle="Asignación oficial en el cuadro del torneo"
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsInscriptionModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="tournament-inscription-form"
              className={ADMIN_BTN_PRIMARY}
            >
              Confirmar Inscripción
            </button>
          </div>
        }
      >
        <form id="tournament-inscription-form" onSubmit={handleRegisterPair} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Torneo / Competición *
            </label>
            <select
              value={selectedTournamentForInscription}
              onChange={(e) => {
                setSelectedTournamentForInscription(e.target.value);
                const targetT = tournaments.find((item) => item.id === e.target.value);
                if (targetT && targetT.categories.length > 0) {
                  setPairCategory(targetT.categories[0].name);
                }
              }}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {tournaments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({item.dates})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Categoría Específica *
            </label>
            <select
              value={pairCategory}
              onChange={(e) => setPairCategory(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {inscriptionAvailableCategories.map((cName) => (
                <option key={cName} value={cName}>
                  {cName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Jugador 1 (Capitán / Titular)
            </label>
            <select
              value={player1Name}
              onChange={(e) => setPlayer1Name(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {clubMembers.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} (Nivel FEP: {m.level})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Jugador 2 (Compañero)
            </label>
            <select
              value={player2Name}
              onChange={(e) => setPlayer2Name(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {clubMembers.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} (Nivel FEP: {m.level})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Método de Pago de la Cuota
            </label>
            <select
              value={pairPaymentMethod}
              onChange={(e) => setPairPaymentMethod(e.target.value as any)}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="club">Pago en Recepción / Mostrador</option>
              <option value="online">Pasarela Online (Stripe Tarjeta / Bizum)</option>
              <option value="wallet">Monedero del Socio / Saldo Virtual</option>
            </select>
          </div>
        </form>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: CREAR NUEVA COMPETICIÓN OFICIAL
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Crear Nueva Competición Oficial"
        subtitle="Configuración de formato, categorías y calendario oficial"
        maxWidthClass="sm:max-w-xl"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="tournament-create-form"
              className={ADMIN_BTN_PRIMARY}
            >
              Publicar Competición
            </button>
          </div>
        }
      >
        <form
          id="tournament-create-form"
          onSubmit={(e) => {
            e.preventDefault();
            setIsCreateModalOpen(false);
            triggerDemoToast(
              'Competición Creada',
              `"${newTitle || 'Torneo del Club'}" registrado en el calendario oficial.`,
              'success'
            );
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Título del Torneo *
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="ej. I Open Pádel Invierno"
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            />
          </div>

          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              Fechas de Celebración
            </label>
            <input
              type="text"
              value={newDates}
              onChange={(e) => setNewDates(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} tabular-nums`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Formato
              </label>
              <select
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value as any)}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="elimination">Eliminación Directa</option>
                <option value="league">Liga / Round Robin</option>
                <option value="pozo">Formato Pozo Exprés</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                Tarifa Inscripción (€)
              </label>
              <input
                type="number"
                value={newEntryFee}
                onChange={(e) => setNewEntryFee(parseFloat(e.target.value) || 0)}
                className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
              />
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: CREAR NUEVO RANKING DEL CLUB
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={isCreateRankingModalOpen}
        onClose={() => setIsCreateRankingModalOpen(false)}
        title={t('tournaments.modalNewRankingTitle', 'Crear Nuevo Ranking del Club')}
        subtitle="Define la categoría, temporada y reglas de puntuación"
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsCreateRankingModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="tournament-create-ranking-form"
              className={ADMIN_BTN_PRIMARY}
            >
              {t('tournaments.btnCreateRanking', 'Crear Ranking')}
            </button>
          </div>
        }
      >
        <form id="tournament-create-ranking-form" onSubmit={handleCreateRankingSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
              {t('tournaments.rankingName', 'Nombre del Ranking')} *
            </label>
            <input
              type="text"
              required
              placeholder="ej. Ranking General Pádel 2026"
              value={newRankingForm.name}
              onChange={(e) => setNewRankingForm({ ...newRankingForm, name: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                {t('tournaments.rankingCategory', 'Categoría')}
              </label>
              <select
                value={newRankingForm.category}
                onChange={(e) => setNewRankingForm({ ...newRankingForm, category: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="Absoluto">Absoluto General</option>
                <option value="Masculino Pro">Masculino 1ª Categoría (Pro)</option>
                <option value="Masculino 2ª">Masculino 2ª Categoría</option>
                <option value="Femenino">Femenino Oro</option>
                <option value="Mixto">Mixto Open</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                {t('tournaments.rankingSeason', 'Temporada / Edición')}
              </label>
              <input
                type="text"
                required
                placeholder="ej. Temporada 2026"
                value={newRankingForm.season}
                onChange={(e) => setNewRankingForm({ ...newRankingForm, season: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </form>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: DETALLES OFICIALES DEL PARTIDO DEL TORNEO (ACTA Y ESTADÍSTICAS)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedBracketMatchForDetail)}
        onClose={() => setSelectedBracketMatchForDetail(null)}
        title={selectedBracketMatchForDetail ? `Acta Oficial — ${selectedTournament.title}` : 'Acta Oficial'}
        subtitle={
          selectedBracketMatchForDetail
            ? `${selectedBracketMatchForDetail.round === 'Final' ? 'Gran Final Oficial' : selectedBracketMatchForDetail.round} · ${selectedBracketMatchForDetail.category}`
            : undefined
        }
        maxWidthClass="sm:max-w-2xl"
        footer={
          selectedBracketMatchForDetail ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerDemoToast(
                      'Acta Oficial Generada',
                      `Descargando acta arbitral en PDF del partido ${selectedBracketMatchForDetail.team1} vs ${selectedBracketMatchForDetail.team2}.`,
                      'info'
                    );
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Acta PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerDemoToast(
                      'Resultado Notificado',
                      `Aviso enviado por WhatsApp a los 4 jugadores del cruce.`,
                      'success'
                    );
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Notificar</span>
                </button>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setSelectedBracketMatchForDetail(null)}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const matchToEdit = selectedBracketMatchForDetail;
                    setSelectedBracketMatchForDetail(null);
                    handleOpenScoreEditor(matchToEdit);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Modificar Marcador</span>
                </button>
              </div>
            </div>
          ) : undefined
        }
      >
        {selectedBracketMatchForDetail && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-[#8B5CF6]/15 text-[#8B5CF6] dark:text-[#C4B5FD]">
                {selectedBracketMatchForDetail.round === 'Final' ? 'Gran Final Oficial' : selectedBracketMatchForDetail.round}
              </span>
              <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                {selectedBracketMatchForDetail.category}
              </span>
              {selectedBracketMatchForDetail.status === 'live' ? (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#B7F229] text-[#0B1A2D]">
                  <Radio className="w-3 h-3" />
                  En Juego
                </span>
              ) : selectedBracketMatchForDetail.status === 'completed' ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300">
                  Finalizado
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B5CF6]/15 text-[#8B5CF6] dark:text-[#C4B5FD]">
                  Programado
                </span>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-3.5 rounded-xl border transition ${
                    selectedBracketMatchForDetail.winner === 1
                      ? 'bg-white dark:bg-[#0E2239] border-[#B7F229] shadow-xs'
                      : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 uppercase">Pareja A</span>
                    {selectedBracketMatchForDetail.seed1 && (
                      <span className="text-[10px] tabular-nums font-bold px-1.5 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300">
                        Cabeza Serie: {selectedBracketMatchForDetail.seed1}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={getPlayerAvatar(selectedBracketMatchForDetail.team1.split('/')[0])}
                      alt={selectedBracketMatchForDetail.team1}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-[#E5E7EB] dark:ring-[#1A314D]"
                    />
                    <div className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-tight">
                      {selectedBracketMatchForDetail.team1}
                    </div>
                  </div>
                  {selectedBracketMatchForDetail.winner === 1 && (
                    <div className="mt-3 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-[#8B5CF6] dark:text-[#B7F229]" />
                      <span>Ganadores del Encuentro</span>
                    </div>
                  )}
                </div>

                <div
                  className={`p-3.5 rounded-xl border transition ${
                    selectedBracketMatchForDetail.winner === 2
                      ? 'bg-white dark:bg-[#0E2239] border-[#B7F229] shadow-xs'
                      : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400 uppercase">Pareja B</span>
                    {selectedBracketMatchForDetail.seed2 && (
                      <span className="text-[10px] tabular-nums font-bold px-1.5 py-0.5 rounded bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300">
                        Cabeza Serie: {selectedBracketMatchForDetail.seed2}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={getPlayerAvatar(selectedBracketMatchForDetail.team2.split('/')[0])}
                      alt={selectedBracketMatchForDetail.team2}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-[#E5E7EB] dark:ring-[#1A314D]"
                    />
                    <div className="font-bold text-sm text-[#0B1A2D] dark:text-white leading-tight">
                      {selectedBracketMatchForDetail.team2}
                    </div>
                  </div>
                  {selectedBracketMatchForDetail.winner === 2 && (
                    <div className="mt-3 pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-[#8B5CF6] dark:text-[#B7F229]" />
                      <span>Ganadores del Encuentro</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-3.5">
                <div className="text-[10px] uppercase font-bold text-[#64748B] dark:text-slate-400 mb-2">
                  Marcador Oficial por Sets
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-[#F5F7F8] dark:bg-[#071220] font-bold text-xs text-[#64748B] dark:text-slate-400">Pareja</div>
                  <div className="p-2 rounded-lg bg-[#F5F7F8] dark:bg-[#071220] font-bold text-xs text-[#64748B] dark:text-slate-400">Set 1</div>
                  <div className="p-2 rounded-lg bg-[#F5F7F8] dark:bg-[#071220] font-bold text-xs text-[#64748B] dark:text-slate-400">Set 2</div>
                  <div className="p-2 rounded-lg bg-[#F5F7F8] dark:bg-[#071220] font-bold text-xs text-[#64748B] dark:text-slate-400">Set 3</div>

                  <div className="p-2 text-left truncate font-bold text-xs text-[#0B1A2D] dark:text-white">{selectedBracketMatchForDetail.team1}</div>
                  <div className="p-2 tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">{selectedBracketMatchForDetail.set1Team1 ?? '-'}</div>
                  <div className="p-2 tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">{selectedBracketMatchForDetail.set2Team1 ?? '-'}</div>
                  <div className="p-2 tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">{selectedBracketMatchForDetail.set3Team1 ?? '-'}</div>

                  <div className="p-2 text-left truncate font-bold text-xs text-[#0B1A2D] dark:text-white">{selectedBracketMatchForDetail.team2}</div>
                  <div className="p-2 tabular-nums font-bold text-sm text-[#64748B] dark:text-slate-400">{selectedBracketMatchForDetail.set1Team2 ?? '-'}</div>
                  <div className="p-2 tabular-nums font-bold text-sm text-[#64748B] dark:text-slate-400">{selectedBracketMatchForDetail.set2Team2 ?? '-'}</div>
                  <div className="p-2 tabular-nums font-bold text-sm text-[#64748B] dark:text-slate-400">{selectedBracketMatchForDetail.set3Team2 ?? '-'}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold block">Pista Asignada</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  {selectedBracketMatchForDetail.courtName}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold block">Horario Oficial</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1 mt-0.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  {selectedBracketMatchForDetail.scheduledTime}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold block">Juez Árbitro FEP</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1 mt-0.5">
                  <Shield className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  R. Méndez (N2)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-bold block">Pelota Oficial</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  Bullpadel Next Pro
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block">
                Estadísticas del Encuentro
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">Puntos de Oro</span>
                  <span className="tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-[#B7F229]">4 / 6 ganados</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">Breaks Convertidos</span>
                  <span className="tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">5 de 9</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]">
                  <span className="text-[10px] text-[#64748B] dark:text-slate-400 block">Duración Real</span>
                  <span className="tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white">1h 28m</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: VISUALIZADOR DE CARTEL OFICIAL
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(posterModalUrl)}
        onClose={() => setPosterModalUrl(null)}
        title="Cartel Oficial"
        subtitle={selectedTournament?.title}
        maxWidthClass="sm:max-w-2xl"
      >
        {posterModalUrl && (
          <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D]">
            <img
              src={posterModalUrl}
              alt="Cartel Oficial"
              className="w-full h-auto max-h-[75vh] object-contain mx-auto"
            />
          </div>
        )}
      </AdminTaskSheet>
    </div>
  );
};
