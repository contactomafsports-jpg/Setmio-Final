import React, { useEffect, useState } from 'react';

export type PublicLogoEntranceMode = 'full' | 'reload' | 'none';
export type PublicIntroStage = 'splash' | 'reload' | 'none';

const LOGO_INTRO_SESSION_KEY = 'setmio_intro_played';
let hasPlayedIntroInMemory = false;

export function resolveInitialPublicIntro(isHome: boolean): PublicIntroStage {
  if (typeof window === 'undefined') return 'none';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'none';
  if (hasPlayedIntroInMemory) return 'none';
  try {
    if (window.sessionStorage.getItem(LOGO_INTRO_SESSION_KEY) === '1') {
      return 'reload';
    }
  } catch {
    // Ignore storage access errors
  }
  return isHome ? 'splash' : 'reload';
}

export function markPublicIntroPlayed(): void {
  hasPlayedIntroInMemory = true;
  try {
    window.sessionStorage.setItem(LOGO_INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage write errors
  }
}

interface PublicSetmioLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'splash';
  theme?: 'dark' | 'light' | 'auto';
  entrance?: PublicLogoEntranceMode;
  className?: string;
}

const NAVY_PNG = '/branding/setmio-horizontal-navy.png';
const WHITE_PNG = '/branding/setmio-horizontal-white.png';

// Intrinsic PNG dimensions (verified from /public/branding/*.png)
const NAVY_W = 890;
const NAVY_H = 179;
const WHITE_W = 892;
const WHITE_H = 181;

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'splash', string> = {
  xs: 'h-5',
  sm: 'h-[21px] sm:h-6',
  md: 'h-7 sm:h-8',
  splash: 'h-11 sm:h-14',
};

interface LogoVariantGeometry {
  src: string;
  width: number;
  height: number;
  /** Exact lime circle center & radius in intrinsic PNG px */
  ballCx: number;
  ballCy: number;
  ballR: number;
  /** CSS transform-origin percentages anchored at the bottom-center of the lime ball */
  ballOriginX: string;
  ballOriginY: string;
  /** Contact shadow box percentages directly beneath the lime ball */
  shadowLeft: string;
  shadowTop: string;
  shadowWidth: string;
  shadowHeight: string;
  /** Split boundary separating left court-bar mark from the wordmark letters (%) */
  markRightInset: string;
  /** Non-overlapping horizontal slices for S, E, T, M, I, O in % [left, right] */
  letterSlices: ReadonlyArray<readonly [number, number]>;
  isDarkSurface: boolean;
}

const NAVY_GEOMETRY: LogoVariantGeometry = {
  src: NAVY_PNG,
  width: NAVY_W,
  height: NAVY_H,
  ballCx: 178,
  ballCy: 43,
  ballR: 16.4,
  ballOriginX: '20.00%',
  ballOriginY: '33.18%',
  shadowLeft: '18.10%',
  shadowTop: '32.60%',
  shadowWidth: '3.80%',
  shadowHeight: '4.20%',
  markRightInset: '75.00%',
  letterSlices: [
    [25.0, 39.88], // S
    [39.88, 52.25], // E
    [52.25, 64.16], // T
    [64.16, 80.0], // M
    [80.0, 84.04], // I
    [84.04, 100.0], // O
  ],
  isDarkSurface: false,
};

const WHITE_GEOMETRY: LogoVariantGeometry = {
  src: WHITE_PNG,
  width: WHITE_W,
  height: WHITE_H,
  ballCx: 183,
  ballCy: 45,
  ballR: 16.6,
  ballOriginX: '20.52%',
  ballOriginY: '34.03%',
  shadowLeft: '18.62%',
  shadowTop: '33.40%',
  shadowWidth: '3.80%',
  shadowHeight: '4.20%',
  markRightInset: '74.00%',
  letterSlices: [
    [26.0, 40.58], // S
    [40.58, 52.63], // E
    [52.63, 64.97], // T
    [64.97, 80.05], // M
    [80.05, 84.42], // I
    [84.42, 100.0], // O
  ],
  isDarkSurface: true,
};

function buildSvgDataMask(width: number, height: number, innerSvg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${innerSvg}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const buildBallMasks = (geo: LogoVariantGeometry) => {
  const markMask = buildSvgDataMask(
    geo.width,
    geo.height,
    `<rect width="${geo.width}" height="${geo.height}" fill="#fff"/><circle cx="${geo.ballCx}" cy="${geo.ballCy}" r="${geo.ballR + 0.8}" fill="#000"/>`
  );
  const ballMask = buildSvgDataMask(
    geo.width,
    geo.height,
    `<circle cx="${geo.ballCx}" cy="${geo.ballCy}" r="${geo.ballR}" fill="#fff"/>`
  );
  return { markMask, ballMask };
};

const NAVY_MASKS = buildBallMasks(NAVY_GEOMETRY);
const WHITE_MASKS = buildBallMasks(WHITE_GEOMETRY);

const AnimatedLogoLayer: React.FC<{
  geo: LogoVariantGeometry;
  masks: { markMask: string; ballMask: string };
  visibilityClass?: string;
}> = ({ geo, masks, visibilityClass = '' }) => {
  const layerImgClass =
    'absolute inset-0 block h-full w-full object-contain select-none pointer-events-none';

  return (
    <span aria-hidden="true" className={`absolute inset-0 block ${visibilityClass}`}>
      {/* Left tilted-bar mark (real PNG with only the lime circle punched out) */}
      <img
        src={geo.src}
        width={geo.width}
        height={geo.height}
        alt=""
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        className={`${layerImgClass} setmio-logo-mark-in`}
        style={{
          clipPath: `inset(0% ${geo.markRightInset} 0% 0%)`,
          WebkitMaskImage: masks.markMask,
          maskImage: masks.markMask,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        }}
      />

      {/* Subtle contact shadow ellipse right beneath the lime ball's landing spot */}
      <span
        className={`pointer-events-none absolute rounded-full ${
          geo.isDarkSurface ? 'setmio-ball-shadow-dark' : 'setmio-ball-shadow-light'
        }`}
        style={{
          left: geo.shadowLeft,
          top: geo.shadowTop,
          width: geo.shadowWidth,
          height: geo.shadowHeight,
        }}
      />

      {/* The exact lime circle from the official PNG bouncing like a padel ball */}
      <img
        src={geo.src}
        width={geo.width}
        height={geo.height}
        alt=""
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        className={`${layerImgClass} setmio-logo-ball-bounce`}
        style={{
          transformOrigin: `${geo.ballOriginX} ${geo.ballOriginY}`,
          WebkitMaskImage: masks.ballMask,
          maskImage: masks.ballMask,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        }}
      />

      {/* Staggered wordmark letters (S · E · T · M · I · O) sliced directly from the real PNG */}
      {geo.letterSlices.map(([leftPct, rightPct], idx) => (
        <img
          key={idx}
          src={geo.src}
          width={geo.width}
          height={geo.height}
          alt=""
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          draggable={false}
          className={`${layerImgClass} setmio-logo-letter`}
          style={{
            clipPath: `inset(0% ${(100 - rightPct).toFixed(2)}% 0% ${leftPct.toFixed(2)}%)`,
            animationDelay: `${350 + idx * 55}ms`,
          }}
        />
      ))}
    </span>
  );
};

/**
 * Logo oficial PNG de Setmio para la web pública.
 * Renderiza el archivo PNG exacto en barra superior, pie o pantalla de intro,
 * en versión azul marino (claro) o blanca (oscuro), sin recreación ni salto.
 */
export const PublicSetmioLogo: React.FC<PublicSetmioLogoProps> = ({
  size = 'sm',
  theme = 'auto',
  entrance = 'none',
  className = '',
}) => {
  const [activeEntrance, setActiveEntrance] = useState<PublicLogoEntranceMode>(() => {
    if (entrance === 'none') return 'none';
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'none';
    }
    return entrance;
  });

  useEffect(() => {
    if (entrance === 'none') {
      setActiveEntrance('none');
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setActiveEntrance('none');
      return;
    }
    setActiveEntrance(entrance);
    const ms = entrance === 'full' ? 1000 : 340;
    const timer = window.setTimeout(() => setActiveEntrance('none'), ms);
    return () => window.clearTimeout(timer);
  }, [entrance]);

  const heightClass = SIZE_CLASSES[size];
  const aspectClass =
    theme === 'dark' ? 'aspect-[892/181]' : 'aspect-[890/179]';

  const imgBase =
    'relative z-10 block h-full w-full object-contain select-none pointer-events-none';

  return (
    <span
      className={`relative isolate inline-flex items-center shrink-0 max-w-full ${heightClass} ${aspectClass} select-none ${
        activeEntrance === 'reload' ? 'setmio-logo-enter-reload' : ''
      } ${className}`}
      aria-label="Setmio Pádel"
    >
      {activeEntrance === 'full' ? (
        <>
          {theme === 'dark' && (
            <AnimatedLogoLayer geo={WHITE_GEOMETRY} masks={WHITE_MASKS} />
          )}
          {theme === 'light' && (
            <AnimatedLogoLayer geo={NAVY_GEOMETRY} masks={NAVY_MASKS} />
          )}
          {theme === 'auto' && (
            <>
              <AnimatedLogoLayer
                geo={NAVY_GEOMETRY}
                masks={NAVY_MASKS}
                visibilityClass="dark:hidden"
              />
              <AnimatedLogoLayer
                geo={WHITE_GEOMETRY}
                masks={WHITE_MASKS}
                visibilityClass="hidden dark:block"
              />
            </>
          )}
        </>
      ) : (
        <>
          {theme === 'dark' && (
            <img
              src={WHITE_PNG}
              width={WHITE_W}
              height={WHITE_H}
              alt="Setmio Pádel"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              className={imgBase}
            />
          )}

          {theme === 'light' && (
            <img
              src={NAVY_PNG}
              width={NAVY_W}
              height={NAVY_H}
              alt="Setmio Pádel"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              className={imgBase}
            />
          )}

          {theme === 'auto' && (
            <>
              <img
                src={NAVY_PNG}
                width={NAVY_W}
                height={NAVY_H}
                alt="Setmio Pádel"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                draggable={false}
                className={`${imgBase} dark:hidden`}
              />
              <img
                src={WHITE_PNG}
                width={WHITE_W}
                height={WHITE_H}
                alt="Setmio Pádel"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                draggable={false}
                className={`${imgBase} hidden dark:block`}
              />
            </>
          )}
        </>
      )}
    </span>
  );
};

/**
 * Pantalla inicial breve (~1,4 s) solo en la primera carga de la sesión en Inicio.
 * Muestra el logo oficial centrado en grande para que la caída y el rebote único
 * de la pelota lima se vean con claridad en móvil, y se desvanece suavemente
 * hacia el hero con el mismo logo ya anclado en la barra superior.
 */
export const PublicSetmioIntroSplash: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), 1040);
    const doneTimer = window.setTimeout(() => onDone(), 1400);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-[#0B1A2D] px-6 transition-opacity duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div
        className={`transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          exiting ? 'scale-[0.96]' : 'scale-100'
        }`}
      >
        <PublicSetmioLogo size="splash" theme="auto" entrance="full" />
      </div>
    </div>
  );
};
