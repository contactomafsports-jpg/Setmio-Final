import React, { useEffect, useState } from 'react';

export type PublicLogoEntranceMode = 'full' | 'reload' | 'none';
export type PublicIntroStage = 'splash' | 'reload' | 'none';

const LOGO_INTRO_SESSION_KEY = 'setmio_intro_played';
let hasPlayedIntroInMemory = false;

function isStandaloneLaunch(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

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
  return isHome || isStandaloneLaunch() ? 'splash' : 'reload';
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
  splash: 'h-14 sm:h-[70px] max-w-[82vw]',
};

/**
 * Verified mutually exclusive clip-path regions of /branding/setmio-horizontal-white.png (892×181):
 * - Ball cutout box: x ∈ [164..252] (18.39%..28.25%), y ∈ [26..66] (14.36%..36.46%)
 *   contains 100% of lime pixels and 0 non-lime pixels (pure transparent moat on all edges).
 * - Mark C-polygon covers the exact complement on the left [0..28.25%] so the lime ball can
 *   NEVER be duplicated on any frame or browser (zero CSS data-URI mask decode delay).
 * - Wordmark slices start at 28.25% (x=252, inside the empty gap [240..262]).
 */
const WHITE_MARK_CLIP =
  'polygon(0% 0%, 28.25% 0%, 28.25% 14.36%, 18.39% 14.36%, 18.39% 36.46%, 28.25% 36.46%, 28.25% 100%, 0% 100%)';
const WHITE_BALL_CLIP = 'inset(14.36% 71.75% 63.54% 18.39%)';
const WHITE_BALL_ORIGIN = '20.52% 33.70%'; // cx=183/892, bottom edge y=61/181
const WHITE_LETTER_SLICES: ReadonlyArray<readonly [number, number]> = [
  [28.25, 40.47], // S
  [40.47, 52.69], // E
  [52.69, 64.91], // T
  [64.91, 79.93], // M
  [79.93, 84.3], // I
  [84.3, 100.0], // O
];

const AnimatedWhiteIntroLogo: React.FC = () => {
  const layerImgClass =
    'absolute inset-0 block h-full w-full object-contain select-none pointer-events-none';

  return (
    <span aria-hidden="true" className="absolute inset-0 block">
      {/* Left tilted-bar mark (disjoint polygon — contains zero lime pixels) */}
      <img
        src={WHITE_PNG}
        width={WHITE_W}
        height={WHITE_H}
        alt=""
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        className={`${layerImgClass} setmio-logo-mark-in`}
        style={{ clipPath: WHITE_MARK_CLIP }}
      />

      {/* Subtle contact shadow directly beneath the lime ball's resting spot */}
      <span
        className="pointer-events-none absolute rounded-full setmio-ball-shadow-dark"
        style={{
          left: '18.62%',
          top: '33.00%',
          width: '3.80%',
          height: '4.40%',
        }}
      />

      {/* The single official lime circle from the PNG bouncing like a padel ball */}
      <img
        src={WHITE_PNG}
        width={WHITE_W}
        height={WHITE_H}
        alt=""
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        className={`${layerImgClass} setmio-logo-ball-bounce`}
        style={{
          transformOrigin: WHITE_BALL_ORIGIN,
          clipPath: WHITE_BALL_CLIP,
        }}
      />

      {/* Staggered wordmark letters (S · E · T · M · I · O) rippling in after first impact */}
      {WHITE_LETTER_SLICES.map(([leftPct, rightPct], idx) => (
        <img
          key={idx}
          src={WHITE_PNG}
          width={WHITE_W}
          height={WHITE_H}
          alt=""
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          draggable={false}
          className={`${layerImgClass} setmio-logo-letter`}
          style={{
            clipPath: `inset(0% ${(100 - rightPct).toFixed(2)}% 0% ${leftPct.toFixed(2)}%)`,
            animationDelay: `${590 + idx * 82}ms`,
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
    const ms = entrance === 'full' ? 1800 : 340;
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
      {activeEntrance === 'full' && theme === 'dark' ? (
        <AnimatedWhiteIntroLogo />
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
 * Pantalla inicial breve (~2,4 s) sobre azul marino oficial (#0B1A2D) en claro y oscuro.
 * Solo en la primera carga de la sesión en Inicio o al abrir la app instalada.
 * Pelota lima con recorrido amplio, rebote principal, segundo micro-rebote, zoom-out
 * muy sutil del conjunto y pausa breve del logo completo antes del fundido al hero.
 */
export const PublicSetmioIntroSplash: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), 2040);
    const doneTimer = window.setTimeout(() => onDone(), 2400);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1A2D] px-6 transition-opacity duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div
        className={`transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          exiting ? 'scale-[0.98]' : 'scale-100'
        }`}
      >
        <div className="setmio-intro-camera">
          <PublicSetmioLogo size="splash" theme="dark" entrance="full" />
        </div>
      </div>
    </div>
  );
};
