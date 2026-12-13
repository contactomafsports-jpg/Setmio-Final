import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Building2, Check, ChevronDown, Layers } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAdminNavConfig } from '../../lib/adminNavigation';

export interface AdminSectionHeaderProps {
  title: string;
  titleBadge?: React.ReactNode;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  onVenueSelect?: (venueId: string) => void;
  onBack?: () => void;
  variant?: 'primary' | 'secondary' | 'greeting';
  compact?: boolean;
}

export const AdminSectionHeader: React.FC<AdminSectionHeaderProps> = ({
  title,
  titleBadge,
  leftSlot,
  rightSlot,
  onVenueSelect,
  onBack,
  variant,
}) => {
  const {
    currentTenant,
    currentUser,
    isMultiVenue,
    venues,
    selectedVenueId,
    selectedVenue,
    setSelectedVenueId,
    isConsolidatedView,
    isClubOpen,
    toggleClubOpenState,
    adminTab,
    setAdminTab,
    setIsAdminPanelOpen,
  } = useApp();

  const [isVenueSelectorOpen, setIsVenueSelectorOpen] = useState(false);
  const venueSelectorRef = useRef<HTMLDivElement>(null);
  const activeVenuesCount = venues.filter((v) => v.id !== 'all').length;

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, venues);
  const isGreeting = variant === 'greeting';
  const isPrimary =
    variant === 'primary' || isGreeting
      ? true
      : variant === 'secondary'
        ? false
        : navConfig.primaryItems.some((item) => item.id === adminTab) ||
          adminTab === 'bookings';

  const handleDefaultBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsAdminPanelOpen(true);
    }
    setAdminTab('dashboard');
  };

  useEffect(() => {
    if (!isVenueSelectorOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        venueSelectorRef.current &&
        !venueSelectorRef.current.contains(event.target as Node)
      ) {
        setIsVenueSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isVenueSelectorOpen]);

  const handleSelectVenue = (venueId: string) => {
    setSelectedVenueId(venueId);
    onVenueSelect?.(venueId);
    setIsVenueSelectorOpen(false);
  };

  const effectiveLeftSlot =
    leftSlot ||
    (!isPrimary ? (
      <button
        type="button"
        onClick={handleDefaultBack}
        className="w-11 h-11 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer active:scale-95 shrink-0"
        title="Volver"
        aria-label="Volver"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
    ) : null);

  return (
    <section className="space-y-3" data-purpose="header-section">
      {/* Cabecera superior unificada: Atrás 40px (en secundarias) + Título + Acción derecha */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {effectiveLeftSlot && <div className="shrink-0">{effectiveLeftSlot}</div>}
          <div className="min-w-0 flex-1">
            <span className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400 tracking-wide block mb-0.5 truncate">
              {currentTenant?.name || 'Centro de Pádel San Mateo'}
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <h1
                className={
                  isGreeting
                    ? 'text-[26px] leading-[32px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate'
                    : isPrimary
                      ? 'text-[28px] leading-[34px] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight truncate'
                      : 'text-[24px] leading-[30px] font-bold text-[#0B1A2D] dark:text-white tracking-tight truncate whitespace-nowrap'
                }
              >
                {title}
              </h1>
              {titleBadge && <div className="shrink-0">{titleBadge}</div>}
            </div>
          </div>
        </div>

        {rightSlot && (
          <div className="shrink-0 flex items-center gap-2 ml-auto">{rightSlot}</div>
        )}
      </div>

      {/* Selector de Sede Compacto y Uniforme */}
      <div className="relative" ref={venueSelectorRef}>
        <div className="flex items-center justify-between gap-2.5 sm:gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          {/* Selector de Sede */}
          <button
            type="button"
            onClick={() => setIsVenueSelectorOpen((prev) => !prev)}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none min-w-0 flex-1 text-left"
            title="Cambiar sede activa o ver red consolidada"
            aria-expanded={isVenueSelectorOpen}
          >
            <div className="w-9 h-9 rounded-xl bg-[#F5F7F8] dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 shrink-0">
              <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[14px] sm:text-[15px] font-bold text-[#0B1A2D] dark:text-white truncate whitespace-nowrap tabular-nums">
                  {isConsolidatedView
                    ? `Todas las sedes · ${activeVenuesCount}`
                    : selectedVenue?.shortName || selectedVenue?.name || 'Sede'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 group-hover:text-[#0B1A2D] dark:text-slate-400 dark:group-hover:text-white transition-transform duration-200 motion-reduce:transition-none shrink-0 ${
                    isVenueSelectorOpen ? 'rotate-180 text-[#0B1A2D] dark:text-white' : ''
                  }`}
                />
              </div>
              {!isConsolidatedView && (
                <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 block truncate whitespace-nowrap">
                  {selectedVenue?.address || 'Sede operativa'}
                </span>
              )}
            </div>
          </button>

          {/* Estado de apertura cuando hay sede única seleccionada */}
          {!isConsolidatedView && (
            <button
              type="button"
              onClick={toggleClubOpenState}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border transition-all duration-200 motion-reduce:transition-none cursor-pointer shrink-0 select-none whitespace-nowrap tabular-nums ${
                isClubOpen
                  ? 'bg-[#B7F229]/22 border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229]'
                  : 'bg-rose-600/12 border-rose-500/35 text-rose-700 dark:text-rose-300'
              }`}
              title="Haz clic para conmutar estado de apertura de la sede"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isClubOpen ? 'bg-[#B7F229]' : 'bg-rose-500'
                }`}
              />
              <span className="text-[12px] font-bold whitespace-nowrap">
                {isClubOpen ? 'Abierto · 23:30' : 'Cerrado'}
              </span>
            </button>
          )}
        </div>

        {/* Menú Desplegable de Sedes */}
        {isVenueSelectorOpen && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-50 p-1.5 bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200 dark:border-[#1A314D] shadow-xl space-y-1 animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2.5 py-1">
              Red Deportiva · Seleccionar Sede
            </div>

            {activeVenuesCount > 1 && (
              <button
                type="button"
                onClick={() => handleSelectVenue('all')}
                className={`w-full flex items-center justify-between p-2.5 rounded-[14px] text-xs font-bold transition text-left cursor-pointer ${
                  isConsolidatedView
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229]/20 dark:text-white'
                    : 'hover:bg-slate-50 dark:hover:bg-[#132A45] text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Todas las Sedes (Consolidado)</span>
                </span>
                {isConsolidatedView && (
                  <Check className="w-4 h-4 text-[#B7F229] shrink-0" />
                )}
              </button>
            )}

            {venues
              .filter((v) => v.id !== 'all')
              .map((venue) => {
                const isSelected = !isConsolidatedView && selectedVenueId === venue.id;
                return (
                  <button
                    key={venue.id}
                    type="button"
                    onClick={() => handleSelectVenue(venue.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-[14px] text-xs font-bold transition text-left cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229]/20 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-[#132A45] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{venue.name}</span>
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#B7F229] shrink-0" />
                    )}
                  </button>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
};
