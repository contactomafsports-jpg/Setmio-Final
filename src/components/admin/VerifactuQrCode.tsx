import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface VerifactuQrCodeProps {
  value: string;
  size?: number;
  quietZoneModules?: number;
  className?: string;
}

export const VerifactuQrCode: React.FC<VerifactuQrCodeProps> = ({
  value,
  size = 184,
  quietZoneModules = 4,
  className = '',
}) => {
  const { viewBoxSize, pathData } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const total = count + quietZoneModules * 2;
    const parts: string[] = [];

    for (let row = 0; row < count; row++) {
      let col = 0;
      while (col < count) {
        if (qr.modules.get(row, col)) {
          let run = 1;
          while (col + run < count && qr.modules.get(row, col + run)) {
            run++;
          }
          parts.push(`M${col + quietZoneModules},${row + quietZoneModules}h${run}v1h-${run}z`);
          col += run;
        } else {
          col++;
        }
      }
    }

    return {
      viewBoxSize: total,
      pathData: parts.join(''),
    };
  }, [value, quietZoneModules]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Código QR Veri*factu: ${value}`}
      className={`block bg-white select-none ${className}`}
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      <path d={pathData} fill="#000000" />
    </svg>
  );
};
