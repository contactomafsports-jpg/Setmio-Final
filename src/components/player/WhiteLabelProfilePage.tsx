import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  Calendar,
  Check,
  ChevronRight,
  CreditCard,
  Flame,
  Pencil,
  QrCode,
  Share2,
  Shield,
  Sparkles,
  TrendingUp,
  Trophy,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { Tenant } from '../../types/database';
import {
  type PlayerAccountOverrides,
  type UnifiedMatchTarget,
  type UnifiedPlayerActivityRecord,
  type UnifiedPlayerStats,
  slugifyPlayer,
  writePlayerAccountOverrides,
} from '../../lib/playerProfileStats';
import { formatEuro, formatLevelEs } from '../../lib/format';
import { PlayerAvatar } from '../admin/modalShared';

export type ProfileTabId = 'resumen' | 'actividad' | 'cuenta';

interface WhiteLabelProfilePageProps {
  stats: UnifiedPlayerStats;
  tenant: Tenant;
  initialTab: ProfileTabId;
  overrides: PlayerAccountOverrides;
  onTabChange: (tab: ProfileTabId) => void;
  onSaveAccount: (next: PlayerAccountOverrides) => void;
  onOpenPlayer: (slug: string, name: string, level?: number) => void;
  onOpenMatchTarget: (target: UnifiedMatchTarget) => void;
  onOpenNotifications: () => void;
  onShare: () => void;
}

const sectionCardClass =
  'rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden min-w-0';
const primaryPillClass =
  'min-h-[42px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:brightness-95 text-[var(--club-accent-ink)] border border-[var(--club-accent)] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed';
const secondaryPillClass =
  'min-h-[40px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';
const emphasisTextClass =
  'text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]';
const activeChipClass =
  'bg-[var(--club-brand-dark)] text-white border-[var(--club-brand-dark)] dark:bg-white dark:text-[#0B1A2D] dark:border-white';
const inactiveChipClass =
  'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:text-[#0B1A2D] dark:hover:text-white';
const inputFieldClass =
  'w-full min-h-[44px] px-3.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[var(--club-primary)] dark:focus:ring-[var(--club-accent)]';

export const WhiteLabelProfilePage: React.FC<WhiteLabelProfilePageProps> = ({
  stats,
  tenant,
  initialTab,
  overrides,
  onTabChange,
  onSaveAccount,
  onOpenPlayer,
  onOpenMatchTarget,
  onOpenNotifications,
  onShare,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTabId>(initialTab);
  const [activityFilter, setActivityFilter] = useState<'all' | 'played' | 'scheduled'>('all');
  const [isEditing, setIsEditing] = useState(false);

  const [draftName, setDraftName] = useState(stats.name);
  const [draftEmail, setDraftEmail] = useState(stats.email);
  const [draftPhone, setDraftPhone] = useState(stats.phone);
  const [draftPosition, setDraftPosition] = useState<'Drive' | 'Revés' | 'Ambas'>(stats.position);
  const [draftHand, setDraftHand] = useState<'Diestro' | 'Zurdo'>(stats.hand);
  const [draftRacket, setDraftRacket] = useState(stats.racket);
  const [draftPreferredSlot, setDraftPreferredSlot] = useState<'Mañana' | 'Tarde' | 'Indiferente'>(
    overrides.preferredSlot || 'Tarde'
  );
  const [draftEmailConsent, setDraftEmailConsent] = useState(stats.rgpdEmailConsent);
  const [draftWhatsappConsent, setDraftWhatsappConsent] = useState(stats.rgpdWhatsappConsent);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!isEditing) {
      setDraftName(stats.name);
      setDraftEmail(stats.email);
      setDraftPhone(stats.phone);
      setDraftPosition(stats.position);
      setDraftHand(stats.hand);
      setDraftRacket(stats.racket);
      setDraftPreferredSlot(overrides.preferredSlot || 'Tarde');
      setDraftEmailConsent(stats.rgpdEmailConsent);
      setDraftWhatsappConsent(stats.rgpdWhatsappConsent);
      setFormError(null);
    }
  }, [stats, overrides, isEditing]);

  const switchTab = (next: ProfileTabId) => {
    setActiveTab(next);
    if (next !== 'cuenta') setIsEditing(false);
    onTabChange(next);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setDraftName(stats.name);
    setDraftEmail(stats.email);
    setDraftPhone(stats.phone);
    setDraftPosition(stats.position);
    setDraftHand(stats.hand);
    setDraftRacket(stats.racket);
    setDraftPreferredSlot(overrides.preferredSlot || 'Tarde');
    setDraftEmailConsent(stats.rgpdEmailConsent);
    setDraftWhatsappConsent(stats.rgpdWhatsappConsent);
    setFormError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    const cleanEmail = draftEmail.trim();
    if (cleanName.length < 2) {
      setFormError('Introduce un nombre válido.');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Introduce un correo electrónico válido.');
      return;
    }
    const nextOverrides: PlayerAccountOverrides = {
      name: cleanName,
      email: cleanEmail,
      phone: draftPhone.trim(),
      position: draftPosition,
      hand: draftHand,
      racket: draftRacket.trim() || stats.racket,
      preferredSlot: draftPreferredSlot,
      rgpdEmailConsent: draftEmailConsent,
      rgpdWhatsappConsent: draftWhatsappConsent,
    };
    writePlayerAccountOverrides(stats.playerId, nextOverrides);
    onSaveAccount(nextOverrides);
    setFormError(null);
    setIsEditing(false);
  };

  const filteredMatches = useMemo(() => {
    if (activityFilter === 'played') {
      return stats.recentMatches.filter(
        (m) => m.result === 'win' || m.result === 'loss' || m.result === 'played'
      );
    }
    if (activityFilter === 'scheduled') {
      return stats.recentMatches.filter(
        (m) => m.result === 'scheduled' || m.result === 'enrolled'
      );
    }
    return stats.recentMatches;
  }, [stats.recentMatches, activityFilter]);

  const distributionTotal = Math.max(
    1,
    stats.matchesWon + stats.matchesLost + stats.matchesUnscored + stats.scheduledMatchesCount
  );
  const wonPctBar = (stats.matchesWon / distributionTotal) * 100;
  const lostPctBar = (stats.matchesLost / distributionTotal) * 100;
  const unscoredPctBar = (stats.matchesUnscored / distributionTotal) * 100;
  const scheduledPctBar = (stats.scheduledMatchesCount / distributionTotal) * 100;

  // Level chart geometry
  const chartGeometry = useMemo(() => {
    const pts = stats.levelHistory;
    const width = 560;
    const height = 160;
    const padX = 36;
    const padTop = 30;
    const padBottom = 34;
    const levels = pts.map((p) => p.level);
    const minRaw = Math.min(...levels);
    const maxRaw = Math.max(...levels);
    const spread = Math.max(0.12, maxRaw - minRaw);
    const minVal = minRaw - spread * 0.25;
    const maxVal = maxRaw + spread * 0.25;

    const coords = pts.map((p, idx) => {
      const x =
        pts.length === 1
          ? width / 2
          : padX + (idx / (pts.length - 1)) * (width - padX * 2);
      const y =
        padTop + ((maxVal - p.level) / Math.max(0.01, maxVal - minVal)) * (height - padTop - padBottom);
      return { ...p, x, y };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padBottom).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`
        : '';

    return { width, height, padBottom, coords, linePath, areaPath };
  }, [stats.levelHistory]);

  const badgeTone = (result: UnifiedPlayerActivityRecord['result']) => {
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

  const levelDeltaFormatted =
    stats.levelDeltaTotal > 0
      ? `+${formatLevelEs(stats.levelDeltaTotal)} pts`
      : stats.levelDeltaTotal < 0
      ? `${formatLevelEs(stats.levelDeltaTotal)} pts`
      : 'Sin variación';

  const tabs: { id: ProfileTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'resumen', label: 'Resumen', icon: User },
    { id: 'actividad', label: 'Actividad', icon: Activity },
    { id: 'cuenta', label: 'Cuenta', icon: Shield },
  ];

  const clubShort = tenant.shortName || tenant.name;

  return (
    <div className="space-y-5 animate-in fade-in duration-150 min-w-0">
      {/* Master Detail Header — fully integrated with light & dark theme (no alien dark block in light mode) */}
      <header className={`${sectionCardClass} p-5 sm:p-6`}>
        <div className="flex flex-col items-center text-center gap-3">
          <div className="relative shrink-0">
            <PlayerAvatar
              name={stats.name}
              avatar={stats.avatarUrl}
              size="lg"
              className="!w-22 !h-22 sm:!w-24 sm:!h-24 !rounded-full !text-2xl border-2 border-[#E5E7EB] dark:border-[#1A314D] shadow-xs"
            />
            {stats.memberNum && stats.isMember && (
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[var(--club-brand-dark)] text-white dark:bg-white dark:text-[#0B1A2D] text-[10px] font-bold tracking-wide whitespace-nowrap tabular-nums border border-white dark:border-[#0E2239]">
                #{stats.memberNum}
              </span>
            )}
          </div>

          <div className="space-y-1.5 pt-1 min-w-0 max-w-2xl">
            <h1 className="text-[24px] sm:text-[28px] leading-tight font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
              {stats.name}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-semibold text-[#64748B] dark:text-slate-300">
              <span className={`font-extrabold tabular-nums ${emphasisTextClass}`}>
                Nivel {formatLevelEs(stats.level)}
              </span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="break-words">{tenant.name}</span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span>{stats.isMember ? 'Socio del club' : 'Jugador registrado'}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>{stats.position}</span>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>{stats.hand}</span>
              </span>
              <span className="inline-flex items-center gap-1 min-w-0">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-none">{stats.racket}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {activeTab === 'resumen' && (
              <button
                type="button"
                onClick={onShare}
                className={primaryPillClass}
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>Compartir ficha</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNotifications}
              className={secondaryPillClass}
            >
              <Bell className="w-3.5 h-3.5 shrink-0" />
              <span>Avisos</span>
            </button>
            {activeTab !== 'resumen' && (
              <button
                type="button"
                onClick={onShare}
                className={secondaryPillClass}
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>Compartir</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Single Unified 3-Tab Segmented Bar */}
      <div
        role="tablist"
        aria-label="Secciones del perfil"
        className="p-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] grid grid-cols-3 gap-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(tab.id)}
              className={`min-h-[40px] px-2.5 sm:px-4 rounded-full text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap border ${
                active
                  ? activeChipClass
                  : 'border-transparent text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: RESUMEN */}
      {activeTab === 'resumen' && (
        <div role="tabpanel" className="space-y-4">
          {/* Unified KPI Strip (single source of truth) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className={`${sectionCardClass} p-4`}>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Nivel
              </span>
              <div className={`text-2xl sm:text-[26px] font-extrabold tabular-nums mt-1 ${emphasisTextClass}`}>
                {formatLevelEs(stats.level)}
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                {levelDeltaFormatted}
              </span>
            </div>

            <div className={`${sectionCardClass} p-4`}>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Partidos
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-1">
                {stats.matchesPlayed}
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                {stats.scheduledMatchesCount} programado{stats.scheduledMatchesCount === 1 ? '' : 's'}
              </span>
            </div>

            <div className={`${sectionCardClass} p-4`}>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Victorias
                </span>
                <Award className={`w-4 h-4 shrink-0 ${emphasisTextClass}`} />
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-1">
                {stats.matchesWon}
              </div>
              <span className={`text-[11px] font-bold tabular-nums ${emphasisTextClass}`}>
                {stats.matchesWon + stats.matchesLost > 0 ? `${stats.winRate}% acierto` : 'Sin decidir'}
              </span>
            </div>

            <div className={`${sectionCardClass} p-4`}>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Racha
                </span>
                <Flame className={`w-4 h-4 shrink-0 ${emphasisTextClass}`} />
              </div>
              <div className="text-lg sm:text-xl font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-1.5 leading-snug break-words">
                {stats.currentStreak}
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                Mejor: {stats.bestStreak}
              </span>
            </div>
          </div>

          {/* Wallet + Digital Member Card (both themed cleanly for light & dark) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className={`${sectionCardClass} p-4 sm:p-5 flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block">
                  Saldo monedero
                </span>
                <div className={`text-2xl font-extrabold tabular-nums mt-1 whitespace-nowrap ${emphasisTextClass}`}>
                  {formatEuro(stats.balance)}
                </div>
                <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                  Disponible en reservas y tienda
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] shrink-0">
                <Wallet className={`w-5 h-5 ${emphasisTextClass}`} />
              </div>
            </div>

            <div className={`${sectionCardClass} md:col-span-2 p-4 sm:p-5 flex items-center justify-between gap-3`}>
              <div className="space-y-1 min-w-0">
                <div className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${emphasisTextClass}`}>
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span className="truncate">Carnet de socio · {clubShort}</span>
                </div>
                <div className="text-base sm:text-lg font-extrabold text-[#0B1A2D] dark:text-white break-words">
                  {stats.name}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  {stats.memberNum ? `Socio #${stats.memberNum}` : 'Jugador del club'} ·{' '}
                  {stats.tournamentEntriesCount} {stats.tournamentEntriesCount === 1 ? 'torneo' : 'torneos'}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F5F7F8] dark:bg-white text-[#0B1A2D] border border-[#E5E7EB] dark:border-white shrink-0">
                <QrCode className="w-9 h-9" />
              </div>
            </div>
          </div>

          {/* Frequent Partners (clickable to public profile with its own URL) */}
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className={`w-4 h-4 shrink-0 ${emphasisTextClass}`} />
                <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                  Compañeros frecuentes
                </h2>
              </div>
              <span className="text-xs text-[#64748B] dark:text-slate-400">
                Pulsa para abrir su perfil público
              </span>
            </div>

            {stats.frequentPartners.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-slate-400 py-2">
                Juega tu primera partida o torneo para ver tus compañeros frecuentes.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {stats.frequentPartners.slice(0, 6).map((partner) => (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() =>
                      onOpenPlayer(slugifyPlayer(partner.name), partner.name, partner.level)
                    }
                    className="min-h-[60px] p-3 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] hover:border-[#0B1A2D]/30 dark:hover:border-white/30 border border-[#E5E7EB] dark:border-[#1A314D] text-left transition flex items-center justify-between gap-2 group cursor-pointer min-w-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar
                        name={partner.name}
                        avatar={partner.avatarUrl}
                        size="sm"
                        className="!w-9 !h-9 !rounded-full"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#0B1A2D] dark:text-white leading-snug break-words">
                          {partner.name}
                        </div>
                        <div className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">
                          Nivel {formatLevelEs(partner.level)} · {partner.matchesTogether}{' '}
                          {partner.matchesTogether === 1 ? 'partido' : 'partidos'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: ACTIVIDAD (no duplicated KPI summary cards — level chart, outcome distribution & clickable match list) */}
      {activeTab === 'actividad' && (
        <div role="tabpanel" className="space-y-4">
          {/* Evolución de nivel */}
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <TrendingUp className={`w-4 h-4 shrink-0 ${emphasisTextClass}`} />
                <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                  Evolución de nivel
                </h2>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white whitespace-nowrap">
                Actual {formatLevelEs(stats.level)} · {levelDeltaFormatted}
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                className="w-full min-w-[280px] h-40 sm:h-44"
                role="img"
                aria-label={`Evolución de nivel hasta ${formatLevelEs(stats.level)}`}
              >
                <defs>
                  <linearGradient id="wlLevelFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {chartGeometry.areaPath && (
                  <path
                    d={chartGeometry.areaPath}
                    fill="url(#wlLevelFill)"
                    className={emphasisTextClass}
                  />
                )}
                {chartGeometry.coords.length > 1 && (
                  <path
                    d={chartGeometry.linePath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={emphasisTextClass}
                  />
                )}

                {chartGeometry.coords.map((pt, idx) => (
                  <g key={pt.id}>
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={pt.x}
                      y2={chartGeometry.height - chartGeometry.padBottom}
                      stroke="currentColor"
                      strokeOpacity="0.12"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === chartGeometry.coords.length - 1 ? 5.5 : 4}
                      fill="currentColor"
                      className={emphasisTextClass}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === chartGeometry.coords.length - 1 ? 2.2 : 1.6}
                      className="fill-white dark:fill-[#0E2239]"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      className="fill-[#0B1A2D] dark:fill-white text-[11px] font-bold"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {formatLevelEs(pt.level)}
                    </text>
                    <text
                      x={pt.x}
                      y={chartGeometry.height - 10}
                      textAnchor="middle"
                      className="fill-[#64748B] dark:fill-slate-400 text-[10.5px] font-semibold"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
              Calculado a partir de los {stats.matchesWon + stats.matchesLost} partido
              {stats.matchesWon + stats.matchesLost === 1 ? '' : 's'} con resultado oficial registrado.
            </p>
          </section>

          {/* Distribución de resultados */}
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                Distribución de resultados
              </h2>
              <span className="text-xs font-bold tabular-nums text-[#64748B] dark:text-slate-400">
                {stats.matchesWon + stats.matchesLost > 0
                  ? `${stats.winRate}% victorias`
                  : 'Sin resultados cerrados'}
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-[#F5F7F8] dark:bg-[#071220] overflow-hidden flex border border-[#E5E7EB]/60 dark:border-[#1A314D]">
              {wonPctBar > 0 && (
                <div
                  style={{ width: `${wonPctBar}%` }}
                  className="h-full bg-[var(--club-accent)]"
                  title={`Victorias: ${stats.matchesWon}`}
                />
              )}
              {lostPctBar > 0 && (
                <div
                  style={{ width: `${lostPctBar}%` }}
                  className="h-full bg-slate-400 dark:bg-slate-500"
                  title={`Derrotas: ${stats.matchesLost}`}
                />
              )}
              {unscoredPctBar > 0 && (
                <div
                  style={{ width: `${unscoredPctBar}%` }}
                  className="h-full bg-slate-300 dark:bg-slate-600"
                  title={`Sin marcador: ${stats.matchesUnscored}`}
                />
              )}
              {scheduledPctBar > 0 && (
                <div
                  style={{ width: `${scheduledPctBar}%` }}
                  className="h-full bg-sky-400 dark:bg-sky-500"
                  title={`Programados: ${stats.scheduledMatchesCount}`}
                />
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-300 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--club-accent)] shrink-0" />
                  Victorias
                </span>
                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stats.matchesWon}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-300 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                  Derrotas
                </span>
                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stats.matchesLost}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-300 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400 dark:bg-sky-500 shrink-0" />
                  Program.
                </span>
                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stats.scheduledMatchesCount}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-300 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--club-brand-dark)] dark:bg-white shrink-0" />
                  Torneos
                </span>
                <span className="font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stats.tournamentEntriesCount}
                </span>
              </div>
            </div>
          </section>

          {/* Últimos partidos tocables a su detalle */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <h2 className="text-[15px] font-bold text-[#0B1A2D] dark:text-white">
                Últimos partidos y torneos
              </h2>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'all' as const, label: 'Todos' },
                  { id: 'played' as const, label: 'Disputados' },
                  { id: 'scheduled' as const, label: 'Programados' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setActivityFilter(chip.id)}
                    className={`min-h-[34px] px-3 rounded-full text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                      activityFilter === chip.id ? activeChipClass : inactiveChipClass
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={`${sectionCardClass} divide-y divide-[#E5E7EB] dark:divide-[#1A314D]`}>
              {filteredMatches.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#64748B] dark:text-slate-400">
                  No hay partidos en este filtro todavía.
                </div>
              ) : (
                filteredMatches.map((item) => {
                  const Icon =
                    item.kind === 'tournament-match' || item.kind === 'tournament-entry'
                      ? Trophy
                      : Calendar;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenMatchTarget(item.target)}
                      className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-[#132A45]/60 transition cursor-pointer min-w-0"
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${emphasisTextClass}`} />
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                              {item.title}
                            </span>
                            {item.score && (
                              <span className="text-[11px] font-extrabold tabular-nums text-[#0B1A2D] dark:text-white bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] px-1.5 py-0.5 rounded-md whitespace-nowrap">
                                {item.score}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-300 break-words leading-snug">
                            {item.subtitle}
                          </p>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                            {item.dateLabel}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap ${badgeTone(
                            item.result
                          )}`}
                        >
                          {item.badgeLabel}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CUENTA (34A admin form layout with Editar / Guardar) */}
      {activeTab === 'cuenta' && (
        <form role="tabpanel" onSubmit={handleSave} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
                Datos personales y preferencias
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Sincronizados con tu ficha de socio y el resto del perfil.
              </p>
            </div>
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className={primaryPillClass}
              >
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span>Editar</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className={secondaryPillClass}
                >
                  <X className="w-3.5 h-3.5 shrink-0" />
                  <span>Cancelar</span>
                </button>
                <button type="submit" className={primaryPillClass}>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Guardar</span>
                </button>
              </div>
            )}
          </div>

          {formError && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {formError}
            </div>
          )}

          {/* Section 1: Datos personales */}
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Datos personales
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Nombre completo
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className={inputFieldClass}
                    required
                  />
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white break-words">
                    {stats.name}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Correo electrónico
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    className={inputFieldClass}
                    placeholder="tu@correo.es"
                  />
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-medium text-[#0B1A2D] dark:text-white break-all">
                    {stats.email || 'No indicado'}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Teléfono
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    className={`${inputFieldClass} tabular-nums`}
                    placeholder="+34 600 00 00 00"
                  />
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-medium tabular-nums text-[#0B1A2D] dark:text-white">
                    {stats.phone || 'No indicado'}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Ficha deportiva del club
                </span>
                <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13px] font-semibold tabular-nums text-[#64748B] dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className={emphasisTextClass}>Nivel {formatLevelEs(stats.level)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{stats.matchesPlayed} partidos</span>
                  <span aria-hidden="true">·</span>
                  <span>{stats.matchesWon} V</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatEuro(stats.balance)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Preferencias de juego */}
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-4`}>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Preferencias de juego
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Posición habitual
                </span>
                {isEditing ? (
                  <div className="flex flex-wrap gap-2">
                    {(['Drive', 'Revés', 'Ambas'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setDraftPosition(pos)}
                        className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition cursor-pointer ${
                          draftPosition === pos ? activeChipClass : inactiveChipClass
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white">
                    {stats.position}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Mano dominante
                </span>
                {isEditing ? (
                  <div className="flex flex-wrap gap-2">
                    {(['Diestro', 'Zurdo'] as const).map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setDraftHand(h)}
                        className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition cursor-pointer ${
                          draftHand === h ? activeChipClass : inactiveChipClass
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white">
                    {stats.hand}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Pala actual
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draftRacket}
                    onChange={(e) => setDraftRacket(e.target.value)}
                    className={inputFieldClass}
                  />
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-medium text-[#0B1A2D] dark:text-white break-words">
                    {stats.racket}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0B1A2D] dark:text-slate-200 block">
                  Franja preferida
                </span>
                {isEditing ? (
                  <div className="flex flex-wrap gap-2">
                    {(['Mañana', 'Tarde', 'Indiferente'] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setDraftPreferredSlot(slot)}
                        className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition cursor-pointer ${
                          draftPreferredSlot === slot ? activeChipClass : inactiveChipClass
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white">
                    {draftPreferredSlot}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Avisos y privacidad */}
          <section className={`${sectionCardClass} p-4 sm:p-5 space-y-3`}>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Avisos y privacidad
            </h3>

            <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white">
                    Avisos por correo electrónico
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    Confirmaciones de reserva y resultados de torneo.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftEmailConsent}
                  disabled={!isEditing}
                  onClick={() => isEditing && setDraftEmailConsent((prev) => !prev)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                    draftEmailConsent
                      ? 'bg-[var(--club-brand-dark)] dark:bg-[var(--club-accent)]'
                      : 'bg-slate-300 dark:bg-[#1A314D]'
                  } ${isEditing ? 'cursor-pointer' : 'opacity-70 cursor-default'}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white dark:bg-[#0B1A2D] transition-transform ${
                      draftEmailConsent ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white">
                    Avisos por WhatsApp
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    Recordatorios de partidas abiertas y cambios de pista.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftWhatsappConsent}
                  disabled={!isEditing}
                  onClick={() => isEditing && setDraftWhatsappConsent((prev) => !prev)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                    draftWhatsappConsent
                      ? 'bg-[var(--club-brand-dark)] dark:bg-[var(--club-accent)]'
                      : 'bg-slate-300 dark:bg-[#1A314D]'
                  } ${isEditing ? 'cursor-pointer' : 'opacity-70 cursor-default'}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white dark:bg-[#0B1A2D] transition-transform ${
                      draftWhatsappConsent ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenNotifications}
                className="w-full pt-3 pb-1 flex items-center justify-between gap-3 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className={`text-[13.5px] font-bold ${emphasisTextClass}`}>
                    Gestionar preferencias avanzadas de avisos
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    Elige alertas por tipo de reserva, escuela o torneo.
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>
            </div>
          </section>
        </form>
      )}
    </div>
  );
};

export default WhiteLabelProfilePage;
