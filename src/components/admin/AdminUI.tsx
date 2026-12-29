import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, ChevronRight, MoreHorizontal, Search, SlidersHorizontal, Trophy, X, type LucideIcon } from 'lucide-react';
import { useApp, type AdminTab } from '../../context/AppContext';
import { adminT, formatAdminLevel } from '../../lib/adminI18n';

export function getReactNodeSignature(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getReactNodeSignature).join('|');
  if (React.isValidElement<{ children?: React.ReactNode; className?: string }>(node)) {
    const cls = typeof node.props?.className === 'string' ? node.props.className : '';
    const childSig = getReactNodeSignature(node.props?.children);
    const typeName =
      typeof node.type === 'string'
        ? node.type
        : (node.type as { displayName?: string; name?: string })?.displayName ||
          (node.type as { name?: string })?.name ||
          'comp';
    return `${typeName}:${cls}:${childSig}`;
  }
  return '';
}

export type AdminPageArchetype = 'principal' | 'secundaria' | 'detalle' | 'formulario';

const DEFAULT_PRIMARY_TABS: ReadonlySet<AdminTab> = new Set([
  'dashboard',
  'agenda',
  'matches',
  'pos_cafe',
]);

export function getAdminPageArchetype(
  adminTab: AdminTab,
  hasEmbeddedDetail = false,
  override?: AdminPageArchetype | null,
  _primaryTabIds?: AdminTab[]
): AdminPageArchetype {
  if (override) return override;
  if (
    adminTab === 'new_booking' ||
    adminTab === 'edit_booking' ||
    adminTab === 'new_match' ||
    adminTab === 'new_staff' ||
    adminTab === 'new_customer' ||
    adminTab === 'new_product' ||
    adminTab === 'new_cafe_product'
  ) {
    return 'formulario';
  }
  if (adminTab === 'booking_detail' || hasEmbeddedDetail) {
    return 'detalle';
  }
  if (adminTab === 'all_bookings') {
    return 'secundaria';
  }
  // Todos los módulos de navegación principal y de "Más" comparten la carcasa principal unificada.
  return 'principal';
}

/**
 * Resets window scroll cleanly to top (instant) whenever an embedded detail or full-screen subview opens.
 */
export function useScrollResetOnOpen(isOpen: boolean) {
  useLayoutEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [isOpen]);
}

/* ============================================================================
   DESIGN SYSTEM TOKENS (Official 6-color Setmio palette · Light & Dark)
   ============================================================================ */

export const ADMIN_CARD_CLASS =
  'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px]';

export const ADMIN_DIVIDER_LIST_CLASS =
  'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden';

export const ADMIN_INPUT_CLASS =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-[15px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[14px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition-colors';

export const ADMIN_FORM_SECTION_CLASS =
  'p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-4 shadow-2xs';

export const ADMIN_FORM_SECTION_TITLE_CLASS =
  'text-[15px] leading-snug font-bold text-[#0B1A2D] dark:text-white tracking-tight';

export interface AdminFormSectionProps {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  rightSlot?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const AdminFormSection: React.FC<AdminFormSectionProps> = ({
  id,
  title,
  description,
  rightSlot,
  className = '',
  children,
}) => (
  <section id={id} className={`${ADMIN_FORM_SECTION_CLASS} ${className}`}>
    {(title || description || rightSlot) && (
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          {title && (
            <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>{title}</h3>
          )}
          {description && (
            <p className="text-[12px] leading-relaxed font-medium text-[#64748B] dark:text-slate-400">
              {description}
            </p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    )}
    {children}
  </section>
);

export const ADMIN_FORM_LABEL_CLASS =
  'block text-[13px] leading-snug font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5';

export const ADMIN_FORM_HELPER_CLASS =
  'text-[12px] leading-relaxed font-medium text-[#64748B] dark:text-slate-400';

export const ADMIN_FORM_ERROR_CLASS =
  'text-[12px] font-medium text-rose-600 dark:text-rose-400 mt-1';

export const ADMIN_FORM_CHOICE_TITLE_CLASS = 'text-[13px] leading-snug font-bold';

export const ADMIN_FORM_CHOICE_SUB_CLASS = 'text-[11.5px] leading-snug';

export const ADMIN_SEARCH_INPUT_CLASS =
  'w-full min-h-[44px] pl-10 pr-9 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition-colors';

export const ADMIN_BTN_PRIMARY =
  'min-h-[48px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer';

export const ADMIN_BTN_SECONDARY =
  'min-h-[48px] px-5 py-2.5 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer';

export const ADMIN_BTN_ICON =
  'w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0';

export const ADMIN_CHIP_BASE =
  'min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 border transition cursor-pointer select-none tabular-nums';

export const ADMIN_CHIP_ACTIVE =
  'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]';

export const ADMIN_CHIP_INACTIVE =
  'bg-white dark:bg-[#0E2239] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D] hover:text-[#0B1A2D] dark:hover:text-white';

export const ADMIN_TABS_TRACK =
  'p-1 bg-[#E5E7EB]/60 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full flex items-center gap-1 select-none';

export const ADMIN_TAB_ACTIVE =
  'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs';

export const ADMIN_TAB_INACTIVE =
  'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white';

/* ============================================================================
   ADMIN SHELL CONTEXT (Scroll-collapsing header title & Detail back coordination)
   ============================================================================ */

interface AdminShellState {
  stickyTitle: string;
  isTitleCollapsed: boolean;
  pageArchetype: AdminPageArchetype;
  pageArchetypeOverride: AdminPageArchetype | null;
  hasEmbeddedDetail: boolean;
  heroOverlayHeader: boolean;
  bannerOverlayHeader: boolean;
  isBannerPastHeader: boolean;
  backAction: (() => void) | null;
  statusBadge: React.ReactNode | null;
  seamlessHeaderSurface: boolean;
  stickyBannerUrl: string | null;
  stickyBannerObjectPositionClass: string;
  stickyAvatarUrl: string | null;
  stickyAvatarInitials: string | null;
}

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'setmio_admin_sidebar_collapsed';

interface AdminShellContextValue extends AdminShellState {
  setHeaderSync: (patch: Partial<AdminShellState>, owner?: symbol) => void;
  clearHeaderSync: (owner: symbol) => void;
  setHasEmbeddedDetail: (active: boolean) => void;
  isSidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
}

const DEFAULT_SHELL_STATE: AdminShellState = {
  stickyTitle: '',
  isTitleCollapsed: false,
  pageArchetype: 'principal',
  pageArchetypeOverride: null,
  hasEmbeddedDetail: false,
  heroOverlayHeader: false,
  bannerOverlayHeader: false,
  isBannerPastHeader: false,
  backAction: null,
  statusBadge: null,
  seamlessHeaderSurface: false,
  stickyBannerUrl: null,
  stickyBannerObjectPositionClass: 'object-center',
  stickyAvatarUrl: null,
  stickyAvatarInitials: null,
};

const AdminShellContext = createContext<AdminShellContextValue>({
  ...DEFAULT_SHELL_STATE,
  setHeaderSync: () => {},
  clearHeaderSync: () => {},
  setHasEmbeddedDetail: () => {},
  isSidebarCollapsed: false,
  toggleSidebarCollapsed: () => {},
});

export function computeIsHeaderTitleCollapsed(targetEl: HTMLElement | null): boolean {
  if (typeof window === 'undefined' || !targetEl || !targetEl.isConnected) return false;
  const headerEl = document.querySelector<HTMLElement>('[data-admin-header="true"]');
  const headerRect = headerEl?.getBoundingClientRect();
  const headerBottom =
    headerRect && headerRect.height > 0 ? Math.max(40, headerRect.bottom) : 56;
  const headingEl = targetEl.matches('h1,h2,h3')
    ? targetEl
    : targetEl.querySelector<HTMLElement>('h1') || targetEl;
  const rect = headingEl.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  // Solo colapsar cuando el título grande ha salido por completo por encima de la barra fija
  return rect.bottom <= headerBottom - 1;
}

export function computeIsBannerPastHeader(bannerEl: HTMLElement | null): boolean {
  if (typeof window === 'undefined' || !bannerEl || !bannerEl.isConnected) return false;
  const headerEl = document.querySelector<HTMLElement>('[data-admin-header="true"]');
  const headerRect = headerEl?.getBoundingClientRect();
  const headerBottom =
    headerRect && headerRect.height > 0 ? Math.max(40, headerRect.bottom) : 56;
  const rect = bannerEl.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  return rect.bottom <= headerBottom - 1;
}

function useViewportBoundaryObserver(
  targetRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  evaluator: (el: HTMLElement | null) => boolean,
  onChange: (passed: boolean) => void,
  syncKey?: string | number | boolean
) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const evaluatorRef = useRef(evaluator);
  evaluatorRef.current = evaluator;

  useLayoutEffect(() => {
    if (!enabled) return;
    const el = targetRef.current;
    if (!el) return;

    let lastValue: boolean | null = null;
    let rafId: number | null = null;
    let cancelled = false;

    const evaluate = () => {
      if (cancelled) return;
      const currentEl = targetRef.current;
      if (!currentEl) return;
      const next = evaluatorRef.current(currentEl);
      if (next !== lastValue) {
        lastValue = next;
        onChangeRef.current(next);
      }
    };

    const scheduleEvaluate = () => {
      evaluate();
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        evaluate();
      });
    };

    evaluate();
    const r1 = requestAnimationFrame(() => {
      evaluate();
      requestAnimationFrame(evaluate);
    });
    const t1 = window.setTimeout(evaluate, 60);
    const t2 = window.setTimeout(evaluate, 180);
    const t3 = window.setTimeout(evaluate, 350);

    const onWindowScroll = () => evaluate();
    const onDocumentScroll = (e: Event) => {
      const target = e.target;
      const currentEl = targetRef.current;
      if (
        target === document ||
        target === document.documentElement ||
        target === document.body ||
        (currentEl && target instanceof Node && target.contains(currentEl))
      ) {
        evaluate();
      }
    };

    window.addEventListener('scroll', onWindowScroll, { passive: true });
    document.addEventListener('scroll', onDocumentScroll, { passive: true, capture: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });
    window.addEventListener('pageshow', scheduleEvaluate);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(scheduleEvaluate, {
        root: null,
        rootMargin: '-54px 0px 0px 0px',
        threshold: [0, 0.05, 0.1, 0.25, 0.5, 0.75, 1],
      });
      io.observe(el);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleEvaluate);
      ro.observe(el);
      const headerEl = document.querySelector<HTMLElement>('[data-admin-header="true"]');
      if (headerEl) ro.observe(headerEl);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) evaluate();
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(r1);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('scroll', onWindowScroll);
      document.removeEventListener('scroll', onDocumentScroll, true);
      window.removeEventListener('resize', scheduleEvaluate);
      window.removeEventListener('pageshow', scheduleEvaluate);
      io?.disconnect();
      ro?.disconnect();
    };
  }, [targetRef, enabled, syncKey]);
}

export function useHeaderCollapseObserver(
  targetRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  onChange: (collapsed: boolean) => void,
  syncKey?: string | number | boolean
) {
  useViewportBoundaryObserver(
    targetRef,
    enabled,
    computeIsHeaderTitleCollapsed,
    onChange,
    syncKey
  );
}

interface InternalAdminShellState extends AdminShellState {
  routeKey: string;
}

function createFreshShellState(
  adminTab: AdminTab,
  primaryTabIds: AdminTab[] | undefined,
  routeKey: string
): InternalAdminShellState {
  return {
    ...DEFAULT_SHELL_STATE,
    pageArchetype: getAdminPageArchetype(adminTab, false, null, primaryTabIds),
    routeKey,
  };
}

export const AdminShellProvider: React.FC<{
  adminTab: AdminTab;
  primaryTabIds?: AdminTab[];
  children: React.ReactNode;
}> = ({ adminTab, primaryTabIds, children }) => {
  const primaryKey = primaryTabIds?.join(',') || '';
  const primaryTabIdsRef = useRef(primaryTabIds);
  primaryTabIdsRef.current = primaryTabIds;

  const activeOwnerRef = useRef<symbol | null>(null);
  const currentRouteKey = `${adminTab}:${primaryKey}`;
  const lastRouteKeyRef = useRef<string>(currentRouteKey);
  if (lastRouteKeyRef.current !== currentRouteKey) {
    lastRouteKeyRef.current = currentRouteKey;
    activeOwnerRef.current = null;
  }

  const [state, setState] = useState<InternalAdminShellState>(() =>
    createFreshShellState(adminTab, primaryTabIds, currentRouteKey)
  );
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebarCollapsed = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(next));
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (activeOwnerRef.current !== null) return;
    setState((prev) => {
      const nextArchetype = getAdminPageArchetype(adminTab, false, null, primaryTabIdsRef.current);
      if (
        prev.routeKey === currentRouteKey &&
        prev.stickyTitle === '' &&
        !prev.isTitleCollapsed &&
        !prev.hasEmbeddedDetail &&
        !prev.heroOverlayHeader &&
        !prev.bannerOverlayHeader &&
        !prev.isBannerPastHeader &&
        !prev.seamlessHeaderSurface &&
        prev.stickyBannerUrl === null &&
        prev.stickyAvatarUrl === null &&
        prev.stickyAvatarInitials === null &&
        prev.pageArchetypeOverride === null &&
        prev.backAction === null &&
        prev.statusBadge === null &&
        prev.pageArchetype === nextArchetype
      ) {
        return prev;
      }
      return createFreshShellState(adminTab, primaryTabIdsRef.current, currentRouteKey);
    });
  }, [adminTab, primaryKey, currentRouteKey]);

  const setHeaderSync = useCallback(
    (patch: Partial<AdminShellState>, owner?: symbol) => {
      if (owner) {
        const keys = Object.keys(patch);
        const isOnlyScrollUpdate =
          keys.length > 0 &&
          keys.every((k) => k === 'isTitleCollapsed' || k === 'isBannerPastHeader');
        if (isOnlyScrollUpdate && activeOwnerRef.current && activeOwnerRef.current !== owner) {
          return;
        }
        if (!isOnlyScrollUpdate) {
          activeOwnerRef.current = owner;
        }
      }
      setState((prev) => {
        const base =
          prev.routeKey === currentRouteKey
            ? prev
            : createFreshShellState(adminTab, primaryTabIdsRef.current, currentRouteKey);
        const next: InternalAdminShellState = { ...base, ...patch, routeKey: currentRouteKey };
        next.pageArchetype = getAdminPageArchetype(
          adminTab,
          next.hasEmbeddedDetail,
          next.pageArchetypeOverride,
          primaryTabIdsRef.current
        );
        const badgeUnchanged =
          base.statusBadge === next.statusBadge ||
          getReactNodeSignature(base.statusBadge) === getReactNodeSignature(next.statusBadge);
        if (
          prev.routeKey === currentRouteKey &&
          base.stickyTitle === next.stickyTitle &&
          base.isTitleCollapsed === next.isTitleCollapsed &&
          base.pageArchetype === next.pageArchetype &&
          base.pageArchetypeOverride === next.pageArchetypeOverride &&
          base.hasEmbeddedDetail === next.hasEmbeddedDetail &&
          base.heroOverlayHeader === next.heroOverlayHeader &&
          base.bannerOverlayHeader === next.bannerOverlayHeader &&
          base.isBannerPastHeader === next.isBannerPastHeader &&
          base.seamlessHeaderSurface === next.seamlessHeaderSurface &&
          base.stickyBannerUrl === next.stickyBannerUrl &&
          base.stickyBannerObjectPositionClass === next.stickyBannerObjectPositionClass &&
          base.stickyAvatarUrl === next.stickyAvatarUrl &&
          base.stickyAvatarInitials === next.stickyAvatarInitials &&
          (base.backAction === null) === (next.backAction === null) &&
          badgeUnchanged
        ) {
          return prev;
        }
        if (badgeUnchanged && base.statusBadge !== null && next.statusBadge !== null) {
          next.statusBadge = base.statusBadge;
        }
        return next;
      });
    },
    [adminTab, currentRouteKey]
  );

  const clearHeaderSync = useCallback(
    (owner: symbol) => {
      if (activeOwnerRef.current !== owner) return;
      activeOwnerRef.current = null;
      setState((prev) => {
        const nextArchetype = getAdminPageArchetype(adminTab, false, null, primaryTabIdsRef.current);
        if (
          prev.routeKey === currentRouteKey &&
          prev.stickyTitle === '' &&
          !prev.isTitleCollapsed &&
          !prev.hasEmbeddedDetail &&
          !prev.heroOverlayHeader &&
          !prev.bannerOverlayHeader &&
          !prev.isBannerPastHeader &&
          !prev.seamlessHeaderSurface &&
          prev.stickyBannerUrl === null &&
          prev.stickyAvatarUrl === null &&
          prev.stickyAvatarInitials === null &&
          prev.pageArchetypeOverride === null &&
          prev.backAction === null &&
          prev.statusBadge === null &&
          prev.pageArchetype === nextArchetype
        ) {
          return prev;
        }
        return createFreshShellState(adminTab, primaryTabIdsRef.current, currentRouteKey);
      });
    },
    [adminTab, currentRouteKey]
  );

  const setHasEmbeddedDetail = useCallback(
    (active: boolean) => {
      setState((prev) => {
        const base =
          prev.routeKey === currentRouteKey
            ? prev
            : createFreshShellState(adminTab, primaryTabIdsRef.current, currentRouteKey);
        if (prev.routeKey === currentRouteKey && base.hasEmbeddedDetail === active) return prev;
        return {
          ...base,
          hasEmbeddedDetail: active,
          pageArchetype: getAdminPageArchetype(
            adminTab,
            active,
            base.pageArchetypeOverride,
            primaryTabIdsRef.current
          ),
        };
      });
    },
    [adminTab, currentRouteKey]
  );

  const effectiveState: AdminShellState =
    state.routeKey === currentRouteKey
      ? state
      : createFreshShellState(adminTab, primaryTabIds, currentRouteKey);

  const contextValue = useMemo<AdminShellContextValue>(
    () => ({
      stickyTitle: effectiveState.stickyTitle,
      isTitleCollapsed: effectiveState.isTitleCollapsed,
      pageArchetype: effectiveState.pageArchetype,
      pageArchetypeOverride: effectiveState.pageArchetypeOverride,
      hasEmbeddedDetail: effectiveState.hasEmbeddedDetail,
      heroOverlayHeader: effectiveState.heroOverlayHeader,
      bannerOverlayHeader: effectiveState.bannerOverlayHeader,
      isBannerPastHeader: effectiveState.isBannerPastHeader,
      backAction: effectiveState.backAction,
      statusBadge: effectiveState.statusBadge,
      seamlessHeaderSurface: effectiveState.seamlessHeaderSurface,
      stickyBannerUrl: effectiveState.stickyBannerUrl,
      stickyBannerObjectPositionClass: effectiveState.stickyBannerObjectPositionClass,
      stickyAvatarUrl: effectiveState.stickyAvatarUrl,
      stickyAvatarInitials: effectiveState.stickyAvatarInitials,
      setHeaderSync,
      clearHeaderSync,
      setHasEmbeddedDetail,
      isSidebarCollapsed,
      toggleSidebarCollapsed,
    }),
    [
      effectiveState.stickyTitle,
      effectiveState.isTitleCollapsed,
      effectiveState.pageArchetype,
      effectiveState.pageArchetypeOverride,
      effectiveState.hasEmbeddedDetail,
      effectiveState.heroOverlayHeader,
      effectiveState.bannerOverlayHeader,
      effectiveState.isBannerPastHeader,
      effectiveState.backAction,
      effectiveState.statusBadge,
      effectiveState.seamlessHeaderSurface,
      effectiveState.stickyBannerUrl,
      effectiveState.stickyBannerObjectPositionClass,
      effectiveState.stickyAvatarUrl,
      effectiveState.stickyAvatarInitials,
      setHeaderSync,
      clearHeaderSync,
      setHasEmbeddedDetail,
      isSidebarCollapsed,
      toggleSidebarCollapsed,
    ]
  );

  return (
    <AdminShellContext.Provider value={contextValue}>
      {children}
    </AdminShellContext.Provider>
  );
};

export function useAdminShell() {
  return useContext(AdminShellContext);
}

/**
 * Registers a large in-flow page title (`principal` or `detalle`) so that scrolling past it
 * smoothly reveals the compact title inside the fixed top bar without any layout jump (`sin salto`).
 */
export interface AdminCollapsibleTitleProps {
  title: string;
  compactTitle?: string;
  eyebrow?: string;
  badge?: React.ReactNode;
  rightSlot?: React.ReactNode;
  onBack?: () => void;
  variant?: 'principal' | 'detalle';
  className?: string;
}

export const AdminCollapsibleTitle: React.FC<AdminCollapsibleTitleProps> = ({
  title,
  compactTitle,
  eyebrow,
  badge,
  rightSlot,
  onBack,
  variant = 'detalle',
  className = '',
}) => {
  const titleTriggerRef = useRef<HTMLDivElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('AdminCollapsibleTitle');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const badgeRef = useRef(badge);
  badgeRef.current = badge;
  const badgeSig = getReactNodeSignature(badge);
  const hasBack = Boolean(onBack);
  const stableBackAction = useCallback(() => {
    onBackRef.current?.();
  }, []);
  const { setHeaderSync, clearHeaderSync } = useAdminShell();

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: compactTitle || title,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(titleTriggerRef.current),
        backAction: hasBack ? stableBackAction : null,
        hasEmbeddedDetail: variant === 'detalle',
        heroOverlayHeader: false,
        bannerOverlayHeader: false,
        pageArchetypeOverride: null,
        statusBadge: variant === 'detalle' ? (badgeRef.current ?? null) : null,
      },
      owner
    );
  }, [title, compactTitle, variant, hasBack, badgeSig, setHeaderSync, stableBackAction, owner]);

  useLayoutEffect(() => {
    return () => {
      clearHeaderSync(owner);
    };
  }, [clearHeaderSync, owner]);

  const handleCollapseChange = useCallback(
    (collapsed: boolean) => {
      setHeaderSync({ isTitleCollapsed: collapsed }, owner);
    },
    [setHeaderSync, owner]
  );

  useHeaderCollapseObserver(
    titleTriggerRef,
    true,
    handleCollapseChange,
    `${title}|${compactTitle || ''}|${variant}`
  );

  return (
    <div
      className={`flex ${!eyebrow && !badge && rightSlot ? 'items-center' : 'items-start'} justify-between gap-3 ${className}`}
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        {eyebrow && (
          <span className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400 block break-words">
            {eyebrow}
          </span>
        )}
        <div ref={titleTriggerRef} className="flex flex-wrap items-center gap-2.5 min-w-0">
          <h1 className="text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
            {title}
          </h1>
          {badge && <div className="shrink-0">{badge}</div>}
        </div>
      </div>
      {rightSlot && <div className="shrink-0 flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
};

export interface AdminProfileDetailActionItem {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  variant?: 'primary' | 'secondary';
}

export interface AdminProfileDetailMenuItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  active?: boolean;
  dividerBefore?: boolean;
  sectionTitle?: string;
}

export interface AdminProfileDetailHeaderProps {
  name: string;
  compactTitle?: string;
  avatarUrl?: string | null;
  initials: string;
  onAvatarClick?: () => void;
  onAvatarError?: () => void;
  avatarAriaLabel?: string;
  onBack: () => void;
  stickyBadge?: React.ReactNode;
  roleLine: React.ReactNode;
  metaLine?: React.ReactNode;
  actions?: AdminProfileDetailActionItem[];
  menuItems?: AdminProfileDetailMenuItem[];
  moreLabel?: string;
  seamlessSurface?: boolean;
  className?: string;
}

export const AdminProfileDetailHeader: React.FC<AdminProfileDetailHeaderProps> = ({
  name,
  compactTitle,
  avatarUrl,
  initials,
  onAvatarClick,
  onAvatarError,
  avatarAriaLabel,
  onBack,
  stickyBadge,
  roleLine,
  metaLine,
  actions = [],
  menuItems = [],
  moreLabel,
  seamlessSurface = false,
  className = '',
}) => {
  const { adminLanguage } = useApp();
  const resolvedMoreLabel = moreLabel ?? adminT(adminLanguage, 'dialog.more');
  const titleTriggerRef = useRef<HTMLHeadingElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('AdminProfileDetailHeader');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const stickyBadgeRef = useRef(stickyBadge);
  stickyBadgeRef.current = stickyBadge;
  const badgeSig = getReactNodeSignature(stickyBadge);
  const stableBackAction = useCallback(() => {
    onBackRef.current();
  }, []);
  const { setHeaderSync, clearHeaderSync } = useAdminShell();

  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<'left' | 'center' | 'right'>('right');
  const menuWrapperRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc, true);
    };
  }, [menuOpen]);

  const effectiveStickyAvatarUrl = avatarUrl && !imgError ? avatarUrl : null;

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: compactTitle || name,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(titleTriggerRef.current),
        backAction: stableBackAction,
        hasEmbeddedDetail: true,
        heroOverlayHeader: false,
        seamlessHeaderSurface: seamlessSurface,
        stickyAvatarUrl: effectiveStickyAvatarUrl,
        stickyAvatarInitials: initials || null,
        pageArchetypeOverride: null,
        statusBadge: stickyBadgeRef.current ?? null,
      },
      owner
    );
  }, [name, compactTitle, badgeSig, seamlessSurface, effectiveStickyAvatarUrl, initials, setHeaderSync, stableBackAction, owner]);

  useLayoutEffect(() => {
    return () => {
      clearHeaderSync(owner);
    };
  }, [clearHeaderSync, owner]);

  const handleCollapseChange = useCallback(
    (collapsed: boolean) => {
      setHeaderSync({ isTitleCollapsed: collapsed }, owner);
    },
    [setHeaderSync, owner]
  );

  useHeaderCollapseObserver(
    titleTriggerRef,
    true,
    handleCollapseChange,
    `${name}|${compactTitle || ''}`
  );

  const toggleMenu = () => {
    if (!menuOpen && menuButtonRef.current && typeof window !== 'undefined') {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const menuWidth = 224;
      const fitsRightAligned = rect.right >= menuWidth + 12;
      const fitsLeftAligned = vw - rect.left >= menuWidth + 12;
      if (fitsRightAligned && !fitsLeftAligned) {
        setMenuAlign('right');
      } else if (fitsLeftAligned && !fitsRightAligned) {
        setMenuAlign('left');
      } else if (fitsRightAligned && rect.right > vw * 0.65) {
        setMenuAlign('right');
      } else if (fitsLeftAligned && rect.left < vw * 0.35) {
        setMenuAlign('left');
      } else {
        setMenuAlign('center');
      }
    }
    setMenuOpen((prev) => !prev);
  };

  const hasValidAvatar = Boolean(avatarUrl) && !imgError;

  const avatarNode = hasValidAvatar ? (
    <img
      src={avatarUrl || ''}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => {
        setImgError(true);
        onAvatarError?.();
      }}
      className="w-full h-full object-cover block"
    />
  ) : (
    <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white dark:text-[#B7F229] select-none">
      {initials}
    </span>
  );

  const avatarContainerClass =
    'w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0 shadow-2xs';

  const secondaryPillSurfaceClass = seamlessSurface
    ? 'bg-[#F5F7F8] dark:bg-[#0B1A2D] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border-[#E5E7EB] dark:border-[#1E3A5A]'
    : 'bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] border-[#E5E7EB] dark:border-[#1A314D]';

  return (
    <header className={`w-full ${seamlessSurface ? 'pt-0 pb-0' : 'pt-1 pb-1'} flex flex-col items-center text-center ${className}`}>
      {hasValidAvatar && onAvatarClick ? (
        <button
          type="button"
          onClick={onAvatarClick}
          className={`${avatarContainerClass} cursor-pointer transition hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229]`}
          title={avatarAriaLabel || adminT(adminLanguage, 'dialog.viewPhoto', { name })}
          aria-label={avatarAriaLabel || adminT(adminLanguage, 'dialog.viewPhoto', { name })}
        >
          {avatarNode}
        </button>
      ) : (
        <div className={avatarContainerClass} aria-label={name}>
          {avatarNode}
        </div>
      )}

      <h1
        ref={titleTriggerRef}
        className={`${seamlessSurface ? 'mt-3' : 'mt-3.5'} text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center break-words max-w-full`}
      >
        {name}
      </h1>

      <div className={`${seamlessSurface ? 'mt-2 space-y-1.5' : 'mt-1.5 space-y-1'} max-w-xl mx-auto w-full`}>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[13px] sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
          {roleLine}
        </div>
        {metaLine && (
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {metaLine}
          </div>
        )}
      </div>

      {(actions.length > 0 || menuItems.length > 0) && (
        <div className={`${seamlessSurface ? 'mt-4' : 'mt-4 sm:mt-5'} flex flex-wrap items-center justify-center gap-2 w-full`}>
          {actions.map((act) => {
            const Icon = act.icon;
            const pillClass =
              act.variant === 'primary'
                ? 'min-h-[44px] px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap'
                : `min-h-[44px] px-4 py-2 rounded-full ${secondaryPillSurfaceClass} text-[#0B1A2D] dark:text-white border text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap`;

            if (act.href) {
              return (
                <a
                  key={act.id}
                  href={act.href}
                  target={act.target}
                  rel={act.rel}
                  className={pillClass}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{act.label}</span>
                </a>
              );
            }

            return (
              <button
                key={act.id}
                type="button"
                onClick={act.onClick}
                className={pillClass}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{act.label}</span>
              </button>
            );
          })}

          {menuItems.length > 0 && (
            <div className="relative" ref={menuWrapperRef}>
              <button
                ref={menuButtonRef}
                type="button"
                onClick={toggleMenu}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={adminT(adminLanguage, 'dialog.moreOptions')}
                className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-full ${secondaryPillSurfaceClass} text-[#0B1A2D] dark:text-white border text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap`}
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" />
                <span>{resolvedMoreLabel}</span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className={`absolute top-full mt-2 w-56 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-50 text-left animate-in fade-in zoom-in-95 duration-100 motion-reduce:animate-none ${
                    menuAlign === 'right'
                      ? 'right-0'
                      : menuAlign === 'left'
                        ? 'left-0'
                        : 'left-1/2 -translate-x-1/2'
                  }`}
                >
                  {menuItems.map((item) => {
                    const ItemIcon = item.icon;
                    const itemClass = `w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center justify-between gap-2.5 transition cursor-pointer ${
                      item.active
                        ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                    }`;

                    return (
                      <React.Fragment key={item.id}>
                        {item.dividerBefore && (
                          <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />
                        )}
                        {item.sectionTitle && (
                          <div className="px-3.5 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                            {item.sectionTitle}
                          </div>
                        )}
                        {item.href ? (
                          <a
                            href={item.href}
                            target={item.target}
                            rel={item.rel}
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                            className={itemClass}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.active && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </a>
                        ) : (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMenuOpen(false);
                              item.onClick?.();
                            }}
                            className={itemClass}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.active && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};

/* ============================================================================
   DETAIL HEADER WITH FULL-BLEED BANNER (Equipos / Competiciones)
   Móvil primero: banner full-bleed con solo Volver + Estado, debajo centrados
   insignia, título máx 2 líneas, 1-2 líneas de datos clave y acciones píldora.
   ============================================================================ */

export interface AdminBannerDetailHeaderProps {
  bannerUrl?: string | null;
  bannerAlt: string;
  bannerFallbackIcon?: LucideIcon;
  bannerObjectPositionClass?: string;
  onBannerError?: () => void;
  title: string;
  compactTitle?: string;
  categoryBadge?: React.ReactNode;
  statusBadge: React.ReactNode;
  metaLine: React.ReactNode;
  secondaryMetaLine?: React.ReactNode;
  onBack: () => void;
  actions?: AdminProfileDetailActionItem[];
  menuItems?: AdminProfileDetailMenuItem[];
  moreLabel?: string;
  syncKey?: string | number;
  className?: string;
}

export const AdminBannerDetailHeader: React.FC<AdminBannerDetailHeaderProps> = ({
  bannerUrl,
  bannerAlt,
  bannerFallbackIcon: FallbackIcon = Trophy,
  bannerObjectPositionClass = 'object-center',
  onBannerError,
  title,
  compactTitle,
  categoryBadge,
  statusBadge,
  metaLine,
  secondaryMetaLine,
  onBack,
  actions = [],
  menuItems = [],
  moreLabel,
  syncKey,
  className = '',
}) => {
  const { adminLanguage } = useApp();
  const resolvedMoreLabel = moreLabel ?? adminT(adminLanguage, 'dialog.more');
  const bannerRef = useRef<HTMLDivElement>(null);
  const titleTriggerRef = useRef<HTMLHeadingElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('AdminBannerDetailHeader');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const statusBadgeRef = useRef(statusBadge);
  statusBadgeRef.current = statusBadge;
  const badgeSig = getReactNodeSignature(statusBadge);
  const stableBackAction = useCallback(() => {
    onBackRef.current();
  }, []);
  const { setHeaderSync, clearHeaderSync, isSidebarCollapsed } = useAdminShell();

  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<'left' | 'center' | 'right'>('right');
  const menuWrapperRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setImgError(false);
  }, [bannerUrl, syncKey]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const activeBannerUrl = bannerUrl && !imgError ? bannerUrl : null;

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: compactTitle || title,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(titleTriggerRef.current),
        isBannerPastHeader: computeIsBannerPastHeader(bannerRef.current),
        backAction: stableBackAction,
        hasEmbeddedDetail: true,
        heroOverlayHeader: true,
        bannerOverlayHeader: true,
        seamlessHeaderSurface: false,
        stickyBannerUrl: activeBannerUrl,
        stickyBannerObjectPositionClass: bannerObjectPositionClass,
        pageArchetypeOverride: 'detalle',
        statusBadge: statusBadgeRef.current,
      },
      owner
    );
  }, [title, compactTitle, badgeSig, syncKey, activeBannerUrl, bannerObjectPositionClass, setHeaderSync, stableBackAction, owner]);

  useLayoutEffect(() => {
    return () => {
      clearHeaderSync(owner);
    };
  }, [clearHeaderSync, owner]);

  const handleTitleCollapseChange = useCallback(
    (collapsed: boolean) => {
      setHeaderSync({ isTitleCollapsed: collapsed }, owner);
    },
    [setHeaderSync, owner]
  );

  const handleBannerPastChange = useCallback(
    (past: boolean) => {
      setHeaderSync({ isBannerPastHeader: past }, owner);
    },
    [setHeaderSync, owner]
  );

  const observerSyncKey = `${syncKey ?? ''}|${title}|${compactTitle || ''}`;

  useViewportBoundaryObserver(
    titleTriggerRef,
    true,
    computeIsHeaderTitleCollapsed,
    handleTitleCollapseChange,
    observerSyncKey
  );

  useViewportBoundaryObserver(
    bannerRef,
    true,
    computeIsBannerPastHeader,
    handleBannerPastChange,
    observerSyncKey
  );

  const toggleMenu = () => {
    if (!menuOpen && menuButtonRef.current && typeof window !== 'undefined') {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const menuWidth = 224;
      const fitsRightAligned = rect.right >= menuWidth + 12;
      const fitsLeftAligned = vw - rect.left >= menuWidth + 12;
      if (fitsRightAligned && !fitsLeftAligned) {
        setMenuAlign('right');
      } else if (fitsLeftAligned && !fitsRightAligned) {
        setMenuAlign('left');
      } else if (fitsRightAligned && rect.right > vw * 0.65) {
        setMenuAlign('right');
      } else if (fitsLeftAligned && rect.left < vw * 0.35) {
        setMenuAlign('left');
      } else {
        setMenuAlign('center');
      }
    }
    setMenuOpen((prev) => !prev);
  };

  const fullBleedClass = isSidebarCollapsed
    ? '-mx-4 sm:-mx-7 lg:-mx-9 xl:w-[calc(100vw-76px)] xl:ml-[calc(50%-(50vw-38px))] xl:mr-0'
    : '-mx-4 sm:-mx-7 lg:-mx-9 2xl:w-[calc(100vw-16rem)] 2xl:ml-[calc(50%-(50vw-8rem))] 2xl:mr-0';

  return (
    <section aria-label={title} className={`w-full bg-transparent ${className}`}>
      {/* Banner full-bleed arriba sin deformar imagen (Volver y Estado los renderiza AdminHeader superpuestos) */}
      <div
        className={`relative -mt-5 sm:-mt-7 lg:-mt-9 h-48 sm:h-52 md:h-56 overflow-hidden bg-[#0B1A2D] ${fullBleedClass}`}
      >
        {activeBannerUrl ? (
          <img
            src={activeBannerUrl}
            alt={bannerAlt}
            referrerPolicy="no-referrer"
            onError={() => {
              setImgError(true);
              onBannerError?.();
            }}
            className={`w-full h-full object-cover ${bannerObjectPositionClass} block`}
          />
        ) : (
          <div className="w-full h-full bg-linear-to-br from-[#0B1A2D] via-[#0E2239] to-[#132A45] flex items-center justify-center">
            <FallbackIcon className="w-10 h-10 text-[#B7F229]/45" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071220]/70 via-[#071220]/15 to-[#071220]/45"
        />
        {/* Sentinel en el borde exacto donde la hoja curvada empieza a solapar la imagen */}
        <div
          ref={bannerRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 bottom-8 sm:bottom-9 h-px"
        />
      </div>

      {/* Primera sección sobre el mismo fondo de página, curvada sobre la imagen banner */}
      <div
        className={`relative z-10 -mt-8 sm:-mt-9 rounded-t-[32px] sm:rounded-t-[36px] bg-[#F5F7F8] dark:bg-[#0B1A2D] px-4 sm:px-7 lg:px-9 pt-6 sm:pt-7 pb-3 sm:pb-4 ${fullBleedClass}`}
      >
        <div className="max-w-3xl mx-auto w-full flex flex-col items-center text-center">
        {categoryBadge && (
          <div className="mb-2 flex items-center justify-center">{categoryBadge}</div>
        )}

        <h1
          ref={titleTriggerRef}
          className="text-[22px] sm:text-[26px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center text-balance line-clamp-2 break-normal [overflow-wrap:break-word] max-w-2xl mx-auto"
        >
          {title}
        </h1>

        <div className="mt-1.5 space-y-1 max-w-xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[13px] sm:text-sm font-semibold text-[#0B1A2D]/85 dark:text-slate-200 leading-snug">
            {metaLine}
          </div>
          {secondaryMetaLine && (
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
              {secondaryMetaLine}
            </div>
          )}
        </div>

        {(actions.length > 0 || menuItems.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 w-full">
            {actions.map((act) => {
              const Icon = act.icon;
              const pillClass =
                act.variant === 'primary'
                  ? 'min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap'
                  : 'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap';

              if (act.href) {
                return (
                  <a
                    key={act.id}
                    href={act.href}
                    target={act.target}
                    rel={act.rel}
                    className={pillClass}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{act.label}</span>
                  </a>
                );
              }

              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={act.onClick}
                  className={pillClass}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{act.label}</span>
                </button>
              );
            })}

            {menuItems.length > 0 && (
              <div className="relative" ref={menuWrapperRef}>
                <button
                  ref={menuButtonRef}
                  type="button"
                  onClick={toggleMenu}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label={adminT(adminLanguage, 'dialog.moreOptions')}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <MoreHorizontal className="w-4 h-4 shrink-0" />
                  <span>{resolvedMoreLabel}</span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className={`absolute top-full mt-2 w-56 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-50 text-left animate-in fade-in zoom-in-95 duration-100 motion-reduce:animate-none ${
                      menuAlign === 'right'
                        ? 'right-0'
                        : menuAlign === 'left'
                          ? 'left-0'
                          : 'left-1/2 -translate-x-1/2'
                    }`}
                  >
                    {menuItems.map((item) => {
                      const ItemIcon = item.icon;
                      const itemClass = `w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center justify-between gap-2.5 transition cursor-pointer ${
                        item.active
                          ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                      }`;

                      return (
                        <React.Fragment key={item.id}>
                          {item.dividerBefore && (
                            <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />
                          )}
                          {item.sectionTitle && (
                            <div className="px-3.5 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                              {item.sectionTitle}
                            </div>
                          )}
                          {item.href ? (
                            <a
                              href={item.href}
                              target={item.target}
                              rel={item.rel}
                              role="menuitem"
                              onClick={() => setMenuOpen(false)}
                              className={itemClass}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                {ItemIcon && (
                                  <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                                )}
                                <span className="truncate">{item.label}</span>
                              </span>
                              {item.active && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </a>
                          ) : (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuOpen(false);
                                item.onClick?.();
                              }}
                              className={itemClass}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                {ItemIcon && (
                                  <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                                )}
                                <span className="truncate">{item.label}</span>
                              </span>
                              {item.active && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   HORIZONTAL SCROLL CON DEGRADADO BILATERAL Y ACTIVA SIEMPRE VISIBLE
   ============================================================================ */

const ACTIVE_ITEM_SELECTOR =
  '[aria-selected="true"], [aria-current="page"], [aria-current="true"], [aria-pressed="true"], [data-active="true"]';

function findActiveScrollChild(container: HTMLElement): HTMLElement | null {
  const explicit = container.querySelector<HTMLElement>(ACTIVE_ITEM_SELECTOR);
  if (explicit) return explicit;

  const candidates = Array.from(container.querySelectorAll<HTMLElement>('button, a'));
  for (const btn of candidates) {
    const cls = btn.className || '';
    if (
      cls.includes('bg-[#0B1A2D]') ||
      cls.includes('bg-[#B7F229]') ||
      cls.includes('bg-white dark:bg-[#0E2239]') ||
      cls.includes('border-[#B7F229]')
    ) {
      return btn;
    }
  }
  return null;
}

export const AdminHorizontalScroll: React.FC<{
  children: React.ReactNode;
  className?: string;
  trackClassName?: string;
  fadeSurface?: 'page' | 'card' | 'deep' | 'track';
  bleedOnMobile?: boolean;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  activeKey?: string | number | boolean | null;
}> = ({
  children,
  className = '',
  trackClassName = 'flex items-center gap-2',
  fadeSurface = 'page',
  bleedOnMobile = false,
  scrollContainerRef,
  activeKey,
}) => {
  const internalRef = useRef<HTMLDivElement>(null);
  const containerRef = scrollContainerRef || internalRef;
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const hasMountedRef = useRef(false);

  const updateScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(maxScroll - el.scrollLeft > 8);
  }, [containerRef]);

  const ensureActiveVisible = useCallback(
    (behavior: ScrollBehavior) => {
      const container = containerRef.current;
      if (!container) return;
      const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
      if (maxScroll <= 2) return;

      const activeEl = findActiveScrollChild(container);
      if (!activeEl) return;

      const containerRect = container.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      const elLeft = elRect.left - containerRect.left + container.scrollLeft;
      const elRight = elLeft + elRect.width;

      const leftReserve = 44;
      const rightReserve = 48;
      const visibleLeft = container.scrollLeft + (container.scrollLeft > 8 ? leftReserve : 8);
      const visibleRight = container.scrollLeft + container.clientWidth - rightReserve;

      if (elLeft >= visibleLeft && elRight <= visibleRight) {
        return;
      }

      const availableWidth = Math.max(elRect.width, container.clientWidth - leftReserve - rightReserve);
      let targetLeft = elLeft - leftReserve - (availableWidth - elRect.width) / 2;
      targetLeft = Math.min(maxScroll, Math.max(0, targetLeft));

      if (targetLeft < maxScroll - 2 && elRight > targetLeft + container.clientWidth - rightReserve) {
        targetLeft = Math.min(maxScroll, elRight - (container.clientWidth - rightReserve));
      }
      if (elLeft < targetLeft + leftReserve) {
        targetLeft = Math.max(0, elLeft - leftReserve);
      }

      if (behavior === 'auto') {
        const prevBehavior = container.style.scrollBehavior;
        container.style.scrollBehavior = 'auto';
        container.scrollLeft = targetLeft;
        container.style.scrollBehavior = prevBehavior;
        updateScrollState();
      } else {
        container.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    },
    [containerRef, updateScrollState]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });

    let resizeObs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(() => {
        updateScrollState();
        ensureActiveVisible('auto');
      });
      resizeObs.observe(el);
      if (el.firstElementChild) {
        resizeObs.observe(el.firstElementChild);
      }
    }

    let mutationObs: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mutationObs = new MutationObserver(() => {
        requestAnimationFrame(() => {
          updateScrollState();
          ensureActiveVisible(hasMountedRef.current ? 'smooth' : 'auto');
        });
      });
      mutationObs.observe(el, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'aria-selected', 'aria-current', 'aria-pressed', 'data-active'],
      });
    }

    const onResize = () => {
      updateScrollState();
      ensureActiveVisible('auto');
    };
    window.addEventListener('resize', onResize);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      resizeObs?.disconnect();
      mutationObs?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [containerRef, ensureActiveVisible, updateScrollState]);

  useEffect(() => {
    const behavior: ScrollBehavior = hasMountedRef.current ? 'smooth' : 'auto';
    hasMountedRef.current = true;
    const raf = requestAnimationFrame(() => {
      updateScrollState();
      ensureActiveVisible(behavior);
    });
    return () => cancelAnimationFrame(raf);
  }, [activeKey, ensureActiveVisible, updateScrollState]);

  const fadeColors =
    fadeSurface === 'card'
      ? {
          left: 'from-white via-white/95 via-40% to-transparent dark:from-[#0E2239] dark:via-[#0E2239]/95 dark:via-40% dark:to-transparent',
          right: 'from-white via-white/95 via-40% to-transparent dark:from-[#0E2239] dark:via-[#0E2239]/95 dark:via-40% dark:to-transparent',
        }
      : fadeSurface === 'track'
        ? {
            left: 'from-[#E5E7EB] via-[#E5E7EB]/95 via-40% to-transparent dark:from-[#071220] dark:via-[#071220]/95 dark:via-40% dark:to-transparent',
            right: 'from-[#E5E7EB] via-[#E5E7EB]/95 via-40% to-transparent dark:from-[#071220] dark:via-[#071220]/95 dark:via-40% dark:to-transparent',
          }
        : fadeSurface === 'deep'
          ? {
              left: 'from-[#0B1A2D] via-[#0B1A2D]/95 via-40% to-transparent',
              right: 'from-[#0B1A2D] via-[#0B1A2D]/95 via-40% to-transparent',
            }
          : {
              left: 'from-[#F5F7F8] via-[#F5F7F8]/95 via-40% to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95 dark:via-40% dark:to-transparent',
              right: 'from-[#F5F7F8] via-[#F5F7F8]/95 via-40% to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/95 dark:via-40% dark:to-transparent',
            };

  return (
    <div className={`relative min-w-0 ${bleedOnMobile ? '-mx-4 sm:mx-0' : ''} ${className}`}>
      <div
        ref={containerRef}
        className="overflow-x-auto hide-scrollbar overscroll-x-contain"
      >
        <div
          className={`min-w-full w-max ${
            bleedOnMobile ? 'pl-4 pr-10 sm:pl-0 sm:pr-12' : canScrollRight ? 'pr-10' : ''
          } ${trackClassName}`}
        >
          {children}
        </div>
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-11 bg-gradient-to-r ${fadeColors.left} transition-opacity duration-150 ${
          canScrollLeft ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-12 bg-gradient-to-l ${fadeColors.right} flex items-center justify-end pr-1.5 transition-opacity duration-150 ${
          canScrollRight ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center shadow-2xs border ${
            fadeSurface === 'deep'
              ? 'bg-[#132A45] border-white/15 text-white'
              : 'bg-white/95 dark:bg-[#0E2239]/95 border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
          }`}
        >
          <ChevronRight className="w-3 h-3 stroke-[2.2]" />
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   ARCHETYPE 4 HEADER: FORMULARIO LARGO (AdminFormHeader)
   ============================================================================ */

export interface AdminFormHeaderProps {
  title: string;
  compactTitle?: string;
  eyebrow?: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

export const AdminFormHeader: React.FC<AdminFormHeaderProps> = ({
  title,
  compactTitle,
  eyebrow,
  onBack,
  rightSlot,
  className = '',
}) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('AdminFormHeader');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const stableBackAction = useCallback(() => {
    onBackRef.current();
  }, []);
  const { setHeaderSync, clearHeaderSync } = useAdminShell();

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: compactTitle || title,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(sentinelRef.current),
        backAction: stableBackAction,
        pageArchetypeOverride: 'formulario',
        heroOverlayHeader: false,
      },
      owner
    );
  }, [title, compactTitle, setHeaderSync, stableBackAction, owner]);

  useLayoutEffect(() => {
    return () => {
      clearHeaderSync(owner);
    };
  }, [clearHeaderSync, owner]);

  const handleCollapseChange = useCallback(
    (collapsed: boolean) => {
      setHeaderSync({ isTitleCollapsed: collapsed }, owner);
    },
    [setHeaderSync, owner]
  );

  useHeaderCollapseObserver(sentinelRef, true, handleCollapseChange, `${title}|${compactTitle || ''}`);

  const { adminLanguage } = useApp();
  const backLabel = adminT(adminLanguage, 'dialog.back');

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-2 transition active:scale-95 cursor-pointer"
          aria-label={backLabel}
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
          <span>{backLabel}</span>
        </button>
        {rightSlot && <div className="shrink-0 flex items-center gap-2">{rightSlot}</div>}
      </div>

      <div ref={sentinelRef} className="min-w-0 space-y-1">
        {eyebrow && (
          <span className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400 block">
            {eyebrow}
          </span>
        )}
        <h1 className="text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
          {title}
        </h1>
      </div>
    </div>
  );
};

/* ============================================================================
   UNIFIED KPI SYSTEM (Tarjetas coherentes con Inicio · Superficie/Borde/Radio/Proporción)
   Official Setmio semantic: neutral (#0B1A2D/white), delta/progress (#B7F229),
   accent/highlight (#0B1A2D / #B7F229), alert (rose-600).
   ============================================================================ */

export type AdminKPITone = 'neutral' | 'delta' | 'accent' | 'highlight' | 'alert';

export interface AdminKPICardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  accent?: boolean;
  accentColor?: 'lime' | 'violet';
  alert?: boolean;
  darkFeatured?: boolean;
  progressPercent?: number;
  size?: 'compact' | 'standard';
  onClick?: () => void;
  className?: string;
}

export const AdminKPICard: React.FC<AdminKPICardProps> = ({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
  accentColor = 'lime',
  alert = false,
  darkFeatured = false,
  progressPercent,
  size = 'compact',
  onClick,
  className = '',
}) => {
  const isStandard = size === 'standard';
  const cardClass = [
    'w-full h-full min-w-0 text-left flex flex-col justify-start transition',
    isStandard
      ? 'rounded-[18px] sm:rounded-[20px] px-3.5 py-3 sm:p-4'
      : 'rounded-[18px] sm:rounded-[20px] px-2 py-2 sm:px-4 sm:py-3.5',
    darkFeatured
      ? 'bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#B7F229]/30 shadow-2xs'
      : 'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs',
    onClick
      ? darkFeatured
        ? 'cursor-pointer hover:border-[#B7F229]/50 active:scale-[0.99]'
        : 'cursor-pointer hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/60 active:scale-[0.99]'
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const chipColorClass = accent
    ? accentColor === 'violet'
      ? 'bg-[#8B5CF6] text-white'
      : 'bg-[#B7F229] text-[#0B1A2D]'
    : alert
      ? 'bg-[#8B5CF6]/15 text-[#8B5CF6] dark:bg-[#8B5CF6]/25 dark:text-white'
      : darkFeatured
        ? 'bg-white/15 text-white'
        : 'bg-[#E5E7EB] text-[#0B1A2D] dark:bg-[#64748B]/25 dark:text-white';

  const content = (
    <>
      {Icon && (
        <div
          aria-hidden="true"
          className={`w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 ${chipColorClass}`}
        >
          <Icon className="w-[15px] h-[15px]" strokeWidth={2} />
        </div>
      )}

      <div className={`${Icon ? (isStandard ? 'mt-2' : 'mt-1.5 sm:mt-2') : ''} min-w-0`}>
        <span
          className={`block leading-[1.15] font-extrabold tabular-nums whitespace-nowrap ${
            darkFeatured ? 'text-white' : 'text-[#0B1A2D] dark:text-white'
          } ${
            isStandard
              ? 'text-[clamp(16px,4.5vw,22px)] sm:text-[23px]'
              : 'text-[clamp(14px,3.8vw,19px)] sm:text-[21px]'
          }`}
        >
          {value}
        </span>
      </div>{' '}

      <div className="mt-1 flex-1 flex flex-col justify-between gap-0.5 min-w-0">
        <span
          className={`font-bold uppercase leading-[1.2] break-normal ${
            darkFeatured ? 'text-white/75' : 'text-[#64748B] dark:text-white/70'
          } ${
            isStandard
              ? 'text-[10px] sm:text-[10.5px] tracking-[0.03em] sm:tracking-wider'
              : 'text-[9.5px] sm:text-[10.5px] tracking-[0.015em] sm:tracking-wider'
          }`}
        >
          {label}
        </span>{' '}
        {hint && (
          <p
            className={`leading-[1.2] font-medium break-normal ${
              darkFeatured ? 'text-white/70' : 'text-[#64748B] dark:text-white/60'
            } ${isStandard ? 'text-[11px] sm:text-[11.5px]' : 'text-[10.5px] sm:text-[11.5px]'}`}
          >
            {hint}
          </p>
        )}
      </div>

      {typeof progressPercent === 'number' && (
        <div className="mt-auto pt-2.5">
          <div
            className={`h-1.5 w-full rounded-full overflow-hidden ${
              darkFeatured ? 'bg-white/15 dark:bg-[#64748B]/25' : 'bg-[#E5E7EB] dark:bg-[#64748B]/20'
            }`}
          >
            <div
              className="h-full rounded-full bg-[#B7F229] transition-all duration-300 motion-reduce:transition-none"
              style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
            />
          </div>
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cardClass}>
        {content}
      </button>
    );
  }

  return <div className={cardClass}>{content}</div>;
};

export interface AdminKPIStripItem {
  id?: string;
  label: string;
  value: string | number;
  hint?: string;
  badge?: string;
  tone?: AdminKPITone;
  icon?: LucideIcon;
  accent?: boolean;
  accentColor?: 'lime' | 'violet';
  alert?: boolean;
  progressPercent?: number;
  onClick?: () => void;
}

export const AdminKPIStrip: React.FC<{
  items: AdminKPIStripItem[];
  density?: 'default' | 'compact';
  mobileColumns?: 'auto' | 3;
  className?: string;
}> = ({ items, density = 'default', mobileColumns = 'auto', className = '' }) => {
  if (!items || items.length === 0) return null;

  const isCompact = density === 'compact';
  const count = items.length;
  const isBalancedThreeRow = mobileColumns === 3 && count === 3;
  const useUnifiedCard = isBalancedThreeRow || items.some((item) => Boolean(item.icon));

  const colClass = isBalancedThreeRow
    ? 'grid-cols-3 items-stretch'
    : count === 1
      ? 'grid-cols-1'
      : count === 2
        ? 'grid-cols-2'
        : count === 3
          ? 'grid-cols-2 sm:grid-cols-3'
          : count === 4
            ? 'grid-cols-2 lg:grid-cols-4'
            : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';

  const gapClass = isBalancedThreeRow
    ? 'gap-2 sm:gap-3.5'
    : isCompact
      ? 'gap-2.5 sm:gap-3'
      : 'gap-3 sm:gap-3.5';

  return (
    <div className={`grid ${colClass} ${gapClass} ${className}`} data-purpose="kpi-strip">
      {items.map((item, idx) => {
        const spanClass = isBalancedThreeRow
          ? 'col-span-1'
          : (count === 3 || count === 5) && idx === 0
            ? 'col-span-2 sm:col-span-1'
            : 'col-span-1';

        if (useUnifiedCard) {
          return (
            <AdminKPICard
              key={item.id || item.label}
              label={item.label}
              value={item.value}
              hint={item.hint}
              icon={item.icon}
              accent={Boolean(item.accent ?? (item.tone === 'accent' || item.tone === 'highlight'))}
              accentColor={item.accentColor}
              alert={Boolean(item.alert)}
              progressPercent={item.progressPercent}
              size={isBalancedThreeRow ? 'compact' : 'standard'}
              onClick={item.onClick}
              className={spanClass}
            />
          );
        }
        const tone = item.tone || 'neutral';
        const isAlert = !isBalancedThreeRow && tone === 'alert';
        const isDelta = tone === 'delta';
        const isAccent = tone === 'accent' || tone === 'highlight' || (isBalancedThreeRow && tone === 'alert');

        const valueColorClass = isAlert
          ? 'text-rose-600 dark:text-rose-400'
          : isAccent
            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
            : 'text-[#0B1A2D] dark:text-white';

        const cardShellClass = [
          'w-full h-full min-w-0 text-left flex flex-col justify-between transition',
          isBalancedThreeRow
            ? 'rounded-[18px] sm:rounded-[20px] px-2 py-2.5 sm:p-4 min-h-[92px] sm:min-h-[106px] gap-2 sm:gap-2.5'
            : isCompact
              ? 'rounded-[18px] p-3 sm:p-3.5 min-h-[82px] gap-2'
              : 'rounded-[20px] p-3.5 sm:p-4 min-h-[98px] sm:min-h-[106px] gap-2.5',
          'bg-white dark:bg-[#0E2239] border shadow-2xs',
          isAlert
            ? 'border-rose-300 dark:border-rose-500/45'
            : 'border-[#E5E7EB] dark:border-[#1A314D]',
          item.onClick
            ? isAlert
              ? 'cursor-pointer hover:border-rose-400 active:scale-[0.99]'
              : 'cursor-pointer hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/60 active:scale-[0.99]'
            : '',
          spanClass,
        ]
          .filter(Boolean)
          .join(' ');

        const badgeText = item.badge;

        const inner = (
          <>
            <div className="flex items-start justify-between gap-1.5 sm:gap-2 min-w-0">
              <span
                className={
                  isBalancedThreeRow
                    ? 'text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.01em] sm:tracking-wider text-[#64748B] dark:text-slate-400 leading-[1.25] line-clamp-2 break-normal'
                    : 'text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug break-words'
                }
              >
                {item.label}
              </span>{' '}
              {badgeText ? (
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[10.5px] font-bold tabular-nums whitespace-nowrap ${
                    isAlert
                      ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                      : isDelta || isAccent
                        ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  {badgeText}
                </span>
              ) : isAccent && !isBalancedThreeRow ? (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[#B7F229] ring-2 ring-[#B7F229]/30 shrink-0 mt-1"
                />
              ) : null}
            </div>{' '}

            <div className="min-w-0 space-y-1">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span
                  className={`${
                    isBalancedThreeRow
                      ? 'text-[clamp(14px,3.85vw,19px)] sm:text-[21px] whitespace-nowrap'
                      : isCompact
                        ? 'text-[clamp(16px,4.2vw,19px)] sm:text-[20px]'
                        : 'text-[20px] sm:text-[23px]'
                  } ${
                    typeof item.value === 'number' ||
                    String(item.value).includes('€') ||
                    /^[\d.,+\-#%€\s]+$/.test(String(item.value))
                      ? 'whitespace-nowrap'
                      : ''
                  } leading-tight font-extrabold tabular-nums ${valueColorClass}`}
                >
                  {item.value}
                </span>{' '}
                {!isBalancedThreeRow && isDelta && item.hint && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] text-[10.5px] font-bold tabular-nums leading-tight">
                    {item.hint}
                  </span>
                )}
              </div>{' '}

              {(isBalancedThreeRow || !isDelta) && item.hint && (
                <p
                  className={`${
                    isBalancedThreeRow
                      ? 'text-[11px] sm:text-[12px] leading-snug break-normal'
                      : 'text-[12px] leading-snug break-words'
                  } font-medium ${
                    isAlert
                      ? 'text-rose-600 dark:text-rose-400 font-semibold'
                      : isBalancedThreeRow && isAccent
                        ? 'text-[#0B1A2D] dark:text-[#B7F229] font-semibold'
                        : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {item.hint}
                </p>
              )}

              {typeof item.progressPercent === 'number' && (
                <div className="h-1.5 w-full rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB]/80 dark:border-[#1A314D] overflow-hidden pt-0">
                  <div
                    className="h-full rounded-full bg-[#B7F229] transition-all duration-300 motion-reduce:transition-none"
                    style={{ width: `${Math.max(0, Math.min(100, item.progressPercent))}%` }}
                  />
                </div>
              )}
            </div>
          </>
        );

        if (item.onClick) {
          return (
            <button
              key={item.id || item.label}
              type="button"
              onClick={item.onClick}
              className={cardShellClass}
            >
              {inner}
            </button>
          );
        }

        return (
          <div key={item.id || item.label} className={cardShellClass}>
            {inner}
          </div>
        );
      })}
    </div>
  );
};

export interface AdminDashboardKPIProps {
  variant: 'progreso' | 'delta' | 'alerta';
  label: string;
  value: string | number;
  subtitle?: string;
  badgeText?: string;
  progressPercent?: number;
  isAlertActive?: boolean;
  onClick?: () => void;
  actionLabel?: string;
}

export const AdminDashboardKPI: React.FC<AdminDashboardKPIProps> = ({
  variant,
  label,
  value,
  subtitle,
  badgeText,
  progressPercent,
  isAlertActive = false,
  onClick,
  actionLabel,
}) => {
  const showAlertAccent = variant === 'alerta' && isAlertActive;
  const Wrapper: React.ElementType = onClick ? 'button' : 'div';

  return (
    <Wrapper
      {...(onClick ? { type: 'button', onClick } : {})}
      className={`w-full text-left bg-white dark:bg-[#0E2239] border rounded-[20px] p-4 sm:p-5 flex flex-col justify-between gap-3 transition ${
        showAlertAccent
          ? 'border-rose-500/45 dark:border-rose-500/40'
          : 'border-[#E5E7EB] dark:border-[#1A314D]'
      } ${
        onClick
          ? 'hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/45 cursor-pointer active:scale-[0.99]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2 min-w-0">
        <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 leading-snug">
          {label}
        </span>
        {badgeText && (
          <span
            className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              showAlertAccent
                ? 'bg-rose-600 text-white'
                : variant === 'alerta'
                  ? 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                  : 'bg-[#B7F229] text-[#0B1A2D]'
            }`}
          >
            {badgeText}
          </span>
        )}
      </div>

      <div className="space-y-1.5 min-w-0">
        <div
          className={`text-[28px] sm:text-[32px] leading-none font-extrabold tabular-nums ${
            showAlertAccent
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-[#0B1A2D] dark:text-white'
          }`}
        >
          {value}
        </div>
        {subtitle && (
          <p className="text-[12.5px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {subtitle}
          </p>
        )}
      </div>

      {variant === 'progreso' && typeof progressPercent === 'number' && (
        <div className="space-y-1">
          <div className="h-2 w-full rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#B7F229] transition-all duration-300 motion-reduce:transition-none"
              style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
            />
          </div>
        </div>
      )}

      {actionLabel && (
        <div className="text-[12px] font-bold text-[#0B1A2D] dark:text-[#B7F229]">
          {actionLabel}
        </div>
      )}
    </Wrapper>
  );
};

/* ============================================================================
   ARCHETYPE 5: SHEET TAREA CORTA (AdminTaskSheet)
   Mobile bottom sheet / Desktop centered compact dialog
   ============================================================================ */

export interface AdminTaskSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
  zIndexClass?: string;
  surface?: 'card' | 'canvas';
  shouldRestoreScrollOnClose?: () => boolean;
}

export const AdminTaskSheet: React.FC<AdminTaskSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = 'sm:max-w-lg',
  zIndexClass = 'z-[105]',
  surface = 'card',
  shouldRestoreScrollOnClose,
}) => {
  const savedScrollYRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);
  const shouldRestoreRef = useRef(shouldRestoreScrollOnClose);
  shouldRestoreRef.current = shouldRestoreScrollOnClose;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isOpen && !wasOpenRef.current) {
      savedScrollYRef.current = window.scrollY;
      wasOpenRef.current = true;
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const targetY = savedScrollYRef.current;
      savedScrollYRef.current = null;
      const allowRestore = shouldRestoreRef.current ? shouldRestoreRef.current() : true;
      if (allowRestore && targetY !== null) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current && savedScrollYRef.current !== null && typeof window !== 'undefined') {
        const targetY = savedScrollYRef.current;
        const allowRestore = shouldRestoreRef.current ? shouldRestoreRef.current() : true;
        if (allowRestore) {
          requestAnimationFrame(() => {
            window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
          });
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const { adminLanguage } = useApp();
  if (!isOpen) return null;

  const sheetNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`fixed inset-0 ${zIndexClass} flex items-end justify-center bg-[#071220]/70 backdrop-blur-xs p-0 sm:px-4 sm:pt-6`}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90dvh] ${
          surface === 'canvas'
            ? 'bg-[#F5F7F8] dark:bg-[#0B1A2D]'
            : 'bg-white dark:bg-[#0E2239]'
        } border-t sm:border-x border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] border-b-0 shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 duration-200 motion-reduce:animate-none`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />

        <div
          className={`px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-start justify-between gap-3 shrink-0 ${
            surface === 'canvas' ? 'bg-[#F5F7F8] dark:bg-[#0B1A2D]' : ''
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] leading-snug font-bold text-[#0B1A2D] dark:text-white break-words">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-slate-400 break-words mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-10 h-10 min-w-[40px] min-h-[40px] rounded-full ${
              surface === 'canvas'
                ? 'bg-white dark:bg-[#0E2239] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45]'
                : 'bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45]'
            } border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 flex items-center justify-center transition cursor-pointer shrink-0`}
            aria-label={adminT(adminLanguage, 'dialog.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>

        {footer && (
          <div
            className={`px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#E5E7EB] dark:border-[#1A314D] ${
              surface === 'canvas'
                ? 'bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95'
                : 'bg-white/95 dark:bg-[#0E2239]/95'
            } backdrop-blur-md shadow-[0_-8px_24px_rgba(11,26,45,0.08)] shrink-0`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
};

/* ============================================================================
   ARCHETYPE 6: MODAL CONFIRMACIÓN (AdminConfirmModal)
   Centered confirmation modal for destructive or critical actions
   ============================================================================ */

export interface AdminConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  detailContent?: React.ReactNode;
}

export const AdminConfirmModal: React.FC<AdminConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'primary',
  detailContent,
}) => {
  const { adminLanguage } = useApp();
  const resolvedConfirmLabel = confirmLabel ?? adminT(adminLanguage, 'dialog.confirm');
  const resolvedCancelLabel = cancelLabel ?? adminT(adminLanguage, 'dialog.cancel');
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDanger = tone === 'danger';

  const modalNode = (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[115] flex items-center justify-center bg-[#071220]/75 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[24px] shadow-2xl overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in zoom-in-95 duration-150 motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                isDanger
                  ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                  : 'bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229]'
              }`}
            >
              {isDanger ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white leading-snug">
                {title}
              </h3>
              <p className="text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {detailContent && (
            <div className="p-3.5 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs">
              {detailContent}
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] px-4 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-xs cursor-pointer transition"
            >
              {resolvedCancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`flex-1 min-h-[46px] px-4 rounded-full font-bold text-xs cursor-pointer transition ${
                isDanger
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-[#B7F229] hover:brightness-95 text-[#0B1A2D]'
              }`}
            >
              {resolvedConfirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};

/* ============================================================================
   ARCHETYPE 4: FORMULARIO LARGO PIE FIJO (AdminFormFooter)
   ============================================================================ */

export interface AdminFormFooterProps {
  summaryLeft?: React.ReactNode;
  summaryRight?: React.ReactNode;
  onCancel: () => void;
  cancelLabel?: string;
  submitLabel: string;
  formId?: string;
  onSubmitClick?: () => void;
  disabled?: boolean;
}

export const AdminFormFooter: React.FC<AdminFormFooterProps> = ({
  summaryLeft,
  summaryRight,
  onCancel,
  cancelLabel,
  submitLabel,
  formId,
  onSubmitClick,
  disabled,
}) => {
  const { adminLanguage } = useApp();
  const { isSidebarCollapsed } = useAdminShell();
  const resolvedCancelLabel = cancelLabel ?? adminT(adminLanguage, 'dialog.cancel');
  return (
    <footer
      className={`fixed bottom-0 left-0 right-0 ${
        isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
      } z-30 bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] transition-[left] duration-200`}
    >
      <div className="max-w-3xl mx-auto space-y-2.5">
      {(summaryLeft || summaryRight) && (
        <div className="flex items-center justify-between gap-2 text-[13px] min-w-0">
          <div className="font-medium text-[#64748B] dark:text-slate-300 truncate">
            {summaryLeft}
          </div>
          {summaryRight && (
            <div className="font-extrabold text-[17px] text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
              {summaryRight}
            </div>
          )}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 w-full">
        <button
          type="button"
          onClick={onCancel}
          className="w-full min-h-[48px] px-4 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-sm border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer inline-flex items-center justify-center"
        >
          {resolvedCancelLabel}
        </button>
        <button
          type={formId ? 'submit' : 'button'}
          form={formId}
          onClick={onSubmitClick}
          disabled={disabled}
          className="w-full min-h-[48px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 disabled:opacity-50 text-[#0B1A2D] font-extrabold text-sm shadow-xs transition cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
        >
          {submitLabel}
        </button>
      </div>
      </div>
    </footer>
  );
};

/* ============================================================================
   ARCHETYPE 4B: SHEET DE FORMULARIO 92-96% (AdminFormSheet)
   Asa superior + cabecera fija + cuerpo desplazable + pie fijo resumen/CTA
   ============================================================================ */

export interface AdminFormSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  summaryLeft?: React.ReactNode;
  summaryRight?: React.ReactNode;
  cancelLabel?: string;
  onCancelClick?: () => void;
  submitLabel: string;
  formId?: string;
  onSubmitClick?: () => void;
  disabled?: boolean;
  maxWidthClass?: string;
  hideCancel?: boolean;
}

export const AdminFormSheet: React.FC<AdminFormSheetProps> = ({
  isOpen,
  onClose,
  title,
  eyebrow,
  children,
  summaryLeft,
  summaryRight,
  cancelLabel,
  onCancelClick,
  submitLabel,
  formId,
  onSubmitClick,
  disabled = false,
  maxWidthClass = 'sm:max-w-2xl lg:max-w-3xl',
  hideCancel = false,
}) => {
  const { adminLanguage } = useApp();
  const resolvedCancelLabel = cancelLabel ?? adminT(adminLanguage, 'dialog.cancel');
  const savedScrollYRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isOpen && !wasOpenRef.current) {
      savedScrollYRef.current = window.scrollY;
      wasOpenRef.current = true;
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const targetY = savedScrollYRef.current;
      savedScrollYRef.current = null;
      if (targetY !== null) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (wasOpenRef.current && savedScrollYRef.current !== null && typeof window !== 'undefined') {
        const targetY = savedScrollYRef.current;
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
        });
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sheetNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[105] flex items-end justify-center bg-[#071220]/70 backdrop-blur-xs p-0 sm:px-4 sm:pt-6"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} h-[94dvh] max-h-[96dvh] sm:h-auto sm:max-h-[92dvh] bg-[#F5F7F8] dark:bg-[#0B1A2D] border-t sm:border-x border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] border-b-0 shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 duration-200 motion-reduce:animate-none`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Asa */}
        <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />

        {/* Cabecera fija */}
        <header className="px-4 sm:px-6 py-4 bg-[#F5F7F8] dark:bg-[#0B1A2D] border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400 block break-words">
                {eyebrow}
              </span>
            )}
            <h2 className="text-[20px] sm:text-[22px] leading-tight font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label={adminT(adminLanguage, 'dialog.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Cuerpo desplazable */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-4 pb-8">
          {children}
        </div>

        {/* Pie resumen + CTA fijo */}
        <footer className="px-4 sm:px-6 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 dark:bg-[#0E2239]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#1A314D] shrink-0 shadow-[0_-8px_24px_rgba(11,26,45,0.08)]">
          <div className="space-y-2.5">
            {(summaryLeft || summaryRight) && (
              <div className="flex items-center justify-between gap-2 text-[13px] min-w-0">
                <div className="font-medium text-[#64748B] dark:text-slate-300 truncate">
                  {summaryLeft}
                </div>
                {summaryRight && (
                  <div className="font-extrabold text-[17px] text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                    {summaryRight}
                  </div>
                )}
              </div>
            )}
            <div className={`grid gap-3 w-full ${hideCancel ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {!hideCancel && (
                <button
                  type="button"
                  onClick={onCancelClick ?? onClose}
                  className="w-full min-h-[48px] px-4 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-sm border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer inline-flex items-center justify-center"
                >
                  {resolvedCancelLabel}
                </button>
              )}
              <button
                type={formId ? 'submit' : 'button'}
                form={formId}
                onClick={onSubmitClick}
                disabled={disabled}
                className="w-full min-h-[48px] px-4 rounded-full bg-[#B7F229] hover:brightness-95 disabled:opacity-50 text-[#0B1A2D] font-extrabold text-sm shadow-xs transition cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
              >
                {submitLabel}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
};

/* ============================================================================
   SELECTOR GLOBAL DE NIVEL DE JUGADOR (Sin escritura libre a mano)
   Rango 1,00 – 7,00 en pasos de 0,05 con barra deslizante, botones ± y presets
   ============================================================================ */

export interface AdminPlayerLevelSelectorProps {
  value: number;
  onChange: (nextLevel: number) => void;
  label?: string;
  helperText?: string;
  id?: string;
  className?: string;
}

const PLAYER_LEVEL_PRESETS = [1.0, 2.5, 3.5, 4.0, 5.0, 6.0, 7.0];

function getPlayerLevelTierLabel(level: number, lang: string): string {
  if (level < 2.0) return adminT(lang, 'dialog.levelTier.beginner');
  if (level < 3.25) return adminT(lang, 'dialog.levelTier.lowMid');
  if (level < 4.25) return adminT(lang, 'dialog.levelTier.mid');
  if (level < 5.25) return adminT(lang, 'dialog.levelTier.advanced');
  return adminT(lang, 'dialog.levelTier.competition');
}

export const AdminPlayerLevelSelector: React.FC<AdminPlayerLevelSelectorProps> = ({
  value,
  onChange,
  label,
  helperText,
  id,
  className = '',
}) => {
  const { adminLanguage } = useApp();
  const resolvedLabel = label ?? adminT(adminLanguage, 'dialog.officialLevel');
  const safeValue = Math.min(7.0, Math.max(1.0, Math.round((Number(value) || 3.5) * 20) / 20));
  const formattedLevel = formatAdminLevel(adminLanguage, safeValue);
  const inputId = id || 'admin-player-level-range';
  const progressPct = ((safeValue - 1.0) / 6.0) * 100;

  const adjustLevel = (delta: number) => {
    const next = Math.min(7.0, Math.max(1.0, Math.round((safeValue + delta) * 20) / 20));
    onChange(next);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-[13px] leading-snug font-semibold text-[#0B1A2D] dark:text-slate-200">
          {resolvedLabel}
        </label>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
            {getPlayerLevelTierLabel(safeValue, adminLanguage)}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229] text-xs font-extrabold tabular-nums">
            {formattedLevel}
          </span>
        </div>
      </div>

      <div className="p-3 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => adjustLevel(-0.05)}
            disabled={safeValue <= 1.0}
            aria-label={adminT(adminLanguage, 'dialog.levelDown')}
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-extrabold text-sm flex items-center justify-center transition hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229] disabled:opacity-40 cursor-pointer shrink-0 active:scale-95"
          >
            −
          </button>

          <div className="relative flex-1 flex items-center">
            <input
              id={inputId}
              type="range"
              min={1.0}
              max={7.0}
              step={0.05}
              value={safeValue}
              onChange={(e) => onChange(parseFloat(e.target.value))}
              aria-valuetext={adminT(adminLanguage, 'dialog.levelValue', { value: formattedLevel })}
              style={{
                background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${progressPct}%, rgba(100,116,139,0.22) ${progressPct}%, rgba(100,116,139,0.22) 100%)`,
              }}
              className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#0B1A2D] dark:accent-[#B7F229]"
            />
          </div>

          <button
            type="button"
            onClick={() => adjustLevel(0.05)}
            disabled={safeValue >= 7.0}
            aria-label={adminT(adminLanguage, 'dialog.levelUp')}
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white font-extrabold text-sm flex items-center justify-center transition hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229] disabled:opacity-40 cursor-pointer shrink-0 active:scale-95"
          >
            +
          </button>
        </div>

        <div className="flex items-center justify-between gap-1 pt-0.5">
          {PLAYER_LEVEL_PRESETS.map((preset) => {
            const isClose = Math.abs(safeValue - preset) < 0.01;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                className={`px-2 py-1 rounded-full text-[11px] font-bold tabular-nums transition cursor-pointer ${
                  isClose
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-white dark:hover:bg-[#0E2239]'
                }`}
              >
                {formatAdminLevel(adminLanguage, preset)}
              </button>
            );
          })}
        </div>
      </div>

      {helperText && (
        <p className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
          {helperText}
        </p>
      )}
    </div>
  );
};

export interface AdminCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  size?: 'sm' | 'md';
  boxClassName?: string;
}

export const AdminCheckbox: React.FC<AdminCheckboxProps> = ({
  size = 'md',
  className = '',
  boxClassName = '',
  checked,
  disabled,
  ...rest
}) => {
  const dim = size === 'sm' ? 'w-4 h-4 rounded-[5px]' : 'w-5 h-5 rounded-[6px]';
  const iconDim = size === 'sm' ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 align-middle ${dim} ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        className="peer absolute inset-0 w-full h-full opacity-0 m-0 cursor-pointer disabled:cursor-not-allowed z-10"
        {...rest}
      />
      <span
        aria-hidden="true"
        className={`w-full h-full flex items-center justify-center border transition-colors ${dim} ${
          checked
            ? 'bg-[#0B1A2D] border-[#0B1A2D] dark:border-[#B7F229]'
            : 'bg-white dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] peer-hover:border-[#64748B]'
        } peer-focus-visible:ring-2 peer-focus-visible:ring-[#B7F229] peer-focus-visible:ring-offset-1 ${boxClassName}`}
      >
        {checked && <Check className={`${iconDim} text-[#B7F229]`} strokeWidth={3} />}
      </span>
    </span>
  );
};

/* ============================================================================
   PATRÓN UNIFICADO DE BÚSQUEDA Y PÁGINA DE FILTROS DE SEGUNDO NIVEL
   ============================================================================ */

export interface AdminSearchFilterRowProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  onOpenFilters: () => void;
  activeFiltersCount?: number;
  searchAriaLabel?: string;
  filterAriaLabel?: string;
  className?: string;
}

export const AdminSearchFilterRow: React.FC<AdminSearchFilterRowProps> = ({
  searchValue,
  onSearchChange,
  placeholder,
  onOpenFilters,
  activeFiltersCount = 0,
  searchAriaLabel,
  filterAriaLabel,
  className = '',
}) => {
  const { adminLanguage } = useApp();
  const hasActiveFilters = activeFiltersCount > 0;
  const defaultFiltersLabel = hasActiveFilters
    ? adminT(adminLanguage, 'dialog.filtersActive', { count: activeFiltersCount })
    : adminT(adminLanguage, 'dialog.filters');
  return (
    <div className={`flex items-center gap-2.5 w-full ${className}`}>
      <div className="relative flex-1 min-w-0">
        <Search className="w-4.5 h-4.5 text-[#64748B] dark:text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label={searchAriaLabel || placeholder}
          className="w-full min-h-[48px] h-12 pl-11 pr-10 py-2.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[14px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition-colors"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={adminT(adminLanguage, 'dialog.clearSearch')}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={filterAriaLabel || defaultFiltersLabel}
        title={defaultFiltersLabel}
        className={`relative w-12 h-12 min-w-[48px] min-h-[48px] rounded-full shrink-0 inline-flex items-center justify-center border transition active:scale-95 cursor-pointer shadow-2xs ${
          hasActiveFilters
            ? 'bg-[#B7F229] border-[#B7F229] text-[#0B1A2D]'
            : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
        }`}
      >
        <SlidersHorizontal className="w-5 h-5 stroke-[2.2]" />
        {hasActiveFilters && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#0B1A2D] text-[#B7F229] dark:bg-white dark:text-[#0B1A2D] border-2 border-[#F5F7F8] dark:border-[#0B1A2D] text-[10.5px] font-extrabold inline-flex items-center justify-center tabular-nums"
          >
            {activeFiltersCount}
          </span>
        )}
      </button>
    </div>
  );
};

export interface AdminFilterOptionItem<T extends string = string> {
  value: T;
  label: string;
}

export interface AdminFilterOptionGridProps<T extends string = string> {
  label: string;
  options: AdminFilterOptionItem<T>[];
  value: T;
  onChange: (value: T) => void;
  columnsClass?: string;
}

export function AdminFilterOptionGrid<T extends string = string>({
  label,
  options,
  value,
  onChange,
  columnsClass = 'grid-cols-2',
}: AdminFilterOptionGridProps<T>) {
  const labelId = React.useId();
  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2.5">
      <span id={labelId} className={ADMIN_FORM_LABEL_CLASS}>
        {label}
      </span>
      <div className={`grid ${columnsClass} gap-2`}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(opt.value)}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-[14px] border text-[13px] font-bold text-left flex items-center justify-between gap-2 transition cursor-pointer active:scale-[0.98] ${
                isSelected
                  ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#B7F229] dark:border-[#B7F229] dark:text-[#0B1A2D]'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[#64748B]'
              }`}
            >
              <span className="truncate">{opt.label}</span>
              {isSelected && (
                <Check className="w-4 h-4 shrink-0 stroke-[2.5] text-[#B7F229] dark:text-[#0B1A2D]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface AdminFilterFormPageProps {
  eyebrow: string;
  title?: string;
  onBack: () => void;
  onApply: () => void;
  onClear: () => void;
  applyLabel?: string;
  clearLabel?: string;
  children: React.ReactNode;
}

export const AdminFilterFormPage: React.FC<AdminFilterFormPageProps> = ({
  eyebrow,
  title,
  onBack,
  onApply,
  onClear,
  applyLabel,
  clearLabel,
  children,
}) => {
  const { adminLanguage } = useApp();
  const resolvedTitle = title ?? adminT(adminLanguage, 'dialog.filters');
  const resolvedApplyLabel = applyLabel ?? adminT(adminLanguage, 'dialog.apply');
  const resolvedClearLabel = clearLabel ?? adminT(adminLanguage, 'dialog.clear');
  const filterFormId = React.useId();
  useScrollResetOnOpen(true);

  return (
    <div className="max-w-3xl mx-auto w-full pb-36 sm:pb-28 animate-in fade-in duration-150" data-level="2">
      <div className="space-y-5">
        <AdminFormHeader
          title={resolvedTitle}
          eyebrow={eyebrow}
          onBack={onBack}
        />

        <form
          id={filterFormId}
          onSubmit={(e) => {
            e.preventDefault();
            onApply();
          }}
          className="space-y-4"
        >
          {children}
        </form>
      </div>

      <AdminFormFooter
        formId={filterFormId}
        onCancel={onClear}
        cancelLabel={resolvedClearLabel}
        submitLabel={resolvedApplyLabel}
      />
    </div>
  );
};



