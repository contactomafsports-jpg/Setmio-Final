import React, { useEffect, useState } from 'react';

export type PublicLogoEntranceMode = 'full' | 'reload' | 'none';

interface PublicSetmioLogoProps {
  size?: 'xs' | 'sm' | 'md';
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

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md', string> = {
  xs: 'h-5',
  sm: 'h-[21px] sm:h-6',
  md: 'h-7 sm:h-8',
};

/**
 * Logo oficial PNG de Setmio para la web pública.
 * Renderiza directamente los PNG originales desde el primer fotograma,
 * con proporción reservada (cero SVG sustituto, cero texto fallback, cero CLS)
 * y animación opcional sobre el contenedor + barrido de luz lima por detrás.
 */
export const PublicSetmioLogo: React.FC<PublicSetmioLogoProps> = ({
  size = 'sm',
  theme = 'auto',
  entrance = 'none',
  className = '',
}) => {
  const [activeEntrance, setActiveEntrance] = useState<PublicLogoEntranceMode>(entrance);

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
    const ms = entrance === 'full' ? 1050 : 380;
    const timer = window.setTimeout(() => setActiveEntrance('none'), ms);
    return () => window.clearTimeout(timer);
  }, [entrance]);

  const heightClass = SIZE_CLASSES[size];
  const containerAnimClass =
    activeEntrance === 'full'
      ? 'setmio-logo-enter-full'
      : activeEntrance === 'reload'
      ? 'setmio-logo-enter-reload'
      : '';

  const aspectClass =
    theme === 'dark' ? 'aspect-[892/181]' : 'aspect-[890/179]';

  const imgBase =
    'relative z-10 block h-full w-full object-contain select-none pointer-events-none';

  return (
    <span
      className={`relative isolate inline-flex items-center shrink-0 max-w-full ${heightClass} ${aspectClass} select-none ${containerAnimClass} ${className}`}
      aria-label="Setmio Pádel"
    >
      {activeEntrance === 'full' && (
        <span
          aria-hidden="true"
          className="setmio-logo-lime-track pointer-events-none absolute -inset-x-2 -inset-y-1.5 z-0 overflow-hidden rounded-full"
        >
          <span className="setmio-logo-lime-sweep block h-full w-full" />
        </span>
      )}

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
    </span>
  );
};
