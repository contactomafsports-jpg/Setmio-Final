import React from 'react';

const encodeSvg = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export const SETMIO_COURT_INDOOR_SVG = encodeSvg(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" fill="none">
    <rect width="800" height="450" fill="#0B1A2D"/>
    <rect x="64" y="54" width="672" height="342" rx="16" fill="#0E2239" stroke="#1E3A5F" stroke-width="2"/>
    <rect x="130" y="95" width="540" height="260" rx="8" fill="#132D4E" stroke="#B7F229" stroke-opacity="0.55" stroke-width="2.5"/>
    <line x1="400" y1="95" x2="400" y2="355" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2.5" stroke-dasharray="6 6"/>
    <line x1="225" y1="95" x2="225" y2="355" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
    <line x1="575" y1="95" x2="575" y2="355" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
    <line x1="225" y1="225" x2="575" y2="225" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
    <text x="400" y="422" fill="#94A3B8" font-family="system-ui,sans-serif" font-size="14" font-weight="600" text-anchor="middle" letter-spacing="2">PISTA INDOOR · SETMIO</text>
  </svg>`
);

export const SETMIO_COURT_OUTDOOR_SVG = encodeSvg(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" fill="none">
    <rect width="800" height="450" fill="#091526"/>
    <rect x="64" y="54" width="672" height="342" rx="16" fill="#0E2239" stroke="#1E3A5F" stroke-width="2"/>
    <rect x="130" y="95" width="540" height="260" rx="8" fill="#0F2A47" stroke="#94A3B8" stroke-opacity="0.45" stroke-width="2"/>
    <line x1="400" y1="95" x2="400" y2="355" stroke="#B7F229" stroke-opacity="0.8" stroke-width="2.5"/>
    <line x1="225" y1="95" x2="225" y2="355" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.5"/>
    <line x1="575" y1="95" x2="575" y2="355" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.5"/>
    <line x1="225" y1="225" x2="575" y2="225" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.5"/>
    <text x="400" y="422" fill="#94A3B8" font-family="system-ui,sans-serif" font-size="14" font-weight="600" text-anchor="middle" letter-spacing="2">PISTA OUTDOOR · SETMIO</text>
  </svg>`
);

export const SETMIO_COURT_PANORAMIC_SVG = encodeSvg(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" fill="none">
    <rect width="800" height="450" fill="#071220"/>
    <rect x="64" y="54" width="672" height="342" rx="16" fill="#0B1A2D" stroke="#B7F229" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="130" y="95" width="540" height="260" rx="8" fill="#132D4E" stroke="#B7F229" stroke-width="2.5"/>
    <line x1="400" y1="95" x2="400" y2="355" stroke="#B7F229" stroke-width="3"/>
    <line x1="225" y1="95" x2="225" y2="355" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.5"/>
    <line x1="575" y1="95" x2="575" y2="355" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.5"/>
    <line x1="225" y1="225" x2="575" y2="225" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.5"/>
    <text x="400" y="422" fill="#B7F229" font-family="system-ui,sans-serif" font-size="14" font-weight="700" text-anchor="middle" letter-spacing="2">PISTA PANORÁMICA · SETMIO</text>
  </svg>`
);

export function getSetmioCourtPlaceholder(courtType?: string, isPanoramic?: boolean): string {
  if (isPanoramic) return SETMIO_COURT_PANORAMIC_SVG;
  if (courtType === 'outdoor') return SETMIO_COURT_OUTDOOR_SVG;
  return SETMIO_COURT_INDOOR_SVG;
}

const makeTpvSvg = (label: string, iconPath: string) =>
  encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220" fill="none">
      <rect width="320" height="220" fill="#0B1A2D"/>
      <rect x="16" y="16" width="288" height="188" rx="16" fill="#102540" stroke="#1E3A5F" stroke-width="1.5"/>
      <circle cx="160" cy="92" r="32" fill="#0B1A2D" stroke="#B7F229" stroke-opacity="0.7" stroke-width="2"/>
      ${iconPath}
      <text x="160" y="156" fill="#F8FAFC" font-family="system-ui,sans-serif" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="1.2">${label}</text>
      <text x="160" y="175" fill="#64748B" font-family="system-ui,sans-serif" font-size="10" font-weight="600" text-anchor="middle" letter-spacing="1.5">SETMIO</text>
    </svg>`
  );

export const SETMIO_TPV_PLACEHOLDERS: Record<string, string> = {
  Bebidas: makeTpvSvg(
    'BEBIDA',
    '<path d="M152 74h16v6h-16zM149 80h22l3 26a4 4 0 0 1-4 4h-20a4 4 0 0 1-4-4l3-26z" stroke="#B7F229" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
  ),
  Café: makeTpvSvg(
    'CAFETERÍA',
    '<path d="M146 84h22v14a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7V84zm22 3h5a4 4 0 0 1 0 8h-5M143 111h28" stroke="#B7F229" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
  ),
  Bocadillos: makeTpvSvg(
    'COCINA / SNACK',
    '<path d="M142 90c4-9 32-9 36 0v5h-36v-5zm0 9h36v4c0 3-3 5-6 5h-24c-3 0-6-2-6-5v-4z" stroke="#B7F229" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
  ),
  Snacks: makeTpvSvg(
    'SNACK',
    '<rect x="143" y="82" width="34" height="20" rx="5" stroke="#B7F229" stroke-width="2.2"/><path d="M154 82v20m12-20v20" stroke="#B7F229" stroke-width="1.6"/>'
  ),
  'Grip/Pelotas': makeTpvSvg(
    'PÁDEL PRO',
    '<circle cx="160" cy="92" r="15" stroke="#B7F229" stroke-width="2.2"/><path d="M149 82c6 4 14 16 22 20" stroke="#B7F229" stroke-width="1.8" stroke-linecap="round"/>'
  ),
  'Reserva Pista': makeTpvSvg(
    'RESERVA PISTA',
    '<rect x="140" y="78" width="40" height="28" rx="4" stroke="#B7F229" stroke-width="2.2"/><line x1="160" y1="78" x2="160" y2="106" stroke="#B7F229" stroke-width="2"/>'
  ),
  Default: makeTpvSvg(
    'ARTÍCULO TPV',
    '<path d="M148 92h24M160 80v24" stroke="#B7F229" stroke-width="2.4" stroke-linecap="round"/>'
  ),
};

export function getSetmioProductPlaceholder(category?: string): string {
  if (!category) return SETMIO_TPV_PLACEHOLDERS.Default;
  return SETMIO_TPV_PLACEHOLDERS[category] || SETMIO_TPV_PLACEHOLDERS.Default;
}

interface SetmioMediaSlotProps {
  src?: string;
  alt: string;
  fallbackType?: 'court' | 'product';
  courtType?: string;
  isPanoramic?: boolean;
  category?: string;
  className?: string;
}

export const SetmioMediaSlot: React.FC<SetmioMediaSlotProps> = ({
  src,
  alt,
  fallbackType = 'product',
  courtType,
  isPanoramic,
  category,
  className = 'w-full h-full object-cover',
}) => {
  const fallback =
    fallbackType === 'court'
      ? getSetmioCourtPlaceholder(courtType, isPanoramic)
      : getSetmioProductPlaceholder(category);

  const [imgSrc, setImgSrc] = React.useState(src || fallback);

  React.useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      className={className}
    />
  );
};
