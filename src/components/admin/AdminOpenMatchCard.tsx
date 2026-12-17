import React from 'react';
import { Building2, Clock, Plus } from 'lucide-react';
import { Court, OpenMatch } from '../../types/database';
import { ClubVenue } from '../../context/AppContext';
import { formatEuro, formatLevelEs, getTodayIso } from '../../lib/format';
import { cleanCourtDisplayName, cleanVenueShortName } from '../../lib/bookingStatus';
import { extractTimeHmSafe, getInitials, parseSafeDateParts } from './modalShared';

interface AdminOpenMatchCardProps {
  match: OpenMatch;
  courts: Court[];
  venues: ClubVenue[];
  showVenue: boolean;
  onClick: () => void;
}

const formatCarouselMatchDateTime = (startTimeStr: string, todayIso: string): string => {
  const matchDateIso = startTimeStr.includes('T')
    ? startTimeStr.split('T')[0]
    : startTimeStr.slice(0, 10);
  const timePart = extractTimeHmSafe(startTimeStr, '19:30');
  if (matchDateIso === todayIso || !startTimeStr.includes('T')) {
    return `Hoy · ${timePart}`;
  }
  const { dateObj } = parseSafeDateParts(startTimeStr);
  const weekday = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
  const capWeekday = (weekday.charAt(0).toUpperCase() + weekday.slice(1)).replace('.', '');
  const month = dateObj.toLocaleDateString('es-ES', { month: 'short' });
  const cleanMonth = month.toLowerCase().replace('.', '');
  const dayNum = dateObj.getDate();
  return `${capWeekday}, ${dayNum} ${cleanMonth} · ${timePart}`;
};

export const AdminOpenMatchCard: React.FC<AdminOpenMatchCardProps> = ({
  match,
  courts,
  venues,
  showVenue,
  onClick,
}) => {
  const todayIso = getTodayIso();
  const openSlots = Math.max(0, 4 - match.players.length);
  const socioPrice =
    match.memberPricePerPlayer !== undefined && match.memberPricePerPlayer > 0
      ? match.memberPricePerPlayer
      : Math.max(0, match.pricePerPlayer - 1.5);
  const noSocioPrice = match.pricePerPlayer;

  const matchedCourt = courts.find((c) => c.id === match.courtId || c.name === match.courtName);
  const courtDisplay = cleanCourtDisplayName(match.courtName || matchedCourt?.name);
  const resolvedVenueId = match.venueId || matchedCourt?.venueId;
  const matchedVenue = resolvedVenueId
    ? venues.find((v) => v.id === resolvedVenueId)
    : undefined;
  const venueLabel = cleanVenueShortName(
    match.venueShortName || match.venueName || matchedVenue?.shortName || matchedVenue?.name,
    resolvedVenueId
  );

  const genderLabel =
    match.gender === 'female' ? 'Femenina' : match.gender === 'mixed' ? 'Mixta' : 'Masculina';
  const durationMin = match.durationMinutes || 90;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-[82vw] min-w-[292px] max-w-[344px] sm:w-[348px] sm:max-w-[348px] lg:w-[364px] lg:max-w-[364px] snap-start shrink-0 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/50 shadow-xs hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between text-left cursor-pointer group space-y-4"
    >
      {/* 1. Fecha/hora + Badge lima de plazas libres */}
      <div className="w-full space-y-2.5">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#0B1A2D] dark:text-white min-w-0">
            <Clock className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
            <span className="whitespace-nowrap tabular-nums">
              {formatCarouselMatchDateTime(match.startTime, todayIso)}
            </span>
          </div>

          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] border border-[#B7F229] text-[11px] font-extrabold whitespace-nowrap shrink-0 tabular-nums">
            {openSlots} {openSlots === 1 ? 'libre' : 'libres'}
          </span>
        </div>

        {/* 2. Pista + Sede (si Todas) + Género y duración */}
        <div className="space-y-1.5 min-w-0">
          <h3
            className="text-[16.5px] leading-[22px] font-bold text-[#0B1A2D] dark:text-white tracking-tight line-clamp-2 break-words group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition-colors"
            title={courtDisplay}
          >
            {courtDisplay}
          </h3>

          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-300 font-medium min-w-0">
            {showVenue && venueLabel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                <span>{venueLabel}</span>
              </span>
            )}
            <span className="whitespace-nowrap">
              {genderLabel} · {durationMin} min
            </span>
          </div>
        </div>
      </div>

      {/* 3. Bloque Nivel + Precio por jugador (idéntico a Partidas) */}
      <div className="w-full space-y-3.5">
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] rounded-xl text-xs border border-[#E5E7EB] dark:border-[#1A314D] min-w-0">
          <div className="font-medium text-[#64748B] dark:text-slate-300 flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-bold whitespace-nowrap">
              Nivel:
            </span>
            <span className="text-[#0B1A2D] dark:text-white font-bold bg-white dark:bg-[#0E2239] px-2 py-0.5 rounded-md border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs text-[12.5px] whitespace-nowrap tabular-nums">
              {formatLevelEs(match.minLevel)} – {formatLevelEs(match.maxLevel)}
            </span>
          </div>

          <div className="text-right flex flex-col items-end leading-tight space-y-0.5 shrink-0">
            <div className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
                Socio:
              </span>{' '}
              <span className="text-sm font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                {formatEuro(socioPrice)}
              </span>
            </div>
            <div className="flex items-baseline gap-1 text-[11px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
              <span className="font-medium">No socio:</span>{' '}
              <span className="font-semibold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
                {formatEuro(noSocioPrice)}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Avatares pequeños D/R/A + huecos libres + ver detalle */}
        <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            {match.players.map((p, idx) => (
              <div
                key={`${match.id}-p-${idx}`}
                className="relative shrink-0"
                title={`${p.name} · Nivel ${formatLevelEs(p.level)} (${
                  p.position === 'drive' ? 'Drive' : p.position === 'reves' ? 'Revés' : 'Ambas'
                })`}
              >
                <div
                  className={`w-8 h-8 rounded-full ${
                    idx === 0 ? 'bg-[#0B1A2D] dark:bg-[#132A45]' : 'bg-[#64748B] dark:bg-[#1A314D]'
                  } text-white font-bold text-[11px] flex items-center justify-center shadow-xs border border-white/20`}
                >
                  {getInitials(p.name)}
                </div>
                <span className="absolute -bottom-1 -right-1 bg-[#0B1A2D] dark:bg-[#071220] text-[9px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-[#0E2239]">
                  {p.position === 'drive' ? 'D' : p.position === 'reves' ? 'R' : 'A'}
                </span>
              </div>
            ))}

            {Array.from({ length: openSlots }).map((_, emptyIdx) => (
              <span
                key={`${match.id}-free-${emptyIdx}`}
                aria-hidden="true"
                className="w-8 h-8 rounded-full border border-dashed border-[#64748B]/50 dark:border-[#64748B]/60 flex items-center justify-center text-[#64748B] dark:text-slate-400 bg-[#F5F7F8] dark:bg-[#071220] shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              </span>
            ))}
          </div>

          <span className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>ver detalle</span>
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </button>
  );
};
