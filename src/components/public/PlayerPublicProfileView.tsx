import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Booking, CustomerItem, OpenMatch, Tournament } from '../../types/database';
import { formatEuro, formatLevelEs, formatDateDdMmYyyy, formatTime24h } from '../../lib/format';
import {
  deriveUnifiedPlayerStats,
  readPlayerAccountOverrides,
} from '../../lib/playerProfileStats';
import { getInitials, resolvePlayerAvatarUrl } from '../admin/modalShared';
import { cleanCourtDisplayName } from '../../lib/bookingStatus';
import playerPadelImg from '../../assets/images/player_padel_action_1794872242959.jpg';
import {
  ArrowLeft,
  Shield,
  Activity,
  Award,
  Share2,
  Sparkles,
  Flame,
  Wallet,
  CreditCard,
  QrCode,
  Users,
  Swords,
  ChevronRight,
  Bell,
  Trophy,
  Calendar,
} from 'lucide-react';

interface PlayerPartnerItem {
  id: string;
  name: string;
  level: number;
  matchesTogether: number;
}

interface PlayerRecentActivityItem {
  id: string;
  kind: 'open-match' | 'tournament-match' | 'tournament-entry';
  title: string;
  subtitle: string;
  dateLabel: string;
  sortTs: number;
  score?: string;
  result: 'win' | 'loss' | 'scheduled' | 'enrolled' | 'played';
  badgeLabel: string;
}

interface PlayerProfileData {
  id: string;
  name: string;
  memberNum?: string;
  avatarUrl?: string;
  level: number;
  levelHistory: { month: string; level: number }[];
  position: string;
  hand: string;
  racket: string;
  balance?: number;
  isMember?: boolean;
  matchesPlayed: number;
  matchesWon: number;
  winRate: number;
  currentStreak: string;
  bestStreak: string;
  frequentPartners?: PlayerPartnerItem[];
  recentActivity?: PlayerRecentActivityItem[];
  tournamentEntriesCount: number;
  headToHead?: {
    opponentName: string;
    wins: number;
    losses: number;
    matches: {
      date: string;
      result: 'win' | 'loss';
      score: string;
      court: string;
    }[];
  };
}

const PLAYERS_DIRECTORY: Record<string, Omit<PlayerProfileData, 'tournamentEntriesCount'>> = {
  'user-player-carlos': {
    id: 'user-player-carlos',
    name: 'Carlos Méndez',
    memberNum: 'SM-408',
    avatarUrl: playerPadelImg,
    level: 3.85,
    levelHistory: [
      { month: 'Jun', level: 3.50 },
      { month: 'Jul', level: 3.60 },
      { month: 'Ago', level: 3.70 },
      { month: 'Sep', level: 3.80 },
      { month: 'Oct', level: 3.85 },
    ],
    position: 'Revés',
    hand: 'Diestro',
    racket: 'Bullpadel Vertex 04 2026',
    balance: 24.50,
    isMember: true,
    matchesPlayed: 48,
    matchesWon: 33,
    winRate: 68,
    currentStreak: '+4 Victorias',
    bestStreak: '+6 Victorias',
    frequentPartners: [
      { id: 'mateo-varela', name: 'Mateo Varela', level: 4.10, matchesTogether: 14 },
      { id: 'lucas-pineiro', name: 'Lucas Piñeiro', level: 3.85, matchesTogether: 9 },
      { id: 'diego-soto', name: 'Diego Soto', level: 3.90, matchesTogether: 7 },
    ],
  },
  'mateo-varela': {
    id: 'mateo-varela',
    name: 'Mateo Varela',
    memberNum: 'SM-201',
    level: 4.10,
    levelHistory: [
      { month: 'Jun', level: 3.95 },
      { month: 'Jul', level: 4.00 },
      { month: 'Ago', level: 4.05 },
      { month: 'Sep', level: 4.10 },
      { month: 'Oct', level: 4.10 },
    ],
    position: 'Drive',
    hand: 'Diestro',
    racket: 'Nox AT10 Genius 18K',
    matchesPlayed: 62,
    matchesWon: 45,
    winRate: 72,
    currentStreak: '+3 Victorias',
    bestStreak: '+8 Victorias',
    headToHead: {
      opponentName: 'Carlos Méndez',
      wins: 2,
      losses: 1,
      matches: [
        { date: '04 Oct 2026', result: 'win', score: '6-4, 7-5', court: 'Pista 1 (Panorámica)' },
        { date: '21 Sep 2026', result: 'loss', score: '4-6, 5-7', court: 'Pista 3 (Indoor)' },
        { date: '08 Ago 2026', result: 'win', score: '6-2, 6-3', court: 'Pista 2 (Indoor Pro)' },
      ],
    },
  },
  'lucas-pineiro': {
    id: 'lucas-pineiro',
    name: 'Lucas Piñeiro',
    memberNum: 'SM-305',
    level: 3.85,
    levelHistory: [
      { month: 'Jun', level: 3.65 },
      { month: 'Jul', level: 3.70 },
      { month: 'Ago', level: 3.75 },
      { month: 'Sep', level: 3.80 },
      { month: 'Oct', level: 3.85 },
    ],
    position: 'Revés',
    hand: 'Zurdo',
    racket: 'Head Speed Pro X',
    matchesPlayed: 41,
    matchesWon: 27,
    winRate: 66,
    currentStreak: '+2 Victorias',
    bestStreak: '+5 Victorias',
    headToHead: {
      opponentName: 'Carlos Méndez',
      wins: 1,
      losses: 2,
      matches: [
        { date: '01 Oct 2026', result: 'loss', score: '3-6, 6-3, 6-7', court: 'Pista 3 (Indoor)' },
        { date: '14 Sep 2026', result: 'win', score: '7-5, 6-4', court: 'Pista 1 (Panorámica)' },
        { date: '28 Jul 2026', result: 'loss', score: '2-6, 4-6', court: 'Pista 4 (Outdoor)' },
      ],
    },
  },
  'diego-soto': {
    id: 'diego-soto',
    name: 'Diego Soto',
    memberNum: 'SM-409',
    level: 3.90,
    levelHistory: [
      { month: 'Jun', level: 3.70 },
      { month: 'Jul', level: 3.75 },
      { month: 'Ago', level: 3.85 },
      { month: 'Sep', level: 3.90 },
      { month: 'Oct', level: 3.90 },
    ],
    position: 'Drive',
    hand: 'Zurdo',
    racket: 'Babolat Technical Viper',
    matchesPlayed: 35,
    matchesWon: 25,
    winRate: 71,
    currentStreak: '+4 Victorias',
    bestStreak: '+6 Victorias',
    headToHead: {
      opponentName: 'Carlos Méndez',
      wins: 1,
      losses: 1,
      matches: [
        { date: '24 Sep 2026', result: 'win', score: '6-2, 6-4', court: 'Pista 1 (Panorámica)' },
        { date: '12 Ago 2026', result: 'loss', score: '3-6, 5-7', court: 'Pista 2 (Indoor Pro)' },
      ],
    },
  },
};

const normalizeText = (value?: string): string =>
  (value || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugifyName = (value: string): string =>
  (value || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const humanizeSlug = (slug: string): string =>
  (slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const namesMatchPlayer = (
  candidateName: string | undefined,
  targetName: string,
  targetSlug: string
): boolean => {
  if (!candidateName) return false;
  const candNorm = normalizeText(candidateName);
  const targNorm = normalizeText(targetName);
  if (!candNorm || !targNorm) return false;
  if (candNorm === targNorm) return true;
  const candSlug = slugifyName(candidateName);
  if (candSlug && targetSlug && candSlug === targetSlug) return true;

  // Handle abbreviated last name like "Carlos M." matching "Carlos Méndez"
  const candTokens = candNorm.split(' ').filter(Boolean);
  const targTokens = targNorm.split(' ').filter(Boolean);
  if (candTokens.length >= 2 && targTokens.length >= 2 && candTokens[0] === targTokens[0]) {
    const cLast = candTokens[candTokens.length - 1].replace(/\.$/, '');
    const tLast = targTokens[targTokens.length - 1].replace(/\.$/, '');
    if (cLast.length === 1 && tLast.startsWith(cLast)) return true;
    if (tLast.length === 1 && cLast.startsWith(tLast)) return true;
    if (cLast === tLast) return true;
  }
  return false;
};

const splitPairNames = (teamLabel?: string): string[] =>
  (teamLabel || '')
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);

const safeParseMs = (iso?: string): number => {
  if (!iso) return 0;
  const parsed = new Date(iso).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
};

const parseOpenMatchWinnerPair = (score?: string): 1 | 2 | null => {
  if (!score) return null;
  const sets = score
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  let s1 = 0;
  let s2 = 0;
  for (const st of sets) {
    const m = st.match(/(\d+)\s*[-–]\s*(\d+)/);
    if (!m) continue;
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a > b) s1 += 1;
    else if (b > a) s2 += 1;
  }
  if (s1 === s2) return null;
  return s1 > s2 ? 1 : 2;
};

interface DerivedActivityResult {
  recentActivity: PlayerRecentActivityItem[];
  partners: PlayerPartnerItem[];
  totalOpenMatches: number;
  totalTournamentEntries: number;
  totalTournamentMatches: number;
  wins: number;
  losses: number;
  completedCount: number;
  activeCount: number;
  detectedLevel?: number;
  detectedName?: string;
}

const derivePlayerActivity = (
  targetName: string,
  targetId: string,
  openMatches: OpenMatch[],
  tournaments: Tournament[],
  customers: CustomerItem[],
  lang: string
): DerivedActivityResult => {
  const targetSlug = slugifyName(targetName || targetId);
  const recentActivity: PlayerRecentActivityItem[] = [];
  const partnerMap = new Map<string, { name: string; level: number; count: number }>();

  let totalOpenMatches = 0;
  let totalTournamentEntries = 0;
  let totalTournamentMatches = 0;
  let wins = 0;
  let losses = 0;
  let completedCount = 0;
  let activeCount = 0;
  let detectedLevel: number | undefined;
  let detectedName: string | undefined;

  const bumpPartner = (name?: string, level?: number) => {
    const clean = (name || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (!clean) return;
    if (namesMatchPlayer(clean, targetName, targetSlug)) return;
    const slug = slugifyName(clean);
    if (!slug || slug === targetSlug) return;
    const existing = partnerMap.get(slug);
    const resolvedLevel =
      typeof level === 'number' && Number.isFinite(level)
        ? level
        : customers.find((c) => slugifyName(c.name) === slug)?.level ?? 3.5;
    if (existing) {
      existing.count += 1;
      if (resolvedLevel > 0 && existing.level === 3.5) existing.level = resolvedLevel;
    } else {
      partnerMap.set(slug, { name: clean, level: resolvedLevel, count: 1 });
    }
  };

  // 1. Open matches
  for (const m of openMatches) {
    const playerEntry = (m.players || []).find(
      (p) => p.id === targetId || namesMatchPlayer(p.name, targetName, targetSlug)
    );
    const isCreator = namesMatchPlayer(m.creatorName, targetName, targetSlug);
    if (!playerEntry && !isCreator) continue;

    totalOpenMatches += 1;
    if (playerEntry) {
      detectedName = detectedName || playerEntry.name;
      if (typeof playerEntry.level === 'number' && Number.isFinite(playerEntry.level)) {
        detectedLevel = detectedLevel ?? playerEntry.level;
      }
    } else if (isCreator) {
      detectedName = detectedName || m.creatorName;
      if (typeof m.creatorLevel === 'number' && Number.isFinite(m.creatorLevel)) {
        detectedLevel = detectedLevel ?? m.creatorLevel;
      }
    }

    const myPair = playerEntry?.pair;
    const others = (m.players || []).filter(
      (p) => p !== playerEntry && !namesMatchPlayer(p.name, targetName, targetSlug)
    );
    for (const o of others) {
      if (!myPair || !o.pair || o.pair === myPair) {
        bumpPartner(o.name, o.level);
      }
    }

    const dateMs = safeParseMs(m.startTime);
    const dateLabel = m.startTime
      ? `${formatDateDdMmYyyy(m.startTime)} · ${formatTime24h(m.startTime, true)}`
      : 'Fecha por confirmar';
    const courtLabel = cleanCourtDisplayName(m.courtName, lang);
    const partnerNames = others
      .filter((o) => (myPair ? o.pair === myPair : true))
      .map((o) => o.name.split(' ')[0])
      .filter(Boolean);

    let result: PlayerRecentActivityItem['result'] = 'scheduled';
    let badgeLabel = m.status === 'full' ? 'Completa' : 'Programada';

    if (m.status === 'canceled') {
      result = 'played';
      badgeLabel = 'Cancelada';
    } else if (m.status === 'completed') {
      completedCount += 1;
      const winPair = parseOpenMatchWinnerPair(m.matchScore);
      if (winPair && myPair) {
        if (winPair === myPair) {
          wins += 1;
          result = 'win';
          badgeLabel = 'Victoria';
        } else {
          losses += 1;
          result = 'loss';
          badgeLabel = 'Derrota';
        }
      } else {
        result = 'played';
        badgeLabel = 'Disputada';
      }
    } else {
      activeCount += 1;
    }

    recentActivity.push({
      id: `om-${m.id}`,
      kind: 'open-match',
      title: courtLabel || 'Partida abierta',
      subtitle:
        partnerNames.length > 0
          ? `Con ${partnerNames.join(', ')} · ${m.durationMinutes || 90} min`
          : `Partida abierta · ${m.players.length}/4 jugadores`,
      dateLabel,
      sortTs: dateMs || Date.now(),
      score: m.matchScore || undefined,
      result,
      badgeLabel,
    });
  }

  // 2. Tournaments: registeredPairs & brackets
  for (const tr of tournaments) {
    const pairs = tr.registeredPairs || [];
    for (const rp of pairs) {
      const p1Hit = rp.player1?.id === targetId || namesMatchPlayer(rp.player1?.name, targetName, targetSlug);
      const p2Hit = rp.player2?.id === targetId || namesMatchPlayer(rp.player2?.name, targetName, targetSlug);
      const rosterHit = (rp.rosterNames || []).some((rn) => namesMatchPlayer(rn, targetName, targetSlug));
      if (!p1Hit && !p2Hit && !rosterHit) continue;

      totalTournamentEntries += 1;
      activeCount += 1;

      if (p1Hit) {
        detectedName = detectedName || rp.player1.name;
        detectedLevel = detectedLevel ?? rp.player1.level;
        bumpPartner(rp.player2?.name, rp.player2?.level);
      } else if (p2Hit) {
        detectedName = detectedName || rp.player2.name;
        detectedLevel = detectedLevel ?? rp.player2.level;
        bumpPartner(rp.player1?.name, rp.player1?.level);
      } else if (rosterHit) {
        for (const rn of rp.rosterNames || []) {
          bumpPartner(rn);
        }
      }

      const partnerLabel = p1Hit
        ? rp.player2?.name
        : p2Hit
        ? rp.player1?.name
        : rp.teamName || '';

      recentActivity.push({
        id: `te-${tr.id}-${rp.id}`,
        kind: 'tournament-entry',
        title: tr.title,
        subtitle: partnerLabel
          ? `${rp.category} · Pareja con ${partnerLabel}`
          : `${rp.category} · Inscrito`,
        dateLabel: tr.dates || 'Competición del club',
        sortTs: safeParseMs(rp.createdAt) || 0,
        result: 'enrolled',
        badgeLabel: rp.status === 'confirmed' ? 'Inscrito' : 'Pendiente',
      });
    }

    const brackets = tr.brackets || [];
    for (const bm of brackets) {
      const t1Names = splitPairNames(bm.team1);
      const t2Names = splitPairNames(bm.team2);
      const inTeam1 = t1Names.some((n) => namesMatchPlayer(n, targetName, targetSlug));
      const inTeam2 = t2Names.some((n) => namesMatchPlayer(n, targetName, targetSlug));
      if (!inTeam1 && !inTeam2) continue;

      totalTournamentMatches += 1;
      const myTeamNames = inTeam1 ? t1Names : t2Names;
      for (const mate of myTeamNames) {
        bumpPartner(mate);
      }

      let result: PlayerRecentActivityItem['result'] = 'scheduled';
      let badgeLabel = bm.status === 'live' ? 'En juego' : 'Programado';

      if (bm.isCompleted || bm.status === 'completed') {
        completedCount += 1;
        const mySide = inTeam1 ? 1 : 2;
        if (bm.winner === mySide) {
          wins += 1;
          result = 'win';
          badgeLabel = 'Victoria';
        } else if (bm.winner && bm.winner !== mySide) {
          losses += 1;
          result = 'loss';
          badgeLabel = 'Derrota';
        } else {
          result = 'played';
          badgeLabel = 'Finalizado';
        }
      } else {
        activeCount += 1;
      }

      const rivalLabel = inTeam1 ? bm.team2 : bm.team1;
      const courtPart = bm.courtName ? ` · ${cleanCourtDisplayName(bm.courtName, lang)}` : '';
      recentActivity.push({
        id: `tm-${tr.id}-${bm.id}`,
        kind: 'tournament-match',
        title: `${tr.title} · ${bm.round}`,
        subtitle: `${bm.category ? `${bm.category} · ` : ''}vs ${rivalLabel}${courtPart}`,
        dateLabel: bm.scheduledTime || bm.scheduledAt || tr.dates || 'Cuadro oficial',
        sortTs: safeParseMs(bm.scheduledAt) || 0,
        score: bm.score || undefined,
        result,
        badgeLabel,
      });
    }
  }

  recentActivity.sort((a, b) => b.sortTs - a.sortTs);

  const partners: PlayerPartnerItem[] = Array.from(partnerMap.entries())
    .map(([slug, data]) => ({
      id: slug,
      name: data.name,
      level: data.level,
      matchesTogether: data.count,
    }))
    .sort((a, b) => b.matchesTogether - a.matchesTogether);

  return {
    recentActivity,
    partners,
    totalOpenMatches,
    totalTournamentEntries,
    totalTournamentMatches,
    wins,
    losses,
    completedCount,
    activeCount,
    detectedLevel,
    detectedName,
  };
};

export interface PlayerProfileHint {
  name?: string;
  level?: number;
  avatarUrl?: string;
  position?: string;
  hand?: string;
  racket?: string;
}

interface PlayerPublicProfileViewProps {
  playerId?: string;
  embedded?: boolean;
  onBack?: () => void;
  onOpenNotifications?: () => void;
  customers?: CustomerItem[];
  bookings?: Booking[];
  openMatches?: OpenMatch[];
  tournaments?: Tournament[];
  playerHint?: PlayerProfileHint;
  preferOnBack?: boolean;
}

export const PlayerPublicProfileView: React.FC<PlayerPublicProfileViewProps> = ({
  playerId,
  embedded = false,
  onBack,
  onOpenNotifications,
  customers: customersProp,
  bookings: bookingsProp,
  openMatches: openMatchesProp,
  tournaments: tournamentsProp,
  playerHint,
  preferOnBack = false,
}) => {
  const {
    currentTenant,
    triggerDemoToast,
    currentUser,
    customers: ctxCustomers,
    bookings: ctxBookings,
    openMatches: ctxOpenMatches,
    tournaments: ctxTournaments,
    adminLanguage,
  } = useApp();

  const customers = customersProp || ctxCustomers || [];
  const bookings = bookingsProp || ctxBookings || [];
  const openMatches = openMatchesProp || ctxOpenMatches || [];
  const tournaments = tournamentsProp || ctxTournaments || [];

  const [activePlayerId, setActivePlayerId] = useState<string>(() => {
    return playerId || 'user-player-carlos';
  });
  const [partnerStack, setPartnerStack] = useState<string[]>([]);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setActivePlayerId(playerId || 'user-player-carlos');
    setPartnerStack([]);
  }, [playerId]);

  const isSelf =
    activePlayerId === 'user-player-carlos' ||
    activePlayerId === currentUser.id ||
    slugifyName(activePlayerId) === slugifyName(currentUser.name);

  const player = useMemo<PlayerProfileData>(() => {
    if (isSelf) {
      const overrides = readPlayerAccountOverrides(currentUser.id);
      const unified = deriveUnifiedPlayerStats({
        targetId: currentUser.id,
        targetName: currentUser.name,
        targetEmail: currentUser.email,
        targetAvatarUrl: currentUser.avatarUrl,
        fallbackLevel: currentUser.playLevel,
        tenantId: currentTenant.id,
        bookings,
        openMatches,
        tournaments,
        customers,
        lang: adminLanguage,
        overrides,
      });
      const resolvedAvatar = resolvePlayerAvatarUrl(
        unified.name,
        unified.avatarUrl,
        customers,
        currentUser
      );
      return {
        id: unified.playerId,
        name: unified.name,
        memberNum: unified.memberNum,
        avatarUrl: resolvedAvatar,
        level: unified.level,
        levelHistory: unified.levelHistory.map((pt) => ({ month: pt.label, level: pt.level })),
        position: unified.position,
        hand: unified.hand,
        racket: unified.racket,
        balance: unified.balance,
        isMember: unified.isMember,
        matchesPlayed: unified.matchesPlayed,
        matchesWon: unified.matchesWon,
        winRate: unified.winRate,
        currentStreak: unified.currentStreak,
        bestStreak: unified.bestStreak,
        frequentPartners: unified.frequentPartners.map((p) => ({
          id: p.id,
          name: p.name,
          level: p.level,
          matchesTogether: p.matchesTogether,
        })),
        recentActivity: unified.recentMatches.map((item) => ({
          id: item.id,
          kind:
            item.kind === 'tournament-match'
              ? 'tournament-match'
              : item.kind === 'tournament-entry'
              ? 'tournament-entry'
              : 'open-match',
          title: item.title,
          subtitle: item.subtitle,
          dateLabel: item.dateLabel,
          sortTs: item.sortTs,
          score: item.score,
          result: item.result,
          badgeLabel: item.badgeLabel,
        })),
        tournamentEntriesCount: unified.tournamentEntriesCount,
      };
    }

    const targetSlug = slugifyName(activePlayerId);
    const dirEntry =
      PLAYERS_DIRECTORY[activePlayerId] ||
      Object.values(PLAYERS_DIRECTORY).find(
        (entry) => slugifyName(entry.name) === targetSlug || slugifyName(entry.id) === targetSlug
      );

    const matchedCustomer = customers.find(
      (c) => c.id === activePlayerId || slugifyName(c.name) === targetSlug
    );

    const baseName =
      dirEntry?.name ||
      matchedCustomer?.name ||
      (partnerStack.length === 0 ? playerHint?.name : undefined) ||
      humanizeSlug(activePlayerId);

    const derived = derivePlayerActivity(
      baseName,
      activePlayerId,
      openMatches,
      tournaments,
      customers,
      adminLanguage
    );

    const resolvedName = dirEntry?.name || matchedCustomer?.name || derived.detectedName || baseName;
    const resolvedAvatar = resolvePlayerAvatarUrl(
      resolvedName,
      dirEntry?.avatarUrl ||
        matchedCustomer?.avatarUrl ||
        (partnerStack.length === 0 ? playerHint?.avatarUrl : undefined),
      customers,
      currentUser
    );

    // Merge frequent partners (derived first so counts reflect real matches/entries)
    const partnerMergedMap = new Map<string, PlayerPartnerItem>();
    for (const dp of derived.partners) {
      partnerMergedMap.set(dp.id, dp);
    }
    for (const fp of dirEntry?.frequentPartners || []) {
      const existing = partnerMergedMap.get(fp.id);
      if (existing) {
        existing.matchesTogether = Math.max(existing.matchesTogether, fp.matchesTogether);
      } else {
        partnerMergedMap.set(fp.id, fp);
      }
    }
    const mergedPartners = Array.from(partnerMergedMap.values()).sort(
      (a, b) => b.matchesTogether - a.matchesTogether
    );

    if (dirEntry) {
      return {
        ...dirEntry,
        avatarUrl: resolvedAvatar,
        frequentPartners: mergedPartners,
        recentActivity: derived.recentActivity,
        tournamentEntriesCount: derived.totalTournamentEntries,
        matchesPlayed: Math.max(dirEntry.matchesPlayed, derived.totalOpenMatches + derived.totalTournamentMatches),
        matchesWon: Math.max(dirEntry.matchesWon, derived.wins),
      };
    }

    const totalDerivedGames = derived.totalOpenMatches + derived.totalTournamentMatches;
    const totalDerivedRecords =
      derived.totalOpenMatches + derived.totalTournamentMatches + derived.totalTournamentEntries;

    const lvl =
      (matchedCustomer && Number.isFinite(matchedCustomer.level) ? matchedCustomer.level : undefined) ??
      (partnerStack.length === 0 && typeof playerHint?.level === 'number' && Number.isFinite(playerHint.level)
        ? playerHint.level
        : undefined) ??
      derived.detectedLevel ??
      3.5;

    const basePlayed = matchedCustomer ? Math.max(0, matchedCustomer.matches || 0) : 0;
    const matchesPlayed = Math.max(basePlayed, totalDerivedGames);
    const hasRealOutcome = derived.wins + derived.losses > 0;
    const matchesWon = hasRealOutcome
      ? derived.wins + (basePlayed > totalDerivedGames ? Math.round((basePlayed - totalDerivedGames) * 0.58) : 0)
      : Math.round(matchesPlayed * 0.58);
    const winRate =
      hasRealOutcome && derived.wins + derived.losses === matchesPlayed
        ? Math.round((derived.wins / (derived.wins + derived.losses)) * 100)
        : matchesPlayed > 0
        ? Math.round((matchesWon / matchesPlayed) * 100)
        : 0;

    let currentStreak = 'Sin actividad';
    if (derived.wins > 0 && derived.losses === 0) {
      currentStreak = `+${derived.wins} ${derived.wins === 1 ? 'Victoria' : 'Victorias'}`;
    } else if (derived.wins > 0) {
      currentStreak = `${derived.wins}V · ${derived.losses}D`;
    } else if (derived.activeCount > 0) {
      currentStreak =
        derived.totalTournamentEntries > 0
          ? `${derived.totalTournamentEntries} ${derived.totalTournamentEntries === 1 ? 'Torneo activo' : 'Torneos activos'}`
          : `${derived.activeCount} ${derived.activeCount === 1 ? 'Partida activa' : 'Partidas activas'}`;
    } else if (matchesPlayed > 0) {
      currentStreak = `${matchesPlayed} disputados`;
    } else if (totalDerivedRecords > 0) {
      currentStreak = `${totalDerivedRecords} registro${totalDerivedRecords === 1 ? '' : 's'}`;
    }

    return {
      id: matchedCustomer?.id || activePlayerId,
      name: resolvedName,
      memberNum: matchedCustomer?.memberNum || undefined,
      avatarUrl: resolvedAvatar,
      level: lvl,
      levelHistory: [
        { month: 'Jun', level: Math.max(1, Number((lvl - 0.15).toFixed(2))) },
        { month: 'Jul', level: Math.max(1, Number((lvl - 0.1).toFixed(2))) },
        { month: 'Ago', level: Math.max(1, Number((lvl - 0.05).toFixed(2))) },
        { month: 'Sep', level: lvl },
        { month: 'Oct', level: lvl },
      ],
      position:
        matchedCustomer?.position === 'drive'
          ? 'Drive'
          : matchedCustomer?.position === 'reves'
          ? 'Revés'
          : matchedCustomer?.position || (partnerStack.length === 0 ? playerHint?.position : undefined) || 'Drive / Revés',
      hand:
        matchedCustomer?.hand === 'zurdo'
          ? 'Zurdo'
          : matchedCustomer?.hand === 'diestro'
          ? 'Diestro'
          : matchedCustomer?.hand || (partnerStack.length === 0 ? playerHint?.hand : undefined) || 'Diestro',
      racket: (partnerStack.length === 0 ? playerHint?.racket : undefined) || 'Pala oficial de juego',
      balance: matchedCustomer?.balance,
      isMember: matchedCustomer?.isMember,
      matchesPlayed,
      matchesWon,
      winRate,
      currentStreak,
      bestStreak:
        derived.wins > 0
          ? `+${Math.max(derived.wins, 1)} ${derived.wins === 1 ? 'Victoria' : 'Victorias'}`
          : matchesPlayed > 0
          ? `${matchesPlayed} jugados`
          : derived.totalTournamentEntries > 0
          ? 'En competición'
          : '—',
      frequentPartners: mergedPartners,
      recentActivity: derived.recentActivity,
      tournamentEntriesCount: derived.totalTournamentEntries,
    };
  }, [
    isSelf,
    activePlayerId,
    customers,
    bookings,
    openMatches,
    tournaments,
    playerHint,
    partnerStack.length,
    currentUser,
    currentTenant.id,
    adminLanguage,
  ]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [player.avatarUrl]);

  const openRelatedPlayer = (nextId: string) => {
    if (!nextId || slugifyName(nextId) === slugifyName(activePlayerId)) return;
    setPartnerStack((prev) => [...prev, activePlayerId]);
    setActivePlayerId(nextId);
  };

  const handleBack = () => {
    if (partnerStack.length > 0) {
      const next = [...partnerStack];
      const prevId = next.pop()!;
      setPartnerStack(next);
      setActivePlayerId(prevId);
      return;
    }
    if (preferOnBack && onBack) {
      onBack();
      return;
    }
    if (onBack) {
      onBack();
      return;
    }
    try {
      if (typeof window !== 'undefined' && window.history.length > 1) {
        window.history.back();
      }
    } catch {
      // no-op
    }
  };

  const handleShare = () => {
    const text = `${player.name} · Nivel ${formatLevelEs(player.level)} · ${currentTenant.name}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    triggerDemoToast(
      'Enlace copiado',
      `Ficha deportiva de ${player.name} copiada al portapapeles.`,
      'info'
    );
  };

  const hasActivity = (player.recentActivity || []).length > 0;
  const activityBadgeClass = (result: PlayerRecentActivityItem['result']) => {
    switch (result) {
      case 'win':
        return 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]';
      case 'loss':
        return 'bg-slate-200 text-slate-700 dark:bg-[#132A45] dark:text-slate-200';
      case 'enrolled':
        return 'bg-[var(--club-brand-dark)] text-white dark:bg-white/15 dark:text-white';
      case 'scheduled':
        return 'bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-[#132A45] dark:text-slate-300';
    }
  };

  const renderActivityIcon = (kind: PlayerRecentActivityItem['kind']) => {
    if (kind === 'tournament-entry' || kind === 'tournament-match') {
      return <Trophy className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />;
    }
    return <Calendar className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />;
  };

  return (
    <div
      className={
        embedded
          ? 'space-y-4 animate-in fade-in duration-150 min-w-0'
          : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 animate-in fade-in duration-200'
      }
    >
      {/* Top Navigation */}
      <div className={`flex flex-wrap items-center justify-between gap-2.5 ${embedded ? '' : 'mb-6'}`}>
        <button
          type="button"
          onClick={handleBack}
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] font-semibold text-xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
          <span>Volver</span>
        </button>

        <div className="flex items-center gap-2">
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D] text-xs font-semibold transition cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
              <span>{embedded ? 'Avisos' : 'Preferencias de avisos'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              embedded
                ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] border border-[var(--club-accent)] hover:brightness-95'
                : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)] hover:opacity-90'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>{embedded ? 'Compartir' : 'Compartir ficha'}</span>
          </button>
        </div>
      </div>

      <div className={embedded ? 'space-y-4 min-w-0' : 'space-y-6'}>
        {/* Master Detail Hero Card */}
        <div
          className={`rounded-[20px] overflow-hidden bg-[var(--club-brand-dark)] text-white border border-[var(--club-brand-border)] ${
            embedded ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
          }`}
        >
          <div
            className={`flex flex-col md:flex-row items-center md:items-start text-center md:text-left ${
              embedded ? 'gap-4 sm:gap-5' : 'gap-6 sm:gap-8'
            }`}
          >
            <div className="relative shrink-0">
              {player.avatarUrl && !avatarFailed ? (
                <img
                  src={player.avatarUrl}
                  alt={player.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className={`rounded-full object-cover border-2 ${
                    embedded
                      ? 'w-20 h-20 sm:w-24 sm:h-24 border-white/25'
                      : 'w-28 h-28 sm:w-32 sm:h-32 border-[var(--club-accent)]'
                  }`}
                />
              ) : (
                <div
                  aria-label={player.name}
                  className={`rounded-full border-2 flex items-center justify-center font-extrabold text-white bg-white/12 ${
                    embedded
                      ? 'w-20 h-20 sm:w-24 sm:h-24 text-xl border-white/25'
                      : 'w-28 h-28 sm:w-32 sm:h-32 text-2xl border-[var(--club-accent)]'
                  }`}
                >
                  {getInitials(player.name)}
                </div>
              )}
              {player.memberNum && isSelf && (
                <span
                  className={`absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full font-bold text-[10px] tracking-wider uppercase tabular-nums ${
                    embedded
                      ? 'bg-white text-[#0B1A2D] border border-white/20'
                      : 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                  }`}
                >
                  #{player.memberNum}
                </span>
              )}
            </div>

            <div className={`flex-1 min-w-0 ${embedded ? 'space-y-2' : 'space-y-3'}`}>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold tabular-nums whitespace-nowrap ${
                    embedded
                      ? 'bg-white/14 text-white border border-white/20'
                      : 'bg-[var(--club-accent)] text-[var(--club-accent-ink)] py-1'
                  }`}
                >
                  Nivel {formatLevelEs(player.level)}
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-200 break-words">{currentTenant.name}</span>
                {player.isMember && (
                  <>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-[var(--club-emphasis-dark)] font-semibold whitespace-nowrap">
                      Socio del club
                    </span>
                  </>
                )}
              </div>

              <h1
                className={`${
                  embedded ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                } font-extrabold text-white tracking-tight break-words`}
              >
                {player.name}
              </h1>

              <div
                className={`flex flex-wrap items-center justify-center md:justify-start text-xs text-slate-300 ${
                  embedded ? 'gap-x-4 gap-y-1.5' : 'gap-x-5 gap-y-2 pt-1'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Shield className="w-3.5 h-3.5 text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>Posición:</span>
                  <strong className="text-white">{player.position}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Activity className="w-3.5 h-3.5 text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>Mano:</span>
                  <strong className="text-white">{player.hand}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--club-emphasis-dark)] shrink-0" />
                  <span>Pala:</span>
                  <strong className="text-white break-words">{player.racket}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SELF VIEW */}
        {isSelf && (
          <>
            <div className={`grid grid-cols-1 md:grid-cols-3 ${embedded ? 'gap-3' : 'gap-4'}`}>
              <div
                className={`${
                  embedded ? 'p-4' : 'p-5'
                } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-3 min-w-0`}
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Saldo en monedero
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] mt-1 whitespace-nowrap">
                    {formatEuro(player.balance || 24.5)}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Activo para reservas y tienda
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#071220] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0">
                  <Wallet className="w-5 h-5" />
                </div>
              </div>

              <div
                className={`md:col-span-2 ${
                  embedded ? 'p-4' : 'p-5'
                } rounded-[20px] bg-[var(--club-brand-dark)] text-white border border-[var(--club-brand-border)] flex items-center justify-between gap-3 min-w-0`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-semibold text-[var(--club-emphasis-dark)] uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      Carnet de socio {currentTenant.shortName || currentTenant.name}
                    </span>
                  </div>
                  <div className="text-base sm:text-lg font-bold text-white break-words">
                    {player.name}
                  </div>
                  <div className="text-xs text-slate-300 tabular-nums">
                    Socio #{player.memberNum} · Temporada 2026
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-white text-[#0B1A2D] shrink-0">
                  <QrCode className="w-10 h-10" />
                </div>
              </div>
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-3 ${embedded ? 'gap-3' : 'gap-4'}`}>
              <div
                className={`${
                  embedded ? 'p-4 space-y-2.5' : 'p-5 space-y-3'
                } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] min-w-0`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Evolución de nivel
                  </span>
                  <span
                    className={`text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                      embedded
                        ? 'bg-[#F5F7F8] text-[#0B1A2D] dark:bg-white/15 dark:text-white border border-[#E5E7EB] dark:border-white/20'
                        : 'text-[var(--club-accent-ink)] bg-[var(--club-accent)]'
                    }`}
                  >
                    +0,35 pts
                  </span>
                </div>

                <div className="text-2xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {formatLevelEs(player.level)}
                </div>

                <div className="flex items-end justify-between gap-2 pt-2 h-16">
                  {player.levelHistory.map((pt, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full rounded-t-md bg-[var(--club-primary)] dark:bg-[var(--club-accent)] transition"
                        style={{ height: `${Math.max(20, ((pt.level - 3.0) / 1.5) * 100)}%` }}
                      />
                      <span className="text-[10px] text-slate-400 tabular-nums">{pt.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`${
                  embedded ? 'p-4 space-y-2.5' : 'p-5 space-y-3'
                } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] min-w-0`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    % de victorias
                  </span>
                  <Award className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                </div>

                <div className="text-2xl font-extrabold tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                  {player.winRate}%
                </div>

                <div className="space-y-2">
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#071220] overflow-hidden flex">
                    <div
                      className="bg-[var(--club-primary)] dark:bg-[var(--club-accent)] h-full"
                      style={{ width: `${player.winRate}%` }}
                    />
                  </div>
                  <div className="flex justify-between gap-2 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                    <span>{player.matchesWon} victorias</span>
                    <span>{Math.max(0, player.matchesPlayed - player.matchesWon)} derrotas</span>
                  </div>
                </div>
              </div>

              <div
                className={`${
                  embedded ? 'p-4 space-y-2.5' : 'p-5 space-y-3'
                } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] min-w-0`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Racha actual
                  </span>
                  <Flame className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                </div>

                <div className="text-2xl font-extrabold tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] break-words">
                  {player.currentStreak}
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mejor racha:{' '}
                  <strong className="text-[#0B1A2D] dark:text-slate-200 tabular-nums">
                    {player.bestStreak}
                  </strong>
                  .
                </p>
              </div>
            </div>
          </>
        )}

        {/* OTHER PLAYER KPI STRIP */}
        {!isSelf && (
          <div className="grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-[#1A314D] rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden">
            <div className="p-3 sm:p-5 text-center min-w-0">
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Partidos
              </div>
              <div className="text-xl sm:text-3xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-1">
                {player.matchesPlayed}
              </div>
              <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">
                {player.tournamentEntriesCount > 0
                  ? `${player.tournamentEntriesCount} ${player.tournamentEntriesCount === 1 ? 'torneo' : 'torneos'}`
                  : 'Registro del club'}
              </span>
            </div>

            <div className="p-3 sm:p-5 text-center min-w-0">
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Victorias
              </div>
              <div className="text-xl sm:text-3xl font-extrabold tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] mt-1">
                {player.matchesPlayed > 0 ? `${player.winRate}%` : '—'}
              </div>
              <span className="text-[10px] tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] font-semibold block leading-tight mt-0.5">
                {player.matchesPlayed > 0
                  ? `${player.matchesWon} ganados`
                  : player.tournamentEntriesCount > 0
                  ? 'En competición'
                  : 'Por estrenar'}
              </span>
            </div>

            <div className="p-3 sm:p-5 text-center min-w-0">
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Estado
              </div>
              <div className="text-sm sm:text-xl font-extrabold tabular-nums text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] mt-1.5 leading-snug break-words">
                {player.currentStreak}
              </div>
              <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">
                Actividad reciente
              </span>
            </div>
          </div>
        )}

        {/* RECENT MATCHES & TOURNAMENT ACTIVITY (derived from real demo data) */}
        {hasActivity && (
          <div
            className={`${
              embedded ? 'p-4 space-y-3' : 'p-6 space-y-4'
            } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] min-w-0`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-[#1A314D] pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                <h3 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                  Partidos y competiciones en el club
                </h3>
              </div>
              <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                {player.recentActivity!.length} registro{player.recentActivity!.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] border border-slate-200/80 dark:border-[#1A314D] rounded-xl overflow-hidden">
              {player.recentActivity!.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-slate-50/70 dark:bg-[#071220] flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5 shrink-0">{renderActivityIcon(item.kind)}</div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs sm:text-[13px] font-bold text-[#0B1A2D] dark:text-white break-words">
                          {item.title}
                        </span>
                        {item.score && (
                          <span className="text-[11px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] px-1.5 py-0.5 rounded-md whitespace-nowrap">
                            {item.score}
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-slate-600 dark:text-slate-300 break-words leading-snug">
                        {item.subtitle}
                      </p>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.dateLabel}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`self-start sm:self-center px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap shrink-0 ${activityBadgeClass(
                      item.result
                    )}`}
                  >
                    {item.badgeLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HEAD TO HEAD (other player curated records) */}
        {!isSelf && player.headToHead && (
          <div
            className={`${
              embedded ? 'p-4 space-y-3' : 'p-6 space-y-4'
            } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] min-w-0`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-[#1A314D] pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Swords className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                <h3 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                  Historial cara a cara
                </h3>
              </div>
              <span className="text-xs tabular-nums font-bold text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                {player.headToHead.wins}V - {player.headToHead.losses}D vs {player.headToHead.opponentName}
              </span>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-[#1A314D] border border-slate-200/80 dark:border-[#1A314D] rounded-xl overflow-hidden">
              {player.headToHead.matches.map((match, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-slate-50/70 dark:bg-[#071220] flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#0B1A2D] dark:text-white flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${
                          match.result === 'win'
                            ? 'bg-[var(--club-accent)] text-[var(--club-accent-ink)]'
                            : 'bg-slate-200 text-slate-700 dark:bg-[#132A45] dark:text-slate-300'
                        }`}
                      >
                        {match.result === 'win' ? 'Victoria' : 'Derrota'}
                      </span>
                      <span className="tabular-nums">{match.score}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums break-words">
                      {match.date} · {match.court}
                    </div>
                  </div>

                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Oficial club
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FREQUENT / DERIVED PARTNERS */}
        {player.frequentPartners && player.frequentPartners.length > 0 && (
          <div
            className={`${
              embedded ? 'p-4 space-y-3' : 'p-6 space-y-4'
            } rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] min-w-0`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] shrink-0" />
                <h3 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                  Compañeros habituales
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Pulsa para ver su perfil
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {player.frequentPartners.slice(0, 6).map((p) => {
                const partnerAvatar = resolvePlayerAvatarUrl(p.name, undefined, customers, currentUser);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openRelatedPlayer(p.id)}
                    className="min-h-[56px] p-3 rounded-xl bg-slate-50 dark:bg-[#071220] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] border border-slate-200/80 dark:border-[#1A314D] text-left transition flex items-center justify-between gap-2 group cursor-pointer min-w-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {partnerAvatar ? (
                        <img
                          src={partnerAvatar}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200/80 dark:border-[#1A314D]"
                        />
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                            embedded
                              ? 'bg-[var(--club-brand-dark)] text-white dark:bg-[#132A45] dark:text-white dark:border dark:border-[#1A314D]'
                              : 'bg-[var(--club-primary)] dark:bg-[var(--club-accent)] text-[var(--club-primary-ink)] dark:text-[var(--club-accent-ink)]'
                          }`}
                        >
                          {getInitials(p.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {p.name}
                        </div>
                        <div className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          Nivel {formatLevelEs(p.level)} · {p.matchesTogether}{' '}
                          {p.matchesTogether === 1 ? 'vez' : 'partidos'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[var(--club-emphasis-light)] dark:group-hover:text-[var(--club-emphasis-dark)] transition shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerPublicProfileView;
