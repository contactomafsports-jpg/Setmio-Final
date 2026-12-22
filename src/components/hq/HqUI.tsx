import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  MoreHorizontal,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from 'lucide-react';
import { HqPageArchetype } from './hqRoutes';

/* ============================================================================
   DESIGN TOKENS (Same Setmio design system as Club Admin demo · Light & Dark)
   Rule: ONE lime (#B7F229) primary action per screen in both light & dark modes;
   all secondary buttons, filters, and navigation rows stay neutral.
   ============================================================================ */

export const HQ_CARD_CLASS =
  'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px]';

export const HQ_DIVIDER_LIST_CLASS =
  'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[20px] divide-y divide-[#E5E7EB] dark:divide-[#1A314D] overflow-hidden';

export const HQ_INPUT_CLASS =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-[15px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[14px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition-colors';

export const HQ_FORM_SECTION_CLASS =
  'p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-4 shadow-2xs';

export const HQ_FORM_SECTION_TITLE_CLASS =
  'text-[15px] leading-snug font-bold text-[#0B1A2D] dark:text-white tracking-tight';

export const HQ_FORM_LABEL_CLASS =
  'block text-[13px] leading-snug font-semibold text-[#0B1A2D] dark:text-slate-200 mb-1.5';

export const HQ_FORM_HELPER_CLASS =
  'text-[12px] leading-relaxed font-medium text-[#64748B] dark:text-slate-400';

export const HQ_BTN_PRIMARY =
  'min-h-[48px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 disabled:opacity-50 text-[#0B1A2D] font-bold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';

export const HQ_BTN_SECONDARY =
  'min-h-[48px] px-5 py-2.5 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] disabled:opacity-50 text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap';

export const HQ_BADGE_NEUTRAL =
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap';

export const HQ_BADGE_SUCCESS =
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25 whitespace-nowrap';

export const HQ_BADGE_WARNING =
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap';

export const HQ_BADGE_DANGER =
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/25 whitespace-nowrap';

/* ============================================================================
   HQ SHELL CONTEXT (Scroll-collapsing header title & Detail back coordination)
   ============================================================================ */

interface HqShellState {
  stickyTitle: string;
  isTitleCollapsed: boolean;
  backAction: (() => void) | null;
  statusBadge: React.ReactNode | null;
}

interface HqShellContextValue extends HqShellState {
  pageArchetype: HqPageArchetype;
  isSidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
  setHeaderSync: (patch: Partial<HqShellState>, owner?: symbol) => void;
  clearHeaderSync: (owner: symbol) => void;
}

const HQ_SIDEBAR_STORAGE_KEY = 'setmio_hq_sidebar_collapsed';

const DEFAULT_SHELL_STATE: HqShellState = {
  stickyTitle: '',
  isTitleCollapsed: false,
  backAction: null,
  statusBadge: null,
};

const HqShellContext = createContext<HqShellContextValue>({
  ...DEFAULT_SHELL_STATE,
  pageArchetype: 'principal',
  isSidebarCollapsed: false,
  toggleSidebarCollapsed: () => {},
  setHeaderSync: () => {},
  clearHeaderSync: () => {},
});

function computeIsTitleCollapsed(targetEl: HTMLElement | null): boolean {
  if (typeof window === 'undefined' || !targetEl || !targetEl.isConnected) return false;
  const headerEl = document.querySelector<HTMLElement>('[data-hq-header="true"]');
  const headerRect = headerEl?.getBoundingClientRect();
  const headerBottom = headerRect && headerRect.height > 0 ? Math.max(40, headerRect.bottom) : 56;
  const headingEl = targetEl.matches('h1,h2,h3')
    ? targetEl
    : targetEl.querySelector<HTMLElement>('h1') || targetEl;
  const rect = headingEl.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  return rect.bottom <= headerBottom - 1;
}

function useHqCollapseObserver(
  targetRef: React.RefObject<HTMLElement | null>,
  onChange: (collapsed: boolean) => void,
  syncKey: string
) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useLayoutEffect(() => {
    const el = targetRef.current;
    if (!el) return;

    let lastValue: boolean | null = null;
    let rafId: number | null = null;
    let cancelled = false;

    const evaluate = () => {
      if (cancelled) return;
      const next = computeIsTitleCollapsed(targetRef.current);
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
    const t1 = window.setTimeout(evaluate, 80);
    const t2 = window.setTimeout(evaluate, 220);

    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });
    window.addEventListener('pageshow', scheduleEvaluate);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(scheduleEvaluate, {
        root: null,
        rootMargin: '-54px 0px 0px 0px',
        threshold: [0, 0.25, 0.5, 1],
      });
      io.observe(el);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(r1);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      window.removeEventListener('pageshow', scheduleEvaluate);
      io?.disconnect();
    };
  }, [targetRef, syncKey]);
}

export const HqShellProvider: React.FC<{
  routeKey: string;
  pageArchetype: HqPageArchetype;
  children: React.ReactNode;
}> = ({ routeKey, pageArchetype, children }) => {
  const activeOwnerRef = useRef<symbol | null>(null);
  const lastRouteKeyRef = useRef(routeKey);
  if (lastRouteKeyRef.current !== routeKey) {
    lastRouteKeyRef.current = routeKey;
    activeOwnerRef.current = null;
  }

  const [state, setState] = useState<HqShellState & { routeKey: string }>({
    ...DEFAULT_SHELL_STATE,
    routeKey,
  });

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(HQ_SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebarCollapsed = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(HQ_SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (activeOwnerRef.current !== null) return;
    setState({ ...DEFAULT_SHELL_STATE, routeKey });
  }, [routeKey]);

  const setHeaderSync = useCallback(
    (patch: Partial<HqShellState>, owner?: symbol) => {
      if (owner) {
        const keys = Object.keys(patch);
        const onlyScroll = keys.length > 0 && keys.every((k) => k === 'isTitleCollapsed');
        if (onlyScroll && activeOwnerRef.current && activeOwnerRef.current !== owner) {
          return;
        }
        if (!onlyScroll) activeOwnerRef.current = owner;
      }
      setState((prev) => {
        const base = prev.routeKey === routeKey ? prev : { ...DEFAULT_SHELL_STATE, routeKey };
        return { ...base, ...patch, routeKey };
      });
    },
    [routeKey]
  );

  const clearHeaderSync = useCallback(
    (owner: symbol) => {
      if (activeOwnerRef.current !== owner) return;
      activeOwnerRef.current = null;
      setState({ ...DEFAULT_SHELL_STATE, routeKey });
    },
    [routeKey]
  );

  const effective = state.routeKey === routeKey ? state : DEFAULT_SHELL_STATE;

  const value = useMemo<HqShellContextValue>(
    () => ({
      stickyTitle: effective.stickyTitle,
      isTitleCollapsed: effective.isTitleCollapsed,
      backAction: effective.backAction,
      statusBadge: effective.statusBadge,
      pageArchetype,
      isSidebarCollapsed,
      toggleSidebarCollapsed,
      setHeaderSync,
      clearHeaderSync,
    }),
    [
      effective.stickyTitle,
      effective.isTitleCollapsed,
      effective.backAction,
      effective.statusBadge,
      pageArchetype,
      isSidebarCollapsed,
      toggleSidebarCollapsed,
      setHeaderSync,
      clearHeaderSync,
    ]
  );

  return <HqShellContext.Provider value={value}>{children}</HqShellContext.Provider>;
};

export function useHqShell() {
  return useContext(HqShellContext);
}

export function useHqScrollReset(key: string) {
  useLayoutEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [key]);
}

/* ============================================================================
   PRINCIPAL PAGE TITLE (Collapses smoothly into sticky top bar on scroll)
   ============================================================================ */

export const HqCollapsibleTitle: React.FC<{
  title: string;
  compactTitle?: string;
  eyebrow?: string;
  badge?: React.ReactNode;
  rightSlot?: React.ReactNode;
  onBack?: () => void;
  className?: string;
}> = ({ title, compactTitle, eyebrow, badge, rightSlot, onBack, className = '' }) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('HqCollapsibleTitle');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const hasBack = Boolean(onBack);
  const stableBack = useCallback(() => onBackRef.current?.(), []);
  const { setHeaderSync, clearHeaderSync } = useHqShell();

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: compactTitle || title,
        isTitleCollapsed: computeIsTitleCollapsed(triggerRef.current),
        backAction: hasBack ? stableBack : null,
        statusBadge: null,
      },
      owner
    );
  }, [title, compactTitle, hasBack, stableBack, setHeaderSync, owner]);

  useLayoutEffect(() => () => clearHeaderSync(owner), [clearHeaderSync, owner]);

  const handleCollapse = useCallback(
    (collapsed: boolean) => setHeaderSync({ isTitleCollapsed: collapsed }, owner),
    [setHeaderSync, owner]
  );

  useHqCollapseObserver(triggerRef, handleCollapse, `${title}|${compactTitle || ''}`);

  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0 flex-1 space-y-1">
        {eyebrow && (
          <span className="text-[12.5px] font-semibold text-[#64748B] dark:text-slate-400 block">
            {eyebrow}
          </span>
        )}
        <div ref={triggerRef} className="flex flex-wrap items-center gap-2.5 min-w-0">
          <h1 className="text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
            {title}
          </h1>
          {badge && <div className="shrink-0">{badge}</div>}
        </div>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  );
};

/* ============================================================================
   DETAIL HEADER (Frameless centered pattern matching Club Admin demo)
   No card/container background; centered avatar/image above centered title,
   centered key data, centered pill actions with secondaries in ⋯ menu with text.
   ============================================================================ */

export interface HqDetailAction {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  variant?: 'primary' | 'secondary';
}

export interface HqDetailMenuItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  dividerBefore?: boolean;
}

export const HqDetailHeader: React.FC<{
  title: string;
  compactTitle?: string;
  avatarUrl?: string | null;
  initials?: string;
  icon?: LucideIcon;
  onBack: () => void;
  stickyBadge?: React.ReactNode;
  primaryMeta: React.ReactNode;
  secondaryMeta?: React.ReactNode;
  actions?: HqDetailAction[];
  menuItems?: HqDetailMenuItem[];
}> = ({
  title,
  compactTitle,
  avatarUrl,
  initials,
  icon: FallbackIcon,
  onBack,
  stickyBadge,
  primaryMeta,
  secondaryMeta,
  actions = [],
  menuItems = [],
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('HqDetailHeader');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const stableBack = useCallback(() => onBackRef.current(), []);
  const badgeRef = useRef(stickyBadge);
  badgeRef.current = stickyBadge;
  const { setHeaderSync, clearHeaderSync } = useHqShell();

  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<'left' | 'center' | 'right'>('right');
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setImgError(false), [avatarUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [menuOpen]);

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: compactTitle || title,
        isTitleCollapsed: computeIsTitleCollapsed(titleRef.current),
        backAction: stableBack,
        statusBadge: badgeRef.current ?? null,
      },
      owner
    );
  }, [title, compactTitle, stableBack, setHeaderSync, owner]);

  useLayoutEffect(() => () => clearHeaderSync(owner), [clearHeaderSync, owner]);

  const handleCollapse = useCallback(
    (collapsed: boolean) => setHeaderSync({ isTitleCollapsed: collapsed }, owner),
    [setHeaderSync, owner]
  );

  useHqCollapseObserver(titleRef, handleCollapse, `${title}|${compactTitle || ''}`);

  const toggleMenu = () => {
    if (!menuOpen && menuBtnRef.current && typeof window !== 'undefined') {
      const rect = menuBtnRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      if (rect.right >= 236 && vw - rect.left < 236) setMenuAlign('right');
      else if (vw - rect.left >= 236 && rect.right < 236) setMenuAlign('left');
      else setMenuAlign('center');
    }
    setMenuOpen((prev) => !prev);
  };

  const hasValidAvatar = Boolean(avatarUrl) && !imgError;

  return (
    <header className="w-full pt-1 pb-2 flex flex-col items-center text-center bg-transparent">
      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#0B1A2D] dark:bg-[#0E2239] flex items-center justify-center shrink-0 shadow-2xs">
        {hasValidAvatar ? (
          <img
            src={avatarUrl || ''}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover block"
          />
        ) : FallbackIcon ? (
          <FallbackIcon className="w-8 h-8 sm:w-9 sm:h-9 text-[#B7F229]" strokeWidth={1.9} />
        ) : (
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white dark:text-[#B7F229] select-none">
            {initials || 'HQ'}
          </span>
        )}
      </div>

      <h1
        ref={titleRef}
        className="mt-3.5 text-[24px] sm:text-[28px] leading-[1.18] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white text-center break-words max-w-2xl"
      >
        {title}
      </h1>

      <div className="mt-1.5 space-y-1 max-w-xl mx-auto px-1">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] sm:text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 leading-snug">
          {primaryMeta}
        </div>
        {secondaryMeta && (
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-medium text-[#64748B] dark:text-slate-400 leading-snug">
            {secondaryMeta}
          </div>
        )}
      </div>

      {(actions.length > 0 || menuItems.length > 0) && (
        <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2 w-full">
          {actions.map((act) => {
            const Icon = act.icon;
            const cls =
              act.variant === 'primary'
                ? 'min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap'
                : 'min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap';

            if (act.href) {
              return (
                <a key={act.id} href={act.href} target={act.target} rel={act.rel} className={cls}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{act.label}</span>
                </a>
              );
            }
            return (
              <button key={act.id} type="button" onClick={act.onClick} className={cls}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{act.label}</span>
              </button>
            );
          })}

          {menuItems.length > 0 && (
            <div className="relative" ref={menuWrapRef}>
              <button
                ref={menuBtnRef}
                type="button"
                onClick={toggleMenu}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Más opciones"
                className="min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" />
                <span>Más</span>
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
                    const itemCls =
                      'w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer';
                    return (
                      <React.Fragment key={item.id}>
                        {item.dividerBefore && (
                          <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />
                        )}
                        {item.href ? (
                          <a
                            href={item.href}
                            target={item.target}
                            rel={item.rel}
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                            className={itemCls}
                          >
                            {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-slate-300" />}
                            <span>{item.label}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMenuOpen(false);
                              item.onClick?.();
                            }}
                            className={itemCls}
                          >
                            {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0 text-[#64748B] dark:text-slate-300" />}
                            <span>{item.label}</span>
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
   FORM HEADER & FIXED FOOTER (Matches Club Admin formulario archetype)
   ============================================================================ */

export const HqFormHeader: React.FC<{
  title: string;
  eyebrow?: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, eyebrow, onBack, rightSlot }) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('HqFormHeader');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const stableBack = useCallback(() => onBackRef.current(), []);
  const { setHeaderSync, clearHeaderSync } = useHqShell();

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: title,
        isTitleCollapsed: computeIsTitleCollapsed(sentinelRef.current),
        backAction: stableBack,
        statusBadge: null,
      },
      owner
    );
  }, [title, stableBack, setHeaderSync, owner]);

  useLayoutEffect(() => () => clearHeaderSync(owner), [clearHeaderSync, owner]);

  const handleCollapse = useCallback(
    (collapsed: boolean) => setHeaderSync({ isTitleCollapsed: collapsed }, owner),
    [setHeaderSync, owner]
  );

  useHqCollapseObserver(sentinelRef, handleCollapse, title);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-xs font-bold inline-flex items-center gap-2 transition active:scale-95 cursor-pointer shrink-0"
          aria-label="Volver"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
          <span>Volver</span>
        </button>
        {rightSlot && <div className="flex flex-wrap items-center justify-end gap-2">{rightSlot}</div>}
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

export const HqSwitchRow: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
  compact?: boolean;
}> = ({ label, description, checked, onChange, ariaLabel, compact = false }) => (
  <div
    className={`flex items-start sm:items-center justify-between gap-3 ${
      compact ? 'py-2' : 'py-3 first:pt-0 last:pb-0'
    }`}
  >
    <div className="min-w-0 flex-1 space-y-0.5">
      <div className={`${compact ? 'text-[12.5px]' : 'text-[13.5px]'} font-semibold text-[#0B1A2D] dark:text-slate-100 leading-snug break-words`}>
        {label}
      </div>
      {description && <p className={HQ_FORM_HELPER_CLASS}>{description}</p>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      onClick={() => onChange(!checked)}
      className={`w-10 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer flex items-center mt-0.5 sm:mt-0 ${
        checked
          ? 'bg-[#0B1A2D] border border-[#0B1A2D] dark:bg-[#0B1A2D] dark:border-[#B7F229]/60'
          : 'bg-[#E5E7EB] border border-[#E5E7EB] dark:bg-[#071220] dark:border-[#1A314D]'
      }`}
    >
      <span
        className={`block w-4 h-4 rounded-full transition-transform ${
          checked
            ? 'translate-x-4 bg-[#B7F229]'
            : 'translate-x-0 bg-white dark:bg-[#64748B]'
        }`}
      />
    </button>
  </div>
);

export const HqFormFooter: React.FC<{
  summaryLeft?: React.ReactNode;
  summaryRight?: React.ReactNode;
  onCancel: () => void;
  cancelLabel?: string;
  submitLabel: string;
  formId?: string;
  onSubmitClick?: () => void;
  disabled?: boolean;
}> = ({
  summaryLeft,
  summaryRight,
  onCancel,
  cancelLabel = 'Cancelar',
  submitLabel,
  formId,
  onSubmitClick,
  disabled,
}) => {
  const { isSidebarCollapsed } = useHqShell();
  return (
    <footer
      className={`fixed bottom-0 left-0 right-0 ${
        isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
      } z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#1A314D] px-4 py-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] transition-[left] duration-200`}
    >
      <div className="max-w-3xl mx-auto space-y-2.5">
        {(summaryLeft || summaryRight) && (
          <div className="flex items-start justify-between gap-2 text-[13px] min-w-0">
            <div className="font-medium text-[#64748B] dark:text-slate-300 break-words min-w-0">
              {summaryLeft}
            </div>
            {summaryRight && (
              <div className="font-extrabold text-[17px] text-[#0B1A2D] dark:text-white tabular-nums shrink-0 text-right">
                {summaryRight}
              </div>
            )}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            onClick={onCancel}
            className="w-full min-h-[48px] px-4 py-2 rounded-full bg-[#F5F7F8] hover:bg-[#E5E7EB]/70 dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-sm border border-[#E5E7EB] dark:border-[#1A314D] transition cursor-pointer inline-flex items-center justify-center text-center leading-tight"
          >
            {cancelLabel}
          </button>
          <button
            type={formId ? 'submit' : 'button'}
            form={formId}
            onClick={onSubmitClick}
            disabled={disabled}
            className="w-full min-h-[48px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 disabled:opacity-50 text-[#0B1A2D] font-extrabold text-sm shadow-xs transition cursor-pointer inline-flex items-center justify-center text-center leading-tight"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </footer>
  );
};

/* ============================================================================
   KPI CARDS & STRIP (All values derived, zero hardcoded invented deltas)
   ============================================================================ */

export interface HqKPIItem {
  id: string;
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  onClick?: () => void;
}

export const HqKPIStrip: React.FC<{ items: HqKPIItem[]; className?: string }> = ({
  items,
  className = '',
}) => {
  if (!items.length) return null;
  const count = items.length;
  const isThreeCompact = count === 3;
  const cols =
    count === 1
      ? 'grid-cols-1'
      : count === 2
        ? 'grid-cols-2'
        : isThreeCompact
          ? 'grid-cols-3'
          : 'grid-cols-2 lg:grid-cols-4';

  const gap = isThreeCompact ? 'gap-2 sm:gap-3.5' : 'gap-2.5 sm:gap-3.5';

  return (
    <div className={`grid ${cols} ${gap} items-stretch ${className}`}>
      {items.map((item) => {
        const Icon = item.icon;
        const cls = [
          'col-span-1 w-full h-full min-w-0 text-left bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-start transition',
          isThreeCompact
            ? 'rounded-[18px] sm:rounded-[20px] px-2.5 py-2.5 sm:px-4 sm:py-3.5'
            : 'rounded-[18px] sm:rounded-[20px] px-3 py-3 sm:p-4',
          item.onClick
            ? 'cursor-pointer hover:border-[#0B1A2D]/30 dark:hover:border-[#64748B]/60 active:scale-[0.99]'
            : '',
        ]
          .filter(Boolean)
          .join(' ');

        const content = (
          <>
            {Icon && (
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-[9px] bg-[#E5E7EB] text-[#0B1A2D] dark:bg-[#1A314D] dark:text-slate-100 flex items-center justify-center shrink-0"
              >
                <Icon className="w-[15px] h-[15px]" strokeWidth={2} />
              </div>
            )}
            <div className={`${Icon ? (isThreeCompact ? 'mt-1.5 sm:mt-2' : 'mt-2') : ''} min-w-0`}>
              <span
                className={`block leading-[1.15] font-extrabold text-[#0B1A2D] dark:text-white tabular-nums whitespace-nowrap ${
                  isThreeCompact
                    ? 'text-[clamp(14px,3.8vw,19px)] sm:text-[21px]'
                    : 'text-[clamp(16px,4.4vw,22px)] sm:text-[23px]'
                }`}
              >
                {item.value}
              </span>
            </div>
            <div className="mt-1 flex-1 flex flex-col justify-between gap-0.5 min-w-0">
              <span
                className={`font-bold uppercase text-[#64748B] dark:text-slate-400 leading-[1.2] break-normal ${
                  isThreeCompact
                    ? 'text-[9.5px] sm:text-[10.5px] tracking-[0.015em] sm:tracking-wider'
                    : 'text-[10px] sm:text-[10.5px] tracking-[0.03em] sm:tracking-wider'
                }`}
              >
                {item.label}
              </span>
              {item.hint && (
                <p
                  className={`font-medium text-[#64748B] dark:text-slate-400 leading-[1.2] break-normal ${
                    isThreeCompact ? 'text-[10.5px] sm:text-[11.5px]' : 'text-[11px] sm:text-[11.5px]'
                  }`}
                >
                  {item.hint}
                </p>
              )}
            </div>
          </>
        );

        return item.onClick ? (
          <button key={item.id} type="button" onClick={item.onClick} className={cls}>
            {content}
          </button>
        ) : (
          <div key={item.id} className={cls}>
            {content}
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
   UNIFIED SEARCH + FILTER PAGE PATTERN (Matches Club Admin demo)
   ============================================================================ */

export const HqSearchFilterRow: React.FC<{
  searchValue: string;
  onSearchChange: (val: string) => void;
  placeholder: string;
  onOpenFilters: () => void;
  activeFiltersCount?: number;
}> = ({ searchValue, onSearchChange, placeholder, onOpenFilters, activeFiltersCount = 0 }) => {
  const hasFilters = activeFiltersCount > 0;
  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className="relative flex-1 min-w-0">
        <Search className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full min-h-[48px] h-12 pl-10 pr-9 py-2.5 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[13.5px] sm:text-[14px] font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#B7F229] transition-colors"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Limpiar búsqueda"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={hasFilters ? `Filtros (${activeFiltersCount} activos)` : 'Filtros'}
        title="Filtros"
        className={`relative w-12 h-12 min-w-[48px] min-h-[48px] rounded-full shrink-0 inline-flex items-center justify-center border transition active:scale-95 cursor-pointer shadow-2xs ${
          hasFilters
            ? 'bg-[#0B1A2D] border-[#0B1A2D] text-white dark:bg-[#1A314D] dark:border-[#64748B] dark:text-white'
            : 'bg-white dark:bg-[#0E2239] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
        }`}
      >
        <SlidersHorizontal className="w-5 h-5 stroke-[2.2]" />
        {hasFilters && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#B7F229] text-[#0B1A2D] border-2 border-[#F5F7F8] dark:border-[#0B1A2D] text-[10.5px] font-extrabold inline-flex items-center justify-center tabular-nums"
          >
            {activeFiltersCount}
          </span>
        )}
      </button>
    </div>
  );
};

export interface HqFilterOption<T extends string = string> {
  value: T;
  label: string;
}

export function HqFilterOptionGrid<T extends string = string>({
  label,
  options,
  value,
  onChange,
  columnsClass = 'grid-cols-2',
}: {
  label: string;
  options: HqFilterOption<T>[];
  value: T;
  onChange: (val: T) => void;
  columnsClass?: string;
}) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="space-y-2.5">
      <span id={id} className={HQ_FORM_LABEL_CLASS}>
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
              className={`min-h-[46px] px-3.5 py-2.5 rounded-[15px] border text-[13px] font-bold text-left flex items-center justify-between gap-2 transition cursor-pointer active:scale-[0.98] min-w-0 ${
                isSelected
                  ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D] dark:border-[#64748B] dark:text-[#FFFFFF]'
                  : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:border-[#64748B]'
              }`}
            >
              <span className={`min-w-0 break-words leading-snug ${isSelected ? 'text-[#FFFFFF]' : 'text-[#0B1A2D] dark:text-slate-200'}`}>
                {opt.label}
              </span>
              {isSelected && <Check className="w-4 h-4 shrink-0 stroke-[2.5] text-[#FFFFFF]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const HqFilterFormPage: React.FC<{
  eyebrow: string;
  title?: string;
  onBack: () => void;
  onApply: () => void;
  onClear: () => void;
  canClear?: boolean;
  children: React.ReactNode;
}> = ({ eyebrow, title = 'Filtros', onBack, onApply, onClear, canClear = true, children }) => {
  useHqScrollReset(`filter-${eyebrow}-${title}`);
  const formId = 'hq-filter-form';
  return (
    <div className="space-y-5 pb-32 max-w-3xl mx-auto">
      <HqFormHeader
        title={title}
        eyebrow={eyebrow}
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={onClear}
            disabled={!canClear}
            className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpiar filtros</span>
          </button>
        }
      />
      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          onApply();
        }}
        className={`${HQ_FORM_SECTION_CLASS} space-y-6`}
      >
        {children}
      </form>
      <HqFormFooter
        formId={formId}
        onCancel={onBack}
        cancelLabel="Cancelar"
        submitLabel="Aplicar filtros"
      />
    </div>
  );
};

/* ============================================================================
   TASK SHEET (Bottom sheet for mobile "Más" and Account menu)
   ============================================================================ */

export const HqTaskSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[105] flex items-end justify-center bg-[#071220]/70 backdrop-blur-xs p-0 sm:px-4 sm:pt-6"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88dvh] bg-white dark:bg-[#0E2239] border-t sm:border-x border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] border-b-0 shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 duration-200 motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D] mx-auto mt-2.5 shrink-0" />
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] leading-snug font-bold text-[#0B1A2D] dark:text-white break-words">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 break-words">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};

/* ============================================================================
   READ-ONLY INFO ROW (Clean key/value rows inside detail cards)
   ============================================================================ */

export const HqInfoRow: React.FC<{
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}> = ({ label, value, mono = false }) => (
  <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-left">
    <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 shrink-0">
      {label}
    </span>
    <span
      className={`text-[13.5px] font-semibold text-[#0B1A2D] dark:text-white break-words sm:text-right ${
        mono ? 'font-mono text-[12.5px]' : ''
      }`}
    >
      {value}
    </span>
  </div>
);
