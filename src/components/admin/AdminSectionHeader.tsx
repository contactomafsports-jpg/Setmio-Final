import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Building2, Check, ChevronDown, Layers } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAdminNavConfig } from '../../lib/adminNavigation';
import {
  adminT,
  formatAdminNumber,
  formatAdminTime,
  translateAdminPageTitle,
} from '../../lib/adminI18n';
import { buildClubAdminPath, localizeVenueName } from '../../lib/bookingStatus';
import {
  AdminCollapsibleTitle,
  computeIsHeaderTitleCollapsed,
  getReactNodeSignature,
  useAdminShell,
  useHeaderCollapseObserver,
} from './AdminUI';

export interface AdminSectionHeaderProps {
  title: string;
  compactTitle?: string;
  eyebrow?: string;
  titleBadge?: React.ReactNode;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  rightDatum?: React.ReactNode;
  onVenueSelect?: (venueId: string) => void;
  onBack?: () => void;
  variant?: 'principal' | 'primary' | 'secondary' | 'greeting';
  allowAllVenues?: boolean;
  showVenueChip?: boolean;
  wrapActionsBelowOnMobile?: boolean;
  compact?: boolean;
}

export const AdminSectionHeader: React.FC<AdminSectionHeaderProps> = ({
  title,
  compactTitle,
  eyebrow,
  titleBadge,
  leftSlot,
  rightSlot,
  rightDatum,
  onVenueSelect,
  onBack,
  variant,
  allowAllVenues = true,
  showVenueChip = true,
  wrapActionsBelowOnMobile = false,
}) => {
  const {
    currentTenant,
    currentUser,
    isMultiVenue,
    courts,
    getAccessibleVenues,
    selectedVenue,
    setSelectedVenueId,
    operationalVenueId,
    setOperationalVenueId,
    isConsolidatedView,
    isClubOpen,
    toggleClubOpenState,
    adminTab,
    setAdminTab,
    adminLanguage,
  } = useApp();

  const [isVenueSelectorOpen, setIsVenueSelectorOpen] = useState(false);
  const venueSelectorRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const secondarySentinelRef = useRef<HTMLDivElement>(null);
  const [measuredSelectorTopMargin, setMeasuredSelectorTopMargin] = useState<number | null>(null);

  const accessibleVenues = getAccessibleVenues();
  const concreteVenues = accessibleVenues.filter((v) => v.id !== 'all');
  const activeVenuesCount = concreteVenues.length;

  const navConfig = getAdminNavConfig(currentTenant, currentUser, isMultiVenue, accessibleVenues, adminLanguage);
  const isClubAdmin = currentTenant?.type === 'PADEL_CLUB';
  const displayTitle = isClubAdmin ? translateAdminPageTitle(adminLanguage, title) : title;
  const displayCompactTitle = isClubAdmin
    ? translateAdminPageTitle(adminLanguage, compactTitle || title)
    : compactTitle || title;
  const displayEyebrow =
    eyebrow && isClubAdmin ? translateAdminPageTitle(adminLanguage, eyebrow) : eyebrow;
  const effectiveAllowAllVenues = allowAllVenues && !navConfig.isReception;
  const hasMultipleVenues =
    navConfig.isClub && isMultiVenue && concreteVenues.length > 1;
  const canManageVenues =
    currentUser.role === 'SUPERADMIN' ||
    currentUser.role === 'TENANT_OWNER' ||
    currentUser.role === 'TENANT_ADMIN';

  const { setHeaderSync, clearHeaderSync } = useAdminShell();
  const secondaryOwnerRef = useRef<symbol | null>(null);
  if (!secondaryOwnerRef.current) secondaryOwnerRef.current = Symbol('AdminSectionHeaderSecondary');
  const secondaryOwner = secondaryOwnerRef.current;

  const isPrincipal = variant !== 'secondary';

  const defaultSecondaryBack = () => {
    setAdminTab('dashboard');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath('/gestion', currentTenant.slug));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resolvedBack = onBack || (!isPrincipal ? defaultSecondaryBack : undefined);
  const resolvedBackRef = useRef(resolvedBack);
  resolvedBackRef.current = resolvedBack;
  const hasResolvedBack = Boolean(resolvedBack);
  const stableSecondaryBack = useCallback(() => {
    resolvedBackRef.current?.();
  }, []);
  const rightDatumRef = useRef(rightDatum);
  rightDatumRef.current = rightDatum;
  const rightDatumSig = getReactNodeSignature(rightDatum);

  // Sincroniza vistas secundarias (Todas, TPV Pagos/Productos, Detalle producto tienda) con cabecera fija al salir el título
  useLayoutEffect(() => {
    if (isPrincipal) {
      clearHeaderSync(secondaryOwner);
      return;
    }
    setHeaderSync(
      {
        pageArchetypeOverride: variant === 'secondary' ? 'secundaria' : null,
        stickyTitle: displayCompactTitle,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(secondarySentinelRef.current),
        backAction: hasResolvedBack ? stableSecondaryBack : null,
        heroOverlayHeader: false,
        hasEmbeddedDetail: false,
        bannerOverlayHeader: false,
        statusBadge: rightDatumRef.current ?? null,
      },
      secondaryOwner
    );
  }, [
    isPrincipal,
    variant,
    displayTitle,
    displayCompactTitle,
    hasResolvedBack,
    rightDatumSig,
    setHeaderSync,
    clearHeaderSync,
    stableSecondaryBack,
    secondaryOwner,
  ]);

  useLayoutEffect(() => {
    return () => {
      clearHeaderSync(secondaryOwner);
    };
  }, [clearHeaderSync, secondaryOwner]);

  const handleSecondaryCollapse = useCallback(
    (collapsed: boolean) => {
      setHeaderSync({ isTitleCollapsed: collapsed }, secondaryOwner);
    },
    [setHeaderSync, secondaryOwner]
  );

  useHeaderCollapseObserver(
    secondarySentinelRef,
    !isPrincipal,
    handleSecondaryCollapse,
    `${displayTitle}|${displayCompactTitle}|${variant || ''}`
  );

  useEffect(() => {
    if (!isVenueSelectorOpen) return;
    const handlePointerDownOutside = (event: PointerEvent) => {
      if (
        venueSelectorRef.current &&
        !venueSelectorRef.current.contains(event.target as Node)
      ) {
        setIsVenueSelectorOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsVenueSelectorOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDownOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVenueSelectorOpen]);

  const handleSelectVenue = (venueId: string) => {
    if (!effectiveAllowAllVenues) {
      if (venueId !== 'all') {
        setOperationalVenueId(venueId);
        setSelectedVenueId(venueId);
      }
    } else {
      setSelectedVenueId(venueId);
    }
    onVenueSelect?.(venueId);
    setIsVenueSelectorOpen(false);
  };

  const effectiveLeftSlot = leftSlot || null;

  const effectiveVenueObj = !effectiveAllowAllVenues
    ? concreteVenues.find((v) => v.id === selectedVenue?.id || v.id === operationalVenueId) ||
      concreteVenues[0] ||
      selectedVenue
    : selectedVenue;
  const effectiveConsolidated = effectiveAllowAllVenues && isConsolidatedView;
  const isDashboard = isPrincipal && adminTab === 'dashboard';

  const venueDropdownNode = isVenueSelectorOpen && hasMultipleVenues && (
    <div
      role="listbox"
      aria-label={adminT(adminLanguage, 'venue.selectorTitle')}
      className="absolute top-full left-0 mt-1.5 w-72 max-w-[calc(100vw-2rem)] sm:w-80 z-50 p-1.5 bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl space-y-1 animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none"
    >
      <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-2.5 py-1">
        {effectiveAllowAllVenues ? adminT(adminLanguage, 'venue.selectorTitle') : adminT(adminLanguage, 'venue.operatingVenue')}
      </div>

      {effectiveAllowAllVenues && activeVenuesCount > 1 && (
        <button
          type="button"
          onClick={() => handleSelectVenue('all')}
          className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs font-bold transition text-left cursor-pointer ${
            effectiveConsolidated
              ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
              : 'hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <Layers
              className={`w-3.5 h-3.5 shrink-0 ${
                effectiveConsolidated ? 'text-[#B7F229] dark:text-[#0B1A2D]' : 'text-[#0B1A2D] dark:text-[#B7F229]'
              }`}
            />
            <span>{adminT(adminLanguage, 'venue.allVenues')} ({activeVenuesCount})</span>
          </span>
          {effectiveConsolidated && <Check className="w-4 h-4 shrink-0" />}
        </button>
      )}

      {concreteVenues.map((venue) => {
        const isSelected = !effectiveConsolidated && effectiveVenueObj?.id === venue.id;
        return (
          <button
            key={venue.id}
            type="button"
            onClick={() => handleSelectVenue(venue.id)}
            className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs font-bold transition text-left cursor-pointer ${
              isSelected
                ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                : 'hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <Building2 className="w-3.5 h-3.5 opacity-70 shrink-0" />
              <span className="truncate">{localizeVenueName(venue.shortName || venue.name, adminLanguage)}</span>
            </span>
            {isSelected && <Check className="w-4 h-4 shrink-0" />}
          </button>
        );
      })}

      {canManageVenues && (
        <div className="pt-1 mt-1 border-t border-[#E5E7EB] dark:border-[#1A314D]">
          <button
            type="button"
            onClick={() => {
              setIsVenueSelectorOpen(false);
              setAdminTab('settings');
              if (typeof window !== 'undefined') {
                const isPRoute = window.location.pathname.startsWith('/p/');
                const prefix = isPRoute ? `/p/${currentTenant.slug}` : `/club/${currentTenant.slug}`;
                window.history.pushState({}, '', `${prefix}/gestion/ajustes/sedes`);
              }
            }}
            className="w-full px-2.5 py-2 rounded-2xl text-[11.5px] font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition text-left cursor-pointer"
          >
            {adminT(adminLanguage, 'venue.manageVenues')}
          </button>
        </div>
      )}
    </div>
  );

  const venueButtonNode =
    showVenueChip && hasMultipleVenues ? (
      <div className="relative z-20 inline-flex items-center gap-1.5 min-w-0" ref={venueSelectorRef}>
        <button
          type="button"
          onClick={() => setIsVenueSelectorOpen((prev) => !prev)}
          className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 text-[#0B1A2D] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer select-none tabular-nums max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229]"
          title={adminT(adminLanguage, 'venue.changeVenue')}
          aria-haspopup="listbox"
          aria-expanded={isVenueSelectorOpen}
        >
          {effectiveConsolidated ? (
            <Layers className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
          ) : (
            <Building2 className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-300 shrink-0" />
          )}
          <span className="truncate max-w-[165px] sm:max-w-[220px] whitespace-nowrap">
            {effectiveConsolidated
              ? adminT(adminLanguage, 'venue.allVenues')
              : localizeVenueName(effectiveVenueObj?.shortName || effectiveVenueObj?.name, adminLanguage)}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-200 motion-reduce:transition-none shrink-0 ${
              isVenueSelectorOpen ? 'rotate-180 text-[#0B1A2D] dark:text-white' : ''
            }`}
          />
        </button>

        {venueDropdownNode}
      </div>
    ) : null;

  const dashboardContextNode = isDashboard ? (
    !effectiveConsolidated ? (
      navConfig.isReception ? (
        <span
          className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border shrink-0 select-none whitespace-nowrap tabular-nums text-xs font-bold ${
            isClubOpen
              ? 'bg-[#B7F229]/22 border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229]'
              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
          }`}
        >
          <span>
            {isClubOpen
              ? adminT(adminLanguage, 'venue.openUntil', {
                  time: formatAdminTime(adminLanguage, '23:30'),
                })
              : adminT(adminLanguage, 'venue.closed')}
          </span>
        </span>
      ) : (
        <button
          type="button"
          onClick={toggleClubOpenState}
          className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition cursor-pointer shrink-0 select-none whitespace-nowrap tabular-nums text-xs font-bold ${
            isClubOpen
              ? 'bg-[#B7F229]/22 border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229]'
              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
          }`}
          title={adminT(adminLanguage, 'venue.toggleOpen')}
        >
          <span>
            {isClubOpen
              ? adminT(adminLanguage, 'venue.openUntil', {
                  time: formatAdminTime(adminLanguage, '23:30'),
                })
              : adminT(adminLanguage, 'venue.closed')}
          </span>
        </button>
      )
    ) : (
      <span className="text-xs font-bold tabular-nums text-[#64748B] dark:text-slate-300 whitespace-nowrap shrink-0">
        {adminT(adminLanguage, 'venue.venuesCount', {
          count: formatAdminNumber(adminLanguage, activeVenuesCount),
        })}{' '}
        ·{' '}
        {adminT(adminLanguage, 'venue.courtsCount', {
          count: formatAdminNumber(adminLanguage, courts.length),
        })}
      </span>
    )
  ) : null;

  const contextRightNode = dashboardContextNode || rightDatum;

  const compactHeaderGap = !eyebrow && !titleBadge && Boolean(rightSlot);
  const hasSelectorRow = Boolean(venueButtonNode || (isPrincipal ? contextRightNode : rightDatum));

  // Garantiza la misma distancia exacta (10px = mt-2.5 en Inicio) entre el título h1 y la fila del selector de sede
  useLayoutEffect(() => {
    if (isDashboard || !hasSelectorRow) {
      setMeasuredSelectorTopMargin(null);
      return;
    }
    const section = sectionRef.current;
    if (!section) return;

    const computeExactGap = () => {
      const titleRow = section.firstElementChild as HTMLElement | null;
      const h1El = section.querySelector('h1');
      if (!titleRow || !h1El) return;
      const rowRect = titleRow.getBoundingClientRect();
      const h1Rect = h1El.getBoundingClientRect();
      const slackBelowH1 = Math.max(0, rowRect.bottom - h1Rect.bottom);
      const neededMargin = Math.max(0, Math.round((10 - slackBelowH1) * 10) / 10);
      setMeasuredSelectorTopMargin((prev) => (prev === neededMargin ? prev : neededMargin));
    };

    computeExactGap();
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) computeExactGap();
      });
    }
    let resizeObs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(computeExactGap);
      resizeObs.observe(section);
      const titleRow = section.firstElementChild;
      if (titleRow) resizeObs.observe(titleRow);
      const h1El = section.querySelector('h1');
      if (h1El) resizeObs.observe(h1El);
    }
    window.addEventListener('resize', computeExactGap);
    return () => {
      cancelled = true;
      resizeObs?.disconnect();
      window.removeEventListener('resize', computeExactGap);
    };
  }, [
    isDashboard,
    hasSelectorRow,
    isPrincipal,
    title,
    compactTitle,
    eyebrow,
    Boolean(rightSlot),
    Boolean(titleBadge),
    wrapActionsBelowOnMobile,
    effectiveConsolidated,
    showVenueChip,
    hasMultipleVenues,
  ]);

  const selectorRowMarginClass = isDashboard
    ? 'mt-2.5'
    : measuredSelectorTopMargin === null
      ? compactHeaderGap
        ? 'mt-[1px] sm:mt-[2.5px]'
        : 'mt-2.5'
      : '';
  const selectorRowMarginStyle =
    !isDashboard && measuredSelectorTopMargin !== null
      ? { marginTop: `${measuredSelectorTopMargin}px` }
      : undefined;

  return (
    <section
      ref={sectionRef}
      className={`relative ${isVenueSelectorOpen ? 'z-30' : ''} ${isDashboard ? 'pt-0.5' : ''}`.trim()}
      data-purpose="header-section"
    >
      {isPrincipal ? (
        <>
          <AdminCollapsibleTitle
            title={displayTitle}
            compactTitle={displayCompactTitle}
            eyebrow={displayEyebrow}
            badge={titleBadge}
            rightSlot={
              rightSlot ? (
                wrapActionsBelowOnMobile ? (
                  <div className="hidden sm:flex items-center gap-2">{rightSlot}</div>
                ) : (
                  rightSlot
                )
              ) : undefined
            }
            variant="principal"
          />
          {(venueButtonNode || contextRightNode) && (
            <div
              className={`flex items-center ${
                venueButtonNode ? 'justify-between' : 'justify-start'
              } gap-2.5 min-w-0 ${selectorRowMarginClass}`}
              style={selectorRowMarginStyle}
            >
              {venueButtonNode && <div className="min-w-0">{venueButtonNode}</div>}
              {contextRightNode && <div className="shrink-0">{contextRightNode}</div>}
            </div>
          )}
          {rightSlot && wrapActionsBelowOnMobile && (
            <div className="flex sm:hidden items-center gap-2 flex-wrap mt-2.5">{rightSlot}</div>
          )}
        </>
      ) : (
        <>
          <div
            className={`flex ${compactHeaderGap ? 'items-center' : 'items-start'} justify-between gap-3 min-w-0`}
          >
            <div className={`flex ${compactHeaderGap ? 'items-center' : 'items-start'} gap-3 min-w-0 flex-1`}>
              {effectiveLeftSlot && <div className="shrink-0">{effectiveLeftSlot}</div>}
              <div className="min-w-0 flex-1 space-y-1.5">
                {displayEyebrow && (
                  <span className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400 block break-words">
                    {displayEyebrow}
                  </span>
                )}
                <div ref={secondarySentinelRef} className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <h1 className="text-[24px] sm:text-[28px] leading-[1.18] font-extrabold text-[#0B1A2D] dark:text-white tracking-tight break-words">
                    {displayTitle}
                  </h1>
                  {titleBadge && <div className="shrink-0">{titleBadge}</div>}
                </div>
              </div>
            </div>
            {rightSlot && (
              <div
                className={`shrink-0 items-center gap-2 ${
                  wrapActionsBelowOnMobile ? 'hidden sm:flex' : 'flex'
                }`}
              >
                {rightSlot}
              </div>
            )}
          </div>

          {(venueButtonNode || rightDatum) && (
            <div
              className={`flex items-center justify-between gap-2.5 min-w-0 ${selectorRowMarginClass}`}
              style={selectorRowMarginStyle}
            >
              <div className="min-w-0">{venueButtonNode}</div>
              {rightDatum && <div className="shrink-0">{rightDatum}</div>}
            </div>
          )}

          {rightSlot && wrapActionsBelowOnMobile && (
            <div className="flex sm:hidden items-center gap-2 flex-wrap mt-2.5">{rightSlot}</div>
          )}
        </>
      )}
    </section>
  );
};
