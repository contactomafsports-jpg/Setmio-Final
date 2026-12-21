import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { OpenMatch } from '../../types/database';
import { formatEuro, formatDateDdMmYyyy, formatTime24h, formatLevelEs } from '../../lib/format';
import {
  Plus,
  Calendar,
  Clock,
  ArrowRight,
  X,
  CreditCard,
  Share2,
  Wallet,
  Search,
  Check,
  AlertCircle,
  Lock,
  MapPin,
} from 'lucide-react';

const MATCH_WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MATCH_MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const toLocalIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

interface OpenMatchesViewProps {
  selectedVenueIds?: string[];
  playerFriendly?: boolean;
  onSelectMatch?: (matchId: string) => void;
}

export const OpenMatchesView: React.FC<OpenMatchesViewProps> = ({
  selectedVenueIds,
  playerFriendly = false,
  onSelectMatch,
}) => {
  const {
    openMatches,
    createOpenMatch,
    updateOpenMatch,
    leaveOpenMatch,
    currentUser,
    courts,
    venues,
    isMultiVenue,
    currentTenant,
    triggerDemoToast,
  } = useApp();

  const [levelFilter, setLevelFilter] = useState<'all' | 'iniciacion' | 'intermedio' | 'avanzado'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'mine'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMatchForDetail, setSelectedMatchForDetail] = useState<OpenMatch | null>(null);
  const [selectedMatchForJoin, setSelectedMatchForJoin] = useState<OpenMatch | null>(null);
  const [selectedMatchForPayShare, setSelectedMatchForPayShare] = useState<OpenMatch | null>(null);

  // Join Modal Form State
  const [joinPosition, setJoinPosition] = useState<'drive' | 'reves' | 'both'>('both');
  const [joinPayNow, setJoinPayNow] = useState(true);

  // Pay Share Modal Form State
  const [payShareMethod, setPayShareMethod] = useState<'wallet' | 'card'>('wallet');

  const resolveVenueLabel = (
    venueId?: string,
    venueShortName?: string,
    venueName?: string
  ): string => {
    const matched = venueId ? venues.find((v) => v.id === venueId) : undefined;
    if (matched?.shortName) return matched.shortName;
    if (venueShortName) return venueShortName;
    if (venueName) return venueName.split('·')[0].trim();
    if (matched?.name) return matched.name.split('·')[0].trim();
    return currentTenant.shortName || currentTenant.name;
  };

  const concreteVenues = useMemo(
    () => venues.filter((v) => v.id !== 'all'),
    [venues]
  );
  const primaryVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
  const showVenueUI = isMultiVenue && concreteVenues.length > 1;
  const hasMultiVenueFilter = Array.isArray(selectedVenueIds);
  const cleanName = (n?: string) => (n || '').split(' (')[0].trim().toLocaleLowerCase();
  const currentCleanName = cleanName(currentUser.name);

  // New match form state
  const availableMatchCourts = useMemo(() => {
    const tenantCourts = courts.filter((c) => !c.tenantId || c.tenantId === currentTenant.id);
    if (showVenueUI) {
      if (hasMultiVenueFilter) {
        if (selectedVenueIds.length === 0) return tenantCourts.length > 0 ? tenantCourts : courts;
        return tenantCourts.filter((c) => c.venueId && selectedVenueIds.includes(c.venueId));
      }
      return tenantCourts.length > 0 ? tenantCourts : courts;
    }
    const primaryOnly = tenantCourts.filter((c) => !c.venueId || c.venueId === primaryVenueId);
    return primaryOnly.length > 0 ? primaryOnly : tenantCourts.length > 0 ? tenantCourts : courts;
  }, [courts, currentTenant.id, showVenueUI, primaryVenueId, hasMultiVenueFilter, selectedVenueIds]);

  const [selectedCourtId, setSelectedCourtId] = useState(
    availableMatchCourts[0]?.id || courts[0]?.id || 'court-1'
  );

  useEffect(() => {
    if (availableMatchCourts.length === 0) return;
    if (!availableMatchCourts.some((c) => c.id === selectedCourtId)) {
      setSelectedCourtId(availableMatchCourts[0].id);
    }
  }, [availableMatchCourts, selectedCourtId]);

  const [matchDate, setMatchDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [matchTime, setMatchTime] = useState('19:30');
  const [minLevel, setMinLevel] = useState(3.5);
  const [maxLevel, setMaxLevel] = useState(4.25);

  const getMatchPrice = (match: OpenMatch): number => {
    if (!playerFriendly) return match.pricePerPlayer;
    const court = courts.find((c) => c.id === match.courtId);
    if (court?.hourlyRate) {
      const hours = (match.durationMinutes || 90) / 60;
      return (court.hourlyRate * hours) / 4;
    }
    return match.pricePerPlayer;
  };

  const ELO_SCALE = [
    1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75,
    4.0, 4.25, 4.5, 4.75, 5.0, 5.25, 5.5, 5.75, 6.0, 6.25, 6.5, 6.75, 7.0,
  ];
  const [pricePerPlayer, setPricePerPlayer] = useState(() => {
    if (!playerFriendly) return 8.0;
    const firstCourt = availableMatchCourts[0] || courts[0];
    return firstCourt?.hourlyRate ? (firstCourt.hourlyRate * 1.5) / 4 : 9.0;
  });

  useEffect(() => {
    if (!playerFriendly) return;
    const court = availableMatchCourts.find((c) => c.id === selectedCourtId);
    if (court?.hourlyRate) {
      setPricePerPlayer((court.hourlyRate * 1.5) / 4);
    }
  }, [playerFriendly, selectedCourtId, availableMatchCourts]);

  const [creatorPosition, setCreatorPosition] = useState<'drive' | 'reves' | 'both'>('drive');
  const [matchGender, setMatchGender] = useState<'male' | 'female' | 'mixed'>('mixed');
  const [matchMode] = useState<'friendly' | 'competitive'>('competitive');

  const filteredMatches = openMatches.filter((m) => {
    if (m.tenantId && m.tenantId !== currentTenant.id) return false;
    if (showVenueUI) {
      if (hasMultiVenueFilter && selectedVenueIds.length > 0 && (!m.venueId || !selectedVenueIds.includes(m.venueId))) {
        return false;
      }
    } else if (m.venueId && m.venueId !== primaryVenueId) {
      return false;
    }
    if (levelFilter === 'iniciacion' && m.maxLevel > 3.25) return false;
    if (levelFilter === 'intermedio' && (m.minLevel < 3.0 || m.maxLevel > 4.5)) return false;
    if (levelFilter === 'avanzado' && m.minLevel < 4.0) return false;

    if (statusFilter === 'open' && m.players.length >= 4) return false;
    if (statusFilter === 'mine' && !m.players.some((p) => cleanName(p.name) === currentCleanName)) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCourt = m.courtName.toLowerCase().includes(q);
      const matchVenue = showVenueUI
        ? resolveVenueLabel(m.venueId, m.venueShortName, m.venueName).toLowerCase().includes(q)
        : false;
      const matchPlayer = m.players.some((p) => p.name.toLowerCase().includes(q));
      if (!matchCourt && !matchVenue && !matchPlayer) return false;
    }

    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const court = availableMatchCourts.find((c) => c.id === selectedCourtId) || availableMatchCourts[0] || courts[0];
    const matchedVenue = court?.venueId ? venues.find((v) => v.id === court.venueId) : undefined;
    const startISO = `${matchDate}T${matchTime}:00Z`;

    createOpenMatch({
      venueId: court?.venueId,
      venueName: matchedVenue?.name,
      venueShortName: matchedVenue?.shortName || resolveVenueLabel(court?.venueId),
      courtId: court.id,
      courtName: court.name,
      creatorName: currentUser.name,
      creatorLevel: currentUser.playLevel,
      startTime: startISO,
      durationMinutes: 90,
      minLevel,
      maxLevel,
      pricePerPlayer,
      status: 'open',
      mode: matchMode,
      visibility: 'public',
      gender: matchGender,
      paymentMode: 'split',
      paymentPolicy: 'both',
      players: [
        {
          id: `p-${Date.now()}`,
          name: currentUser.name,
          level: currentUser.playLevel,
          position: creatorPosition,
          paid: true,
        },
      ],
    });

    setShowCreateModal(false);
    triggerDemoToast(
      'Partida Creada con Éxito',
      `Tu partida en ${court.name} ha sido publicada. Los jugadores de tu nivel ya pueden inscribirse.`,
      'success'
    );
  };

  const handleExecuteJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatchForJoin) return;

    if (selectedMatchForJoin.players.length >= 4) {
      triggerDemoToast('Partida Completa', 'Esta partida ya no dispone de plazas libres.', 'warning');
      setSelectedMatchForJoin(null);
      return;
    }

    const alreadyJoined = selectedMatchForJoin.players.some((p) => p.name === currentUser.name);
    if (alreadyJoined) {
      triggerDemoToast('Ya Estás Inscrito', 'Ya formas parte de esta partida.', 'info');
      setSelectedMatchForJoin(null);
      return;
    }

    const updatedPlayers = [
      ...selectedMatchForJoin.players,
      {
        id: `p-${Date.now()}`,
        name: currentUser.name,
        level: currentUser.playLevel,
        position: joinPosition,
        paid: joinPayNow,
      },
    ];

    updateOpenMatch(selectedMatchForJoin.id, {
      players: updatedPlayers,
      status: updatedPlayers.length >= 4 ? 'full' : 'open',
    });

    triggerDemoToast(
      joinPayNow ? 'Plaza Reservada y Pagada' : 'Plaza Reservada',
      joinPayNow
        ? `Has pagado ${formatEuro(getMatchPrice(selectedMatchForJoin))}${playerFriendly ? ' (tu parte)' : ' (1/4 de pista)'}. Tu plaza en ${selectedMatchForJoin.courtName} está confirmada.`
        : `Plaza bloqueada en ${selectedMatchForJoin.courtName}. Recuerda pagar antes del inicio en la app o mostrador.`,
      'success'
    );

    setSelectedMatchForJoin(null);
  };

  const handleExecutePayShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatchForPayShare) return;

    const updatedPlayers = selectedMatchForPayShare.players.map((p) =>
      p.name === currentUser.name ? { ...p, paid: true } : p
    );

    updateOpenMatch(selectedMatchForPayShare.id, {
      players: updatedPlayers,
    });

    const methodLabel = payShareMethod === 'wallet' ? 'saldo monedero' : 'tarjeta';
    triggerDemoToast(
      'Pago de Plaza Realizado',
      `Has abonado ${formatEuro(getMatchPrice(selectedMatchForPayShare))}${playerFriendly ? ' (tu parte)' : ' (tu parte de 1/4)'} mediante ${methodLabel}. ¡Todo listo para jugar!`,
      'success'
    );

    setSelectedMatchForPayShare(null);
  };

  const handleLeave = (matchId: string) => {
    leaveOpenMatch(matchId, currentUser.name);
    setSelectedMatchForDetail(null);
    triggerDemoToast('Plaza Liberada', 'Te has desapuntado de la partida correctamente.', 'info');
  };

  const handleCopyMatchLink = (matchId: string) => {
    const clubHostname =
      currentTenant?.domains?.find((d) => d.isPrimary)?.hostname ||
      currentTenant?.domains?.[0]?.hostname ||
      `${currentTenant?.slug || 'club'}.es`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`https://${clubHostname}/partida/${matchId}`);
    }
    triggerDemoToast(
      'Enlace Copiado',
      'El enlace directo a la partida ha sido copiado al portapapeles.',
      'success'
    );
  };

  const handleJoinWaitingList = (match: OpenMatch) => {
    triggerDemoToast(
      'Añadido a Lista de Espera',
      `Te avisaremos al instante si algún jugador de ${match.courtName} cancela su plaza.`,
      'info'
    );
  };

  const createDateOptions = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 10 }, (_, idx) => {
      const d = new Date(base);
      d.setDate(base.getDate() + idx);
      return {
        iso: toLocalIso(d),
        weekday: idx === 0 ? 'Hoy' : MATCH_WEEKDAYS_SHORT[(d.getDay() + 6) % 7],
        day: d.getDate(),
        month: MATCH_MONTHS_SHORT[d.getMonth()],
      };
    });
  }, []);

  return (
    <div
      className={
        playerFriendly
          ? 'space-y-5 text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200 pb-4'
          : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8 text-[#0B1A2D] dark:text-slate-100 transition-colors duration-200'
      }
    >
      {/* Header */}
      <div
        className={
          playerFriendly
            ? 'flex flex-col sm:flex-row sm:items-center justify-between gap-3.5'
            : 'flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200/80 dark:border-[#1A314D]'
        }
      >
        <div className={playerFriendly ? 'space-y-1' : 'space-y-2 max-w-2xl'}>
          {!playerFriendly && (
            <div className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
              Partidas abiertas · Pago por plaza
            </div>
          )}
          <h1
            className={
              playerFriendly
                ? 'text-[24px] sm:text-[28px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight leading-tight'
                : 'text-3xl sm:text-4xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight'
            }
          >
            {playerFriendly ? 'Partidas abiertas' : `Partidas Abiertas en ${currentTenant.shortName}`}
          </h1>
          <p className={playerFriendly ? 'text-[13px] text-[#64748B] dark:text-slate-400' : 'text-sm text-slate-600 dark:text-slate-400 leading-relaxed'}>
            {playerFriendly
              ? 'Únete a una partida de tu nivel y paga solo tu plaza.'
              : 'Únete a partidas equilibradas por nivel, paga solo tu plaza y disfruta del pádel sin complicaciones.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className={`min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--club-accent)] border border-[var(--club-accent)] hover:brightness-95 text-[var(--club-accent-ink)] font-bold flex items-center justify-center gap-2 transition cursor-pointer shrink-0 ${
            playerFriendly ? 'w-full sm:w-auto text-[13px]' : 'text-xs self-start md:self-auto'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Crear Partida</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className={`flex flex-col lg:flex-row items-stretch lg:items-center justify-between ${playerFriendly ? 'gap-3' : 'gap-4'}`}>
        <div
          className={`flex items-center gap-1 p-1 rounded-full text-xs overflow-x-auto scrollbar-none ${
            playerFriendly
              ? 'bg-[#E5E7EB]/60 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
              : 'bg-slate-100 dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D]'
          }`}
        >
          {[
            { id: 'all', label: playerFriendly ? 'Todos' : 'Todos los niveles' },
            { id: 'iniciacion', label: playerFriendly ? 'Iniciación' : 'Iniciación (<3.25)' },
            { id: 'intermedio', label: playerFriendly ? 'Intermedio' : 'Intermedio (3.0-4.5)' },
            { id: 'avanzado', label: playerFriendly ? 'Avanzado' : 'Avanzado (>4.0)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLevelFilter(tab.id as typeof levelFilter)}
              className={`min-h-[36px] px-4 py-1.5 rounded-full font-bold transition whitespace-nowrap cursor-pointer ${
                levelFilter === tab.id
                  ? playerFriendly
                    ? 'bg-[var(--club-brand-dark)] dark:bg-white text-white dark:text-[#0B1A2D]'
                    : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)]'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por pista o jugador..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-xl text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] font-medium"
            />
          </div>

          <button
            type="button"
            onClick={() => setStatusFilter((prev) => (prev === 'mine' ? 'all' : 'mine'))}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
              statusFilter === 'mine'
                ? playerFriendly
                  ? 'bg-[var(--club-brand-dark)] dark:bg-white border-[var(--club-brand-dark)] dark:border-white text-white dark:text-[#0B1A2D]'
                  : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] border-[var(--club-primary)] dark:border-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)]'
                : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-300 hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)]'
            }`}
          >
            Mis Partidas
          </button>
        </div>
      </div>

      {/* Matches Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${playerFriendly ? 'gap-3.5' : 'gap-6'}`}>
        {filteredMatches.map((m) => {
          const isFull = m.players.length >= 4;
          const openSlots = Math.max(0, 4 - m.players.length);
          const userInMatch = m.players.find((p) => p.name === currentUser.name);
          const isPendingMyPayment = userInMatch && !userInMatch.paid;

          return (
            <div
              key={m.id}
              role={onSelectMatch ? 'button' : undefined}
              tabIndex={onSelectMatch ? 0 : undefined}
              onClick={onSelectMatch ? () => onSelectMatch(m.id) : undefined}
              onKeyDown={
                onSelectMatch
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectMatch(m.id);
                      }
                    }
                  : undefined
              }
              className={`bg-white dark:bg-[#0E2239] border flex flex-col justify-between transition ${
                onSelectMatch ? 'cursor-pointer active:scale-[0.99]' : ''
              } ${
                playerFriendly ? 'rounded-[20px] p-3.5 sm:p-4 space-y-3' : 'rounded-2xl p-6 space-y-5'
              } ${
                isPendingMyPayment
                  ? 'border-[var(--club-emphasis-light)] dark:border-[var(--club-emphasis-dark)] ring-1 ring-[var(--club-emphasis-light)]/30 dark:ring-[var(--club-emphasis-dark)]/30'
                  : userInMatch
                  ? playerFriendly
                    ? 'border-[var(--club-brand-dark)] dark:border-white/50'
                    : 'border-[var(--club-brand-dark)] dark:border-[var(--club-accent)]'
                  : 'border-[#E5E7EB] dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)]'
              }`}
            >
              <div className="space-y-4">
                {/* Inline Unboxed Metadata + Price */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono tabular-nums">
                      <span className="font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                        Nivel {formatLevelEs(m.minLevel)}–{formatLevelEs(m.maxLevel)}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className={isFull ? 'text-slate-500' : 'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-semibold'}>
                        {isFull
                          ? 'Completa'
                          : `${openSlots} plaza${openSlots > 1 ? 's' : ''} libre${openSlots > 1 ? 's' : ''}`}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400">Pago por plaza</span>
                    </div>

                    <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <span>{m.courtName}</span>
                      {userInMatch && (
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                            playerFriendly
                              ? 'bg-[#F5F7F8] text-[#0B1A2D] dark:bg-white/15 dark:text-white border border-[#E5E7EB] dark:border-white/20'
                              : 'text-[var(--club-accent-ink)] bg-[var(--club-accent)]'
                          }`}
                        >
                          Inscrito
                        </span>
                      )}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`tabular-nums font-extrabold text-[#0B1A2D] dark:text-white text-lg whitespace-nowrap ${playerFriendly ? '' : 'font-mono'}`}>
                      {formatEuro(getMatchPrice(m))}
                    </span>
                    <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {playerFriendly ? '/\u00A0jug.' : '/jugador'}
                    </span>
                  </div>
                </div>

                {/* Date & Time (plus Venue in multi-venue mode) */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {showVenueUI && (
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{resolveVenueLabel(m.venueId, m.venueShortName, m.venueName)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span>{formatDateDdMmYyyy(m.startTime)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                    <span>{formatTime24h(m.startTime, true)} ({m.durationMinutes} min)</span>
                  </div>
                </div>

                {/* Pending Payment Notice (no pulse animation) */}
                {isPendingMyPayment && (
                  <div className="p-3 rounded-xl bg-[var(--club-accent-tint)] border border-[var(--club-emphasis-light)]/30 dark:border-[var(--club-emphasis-dark)]/30 flex items-center gap-2 text-xs">
                    <AlertCircle className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                    <span className={`font-semibold text-[#0B1A2D] dark:text-white text-[11px] tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>
                      Pago pendiente de tu plaza: {formatEuro(getMatchPrice(m))}
                    </span>
                  </div>
                )}

                {/* Players Roster Circles */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-[#1A314D]">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    <span>Jugadores ({m.players.length}/4)</span>
                    <span>
                      {m.gender === 'male' ? 'Masculina' : m.gender === 'female' ? 'Femenina' : 'Mixta'} · {m.mode === 'competitive' ? 'Competitiva' : 'Amistosa'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {m.players.map((p, idx) => (
                      <div
                        key={idx}
                        className="relative"
                        title={`${p.name} · Nivel ${formatLevelEs(p.level)} (${p.position}) · ${p.paid ? 'Pagado' : 'Pendiente de pago'}`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center border ${
                            p.name === currentUser.name
                              ? playerFriendly
                                ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] border-[#0B1A2D] dark:border-white'
                                : 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border-[var(--club-primary)]'
                              : 'bg-[var(--club-brand-dark)] dark:bg-[#132A45] text-white border-slate-200 dark:border-[#1A314D]'
                          }`}
                        >
                          {p.name.slice(0, 2).toUpperCase()}
                        </div>

                        <span
                          className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center border border-white dark:border-[#0E2239] ${
                            p.position === 'drive'
                              ? playerFriendly
                                ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] dark:text-slate-200'
                                : 'bg-[var(--club-primary)] text-[var(--club-accent)]'
                              : p.position === 'reves'
                              ? 'bg-[var(--club-secondary)] text-[var(--club-secondary-ink)]'
                              : playerFriendly
                              ? 'bg-[#64748B] text-white'
                              : 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                          }`}
                        >
                          {p.position === 'drive' ? 'D' : p.position === 'reves' ? 'R' : 'A'}
                        </span>

                        {p.paid ? (
                          <span
                            className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center border border-white dark:border-[#0E2239] ${
                              playerFriendly
                                ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D]'
                                : 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                            }`}
                            title="Pagado"
                          >
                            <Check className="w-2 h-2 stroke-[3]" />
                          </span>
                        ) : (
                          <span
                            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[var(--club-secondary)] text-[var(--club-secondary-ink)] flex items-center justify-center border border-white dark:border-[#0E2239]"
                            title="Pendiente de pago"
                          >
                            <Clock className="w-2 h-2" />
                          </span>
                        )}
                      </div>
                    ))}

                    {Array.from({ length: openSlots }).map((_, emptyIdx) => (
                      <button
                        key={`empty-${emptyIdx}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMatchForJoin(m);
                        }}
                        className="w-9 h-9 rounded-full border border-dashed border-slate-300 dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] text-slate-400 hover:text-[var(--club-emphasis-light)] dark:hover:text-[var(--club-emphasis-dark)] transition flex items-center justify-center text-xs font-bold cursor-pointer"
                        title="Plaza libre · Haz clic para reservar tu plaza"
                      >
                        +
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectMatch) {
                        onSelectMatch(m.id);
                        return;
                      }
                      setSelectedMatchForDetail(m);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-[#132A45] transition cursor-pointer"
                  >
                    Detalles
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyMatchLink(m.id);
                    }}
                    className="min-h-[40px] min-w-[40px] p-2 rounded-full text-slate-400 hover:text-[var(--club-emphasis-light)] dark:hover:text-[var(--club-emphasis-dark)] hover:bg-slate-50 dark:hover:bg-[#132A45] transition flex items-center justify-center cursor-pointer"
                    title="Compartir enlace de la partida"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {userInMatch ? (
                    <>
                      {isPendingMyPayment && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMatchForPayShare(m);
                          }}
                          className={`min-h-[38px] px-4 rounded-full font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                            playerFriendly
                              ? 'bg-[var(--club-brand-dark)] dark:bg-[#071220] text-white border border-[var(--club-brand-dark)] dark:border-white/40 hover:opacity-90'
                              : 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span className={`tabular-nums whitespace-nowrap ${playerFriendly ? '' : 'font-mono'}`}>Pagar ({formatEuro(getMatchPrice(m))})</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLeave(m.id);
                        }}
                        className="min-h-[38px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-200/80 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-300 font-bold text-xs border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer"
                        title="Desapuntarme de este partido"
                      >
                        Salir
                      </button>
                    </>
                  ) : isFull ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJoinWaitingList(m);
                      }}
                      className="min-h-[38px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-[#132A45] font-bold text-xs border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer"
                    >
                      Lista de espera
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMatchForJoin(m);
                      }}
                      className={`min-h-[38px] px-4 rounded-full font-bold text-xs transition flex items-center gap-1.5 cursor-pointer ${
                        playerFriendly
                          ? 'bg-[var(--club-brand-dark)] text-white border border-[var(--club-brand-dark)] dark:bg-[#0E2239] dark:border-[#1A314D] hover:opacity-90 dark:hover:bg-[#132A45]'
                          : 'bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)]'
                      }`}
                    >
                      <span>{playerFriendly ? 'Apuntarme' : 'Reservar plaza'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filteredMatches.length === 0 && (
          <div className="md:col-span-2 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              No hay partidas que coincidan con tu filtro
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {showVenueUI
                ? 'Prueba a cambiar de sede o crea una partida nueva.'
                : 'Prueba con otro nivel o crea una partida nueva.'}
            </p>
          </div>
        )}
      </div>

      {/* MODAL 1: JOIN MATCH */}
      {selectedMatchForJoin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071220]/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-[#1A314D] pb-3.5">
              <div>
                <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                  Reservar Plaza en Partida
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                  {showVenueUI
                    ? `${resolveVenueLabel(selectedMatchForJoin.venueId, selectedMatchForJoin.venueShortName, selectedMatchForJoin.venueName)} · `
                    : ''}
                  {selectedMatchForJoin.courtName} · {formatDateDdMmYyyy(selectedMatchForJoin.startTime)} · {formatTime24h(selectedMatchForJoin.startTime, true)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatchForJoin(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] text-xs space-y-1.5">
              <div className="flex items-center justify-between font-bold text-[#0B1A2D] dark:text-white">
                <span>{playerFriendly ? 'Tu parte de la pista' : 'Tu cuota de pista (1/4)'}</span>
                <span className={`tabular-nums whitespace-nowrap text-base text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] ${playerFriendly ? '' : 'font-mono'}`}>
                  {formatEuro(getMatchPrice(selectedMatchForJoin))}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Paga de forma independiente. No dependes del pago de los demás jugadores.
              </p>
            </div>

            <form onSubmit={handleExecuteJoin} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Tu Posición en Pista
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'drive', label: 'Drive' },
                    { id: 'reves', label: 'Revés' },
                    { id: 'both', label: 'Indiferente' },
                  ].map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => setJoinPosition(pos.id as typeof joinPosition)}
                      className={`min-h-[40px] py-2 px-2 rounded-full text-xs font-semibold border transition text-center cursor-pointer ${
                        joinPosition === pos.id
                          ? 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] border-[var(--club-primary)] dark:border-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)]'
                          : 'bg-slate-50 dark:bg-[#071220] border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200">
                  Método de Reserva y Pago
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] cursor-pointer">
                    <input
                      type="radio"
                      name="joinPayOption"
                      checked={joinPayNow}
                      onChange={() => setJoinPayNow(true)}
                      className="accent-[var(--club-primary)]"
                    />
                    <div className="flex-1">
                      <strong className={`block font-semibold text-[#0B1A2D] dark:text-white tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>
                        Pagar ahora mi parte ({formatEuro(getMatchPrice(selectedMatchForJoin))})
                      </strong>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        Se descuenta de tu monedero ({formatEuro(24.5)}) o tarjeta.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] cursor-pointer">
                    <input
                      type="radio"
                      name="joinPayOption"
                      checked={!joinPayNow}
                      onChange={() => setJoinPayNow(false)}
                      className="accent-[var(--club-primary)]"
                    />
                    <div className="flex-1">
                      <strong className="block font-semibold text-[#0B1A2D] dark:text-white">
                        Reservar plaza y pagar después
                      </strong>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Podrás abonarlo antes del partido en la app o en recepción.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedMatchForJoin(null)}
                  className="min-h-[40px] px-5 py-2 rounded-full border border-slate-200/80 dark:border-[#1A314D] text-slate-700 dark:text-slate-300 font-semibold text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-[#132A45] transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs transition cursor-pointer"
                >
                  Confirmar Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PAY SHARE */}
      {selectedMatchForPayShare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071220]/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-[#1A314D] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[var(--club-accent)] text-[var(--club-accent-ink)]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    {playerFriendly ? 'Pagar mi parte' : 'Pagar mi Parte (1/4)'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedMatchForPayShare.courtName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatchForPayShare(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] text-center space-y-1">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total a Abonar
              </span>
              <div className={`text-3xl font-extrabold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums whitespace-nowrap ${playerFriendly ? '' : 'font-mono'}`}>
                {formatEuro(getMatchPrice(selectedMatchForPayShare))}
              </div>
              <p className={`text-[11px] text-slate-500 tabular-nums ${playerFriendly ? '' : 'font-mono'}`}>
                {formatDateDdMmYyyy(selectedMatchForPayShare.startTime)} · {formatTime24h(selectedMatchForPayShare.startTime, true)}
              </p>
            </div>

            <form onSubmit={handleExecutePayShare} className="space-y-3 text-xs">
              <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200">
                Selecciona forma de pago
              </label>

              <div
                onClick={() => setPayShareMethod('wallet')}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                  payShareMethod === 'wallet'
                    ? 'border-[var(--club-primary)] dark:border-[var(--club-accent)] bg-slate-50 dark:bg-[#132A45]'
                    : 'border-slate-200/80 dark:border-[#1A314D] bg-white dark:bg-[#071220]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block font-semibold text-[#0B1A2D] dark:text-white">
                      Saldo Monedero del Club
                    </strong>
                    <span className={`text-[11px] text-slate-500 tabular-nums whitespace-nowrap ${playerFriendly ? '' : 'font-mono'}`}>
                      Disponible: {formatEuro(24.5)}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                  Inmediato
                </span>
              </div>

              <div
                onClick={() => setPayShareMethod('card')}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                  payShareMethod === 'card'
                    ? 'border-[var(--club-primary)] dark:border-[var(--club-accent)] bg-slate-50 dark:bg-[#132A45]'
                    : 'border-slate-200/80 dark:border-[#1A314D] bg-white dark:bg-[#071220]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block font-semibold text-[#0B1A2D] dark:text-white">
                      Tarjeta / Bizum
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      {playerFriendly ? 'Pago seguro con tarjeta o Bizum' : 'Pasarela segura 3D-Secure'}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-400">
                  Online
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedMatchForPayShare(null)}
                  className="min-h-[40px] px-5 py-2 rounded-full border border-slate-200/80 dark:border-[#1A314D] text-slate-700 dark:text-slate-300 font-semibold text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-[#132A45] transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span className={`tabular-nums whitespace-nowrap ${playerFriendly ? '' : 'font-mono'}`}>Abonar {formatEuro(getMatchPrice(selectedMatchForPayShare))}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: MATCH DETAIL */}
      {selectedMatchForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071220]/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-[#1A314D] pb-3.5">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] flex items-center gap-1.5">
                  {showVenueUI ? (
                    <>
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{resolveVenueLabel(selectedMatchForDetail.venueId, selectedMatchForDetail.venueShortName, selectedMatchForDetail.venueName)}</span>
                    </>
                  ) : (
                    <span>Partida abierta</span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white mt-0.5">
                  {selectedMatchForDetail.courtName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatchForDetail(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 divide-x divide-slate-200/80 dark:divide-[#1A314D] border border-slate-200/80 dark:border-[#1A314D] rounded-xl bg-slate-50 dark:bg-[#071220] text-xs">
              <div className="p-3.5 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">Horario</span>
                <div className="font-bold text-[#0B1A2D] dark:text-white font-mono tabular-nums">
                  {formatDateDdMmYyyy(selectedMatchForDetail.startTime)} · {formatTime24h(selectedMatchForDetail.startTime, true)}
                </div>
                <span className="text-[11px] text-slate-500 font-mono tabular-nums">Duración: {selectedMatchForDetail.durationMinutes} min</span>
              </div>

              <div className="p-3.5 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">Nivel</span>
                <div className="font-mono tabular-nums font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] text-sm">
                  {formatLevelEs(selectedMatchForDetail.minLevel)} – {formatLevelEs(selectedMatchForDetail.maxLevel)}
                </div>
                <span className="text-[11px] text-slate-500">Partida nivelada</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#0B1A2D] dark:text-slate-200">
                <span>Jugadores en la partida ({selectedMatchForDetail.players.length}/4)</span>
                <span className="text-slate-400 text-[11px]">
                  {playerFriendly ? 'Cada uno paga su parte' : 'Cobro individual 1/4'}
                </span>
              </div>

              <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] border border-slate-200/80 dark:border-[#1A314D] rounded-xl overflow-hidden">
                {selectedMatchForDetail.players.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white dark:bg-[#071220] flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)] font-bold text-xs flex items-center justify-center">
                        {p.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <strong className="block font-semibold text-[#0B1A2D] dark:text-white text-xs">
                          {p.name} {p.name === currentUser.name ? '(Tú)' : ''}
                        </strong>
                        <span className="text-[11px] text-slate-500">
                          {p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambos lados'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="font-mono tabular-nums font-bold text-xs text-[#0B1A2D] dark:text-slate-200">
                        Nivel {formatLevelEs(p.level)}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        p.paid
                          ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                          : 'bg-[var(--club-accent-tint)] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]'
                      }`}>
                        {p.paid ? 'Pagado' : 'Pendiente'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#071220] text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#0B1A2D] dark:text-white">
                <Lock className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                <span>{playerFriendly ? 'Entrada a la pista' : 'Acceso Domótico'}</span>
              </div>
              <p className="text-[11px]">
                {playerFriendly
                  ? 'Tu código para entrar se activa 10 minutos antes. Las luces se encienden solas.'
                  : 'PIN de acceso activo 10 minutos antes. La domótica encenderá los focos LED automáticamente.'}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleCopyMatchLink(selectedMatchForDetail.id)}
                className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-[#132A45] transition flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Copiar Enlace</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMatchForDetail(null)}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)] font-bold text-xs hover:opacity-90 transition cursor-pointer"
              >
                Cerrar Ficha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: CREATE OPEN MATCH */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071220]/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-[#1A314D] pb-3.5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white">
                  {playerFriendly ? 'Publicar partida abierta' : 'Publicar Partida Abierta Play!'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {playerFriendly
                    ? 'Reserva la pista para 4 jugadores; cada uno paga su parte.'
                    : 'Reserva la pista para 4 jugadores con cobro dividido a 1/4.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                  Pista de Pádel
                </label>
                <select
                  value={selectedCourtId}
                  onChange={(e) => setSelectedCourtId(e.target.value)}
                  className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] font-semibold"
                >
                  {availableMatchCourts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {showVenueUI
                        ? `${c.name} · ${resolveVenueLabel(c.venueId)} (${c.surface})`
                        : `${c.name} (${c.surface})`}
                    </option>
                  ))}
                </select>
              </div>

              {playerFriendly ? (
                <div className="space-y-3">
                  <div>
                    <span className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                      Fecha
                    </span>
                    <div className="relative">
                      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pr-6 pb-0.5">
                        {createDateOptions.map((opt) => {
                          const active = matchDate === opt.iso;
                          return (
                            <button
                              key={opt.iso}
                              type="button"
                              onClick={() => setMatchDate(opt.iso)}
                              className={`shrink-0 min-w-[52px] min-h-[54px] px-2 py-1.5 rounded-2xl border flex flex-col items-center justify-center transition cursor-pointer ${
                                active
                                  ? 'bg-[var(--club-brand-dark)] dark:bg-[var(--club-accent)] text-white dark:text-[var(--club-accent-ink)] border-[var(--club-brand-dark)] dark:border-[var(--club-accent)]'
                                  : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                              }`}
                            >
                              <span className={`text-[9px] font-bold uppercase ${active ? 'opacity-85' : 'text-[#64748B] dark:text-slate-400'}`}>
                                {opt.weekday}
                              </span>
                              <span className="text-[14px] font-extrabold font-mono tabular-nums leading-tight">
                                {opt.day}
                              </span>
                              <span className={`text-[9px] uppercase ${active ? 'opacity-80' : 'text-[#64748B] dark:text-slate-500'}`}>
                                {opt.month}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white dark:from-[#0E2239] to-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                      Hora de inicio
                    </label>
                    <select
                      value={matchTime}
                      onChange={(e) => setMatchTime(e.target.value)}
                      className="w-full min-h-[40px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-mono tabular-nums font-semibold focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)]"
                    >
                      {['09:00', '10:30', '12:00', '13:30', '15:30', '17:00', '18:30', '19:30', '20:00', '21:30'].map((t) => (
                        <option key={t} value={t}>
                          {t} h
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                      Fecha
                    </label>
                    <input
                      type="date"
                      required
                      value={matchDate}
                      onChange={(e) => setMatchDate(e.target.value)}
                      className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-mono tabular-nums font-semibold focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                      Hora de Inicio
                    </label>
                    <input
                      type="time"
                      required
                      value={matchTime}
                      onChange={(e) => setMatchTime(e.target.value)}
                      className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-mono tabular-nums font-semibold focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    Nivel mínimo
                  </label>
                  <select
                    value={minLevel}
                    onChange={(e) => setMinLevel(parseFloat(e.target.value))}
                    className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-mono tabular-nums font-semibold focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] cursor-pointer"
                  >
                    {ELO_SCALE.map((lvl) => (
                      <option key={`pub-min-${lvl}`} value={lvl}>
                        Nivel {formatLevelEs(lvl)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    Nivel máximo
                  </label>
                  <select
                    value={maxLevel}
                    onChange={(e) => setMaxLevel(parseFloat(e.target.value))}
                    className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-mono tabular-nums font-semibold focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] cursor-pointer"
                  >
                    {ELO_SCALE.map((lvl) => (
                      <option key={`pub-max-${lvl}`} value={lvl}>
                        Nivel {formatLevelEs(lvl)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    Tu Posición
                  </label>
                  <select
                    value={creatorPosition}
                    onChange={(e) => setCreatorPosition(e.target.value as 'drive' | 'reves' | 'both')}
                    className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-semibold"
                  >
                    <option value="drive">Drive</option>
                    <option value="reves">Revés</option>
                    <option value="both">Ambos</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    Categoría
                  </label>
                  <select
                    value={matchGender}
                    onChange={(e) => setMatchGender(e.target.value as 'male' | 'female' | 'mixed')}
                    className="w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white font-semibold"
                  >
                    <option value="mixed">Mixta</option>
                    <option value="male">Masculina</option>
                    <option value="female">Femenina</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
                    Precio (€)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1.0"
                    value={pricePerPlayer}
                    onChange={(e) => setPricePerPlayer(parseFloat(e.target.value))}
                    className={`w-full min-h-[40px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] rounded-xl px-3 py-2 text-[#0B1A2D] dark:text-white tabular-nums font-semibold ${playerFriendly ? '' : 'font-mono'}`}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#071220] text-[11px] text-slate-600 dark:text-slate-400">
                Al publicar, se bloquea la pista y se convoca a jugadores de tu nivel. Solo abonas tu cuota individual (<span className={`tabular-nums whitespace-nowrap font-semibold text-[#0B1A2D] dark:text-white ${playerFriendly ? '' : 'font-mono'}`}>{formatEuro(pricePerPlayer)}</span>).
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="min-h-[40px] px-5 py-2 rounded-full border border-slate-200/80 dark:border-[#1A314D] font-semibold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs transition cursor-pointer"
                >
                  Publicar Partida
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
