import React from 'react';
import { Tenant } from '../../types/database';

export interface SetmioLogoProps {
  variant?: 'horizontal' | 'vertical' | 'symbol' | 'wordmark';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'custom';
  theme?: 'dark' | 'light' | 'auto';
  showSubtitle?: boolean;
  withAppIcon?: boolean;
  className?: string;
  whiteLabelTenant?: Tenant | null;
  customHeight?: number;
}

/**
 * Isotipo Oficial SETMIO PÁDEL (image_16.png)
 * Doble franja dinámica en ángulo paralelo con punto de pelota verde lima (#87F229)
 */
export const SetmioSymbol: React.FC<{
  className?: string;
  theme?: 'dark' | 'light' | 'auto';
  size?: number;
  withAppIcon?: boolean;
  iconBg?: 'dark' | 'violet';
}> = ({
  className = '',
  theme = 'auto',
  size = 40,
  withAppIcon = false,
  iconBg = 'dark',
}) => {
  // Colores según el tema
  const stripeColor =
    theme === 'dark'
      ? '#FFFFFF'
      : theme === 'light'
      ? '#0B1A2D'
      : 'currentColor';

  const limeColor = '#B7F229';
  const bgColor = '#0B1A2D';
  const glowFilterId = `limeGlow-${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const innerSvg = (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full select-none"
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/* Sombra sutil y resplandor para el punto lima */}
        <filter id={glowFilterId} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#87F229" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Punto de pelota de pádel Verde Lima (#87F229) */}
      <circle
        cx="76"
        cy="17"
        r="7.5"
        fill={limeColor}
        filter={`url(#${glowFilterId})`}
      />

      {/* Franja Superior Dinámica (Inclinada y redondeada) */}
      <path
        d="M 62 25 C 66.5 25 68 29.5 64.5 34 L 43.5 64.5 C 41 68 36.5 69 32.5 66.5 L 26.5 62 C 22.5 59.5 22 55 24.5 51.5 L 45.5 21 C 48.5 17 55 16.5 60 21 L 62 25 Z"
        fill={stripeColor}
      />

      {/* Franja Inferior Dinámica (Paralela a la superior formando la 'S' deportiva) */}
      <path
        d="M 76 37.5 C 80 41 79.5 45.5 77 49 L 56 79.5 C 53 84 46.5 84.5 41.5 81 L 39.5 79.5 C 35.5 76.5 35 72 37.5 68.5 L 58.5 38 C 61 34.5 65.5 33.5 69.5 36 L 76 37.5 Z"
        fill={stripeColor}
      />
    </svg>
  );

  if (withAppIcon) {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 rounded-2xl shadow-lg transition-transform ${className}`}
        style={{
          width: size,
          height: size,
          backgroundColor: bgColor,
          padding: size * 0.18,
        }}
      >
        {innerSvg}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {innerSvg}
    </div>
  );
};

const loadedLogoUrls = new Set<string>();
const NAVY_LOGO_SRC = '/branding/setmio-horizontal-navy.png';
const WHITE_LOGO_SRC = '/branding/setmio-horizontal-white.png';

const isImageReady = (src: string, el: HTMLImageElement | null): boolean => {
  if (loadedLogoUrls.has(src)) return true;
  if (el && el.complete && el.naturalWidth > 0) {
    loadedLogoUrls.add(src);
    return true;
  }
  return false;
};

/**
 * Wordmark Oficial SETMIO PÁDEL (usa siempre los archivos reales PNG en claro/oscuro)
 */
export const SetmioWordmark: React.FC<{
  className?: string;
  theme?: 'dark' | 'light' | 'auto';
  showSubtitle?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}> = ({
  className = '',
  theme = 'auto',
  showSubtitle = true,
  size = 'md',
}) => {
  const textColor =
    theme === 'dark'
      ? 'text-white'
      : theme === 'light'
      ? 'text-[#0B1A2D]'
      : 'text-slate-900 dark:text-white';

  const subtitleColor =
    theme === 'dark'
      ? 'text-slate-300'
      : theme === 'light'
      ? 'text-[#64748B]'
      : 'text-slate-500 dark:text-slate-300';

  const navyImgRef = React.useRef<HTMLImageElement | null>(null);
  const whiteImgRef = React.useRef<HTMLImageElement | null>(null);

  const [navyLoaded, setNavyLoaded] = React.useState(() => loadedLogoUrls.has(NAVY_LOGO_SRC));
  const [whiteLoaded, setWhiteLoaded] = React.useState(() => loadedLogoUrls.has(WHITE_LOGO_SRC));
  const [navyFailed, setNavyFailed] = React.useState(false);
  const [whiteFailed, setWhiteFailed] = React.useState(false);

  React.useLayoutEffect(() => {
    if ((theme === 'light' || theme === 'auto') && !navyLoaded) {
      if (isImageReady(NAVY_LOGO_SRC, navyImgRef.current)) {
        setNavyLoaded(true);
      }
    }
    if ((theme === 'dark' || theme === 'auto') && !whiteLoaded) {
      if (isImageReady(WHITE_LOGO_SRC, whiteImgRef.current)) {
        setWhiteLoaded(true);
      }
    }
  }, [theme, navyLoaded, whiteLoaded]);

  const heightClass = { xs: 'h-5', sm: 'h-6', md: 'h-7 sm:h-8', lg: 'h-10', xl: 'h-12' }[size];
  const symbolSize = { xs: 20, sm: 24, md: 28, lg: 36, xl: 44 }[size];
  const imageClass = `block h-full w-auto max-w-full object-contain ${className}`;

  const errorFallback = (
    <span className={`inline-flex items-center gap-1.5 max-w-full ${heightClass} select-none ${className}`}>
      <SetmioSymbol size={symbolSize} theme={theme} />
      <span className="inline-flex flex-col leading-none">
        <span className={`font-black tracking-tight text-sm sm:text-base ${textColor}`}>SETMIO</span>
        {showSubtitle && (
          <span className={`text-[8px] font-bold uppercase tracking-[0.2em] ${subtitleColor}`}>PÁDEL</span>
        )}
      </span>
    </span>
  );

  if (theme === 'dark') {
    if (whiteFailed) {
      return (
        <span className="inline-flex items-center max-w-full" aria-label="Setmio Pádel">
          {errorFallback}
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center max-w-full ${heightClass} select-none`} aria-label="Setmio Pádel">
        <img
          ref={whiteImgRef}
          src={WHITE_LOGO_SRC}
          alt="Setmio Pádel"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          onLoad={() => {
            loadedLogoUrls.add(WHITE_LOGO_SRC);
            setWhiteLoaded(true);
          }}
          onError={() => setWhiteFailed(true)}
          className={`${imageClass} ${whiteLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </span>
    );
  }

  if (theme === 'light') {
    if (navyFailed) {
      return (
        <span className="inline-flex items-center max-w-full" aria-label="Setmio Pádel">
          {errorFallback}
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center max-w-full ${heightClass} select-none`} aria-label="Setmio Pádel">
        <img
          ref={navyImgRef}
          src={NAVY_LOGO_SRC}
          alt="Setmio Pádel"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          onLoad={() => {
            loadedLogoUrls.add(NAVY_LOGO_SRC);
            setNavyLoaded(true);
          }}
          onError={() => setNavyFailed(true)}
          className={`${imageClass} ${navyLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </span>
    );
  }

  if (navyFailed && whiteFailed) {
    return (
      <span className="inline-flex items-center max-w-full" aria-label="Setmio Pádel">
        {errorFallback}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center max-w-full ${heightClass} select-none`} aria-label="Setmio Pádel">
      <img
        ref={navyImgRef}
        src={NAVY_LOGO_SRC}
        alt="Setmio Pádel"
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        onLoad={() => {
          loadedLogoUrls.add(NAVY_LOGO_SRC);
          setNavyLoaded(true);
        }}
        onError={() => setNavyFailed(true)}
        className={`${imageClass} dark:hidden ${navyLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
      <img
        ref={whiteImgRef}
        src={WHITE_LOGO_SRC}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        onLoad={() => {
          loadedLogoUrls.add(WHITE_LOGO_SRC);
          setWhiteLoaded(true);
        }}
        onError={() => setWhiteFailed(true)}
        className={`${imageClass} hidden dark:block ${whiteLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </span>
  );
};

/**
 * Componente Principal SetmioLogo
 * Soporta todas las variantes de diseño y adaptación dinámica a marca blanca de clubes
 */
export const SetmioLogo: React.FC<SetmioLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  theme = 'auto',
  showSubtitle = true,
  withAppIcon = false,
  className = '',
  whiteLabelTenant = null,
  customHeight,
}) => {
  // LÓGICA DE MARCA BLANCA POR CLUB:
  // Si se pasa un tenant con branding propio configurado y logo o iniciales, se renderiza su marca blanca
  if (whiteLabelTenant && whiteLabelTenant.type === 'PADEL_CLUB' && whiteLabelTenant.branding) {
    const { logoUrl, primaryColor } = whiteLabelTenant.branding;
    const name = whiteLabelTenant.name;
    const shortName = whiteLabelTenant.shortName;
    return (
      <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={name || shortName}
            className="h-8 w-8 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
          />
        ) : (
          <div
            className="w-9 h-9 rounded-xl text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: primaryColor || '#0B1A2D' }}
          >
            {(shortName || name || 'CLUB').slice(0, 3).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <div className="font-black text-sm sm:text-base text-slate-900 dark:text-white truncate">
            {name || shortName}
          </div>
          {showSubtitle && (
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">
              Club Oficial
            </div>
          )}
        </div>
      </div>
    );
  }

  // Dimensiones del isotipo según 'size'
  const iconPixelSize =
    customHeight ??
    {
      xs: 22,
      sm: 28,
      md: 36,
      lg: 48,
      xl: 64,
      custom: 36,
    }[size];

  // Variante: SOLO SÍMBOLO / ISOTIPO
  if (variant === 'symbol') {
    return (
      <SetmioSymbol
        size={iconPixelSize}
        theme={theme}
        withAppIcon={withAppIcon}
        className={className}
      />
    );
  }

  // Variante: SOLO WORDMARK TIPOGRÁFICO
  if (variant === 'wordmark') {
    return (
      <SetmioWordmark
        size={size === 'custom' ? 'md' : size}
        theme={theme}
        showSubtitle={showSubtitle}
        className={className}
      />
    );
  }

  // Variante: VERTICAL (Isotipo centrado arriba, texto abajo)
  if (variant === 'vertical') {
    return (
      <div className={`inline-flex flex-col items-center justify-center text-center gap-2.5 ${className}`}>
        <SetmioSymbol
          size={iconPixelSize * 1.3}
          theme={theme}
          withAppIcon={withAppIcon}
        />
        <SetmioWordmark
          size={size === 'custom' ? 'md' : size}
          theme={theme}
          showSubtitle={showSubtitle}
        />
      </div>
    );
  }

  // Variante por defecto: HORIZONTAL (Isotipo a la izquierda, texto a la derecha)
  return (
    <SetmioWordmark
      size={size === 'custom' ? 'md' : size}
      theme={theme}
      showSubtitle={showSubtitle}
      className={className}
    />
  );
};
