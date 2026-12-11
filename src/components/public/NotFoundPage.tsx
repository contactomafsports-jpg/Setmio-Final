import React, { useEffect } from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CorporateContainer,
  CorporateEyebrow,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';

export const NotFoundPage: React.FC<{ onGoHome?: () => void }> = ({ onGoHome }) => {
  const { setPublicPage } = useApp();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = 'Página no encontrada — Setmio';
    }
  }, []);

  const handleBackHome = () => {
    if (onGoHome) {
      onGoHome();
      return;
    }
    navigateCorporateRoute('/', 'home', setPublicPage);
  };

  return (
    <section className="min-h-[calc(100vh-12rem)] bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white flex items-center py-16 sm:py-24 transition-colors duration-200">
      <CorporateContainer narrow>
        <div className="rounded-3xl bg-[#F7F9FC] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-8 sm:p-12 space-y-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CorporateEyebrow accent="lime">Error 404 · Ruta no disponible</CorporateEyebrow>
            <span className="inline-flex w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] items-center justify-center mx-auto sm:mx-0 shrink-0">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>

          <div className="space-y-3">
            <div className="text-6xl sm:text-7xl font-extrabold font-mono tracking-tight text-[#0B1A2D] dark:text-[#B7F229] leading-none">
              404
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
              Página no encontrada
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed max-w-xl">
              La dirección que has introducido no corresponde a ninguna página activa de Setmio o ha cambiado de ubicación. Puedes regresar a la página principal o consultar nuestros módulos y soluciones.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleBackHome}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#B7F229] hover:bg-[#c5f64e] text-[#0B1A2D] font-bold text-sm px-6 py-3 transition-colors duration-150 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Volver a Inicio</span>
            </button>

            <button
              type="button"
              onClick={() => navigateCorporateRoute('/contacto', 'contact', setPublicPage)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border-2 border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-3 transition-colors duration-150 cursor-pointer"
            >
              <span>Ir a Contacto</span>
            </button>
          </div>
        </div>
      </CorporateContainer>
    </section>
  );
};

export default NotFoundPage;
