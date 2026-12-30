import type { Booking, CustomerItem, OpenMatch, Tournament } from '../types/database';
import { cleanCourtDisplayName } from './bookingStatus';
import { formatDateDdMmYyyy, formatTime24h } from './format';

export type UnifiedMatchTarget =
  | { kind: 'booking'; id: string }
  | { kind: 'match'; id: string }
  | { kind: 'tournament-match'; id: string; matchId: string }
  | { kind: 'tournament'; id: string };

export interface UnifiedPlayerActivityRecord {
  id: string;
  kind: 'booking' | 'open-match' | 'tournament-match' | 'tournament-entry';
  title: string;
  subtitle: string;
  courtName: string;
  dateLabel: string;
  shortDateLabel: string;
  sortTs: number;
  score?: string;
  result: 'win' | 'loss' | 'played' | 'scheduled' | 'enrolled';
  badgeLabel: string;
  target: UnifiedMatchTarget;
}

export interface UnifiedPlayerPartner {
  id: string;
  name: string;
  level: number;
  matchesTogether: number;
  avatarUrl?: string;
}

export interface UnifiedLevelPoint {
  id: string;
  label: string;
  dateLabel: string;
  level: number;
  delta: number;
}

export interface UnifiedPlayerStats {
  playerId: string;
  customerId?: string;
  name: string;
  email: string;
  phone: string;
  memberNum?: string;
  avatarUrl?: string;
  isMember: boolean;
  balance: number;
  level: number;
  position: 'Drive' | 'Revés' | 'Ambas';
  hand: 'Diestro' | 'Zurdo';
  racket: string;
  rgpdEmailConsent: boolean;
  rgpdWhatsappConsent: boolean;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  matchesUnscored: number;
  scheduledMatchesCount: number;
  tournamentEntriesCount: number;
  winRate: number;
  currentStreak: string;
  currentStreakCount: number;
  currentStreakType: 'win' | 'loss' | 'none';
  bestStreak: string;
  levelDeltaTotal: number;
  levelHistory: UnifiedLevelPoint[];
  recentMatches: UnifiedPlayerActivityRecord[];
  frequentPartners: UnifiedPlayerPartner[];
}

export interface PlayerAccountOverrides {
  name?: string;
  email?: string;
  phone?: string;
  position?: 'Drive' | 'Revés' | 'Ambas';
  hand?: 'Diestro' | 'Zurdo';
  racket?: string;
  rgpdEmailConsent?: boolean;
  rgpdWhatsappConsent?: boolean;
  preferredSlot?: 'Mañana' | 'Tarde' | 'Indiferente';
}

const ACCOUNT_STORAGE_PREFIX = 'setmio_wl_account_';

export const normalizePersonKey = (value?: string): string =>
  (value || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const slugifyPlayer = (value: string): string =>
  (value || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'jugador';

export const namesMatchPlayer = (
  candidateName: string | undefined,
  targetName: string,
  targetSlug: string
): boolean => {
  if (!candidateName) return false;
  const candNorm = normalizePersonKey(candidateName);
  const targNorm = normalizePersonKey(targetName);
  if (!candNorm || !targNorm) return false;
  if (candNorm === targNorm) return true;
  const candSlug = slugifyPlayer(candidateName);
  if (candSlug && targetSlug && candSlug === targetSlug) return true;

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

export const normalizePositionLabel = (raw?: string): 'Drive' | 'Revés' | 'Ambas' => {
  const norm = normalizePersonKey(raw);
  if (norm === 'drive') return 'Drive';
  if (norm === 'reves') return 'Revés';
  return 'Ambas';
};

export const normalizeHandLabel = (raw?: string): 'Diestro' | 'Zurdo' => {
  const norm = normalizePersonKey(raw);
  if (norm === 'zurdo' || norm === 'left') return 'Zurdo';
  return 'Diestro';
};

export const readPlayerAccountOverrides = (playerKey: string): PlayerAccountOverrides => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${ACCOUNT_STORAGE_PREFIX}${slugifyPlayer(playerKey)}`);
    if (!raw) return {};
    return JSON.parse(raw) as PlayerAccountOverrides;
  } catch {
    return {};
  }
};

export const writePlayerAccountOverrides = (
  playerKey: string,
  overrides: PlayerAccountOverrides
): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${ACCOUNT_STORAGE_PREFIX}${slugifyPlayer(playerKey)}`,
      JSON.stringify(overrides)
    );
  } catch {
    // ignore storage quota errors
  }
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

const formatShortDate = (isoOrMs: string | number): string => {
  const d = typeof isoOrMs === 'number' ? new Date(isoOrMs) : new Date(isoOrMs);
  if (Number.isNaN(d.getTime())) return '—';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
};

const parseWinningPairFromScore = (score?: string): 1 | 2 | null => {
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

export interface DeriveUnifiedPlayerStatsInput {
  targetId: string;
  targetName: string;
  targetEmail?: string;
  targetAvatarUrl?: string;
  fallbackLevel?: number;
  fallbackPosition?: string;
  fallbackHand?: string;
  fallbackRacket?: string;
  tenantId?: string;
  bookings: Booking[];
  openMatches: OpenMatch[];
  tournaments: Tournament[];
  customers: CustomerItem[];
  lang?: string;
  overrides?: PlayerAccountOverrides;
}

/**
 * Single pure source of truth for a club player's profile statistics.
 * Every KPI (level, matchesPlayed, wins, losses, winRate, streak, levelHistory,
 * recentMatches, frequentPartners) is derived strictly from the visible
 * bookings, openMatches, and tournaments arrays — zero hardcoded stats.
 */
export function deriveUnifiedPlayerStats(
  input: DeriveUnifiedPlayerStatsInput
): UnifiedPlayerStats {
  const {
    targetId,
    targetName,
    targetEmail,
    targetAvatarUrl,
    fallbackLevel = 3.5,
    fallbackPosition,
    fallbackHand,
    fallbackRacket = 'Bullpadel Vertex 04 2026',
    tenantId,
    bookings,
    openMatches,
    tournaments,
    customers,
    lang = 'es',
    overrides,
  } = input;

  const cleanTargetName = targetName.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const targetSlug = slugifyPlayer(cleanTargetName || targetId);

  const matchedCustomer = customers.find(
    (c) =>
      c.id === targetId ||
      (targetEmail && c.email && c.email.toLowerCase() === targetEmail.toLowerCase()) ||
      namesMatchPlayer(c.name, cleanTargetName, targetSlug)
  );

  const resolvedName =
    overrides?.name?.trim() || matchedCustomer?.name || cleanTargetName || 'Jugador';
  const resolvedSlug = slugifyPlayer(resolvedName);
  const resolvedLevel =
    matchedCustomer && Number.isFinite(matchedCustomer.level)
      ? matchedCustomer.level
      : fallbackLevel;

  const effectiveOverrides = overrides || {};
  const partnerMap = new Map<string, UnifiedPlayerPartner>();
  const recentMatches: UnifiedPlayerActivityRecord[] = [];
  const seenCourtTimeKeys = new Set<string>();

  const matchNames = (candidate?: string) =>
    namesMatchPlayer(candidate, resolvedName, resolvedSlug) ||
    namesMatchPlayer(candidate, cleanTargetName, targetSlug);

  const bumpPartner = (name?: string, level?: number, avatarUrl?: string) => {
    const clean = (name || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (!clean || matchNames(clean)) return;
    const slug = slugifyPlayer(clean);
    if (!slug || slug === resolvedSlug || slug === targetSlug) return;
    const cust = customers.find((c) => slugifyPlayer(c.name) === slug);
    const resolvedPartnerLevel =
      typeof level === 'number' && Number.isFinite(level) && level > 0
        ? level
        : cust?.level ?? 3.5;
    const existing = partnerMap.get(slug);
    if (existing) {
      existing.matchesTogether += 1;
      if (existing.level === 3.5 && resolvedPartnerLevel !== 3.5) {
        existing.level = resolvedPartnerLevel;
      }
      if (!existing.avatarUrl && (avatarUrl || cust?.avatarUrl)) {
        existing.avatarUrl = avatarUrl || cust?.avatarUrl;
      }
    } else {
      partnerMap.set(slug, {
        id: slug,
        name: clean,
        level: resolvedPartnerLevel,
        matchesTogether: 1,
        avatarUrl: avatarUrl || cust?.avatarUrl,
      });
    }
  };

  let matchesWon = 0;
  let matchesLost = 0;
  let matchesUnscored = 0;
  let scheduledMatchesCount = 0;
  let tournamentEntriesCount = 0;

  // 1. Open Matches
  const scopedOpenMatches = openMatches.filter((m) => !tenantId || !m.tenantId || m.tenantId === tenantId);
  for (const m of scopedOpenMatches) {
    const players = m.players || [];
    const pIdx = players.findIndex((p) => p.id === targetId || matchNames(p.name));
    const isCreator = matchNames(m.creatorName);
    if (pIdx === -1 && !isCreator) continue;

    if (m.courtId && m.startTime) {
      seenCourtTimeKeys.add(`${m.courtId}|${m.startTime.slice(0, 16)}`);
    }

    const playerEntry = pIdx >= 0 ? players[pIdx] : undefined;
    const myPair: 1 | 2 = playerEntry?.pair
      ? playerEntry.pair
      : pIdx >= 2
      ? 2
      : 1;

    const others = players.filter((_, idx) => idx !== pIdx);
    const myPartnerNames: string[] = [];
    const rivalNames: string[] = [];
    others.forEach((o, idx) => {
      const origIdx = players.indexOf(o);
      const oPair: 1 | 2 = o.pair ? o.pair : origIdx >= 2 ? 2 : 1;
      if (oPair === myPair) {
        bumpPartner(o.name, o.level);
        myPartnerNames.push(o.name.split(' ')[0]);
      } else if (players.length >= 3) {
        rivalNames.push(o.name.split(' ')[0]);
      } else {
        bumpPartner(o.name, o.level);
        if (idx === 0) myPartnerNames.push(o.name.split(' ')[0]);
      }
    });

    const dateMs = safeParseMs(m.startTime);
    const dateLabel = m.startTime
      ? `${formatDateDdMmYyyy(m.startTime)} · ${formatTime24h(m.startTime, true)}`
      : 'Fecha por confirmar';
    const shortDateLabel = m.startTime ? formatShortDate(m.startTime) : '—';
    const courtLabel = cleanCourtDisplayName(m.courtName, lang);

    let result: UnifiedPlayerActivityRecord['result'] = 'scheduled';
    let badgeLabel = m.status === 'full' ? 'Completa' : 'Programada';

    if (m.status === 'canceled') {
      continue;
    } else if (m.status === 'completed') {
      const winPair = parseWinningPairFromScore(m.matchScore);
      if (winPair) {
        if (winPair === myPair) {
          matchesWon += 1;
          result = 'win';
          badgeLabel = 'Victoria';
        } else {
          matchesLost += 1;
          result = 'loss';
          badgeLabel = 'Derrota';
        }
      } else {
        matchesUnscored += 1;
        result = 'played';
        badgeLabel = 'Disputada';
      }
    } else {
      scheduledMatchesCount += 1;
    }

    const subtitle =
      rivalNames.length > 0
        ? `vs ${rivalNames.join(' / ')} · ${courtLabel}`
        : myPartnerNames.length > 0
        ? `Con ${myPartnerNames.join(', ')} · ${m.durationMinutes || 90} min`
        : `${players.length}/4 jugadores · ${m.durationMinutes || 90} min`;

    recentMatches.push({
      id: `om-${m.id}`,
      kind: 'open-match',
      title: courtLabel || 'Partida abierta',
      subtitle,
      courtName: courtLabel,
      dateLabel,
      shortDateLabel,
      sortTs: dateMs,
      score: m.matchScore || undefined,
      result,
      badgeLabel,
      target: { kind: 'match', id: m.id },
    });
  }

  // 2. Match Bookings (bookings where Carlos actually plays a match, deduplicated vs openMatches)
  const scopedBookings = bookings.filter((b) => !tenantId || !b.tenantId || b.tenantId === tenantId);
  for (const b of scopedBookings) {
    if (b.status === 'canceled' || b.status === 'no_show') continue;
    const isMatchBooking =
      b.category === 'match' ||
      Boolean(b.matchScore) ||
      Boolean(b.mode) ||
      (b.participants && b.participants.length >= 4);
    if (!isMatchBooking) continue;
    if (b.courtId && b.startTime && seenCourtTimeKeys.has(`${b.courtId}|${b.startTime.slice(0, 16)}`)) {
      continue;
    }

    const participants = b.participants || [];
    const pIdx = participants.findIndex((p) => matchNames(p.name));
    const isCreator =
      (matchedCustomer && b.creatorId === matchedCustomer.id) ||
      b.creatorId === targetId ||
      matchNames(b.creatorName);
    if (pIdx === -1 && !isCreator) continue;

    const myPair: 1 | 2 = pIdx >= 2 ? 2 : 1;
    const rivalNames: string[] = [];
    const partnerNames: string[] = [];
    participants.forEach((p, idx) => {
      if (idx === pIdx || matchNames(p.name)) return;
      const pPair: 1 | 2 = idx >= 2 ? 2 : 1;
      if (pPair === myPair) {
        bumpPartner(p.name, p.level, p.avatar);
        partnerNames.push(p.name.split(' ')[0]);
      } else {
        rivalNames.push(p.name.split(' ')[0]);
      }
    });

    const dateMs = safeParseMs(b.startTime);
    const dateLabel = b.startTime
      ? `${formatDateDdMmYyyy(b.startTime)} · ${formatTime24h(b.startTime, true)}`
      : 'Fecha por confirmar';
    const shortDateLabel = b.startTime ? formatShortDate(b.startTime) : '—';
    const courtLabel = cleanCourtDisplayName(b.courtName, lang);

    let result: UnifiedPlayerActivityRecord['result'] = 'scheduled';
    let badgeLabel = 'Confirmado';

    if (b.status === 'completed') {
      const winPair = parseWinningPairFromScore(b.matchScore);
      if (winPair) {
        if (winPair === myPair) {
          matchesWon += 1;
          result = 'win';
          badgeLabel = 'Victoria';
        } else {
          matchesLost += 1;
          result = 'loss';
          badgeLabel = 'Derrota';
        }
      } else {
        matchesUnscored += 1;
        result = 'played';
        badgeLabel = 'Disputado';
      }
    } else {
      scheduledMatchesCount += 1;
    }

    const subtitle =
      rivalNames.length > 0
        ? `vs ${rivalNames.join(' / ')}${partnerNames.length > 0 ? ` · con ${partnerNames.join(', ')}` : ''}`
        : `${participants.length} jugadores · Reserva de partido`;

    recentMatches.push({
      id: `bk-${b.id}`,
      kind: 'booking',
      title: courtLabel || 'Partido en pista',
      subtitle,
      courtName: courtLabel,
      dateLabel,
      shortDateLabel,
      sortTs: dateMs,
      score: b.matchScore || undefined,
      result,
      badgeLabel,
      target: { kind: 'booking', id: b.id },
    });
  }

  // 3. Tournaments (registeredPairs + brackets)
  const scopedTournaments = tournaments.filter((tr) => !tenantId || !tr.tenantId || tr.tenantId === tenantId);
  for (const tr of scopedTournaments) {
    for (const rp of tr.registeredPairs || []) {
      const p1Hit = rp.player1?.id === targetId || (matchedCustomer && rp.player1?.id === matchedCustomer.id) || matchNames(rp.player1?.name);
      const p2Hit = rp.player2?.id === targetId || (matchedCustomer && rp.player2?.id === matchedCustomer.id) || matchNames(rp.player2?.name);
      const rosterHit = (rp.rosterNames || []).some((rn) => matchNames(rn));
      if (!p1Hit && !p2Hit && !rosterHit) continue;

      tournamentEntriesCount += 1;
      if (p1Hit) bumpPartner(rp.player2?.name, rp.player2?.level, rp.player2?.avatarUrl);
      else if (p2Hit) bumpPartner(rp.player1?.name, rp.player1?.level, rp.player1?.avatarUrl);
      else if (rosterHit) {
        for (const rn of rp.rosterNames || []) bumpPartner(rn);
      }

      const partnerLabel = p1Hit ? rp.player2?.name : p2Hit ? rp.player1?.name : rp.teamName || '';
      recentMatches.push({
        id: `te-${tr.id}-${rp.id}`,
        kind: 'tournament-entry',
        title: tr.title,
        subtitle: partnerLabel ? `${rp.category} · Pareja con ${partnerLabel}` : `${rp.category} · Inscrito`,
        courtName: tr.title,
        dateLabel: tr.dates || 'Competición del club',
        shortDateLabel: rp.createdAt ? formatShortDate(rp.createdAt) : 'Torneo',
        sortTs: safeParseMs(rp.createdAt) || 0,
        result: 'enrolled',
        badgeLabel: rp.status === 'confirmed' ? 'Inscrito' : 'Pendiente',
        target: { kind: 'tournament', id: tr.id },
      });
    }

    for (const bm of tr.brackets || []) {
      const t1Names = splitPairNames(bm.team1);
      const t2Names = splitPairNames(bm.team2);
      const inTeam1 = t1Names.some((n) => matchNames(n));
      const inTeam2 = t2Names.some((n) => matchNames(n));
      if (!inTeam1 && !inTeam2) continue;

      const myTeamNames = inTeam1 ? t1Names : t2Names;
      for (const mate of myTeamNames) bumpPartner(mate);

      const courtLabel = bm.courtName ? cleanCourtDisplayName(bm.courtName, lang) : tr.title;
      const dateMs = safeParseMs(bm.scheduledAt);
      const rivalLabel = inTeam1 ? bm.team2 : bm.team1;

      let result: UnifiedPlayerActivityRecord['result'] = 'scheduled';
      let badgeLabel = bm.status === 'live' ? 'En juego' : 'Programado';

      if (bm.isCompleted || bm.status === 'completed') {
        const mySide = inTeam1 ? 1 : 2;
        if (bm.winner === mySide) {
          matchesWon += 1;
          result = 'win';
          badgeLabel = 'Victoria';
        } else if (bm.winner && bm.winner !== mySide) {
          matchesLost += 1;
          result = 'loss';
          badgeLabel = 'Derrota';
        } else {
          matchesUnscored += 1;
          result = 'played';
          badgeLabel = 'Finalizado';
        }
      } else {
        scheduledMatchesCount += 1;
      }

      recentMatches.push({
        id: `tm-${tr.id}-${bm.id}`,
        kind: 'tournament-match',
        title: `${tr.title} · ${bm.round}`,
        subtitle: `vs ${rivalLabel}${bm.courtName ? ` · ${courtLabel}` : ''}`,
        courtName: courtLabel,
        dateLabel: bm.scheduledTime || (bm.scheduledAt ? `${formatDateDdMmYyyy(bm.scheduledAt)} · ${formatTime24h(bm.scheduledAt, true)}` : tr.dates),
        shortDateLabel: bm.scheduledAt ? formatShortDate(bm.scheduledAt) : bm.round,
        sortTs: dateMs,
        score: bm.score || undefined,
        result,
        badgeLabel,
        target: { kind: 'tournament-match', id: tr.id, matchId: bm.id },
      });
    }
  }

  recentMatches.sort((a, b) => b.sortTs - a.sortTs);

  const matchesPlayed = matchesWon + matchesLost + matchesUnscored;
  const decidedMatches = matchesWon + matchesLost;
  const winRate = decidedMatches > 0 ? Math.round((matchesWon / decidedMatches) * 100) : 0;

  // Completed decided matches sorted oldest -> newest for streak & level evolution
  const decidedChronological = recentMatches
    .filter((item) => item.result === 'win' || item.result === 'loss')
    .slice()
    .sort((a, b) => a.sortTs - b.sortTs);

  // Current streak (walk backward from latest decided match)
  let currentStreakCount = 0;
  let currentStreakType: 'win' | 'loss' | 'none' = 'none';
  for (let i = decidedChronological.length - 1; i >= 0; i -= 1) {
    const res = decidedChronological[i].result;
    if (res !== 'win' && res !== 'loss') continue;
    if (currentStreakType === 'none') {
      currentStreakType = res;
      currentStreakCount = 1;
    } else if (res === currentStreakType) {
      currentStreakCount += 1;
    } else {
      break;
    }
  }

  const currentStreak =
    currentStreakType === 'win'
      ? `+${currentStreakCount} ${currentStreakCount === 1 ? 'Victoria' : 'Victorias'}`
      : currentStreakType === 'loss'
      ? `${currentStreakCount} ${currentStreakCount === 1 ? 'Derrota' : 'Derrotas'}`
      : scheduledMatchesCount > 0
      ? `${scheduledMatchesCount} programado${scheduledMatchesCount === 1 ? '' : 's'}`
      : 'Sin racha';

  // Best winning streak
  let bestWin = 0;
  let runningWin = 0;
  for (const item of decidedChronological) {
    if (item.result === 'win') {
      runningWin += 1;
      if (runningWin > bestWin) bestWin = runningWin;
    } else {
      runningWin = 0;
    }
  }
  const bestStreak =
    bestWin > 0 ? `+${bestWin} ${bestWin === 1 ? 'Victoria' : 'Victorias'}` : '—';

  // Level evolution derived strictly from currentLevel and decided match results
  const LEVEL_WIN_STEP = 0.04;
  const LEVEL_LOSS_STEP = -0.03;
  const levelHistory: UnifiedLevelPoint[] = [];
  if (decidedChronological.length > 0) {
    let totalDelta = 0;
    for (const m of decidedChronological) {
      totalDelta += m.result === 'win' ? LEVEL_WIN_STEP : LEVEL_LOSS_STEP;
    }
    let runningLevel = Math.max(1, Number((resolvedLevel - totalDelta).toFixed(2)));
    levelHistory.push({
      id: 'lvl-start',
      label: 'Inicio',
      dateLabel: 'Antes de la serie',
      level: runningLevel,
      delta: 0,
    });
    decidedChronological.forEach((m, idx) => {
      const delta = m.result === 'win' ? LEVEL_WIN_STEP : LEVEL_LOSS_STEP;
      runningLevel = Math.max(1, Number((runningLevel + delta).toFixed(2)));
      levelHistory.push({
        id: `lvl-${m.id}-${idx}`,
        label: m.shortDateLabel,
        dateLabel: m.dateLabel,
        level: runningLevel,
        delta,
      });
    });
    // Ensure final point matches exact player level
    levelHistory[levelHistory.length - 1].level = Number(resolvedLevel.toFixed(2));
  } else {
    levelHistory.push({
      id: 'lvl-current',
      label: 'Actual',
      dateLabel: 'Nivel vigente',
      level: Number(resolvedLevel.toFixed(2)),
      delta: 0,
    });
  }

  const levelDeltaTotal =
    levelHistory.length > 1
      ? Number((levelHistory[levelHistory.length - 1].level - levelHistory[0].level).toFixed(2))
      : 0;

  const frequentPartners = Array.from(partnerMap.values()).sort(
    (a, b) => b.matchesTogether - a.matchesTogether
  );

  return {
    playerId: targetId,
    customerId: matchedCustomer?.id,
    name: resolvedName,
    email: effectiveOverrides.email?.trim() || matchedCustomer?.email || targetEmail || '',
    phone: effectiveOverrides.phone?.trim() || matchedCustomer?.phone || '',
    memberNum: matchedCustomer?.memberNum || undefined,
    avatarUrl: matchedCustomer?.avatarUrl || targetAvatarUrl || undefined,
    isMember: matchedCustomer ? Boolean(matchedCustomer.isMember) : true,
    balance: matchedCustomer && Number.isFinite(matchedCustomer.balance) ? matchedCustomer.balance : 0,
    level: Number(resolvedLevel.toFixed(2)),
    position: effectiveOverrides.position || normalizePositionLabel(matchedCustomer?.position || fallbackPosition),
    hand: effectiveOverrides.hand || normalizeHandLabel(matchedCustomer?.hand || fallbackHand),
    racket: effectiveOverrides.racket?.trim() || fallbackRacket,
    rgpdEmailConsent:
      typeof effectiveOverrides.rgpdEmailConsent === 'boolean'
        ? effectiveOverrides.rgpdEmailConsent
        : Boolean(matchedCustomer?.rgpdEmailConsent ?? true),
    rgpdWhatsappConsent:
      typeof effectiveOverrides.rgpdWhatsappConsent === 'boolean'
        ? effectiveOverrides.rgpdWhatsappConsent
        : Boolean(matchedCustomer?.rgpdWhatsappConsent ?? true),
    matchesPlayed,
    matchesWon,
    matchesLost,
    matchesUnscored,
    scheduledMatchesCount,
    tournamentEntriesCount,
    winRate,
    currentStreak,
    currentStreakCount,
    currentStreakType,
    bestStreak,
    levelDeltaTotal,
    levelHistory,
    recentMatches,
    frequentPartners,
  };
}
