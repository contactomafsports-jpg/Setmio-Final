import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, QrCode, ChevronRight } from 'lucide-react';
import {
  LevelEvolutionPoint,
  PlayerProfileData,
  formatLevelEs,
} from './setmioPlayerStore';

/**
 * Interactive-quality chronological level evolution SVG chart.
 * Displays exact level value above every point and date below, with zero ELO terminology.
 */
export const LevelEvolutionChart: React.FC<{
  points: LevelEvolutionPoint[];
  baseLevel: number;
  currentLevelFormatted: string;
  isDark: boolean;
  title?: string;
  baseLabel?: string;
  showCalculationNote?: boolean;
}> = ({
  points,
  baseLevel,
  currentLevelFormatted,
  isDark,
  title = 'Evolución de nivel',
  baseLabel = 'Base',
  showCalculationNote = true,
}) => {
  const safePoints = points.length > 0 ? points : [];
  const levels = safePoints.map((p) => p.level);
  const minVal = levels.length ? Math.min(...levels) : baseLevel;
  const maxVal = levels.length ? Math.max(...levels) : baseLevel + 0.1;
  const pad = Math.max(0.03, (maxVal - minVal) * 0.35);
  const yMin = minVal - pad;
  const yMax = maxVal + pad;
  const yRange = Math.max(0.06, yMax - yMin);

  const svgHeight = 168;
  const padTop = 34;
  const padBottom = 34;
  const padX = 36;
  const stepX = 62;
  const plotHeight = svgHeight - padTop - padBottom;
  const svgWidth = Math.max(320, padX * 2 + Math.max(0, safePoints.length - 1) * stepX);

  const coords = safePoints.map((pt, i) => {
    const x =
      safePoints.length <= 1
        ? svgWidth / 2
        : padX + (i / (safePoints.length - 1)) * (svgWidth - padX * 2);
    const y = padTop + plotHeight - ((pt.level - yMin) / yRange) * plotHeight;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} Z`
      : '';

  const strokeColor = isDark ? '#B7F229' : '#7C3AED';
  const gridColor = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(11,26,45,0.08)';
  const labelColor = isDark ? '#FFFFFF' : '#0B1A2D';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const areaFill = isDark ? 'rgba(183,242,41,0.12)' : 'rgba(124,58,237,0.10)';

  const gridLevels = [minVal, (minVal + maxVal) / 2, maxVal];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="text-[16px] font-extrabold text-[#0B1A2D] dark:text-white">
            {title}
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
            {baseLabel} {formatLevelEs(baseLevel)} → Final {currentLevelFormatted}
          </p>
        </div>
        {coords.length > 5 && (
          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 sm:hidden">
            <span>Desliza</span>
            <ChevronRight className="w-3 h-3" />
          </span>
        )}
      </div>

      <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={`Gráfico de evolución de nivel Setmio de ${formatLevelEs(baseLevel)} a ${currentLevelFormatted}`}
          className="block min-w-full"
        >
          {/* Guías horizontales discretas */}
          {gridLevels.map((gl, idx) => {
            const gy = padTop + plotHeight - ((gl - yMin) / yRange) * plotHeight;
            return (
              <line
                key={idx}
                x1={padX - 10}
                x2={svgWidth - padX + 10}
                y1={gy}
                y2={gy}
                stroke={gridColor}
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            );
          })}

          {/* Área */}
          {areaPath && <path d={areaPath} fill={areaFill} />}

          {/* Línea */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Puntos con valor exacto visible y fecha */}
          {coords.map((c, idx) => {
            const isLast = idx === coords.length - 1;
            const prevY = idx > 0 ? coords[idx - 1].y : null;
            const putBelow =
              prevY !== null && Math.abs(c.y - prevY) < 16 && idx % 2 === 1 && c.y < padTop + plotHeight - 24;
            const valueY = putBelow ? c.y + 18 : c.y - 11;
            return (
              <g key={c.id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isLast ? 5.5 : 4}
                  fill={isLast ? strokeColor : isDark ? '#0E2239' : '#FFFFFF'}
                  stroke={strokeColor}
                  strokeWidth="2.2"
                />
                <text
                  x={c.x}
                  y={valueY}
                  textAnchor="middle"
                  fill={labelColor}
                  fontSize="11"
                  fontWeight={isLast ? '800' : '700'}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatLevelEs(c.level)}
                </text>
                <text
                  x={c.x}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fill={mutedColor}
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {c.dateLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Explicación breve en lenguaje natural (sin ELO) */}
      {showCalculationNote && (
        <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-300 pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <span className="font-bold text-[#0B1A2D] dark:text-white">Cómo se calcula: </span>
          Tu nivel Setmio parte de {formatLevelEs(baseLevel)} y se actualiza tras cada partido registrado según el resultado y la dificultad de la pareja rival (sube cuando ganas y se ajusta ligeramente si pierdes).
        </p>
      )}
    </div>
  );
};

/**
 * Real scannable QR Player Card generated via the `qrcode` package (ISO/IEC 18004).
 * Uses dark navy modules on pure white quiet zone for reliable scanning in light and dark modes.
 */
export const PlayerQrCard: React.FC<{
  profile: PlayerProfileData;
  levelFormatted: string;
  currentLevel: number;
  onCopyId: (code: string) => void;
}> = ({ profile, levelFormatted, currentLevel, onCopyId }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState(false);
  const [copied, setCopied] = useState(false);

  const payload = `https://setmio.app/player-card/${encodeURIComponent(profile.memberCode)}?n=${encodeURIComponent(profile.name)}&lvl=${currentLevel.toFixed(2)}`;

  useEffect(() => {
    let active = true;
    setQrError(false);
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0B1A2D',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => {
      active = false;
    };
  }, [payload]);

  const handleCopy = () => {
    setCopied(true);
    onCopyId(profile.memberCode);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        {/* QR real escaneable con zona tranquila blanca */}
        <div className="shrink-0 mx-auto sm:mx-0">
          {qrDataUrl && !qrError ? (
            <div className="w-[152px] h-[152px] bg-white rounded-[16px] p-2 border border-[#E5E7EB] flex items-center justify-center shadow-2xs">
              <img
                src={qrDataUrl}
                alt={`Código QR del carnet de jugador de ${profile.name} (${profile.memberCode})`}
                width={136}
                height={136}
                className="w-[136px] h-[136px] block [image-rendering:pixelated]"
              />
            </div>
          ) : (
            <div className="w-[152px] h-[152px] bg-[#F5F7F8] dark:bg-[#071220] rounded-[16px] p-3 border border-[#E5E7EB] dark:border-[#1A314D] flex flex-col items-center justify-center text-center gap-1.5">
              <QrCode className="w-7 h-7 text-[#64748B] dark:text-slate-400" />
              <span className="text-[11px] font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                {profile.memberCode}
              </span>
            </div>
          )}
        </div>

        {/* Información del carnet */}
        <div className="min-w-0 flex-1 text-center sm:text-left space-y-2.5">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#B7F229]">
              Carnet Setmio Player
            </div>
            <div className="text-[19px] font-extrabold text-[#0B1A2D] dark:text-white leading-tight break-words">
              {profile.name}
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-slate-300 tabular-nums">
              Nivel {levelFormatted} · Desde {profile.memberSince} · {profile.city}
            </div>
          </div>

          <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
            Muéstralo en clubes asociados para confirmar tu nivel e identificarte en partidos y torneos.
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
            <span className="text-xs font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
              ID: {profile.memberCode}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[38px] px-3.5 rounded-full bg-white dark:bg-[#071220] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#B7F229]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'Copiado' : 'Copiar ID'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
