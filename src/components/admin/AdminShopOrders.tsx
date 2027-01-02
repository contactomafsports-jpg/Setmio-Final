import React, { useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types/database';
import { formatDateDdMmYyyy, getRelativeIsoDate } from '../../lib/format';
import padelRacketVertexImg from '../../assets/images/padel_racket_vertex_1794765127055.jpg';
import padelBallsHeadImg from '../../assets/images/padel_balls_head_1794765127966.jpg';
import padelRacketNoxImg from '../../assets/images/padel_racket_nox_1794765127749.jpg';
import padelShoesAsicsImg from '../../assets/images/padel_shoes_asics_1794765128696.jpg';
import {
  ShoppingBag,
  Package,
  Plus,
  CheckCircle2,
  TrendingUp,
  Search,
  DollarSign,
  ArrowUpRight,
  Check,
  Tag,
  Boxes,
  Percent,
  User,
  CreditCard,
  Wallet,
  Banknote,
  Receipt,
  Printer,
  Building2,
  Eye,
  Share2,
  Edit3,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Trash2,
  Upload,
  Star,
  Clock,
  Euro,
  ChevronRight,
  MoreHorizontal,
} from 'lucide-react';
import { getMemberRoleLabel } from '../../lib/demoMetrics';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_CHOICE_SUB_CLASS,
  ADMIN_FORM_CHOICE_TITLE_CLASS,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  AdminFormSection,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  computeIsHeaderTitleCollapsed,
  useAdminShell,
  useHeaderCollapseObserver,
} from './AdminUI';
import {
  adminT,
  formatAdminCurrency,
  formatAdminNumber,
  getAdminLocaleTag,
  localizeAdminDemoText,
} from '../../lib/adminI18n';
import { buildClubAdminPath, cleanVenueShortName, localizeVenueName } from '../../lib/bookingStatus';
import { AdminDocumentViewer, AdminDocumentPayload } from './AdminDocumentViewer';

export interface ShopOrder {
  id: string;
  customerName: string;
  customerType: 'member' | 'walk_in';
  memberNum?: string;
  items: {
    productId: string;
    productName: string;
    category: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  totalAmount: number;
  paymentMethod: 'card' | 'cash' | 'wallet' | 'direct_debit';
  status: 'entregado' | 'preparado' | 'pendiente' | 'cancelado';
  createdAt: string;
  venueId?: string;
  venueName?: string;
  notes?: string;
}

function extractOrderIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/gestion\/tienda\/pedidos\/([^/?#]+)/);
  if (!match) return null;
  const raw = match[1];
  if (!raw || raw === 'nuevo' || raw === 'nuevo-pedido') return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

interface ShopOrderDetailHeaderProps {
  order: ShopOrder;
  statusLabel: string;
  statusBadgeClass: string;
  statusOptions: { value: ShopOrder['status']; label: string }[];
  formattedTotal: string;
  formattedDate: string;
  venueLabel: string;
  paymentLabel: string;
  moreLabel: string;
  moreAriaLabel: string;
  viewTicketLabel: string;
  shareLabel: string;
  viewCustomerLabel: string;
  statusSectionLabel: string;
  advanceLabel: string | null;
  advanceStatus: ShopOrder['status'] | null;
  onBack: () => void;
  onAdvanceStatus: (status: ShopOrder['status']) => void;
  onViewTicket: () => void;
  onShare: () => void;
  onViewCustomer: (() => void) | null;
}

const ShopOrderDetailHeader: React.FC<ShopOrderDetailHeaderProps> = ({
  order,
  statusLabel,
  statusBadgeClass,
  statusOptions,
  formattedTotal,
  formattedDate,
  venueLabel,
  paymentLabel,
  moreLabel,
  moreAriaLabel,
  viewTicketLabel,
  shareLabel,
  viewCustomerLabel,
  statusSectionLabel,
  advanceLabel,
  advanceStatus,
  onBack,
  onAdvanceStatus,
  onViewTicket,
  onShare,
  onViewCustomer,
}) => {
  const titleTriggerRef = useRef<HTMLHeadingElement>(null);
  const ownerRef = useRef<symbol | null>(null);
  if (!ownerRef.current) ownerRef.current = Symbol('ShopOrderDetailHeader');
  const owner = ownerRef.current;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const stableBackAction = useCallback(() => {
    onBackRef.current();
  }, []);
  const { setHeaderSync, clearHeaderSync } = useAdminShell();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<'left' | 'center' | 'right'>('right');
  const menuWrapperRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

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

  useLayoutEffect(() => {
    setHeaderSync(
      {
        stickyTitle: order.id,
        isTitleCollapsed: computeIsHeaderTitleCollapsed(titleTriggerRef.current),
        backAction: stableBackAction,
        hasEmbeddedDetail: true,
        heroOverlayHeader: false,
        bannerOverlayHeader: false,
        seamlessHeaderSurface: false,
        stickyAvatarUrl: null,
        stickyAvatarInitials: null,
        pageArchetypeOverride: 'detalle',
        statusBadge: (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold uppercase shrink-0 ${statusBadgeClass}`}
          >
            {statusLabel}
          </span>
        ),
      },
      owner
    );
  }, [order.id, order.status, statusLabel, statusBadgeClass, setHeaderSync, stableBackAction, owner]);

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
    `${order.id}|${order.status}`
  );

  const toggleMenu = () => {
    if (!menuOpen && menuButtonRef.current && typeof window !== 'undefined') {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const menuWidth = 224;
      if (rect.right - menuWidth >= 12) {
        setMenuAlign('right');
      } else if (rect.left + menuWidth <= vw - 12) {
        setMenuAlign('left');
      } else {
        setMenuAlign('center');
      }
    }
    setMenuOpen((prev) => !prev);
  };

  return (
    <header className="pt-2 pb-5 px-2 flex flex-col items-center text-center">
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wide ${statusBadgeClass}`}
      >
        {statusLabel}
      </span>

      <h1
        ref={titleTriggerRef}
        className="mt-3 text-[26px] sm:text-[30px] leading-[1.12] font-extrabold tracking-tight tabular-nums text-[#0B1A2D] dark:text-white break-words"
      >
        {order.id}
      </h1>

      <div className="mt-2.5 text-[34px] sm:text-[38px] leading-none font-extrabold tabular-nums tracking-tight text-[#0B1A2D] dark:text-white">
        {formattedTotal}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] font-medium text-[#64748B] dark:text-slate-400">
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{formattedDate}</span>
        </span>
        <span aria-hidden="true">·</span>
        <span>{venueLabel}</span>
        <span aria-hidden="true">·</span>
        <span>{paymentLabel}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-sm font-bold text-[#0B1A2D] dark:text-slate-100">
        {onViewCustomer ? (
          <button
            type="button"
            onClick={onViewCustomer}
            className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#64748B] dark:text-[#B7F229] shrink-0" />
            <span>{order.customerName}</span>
            {order.memberNum && (
              <span className="text-xs font-bold text-[#64748B] dark:text-[#B7F229] tabular-nums">
                #{order.memberNum}
              </span>
            )}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
            <span>{order.customerName}</span>
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 w-full">
        {advanceStatus && advanceLabel ? (
          <button
            type="button"
            onClick={() => onAdvanceStatus(advanceStatus)}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{advanceLabel}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onViewTicket}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
          >
            <Receipt className="w-4 h-4 shrink-0" />
            <span>{viewTicketLabel}</span>
          </button>
        )}

        <div className="relative" ref={menuWrapperRef}>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={moreAriaLabel}
            className="min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-2xs whitespace-nowrap"
          >
            <MoreHorizontal className="w-4 h-4 shrink-0" />
            <span>{moreLabel}</span>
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
              {advanceStatus && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onViewTicket();
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <Printer className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                  <span>{viewTicketLabel}</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onShare();
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
              >
                <Share2 className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                <span>{shareLabel}</span>
              </button>

              {onViewCustomer && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onViewCustomer();
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center gap-2.5 text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                >
                  <User className="w-4 h-4 shrink-0 text-[#64748B] dark:text-[#B7F229]" />
                  <span>{viewCustomerLabel}</span>
                </button>
              )}

              <div className="my-1 border-t border-[#E5E7EB] dark:border-[#1A314D]" />
              <div className="px-3.5 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                {statusSectionLabel}
              </div>
              {statusOptions.map((opt) => {
                const isActive = opt.value === order.status;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      if (!isActive) onAdvanceStatus(opt.value);
                    }}
                    className={`w-full min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-xs font-bold flex items-center justify-between gap-2.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                        : 'text-[#0B1A2D] dark:text-slate-100 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

interface OrderItem {
  product: Product;
  quantity: number;
}

interface ShopCustomerOption {
  id: string;
  name: string;
  memberNum: string;
  balance: number;
  email: string;
}

const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

const parseShopOrderDate = (createdAt: string): Date => {
  const now = new Date();
  const raw = (createdAt || '').trim();
  const lower = raw.toLowerCase();
  if (!raw || lower.includes('ahora') || lower.startsWith('hoy')) {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (lower.startsWith('ayer')) {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  }
  const isoMatch = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const dateMatch = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dateMatch) {
    return new Date(Number(dateMatch[3]), Number(dateMatch[2]) - 1, Number(dateMatch[1]));
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const parseShopOrderRecencyScore = (createdAt: string): number => {
  const raw = (createdAt || '').trim();
  const lower = raw.toLowerCase();
  if (lower.includes('ahora')) return 900_000_000;
  const timeMatch = raw.match(/(\d{1,2}):(\d{2})/);
  const minutesOfDay = timeMatch ? Number(timeMatch[1]) * 60 + Number(timeMatch[2]) : 0;
  if (lower.startsWith('hoy')) return 500_000_000 + minutesOfDay;
  if (lower.startsWith('ayer')) return 400_000_000 + minutesOfDay;
  const dateMatch = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dateMatch) {
    const day = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const year = Number(dateMatch[3]);
    return year * 10_000 + month * 100 + day;
  }
  return 0;
};

const SHOP_CURRENT_YEAR = getRelativeIsoDate(0).slice(0, 4);

const clampTodayOrderTime = (preferredHm: string): string => {
  const [hStr, mStr] = preferredHm.split(':');
  const preferredMin = Number(hStr) * 60 + Number(mStr);
  const now = new Date();
  const safeNowMin = Math.max(0, now.getHours() * 60 + now.getMinutes() - 5);
  const chosenMin = Math.min(preferredMin, safeNowMin);
  const hh = String(Math.floor(chosenMin / 60)).padStart(2, '0');
  const mm = String(chosenMin % 60).padStart(2, '0');
  return `${hh}:${mm}`;
};

const INITIAL_ORDERS: ShopOrder[] = [
  {
    id: `PED-${SHOP_CURRENT_YEAR}-804`,
    customerName: 'Carlos Méndez',
    customerType: 'member',
    memberNum: 'SM-408',
    items: [
      { productId: 'prod-1', productName: 'Bullpadel Vertex 04 2026', category: 'palas', quantity: 1, unitPrice: 289.95, subtotal: 289.95 },
      { productId: 'prod-4', productName: 'Tripack Pelotas Head Padel Pro S (3 botes)', category: 'accesorios', quantity: 2, unitPrice: 18.5, subtotal: 37.0 },
    ],
    totalAmount: 326.95,
    paymentMethod: 'card',
    status: 'entregado',
    createdAt: 'Ayer, 12:45',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    notes: `Recogido en mostrador de tienda. Factura FAC-${SHOP_CURRENT_YEAR}-00104.`,
  },
  {
    id: `PED-${SHOP_CURRENT_YEAR}-803`,
    customerName: 'Laura Gómez',
    customerType: 'member',
    memberNum: 'SM-410',
    items: [
      { productId: 'prod-3', productName: 'Asics Gel-Resolution Padel Clay', category: 'zapatillas', quantity: 1, unitPrice: 139.95, subtotal: 139.95 },
    ],
    totalAmount: 139.95,
    paymentMethod: 'wallet',
    status: 'preparado',
    createdAt: `Hoy, ${clampTodayOrderTime('11:20')}`,
    venueId: 'venue-coruna',
    venueName: 'Sede A Coruña',
    notes: 'Preparado en recepción para entrega antes de su partido.',
  },
  {
    id: `PED-${SHOP_CURRENT_YEAR}-799`,
    customerName: 'Lucas Piñeiro',
    customerType: 'member',
    memberNum: 'SM-415',
    items: [
      { productId: 'prod-4', productName: 'Tripack Pelotas Head Padel Pro S (3 botes)', category: 'accesorios', quantity: 2, unitPrice: 18.5, subtotal: 37.0 },
    ],
    totalAmount: 37.0,
    paymentMethod: 'card',
    status: 'entregado',
    createdAt: `Hoy, ${clampTodayOrderTime('10:15')}`,
    venueId: 'venue-vigo',
    venueName: 'Sede Vigo',
    notes: 'Recogido en recepción de Arena Rías Baixas.',
  },
  {
    id: `PED-${SHOP_CURRENT_YEAR}-802`,
    customerName: 'Diego Soto',
    customerType: 'member',
    memberNum: 'SM-409',
    items: [
      { productId: 'prod-4', productName: 'Tripack Pelotas Head Padel Pro S (3 botes)', category: 'accesorios', quantity: 4, unitPrice: 18.5, subtotal: 74.0 },
    ],
    totalAmount: 74.0,
    paymentMethod: 'direct_debit',
    status: 'entregado',
    createdAt: 'Ayer, 18:30',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
  },
  {
    id: `PED-${SHOP_CURRENT_YEAR}-801`,
    customerName: 'Cliente Mostrador (Venta Rápida)',
    customerType: 'walk_in',
    items: [
      { productId: 'prod-4', productName: 'Tripack Pelotas Head Padel Pro S (3 botes)', category: 'accesorios', quantity: 2, unitPrice: 18.5, subtotal: 37.0 },
    ],
    totalAmount: 37.0,
    paymentMethod: 'cash',
    status: 'entregado',
    createdAt: 'Ayer, 16:15',
    venueId: 'venue-santiago',
    venueName: 'Sede Santiago',
  },
  {
    id: `PED-${SHOP_CURRENT_YEAR}-800`,
    customerName: 'Marcos Varela',
    customerType: 'member',
    memberNum: 'SM-411',
    items: [
      { productId: 'prod-2', productName: 'Nox AT10 Genius 18K Agustín Tapia', category: 'palas', quantity: 1, unitPrice: 279.0, subtotal: 279.0 },
    ],
    totalAmount: 279.0,
    paymentMethod: 'card',
    status: 'pendiente',
    createdAt: formatDateDdMmYyyy(getRelativeIsoDate(-4)),
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    notes: 'Pendiente de llegada de almacén centralizado.',
  },
];

const LOCAL_PRODUCT_IMAGE_MAP: Record<string, string> = {
  'prod-1': padelRacketVertexImg,
  'prod-2': padelRacketNoxImg,
  'prod-3': padelShoesAsicsImg,
  'prod-4': padelBallsHeadImg,
};

const CLUB_MEDIA_PRESETS: { id: string; labelKey: string; url: string }[] = [
  { id: 'preset-vertex', labelKey: 'shop.preset.vertex', url: padelRacketVertexImg },
  { id: 'preset-nox', labelKey: 'shop.preset.nox', url: padelRacketNoxImg },
  { id: 'preset-shoes', labelKey: 'shop.preset.shoes', url: padelShoesAsicsImg },
  { id: 'preset-balls', labelKey: 'shop.preset.balls', url: padelBallsHeadImg },
];

const getFallbackProductImage = (category: Product['category'] | string) => {
  switch (category) {
    case 'palas':
      return padelRacketVertexImg;
    case 'zapatillas':
    case 'ropa':
      return padelShoesAsicsImg;
    case 'accesorios':
    case 'paleteros':
    default:
      return padelBallsHeadImg;
  }
};

interface ProductThumbProps {
  src?: string;
  alt: string;
  className?: string;
  category?: string;
}

const ProductThumb: React.FC<ProductThumbProps> = ({ src, alt, className = 'w-11 h-11 rounded-xl', category = 'palas' }) => {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = !hasError && src ? src : getFallbackProductImage(category);

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] shrink-0 flex items-center justify-center ${className}`}>
      {!hasError ? (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <ShoppingBag className="w-5 h-5 text-[#0B1A2D] dark:text-[#B7F229] opacity-60" />
      )}
    </div>
  );
};

export interface NewShopProductSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewShopProductSheet: React.FC<NewShopProductSheetProps> = ({ isOpen, onClose }) => {
  const {
    products,
    addProduct,
    updateProduct,
    editingShopProductId,
    setEditingShopProductId,
    triggerDemoToast,
    currentTenant,
    getAccessibleVenues,
    isMultiVenue,
    selectedVenueId,
    adminLanguage,
  } = useApp();

  const st = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtMoney = (value: number, decimals = 2) =>
    formatAdminCurrency(adminLanguage, value, 'EUR', decimals);

  const realVenues = useMemo(
    () => getAccessibleVenues().filter((v) => v.id !== 'all'),
    [getAccessibleVenues]
  );
  const defaultVenueId =
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const editingProduct = useMemo(
    () => (editingShopProductId ? products.find((p) => p.id === editingShopProductId) || null : null),
    [editingShopProductId, products]
  );

  const makeBlankForm = () => ({
    name: '',
    brand: 'Bullpadel',
    category: 'palas' as Product['category'],
    price: 180,
    costPrice: 110,
    stock: 8,
    targetVenue: defaultVenueId,
    imageUrl: padelRacketVertexImg,
    description: st('shop.form.defaultDesc'),
  });

  const [form, setForm] = useState(makeBlankForm);
  const [galleryImages, setGalleryImages] = useState<string[]>([padelRacketVertexImg]);
  const [newMediaUrl, setNewMediaUrl] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      const resolvedPrimary = editingProduct.imageUrl || getFallbackProductImage(editingProduct.category);
      const initialGallery =
        editingProduct.images && editingProduct.images.length > 0
          ? editingProduct.images
          : [resolvedPrimary];
      setForm({
        name: editingProduct.name,
        brand: editingProduct.brand,
        category: editingProduct.category,
        price: editingProduct.price,
        costPrice: Math.round(editingProduct.price * 0.58),
        stock: editingProduct.stock,
        targetVenue: editingProduct.venueId || defaultVenueId,
        imageUrl: initialGallery[0] || resolvedPrimary,
        description: editingProduct.description || '',
      });
      setGalleryImages(initialGallery);
      setNewMediaUrl('');
    } else {
      setForm(makeBlankForm());
      setGalleryImages([padelRacketVertexImg]);
      setNewMediaUrl('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingProduct, defaultVenueId]);

  const moveGalleryItem = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= galleryImages.length) return;
    setGalleryImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const setGalleryCover = (index: number) => {
    if (index <= 0 || index >= galleryImages.length) return;
    setGalleryImages((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      return [selected, ...copy];
    });
  };

  const removeGalleryItem = (index: number) => {
    setGalleryImages((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleAddMediaUrl = () => {
    const trimmed = newMediaUrl.trim();
    if (!trimmed) return;
    if (!galleryImages.includes(trimmed)) {
      setGalleryImages((prev) => [...prev, trimmed]);
    }
    setNewMediaUrl('');
  };

  const handleUploadMediaFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setGalleryImages((prev) =>
            prev.includes(reader.result as string) ? prev : [...prev, reader.result as string]
          );
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleClose = () => {
    setEditingShopProductId(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      triggerDemoToast(st('shop.toast.nameRequiredTitle'), st('shop.toast.nameRequiredDesc'), 'warning');
      return;
    }

    const cleanedGallery = galleryImages.map((u) => u.trim()).filter(Boolean);
    const resolvedGallery =
      cleanedGallery.length > 0 ? cleanedGallery : [getFallbackProductImage(form.category)];
    const resolvedImg = resolvedGallery[0];

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: form.name.trim(),
        brand: form.brand.trim() || currentTenant.name,
        category: form.category,
        price: Number(form.price) || 0,
        stock: Math.max(0, Number(form.stock) || 0),
        imageUrl: resolvedImg,
        images: resolvedGallery,
        description: form.description.trim(),
        venueId: form.targetVenue,
      });
      triggerDemoToast(
        st('shop.toast.prodUpdatedTitle'),
        st('shop.toast.prodUpdatedDesc', { name: form.name.trim(), count: resolvedGallery.length }),
        'success'
      );
    } else {
      addProduct({
        name: form.name.trim(),
        brand: form.brand.trim() || currentTenant.name,
        category: form.category,
        price: Number(form.price) || 0,
        stock: Math.max(0, Number(form.stock) || 0),
        imageUrl: resolvedImg,
        images: resolvedGallery,
        description: form.description.trim(),
        isFeatured: true,
        venueId: form.targetVenue,
        specs: {
          Forma: 'Lágrima',
          Balance: 'Medio',
          Peso: '365 gr',
          Núcleo: 'Goma EVA Pro',
          Marco: 'Carbono 100%',
          Nivel: 'Competición',
        },
      });
      triggerDemoToast(
        st('shop.toast.prodCreatedTitle'),
        st('shop.toast.prodCreatedDesc', { name: form.name.trim(), count: resolvedGallery.length }),
        'success'
      );
    }

    handleClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={editingProduct ? st('shop.form.titleEdit') : st('shop.form.titleNew')}
      eyebrow={st('shop.eyebrow')}
      summaryLeft={`${form.brand || st('shop.form.summaryFallback')} · ${Number(form.stock) || 0} ${st('shop.unit.plural')}`}
      summaryRight={fmtMoney(Number(form.price) || 0)}
      submitLabel={editingProduct ? st('shop.form.saveEdit') : st('shop.form.saveNew')}
      formId="new-shop-product-sheet-form"
    >
      <form
        id="new-shop-product-sheet-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <AdminFormSection title={st('shop.form.sectionTitle')}>
        <div>
          <label className={ADMIN_FORM_LABEL_CLASS}>
            {st('shop.form.name')}
          </label>
          <input
            type="text"
            required
            placeholder={st('shop.form.namePh')}
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className={`${ADMIN_INPUT_CLASS} font-semibold`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.brand')}</label>
            <input
              type="text"
              required
              value={form.brand}
              onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.category')}</label>
            <select
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as Product['category'] }))}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="palas">{st('shop.cat.palas')}</option>
              <option value="zapatillas">{st('shop.cat.zapatillas')}</option>
              <option value="ropa">{st('shop.cat.ropa')}</option>
              <option value="accesorios">{st('shop.cat.accesoriosForm')}</option>
              <option value="paleteros">{st('shop.cat.paleteros')}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.pvp')}</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
              className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
            />
          </div>
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.cost')}</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={form.costPrice}
              onChange={(e) => setForm((prev) => ({ ...prev, costPrice: Number(e.target.value) }))}
              className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
            />
          </div>
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.stock')}</label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm((prev) => ({ ...prev, stock: Number(e.target.value) }))}
              className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
            />
          </div>
        </div>

        {isMultiVenue && realVenues.length > 0 && (
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.initialVenue')}</label>
            <select
              value={form.targetVenue}
              onChange={(e) => setForm((prev) => ({ ...prev, targetVenue: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            >
              {realVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {localizeVenueName(v.shortName || v.name, adminLanguage)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.form.description')}</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
          />
        </div>
        </AdminFormSection>

        {/* Galería multimedia reordenable */}
        <AdminFormSection
          title={
            <span className="inline-flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
              <span>{st('shop.form.galleryTitle', { count: galleryImages.length })}</span>
            </span>
          }
          description={st('shop.form.galleryHint')}
          rightSlot={
            <label className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[11px] text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>{st('shop.form.uploadPhoto')}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadMediaFiles}
                className="sr-only"
              />
            </label>
          }
        >

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {galleryImages.map((imgUrl, idx) => (
              <div
                key={`${imgUrl.slice(0, 32)}-${idx}`}
                className={`rounded-2xl p-2 border transition space-y-2 ${
                  idx === 0
                    ? 'bg-[#B7F229]/12 dark:bg-[#B7F229]/10 border-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                <div className="relative aspect-square rounded-xl overflow-hidden bg-white dark:bg-[#0B1A2D] border border-[#E5E7EB]/60 dark:border-[#1A314D]">
                  <img
                    src={imgUrl}
                    alt={st('shop.form.mediaAlt', { idx: idx + 1 })}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold tabular-nums ${
                      idx === 0
                        ? 'bg-[#B7F229] text-[#0B1A2D]'
                        : 'bg-[#0B1A2D]/85 text-white'
                    }`}
                  >
                    {idx === 0 ? st('shop.form.coverBadge') : `#${idx + 1}`}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveGalleryItem(idx, -1)}
                      disabled={idx === 0}
                      className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 disabled:opacity-35 cursor-pointer"
                      title={st('shop.form.moveBefore')}
                      aria-label={st('shop.form.moveBefore')}
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveGalleryItem(idx, 1)}
                      disabled={idx === galleryImages.length - 1}
                      className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 disabled:opacity-35 cursor-pointer"
                      title={st('shop.form.moveAfter')}
                      aria-label={st('shop.form.moveAfter')}
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => setGalleryCover(idx)}
                        className="w-7 h-7 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center cursor-pointer"
                        title={st('shop.form.setCover')}
                        aria-label={st('shop.form.setCover')}
                      >
                        <Star className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(idx)}
                      disabled={galleryImages.length <= 1}
                      className="w-7 h-7 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center disabled:opacity-30 cursor-pointer transition"
                      title={st('shop.form.removeImg')}
                      aria-label={st('shop.form.removeImg')}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Añadir desde galería del club o URL */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {CLUB_MEDIA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    setGalleryImages((prev) => (prev.includes(preset.url) ? prev : [...prev, preset.url]))
                  }
                  className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{st(preset.labelKey)}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                placeholder={st('shop.form.urlPh')}
                className={`${ADMIN_INPUT_CLASS} flex-1 text-xs`}
              />
              <button
                type="button"
                disabled={!newMediaUrl.trim()}
                onClick={handleAddMediaUrl}
                className="min-h-[46px] px-4 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-xs cursor-pointer whitespace-nowrap disabled:opacity-40"
              >
                {st('shop.form.addUrl')}
              </button>
            </div>
          </div>
        </AdminFormSection>
      </form>
    </AdminFormSheet>
  );
};

export const NewShopProductPage: React.FC = () => {
  return <AdminShopOrders defaultOpenNewProduct={true} />;
};

export const AdminShopOrders: React.FC<{
  defaultOpenNewProduct?: boolean;
}> = ({ defaultOpenNewProduct = false }) => {
  const {
    products,
    triggerDemoToast,
    currentTenant,
    currentUser,
    isMultiVenue,
    venues,
    getAccessibleVenues,
    selectedVenueId,
    isConsolidatedView,
    navigateToPlayerProfile,
    addToCart,
    customers,
    setAdminTab,
    setEditingShopProductId,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    adminLanguage,
  } = useApp();
  const { isSidebarCollapsed } = useAdminShell();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';

  const st = (key: string, params?: Record<string, string | number>) =>
    adminT(adminLanguage, key, params);
  const fmtMoney = (value: number, decimals = 2) =>
    formatAdminCurrency(adminLanguage, value, 'EUR', decimals);
  const fmtNum = (value: number, decimals = 0) =>
    formatAdminNumber(adminLanguage, value, decimals);
  const localeTag = getAdminLocaleTag(adminLanguage);

  const monthsMeta = useMemo(() => {
    const shortFmt = new Intl.DateTimeFormat(localeTag, { month: 'short' });
    const longFmt = new Intl.DateTimeFormat(localeTag, { month: 'long' });
    return Array.from({ length: 12 }, (_, idx) => {
      const refDate = new Date(2026, idx, 15);
      const rawShort = shortFmt.format(refDate).replace(/\.$/, '');
      const label = rawShort ? rawShort.charAt(0).toUpperCase() + rawShort.slice(1) : String(idx + 1);
      const fullLabel = longFmt.format(refDate);
      return { label, fullLabel };
    });
  }, [localeTag]);

  const getCategoryLabel = (cat: string) => {
    const map: Record<string, string> = {
      all: st('shop.cat.all'),
      palas: st('shop.cat.palas'),
      zapatillas: st('shop.cat.zapatillas'),
      ropa: st('shop.cat.ropa'),
      accesorios: st('shop.cat.accesorios'),
      paleteros: st('shop.cat.paleteros'),
    };
    return map[cat] || cat;
  };

  const getStatusLabel = (status: ShopOrder['status']) => {
    const map: Record<ShopOrder['status'], string> = {
      pendiente: st('shop.status.pendiente'),
      preparado: st('shop.status.preparado'),
      entregado: st('shop.status.entregado'),
      cancelado: st('shop.status.cancelado'),
    };
    return map[status];
  };

  const getPaymentLabel = (method: ShopOrder['paymentMethod'], detailed = false) => {
    if (method === 'card') return detailed ? st('shop.pay.cardPos') : st('shop.pay.card');
    if (method === 'cash') return st('shop.pay.cash');
    if (method === 'wallet') return detailed ? st('shop.pay.walletMember') : st('shop.pay.wallet');
    return st('shop.pay.direct_debit');
  };

  const localizeCreatedAt = (raw: string) => {
    const trimmed = (raw || '').trim();
    if (!trimmed) return trimmed;
    const lower = trimmed.toLowerCase();
    if (lower === 'ahora mismo') return st('shop.date.now');
    if (lower.startsWith('hoy')) return `${st('shop.date.today')}${trimmed.slice(3)}`;
    if (lower.startsWith('ayer')) return `${st('shop.date.yesterday')}${trimmed.slice(4)}`;
    return trimmed;
  };

  const localizeSpecKey = (k: string) => {
    const key = `shop.spec.key.${k}`;
    const res = st(key);
    return res === key ? k : res;
  };

  const localizeSpecVal = (v: string) => {
    const key = `shop.spec.val.${v}`;
    const res = st(key);
    return res === key ? v : res;
  };

  const orderWord = (n: number) => (n === 1 ? st('shop.order.one') : st('shop.order.many'));
  const unitWord = (n: number) => (n === 1 ? st('shop.unit.short') : st('shop.unit.plural'));
  const soldUnitWord = (n: number) => (n === 1 ? st('shop.unit.soldOne') : st('shop.unit.soldMany'));
  const productWord = (n: number) => (n === 1 ? st('shop.product.one') : st('shop.product.many'));

  useEffect(() => {
    const savedY = consumeScrollSnapshot('origin:shop');
    if (typeof savedY === 'number') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const accessibleVenues = getAccessibleVenues();
  const realVenues = useMemo(
    () => (accessibleVenues || []).filter((v) => v.id !== 'all'),
    [accessibleVenues]
  );
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const isAllVenues =
    !isReception && (!isMultiVenueActive || isConsolidatedView || !selectedVenueId || selectedVenueId === 'all');
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all' && realVenues.some((v) => v.id === selectedVenueId)
      ? selectedVenueId
      : realVenues[0]?.id || 'venue-san-mateo';

  const shopCustomers: ShopCustomerOption[] = useMemo(
    () =>
      customers.map((c) => ({
        id: c.id,
        name: c.name,
        memberNum: c.memberNum || (c.isMember ? 'Socio' : 'Casual'),
        balance: c.balance,
        email: c.email || '',
      })),
    [customers]
  );

  // Vista activa: 'tienda' | 'pedidos' | 'top_ventas'
  const [activeView, setActiveView] = useState<'tienda' | 'pedidos' | 'top_ventas'>(() => {
    if (typeof window !== 'undefined') {
      const returnView = window.sessionStorage.getItem('setmio_shop_return_subview');
      if (returnView === 'pedidos' || returnView === 'tienda' || returnView === 'top_ventas') {
        window.sessionStorage.removeItem('setmio_shop_return_subview');
        return returnView;
      }
      const p = window.location.pathname;
      if (p.includes('/top-ventas')) return 'top_ventas';
      if (p.includes('/pedidos')) return 'pedidos';
    }
    return 'tienda';
  });

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return extractOrderIdFromPath(window.location.pathname);
    }
    return null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const p = window.location.pathname;
      const orderIdFromUrl = extractOrderIdFromPath(p);
      setSelectedOrderId(orderIdFromUrl);
      if (orderIdFromUrl) setActiveView('pedidos');
      else if (p.includes('/top-ventas')) setActiveView('top_ventas');
      else if (p.includes('/pedidos')) setActiveView('pedidos');
      else setActiveView('tienda');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [isNewProductSheetOpen, setIsNewProductSheetOpen] = useState<boolean>(defaultOpenNewProduct);
  const [isNewOrderSheetOpen, setIsNewOrderSheetOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname;
      return p.includes('/pedidos/nuevo') || p.includes('/nuevo-pedido');
    }
    return false;
  });

  useEffect(() => {
    if (defaultOpenNewProduct) {
      setIsNewProductSheetOpen(true);
    }
  }, [defaultOpenNewProduct]);
  const orderOriginViewRef = useRef<'tienda' | 'pedidos'>('tienda');

  // Menú desplegable "+"
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setIsActionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [venueStockMap, setVenueStockMap] = useState<Record<string, Record<string, number>>>({});

  const productList = useMemo<(Product & { venueStock?: Record<string, number> })[]>(() => {
    return products.map((p, idx) => {
      const total = p.stock ?? 8;
      const sanMateo = Math.ceil(total * 0.4);
      const coruna = Math.floor(total * 0.25);
      const santiago = Math.floor(total * 0.2);
      const vigo = Math.max(0, total - sanMateo - coruna - santiago);
      const localImg = LOCAL_PRODUCT_IMAGE_MAP[p.id] || p.imageUrl || getFallbackProductImage(p.category);
      const overriddenVenueStock = venueStockMap[p.id];
      const computedStock = overriddenVenueStock
        ? Object.values(overriddenVenueStock).reduce((a, b) => a + b, 0)
        : total;

      return {
        ...p,
        stock: computedStock,
        imageUrl: localImg,
        specs: p.specs || {
          Forma: idx % 2 === 0 ? 'Diamante' : 'Lágrima',
          Balance: idx % 2 === 0 ? 'Alto (Potencia)' : 'Medio (Control)',
          Peso: '365 - 375 gr',
          Núcleo: 'Goma MultiEVA Soft',
          Marco: '100% CarbonTube',
          Nivel: 'Avanzado / Profesional',
        },
        venueStock: overriddenVenueStock || {
          'venue-san-mateo': p.venueId ? (p.venueId === 'venue-san-mateo' ? total : 0) : sanMateo,
          'venue-coruna': p.venueId ? (p.venueId === 'venue-coruna' ? total : 0) : coruna,
          'venue-santiago': p.venueId ? (p.venueId === 'venue-santiago' ? total : 0) : santiago,
          'venue-vigo': p.venueId ? (p.venueId === 'venue-vigo' ? total : 0) : vigo,
        },
      };
    });
  }, [products, venueStockMap]);

  // Pedidos (persistidos en v5 con series dinámicas del año actual y sin futuros entregados)
  const [orders, setOrders] = useState<ShopOrder[]>(() => {
    try {
      const saved = localStorage.getItem('setmio_demo_shop_orders_v5');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('setmio_demo_shop_orders_v5', JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  // Recalcular siempre todos los pedidos usando únicamente los productos y precios del catálogo y ordenarlos del más reciente al más antiguo
  const catalogSyncedOrders = useMemo<ShopOrder[]>(() => {
    const productById = new Map(productList.map((p) => [p.id, p]));
    return orders
      .reduce<ShopOrder[]>((acc, order) => {
        const validItems = order.items.reduce<ShopOrder['items']>((itemAcc, item) => {
          const catalogProduct = productById.get(item.productId);
          if (!catalogProduct) return itemAcc;
          const unitPrice = roundCurrency(catalogProduct.price);
          const subtotal = roundCurrency(unitPrice * item.quantity);
          itemAcc.push({
            ...item,
            productName: catalogProduct.name,
            category: String(catalogProduct.category),
            unitPrice,
            subtotal,
          });
          return itemAcc;
        }, []);
        if (validItems.length === 0) return acc;
        const totalAmount = roundCurrency(
          validItems.reduce((sum, item) => sum + item.subtotal, 0)
        );
        acc.push({
          ...order,
          items: validItems,
          totalAmount,
        });
        return acc;
      }, [])
      .sort((a, b) => parseShopOrderRecencyScore(b.createdAt) - parseShopOrderRecencyScore(a.createdAt));
  }, [orders, productList]);

  // Filtros y búsqueda
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'pendiente' | 'preparado' | 'entregado'>('all');
  const [orderDateFilter, setOrderDateFilter] = useState<'all' | 'today' | 'yesterday' | 'older'>('all');

  // Gráfico interactivo de Evolución de Ingresos (Día / Mes / Año)
  const currentDateParts = useMemo(() => {
    const d = new Date();
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
      day: d.getDate(),
    };
  }, []);
  const [timeRange, setTimeRange] = useState<'day' | 'month' | 'year'>('month');
  const [selectedBarIndex, setSelectedBarIndex] = useState<number>(currentDateParts.month);

  // Modales
  const [selectedProductDetail, setSelectedProductDetail] = useState<(Product & { venueStock?: Record<string, number> }) | null>(null);
  const [activeDetailImageIdx, setActiveDetailImageIdx] = useState<number>(0);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<ShopOrder | null>(null);
  const [stockModalProduct, setStockModalProduct] = useState<(Product & { venueStock?: Record<string, number> }) | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState<number>(10);
  const [stockAdjustmentVenue, setStockAdjustmentVenue] = useState<string>(effectiveVenueId);
  const [stockMinAlert, setStockMinAlert] = useState<number>(3);

  useEffect(() => {
    setActiveDetailImageIdx(0);
  }, [selectedProductDetail?.id]);

  // Nuevo pedido (TPV)
  const [orderCustomerType, setOrderCustomerType] = useState<'walk_in' | 'member'>('walk_in');
  const [selectedCustomer, setSelectedCustomer] = useState<ShopCustomerOption | null>(null);
  const [orderCart, setOrderCart] = useState<OrderItem[]>([]);
  const [orderPaymentMethod, setOrderPaymentMethod] = useState<'card' | 'cash' | 'wallet' | 'direct_debit'>('card');
  const [orderDiscount, setOrderDiscount] = useState<number>(0);
  const [orderVenue, setOrderVenue] = useState<string>(effectiveVenueId);
  const [lastCreatedOrderId, setLastCreatedOrderId] = useState<string | null>(null);

  useEffect(() => {
    setOrderVenue(effectiveVenueId);
    setStockAdjustmentVenue(effectiveVenueId);
  }, [effectiveVenueId]);

  const liveProductDetail = useMemo(
    () =>
      selectedProductDetail
        ? productList.find((p) => p.id === selectedProductDetail.id) || selectedProductDetail
        : null,
    [productList, selectedProductDetail]
  );

  const openProductDetail = (product: Product & { venueStock?: Record<string, number> }) => {
    saveScrollSnapshot('origin:shop_product');
    setSelectedProductDetail(product);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const liveOrderDetail = useMemo(
    () =>
      selectedOrderId
        ? catalogSyncedOrders.find((o) => o.id === selectedOrderId) || null
        : null,
    [catalogSyncedOrders, selectedOrderId]
  );

  const openOrderDetail = (order: ShopOrder) => {
    saveScrollSnapshot('origin:shop_order');
    setSelectedOrderId(order.id);
    setActiveView('pedidos');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath(`/gestion/tienda/pedidos/${encodeURIComponent(order.id)}`, currentTenant.slug)
      );
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const closeOrderDetail = () => {
    setSelectedOrderId(null);
    setActiveView('pedidos');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath('/gestion/tienda/pedidos', currentTenant.slug)
      );
    }
    const saved = consumeScrollSnapshot('origin:shop_order');
    if (saved !== null) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const closeProductDetail = () => {
    setSelectedProductDetail(null);
    const saved = consumeScrollSnapshot('origin:shop_product');
    if (saved !== null) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const navigateTo = (view: 'tienda' | 'pedidos' | 'top_ventas', subRoute: string) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subRoute, currentTenant.slug));
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const openTopVentasPage = () => {
    saveScrollSnapshot('origin:shop_top_ventas');
    navigateTo('top_ventas', '/gestion/tienda/top-ventas');
  };

  const closeTopVentasPage = () => {
    setActiveView('tienda');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath('/gestion/tienda', currentTenant.slug));
    }
    const saved = consumeScrollSnapshot('origin:shop_top_ventas');
    if (typeof saved === 'number' && typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const getCurrentShopRoute = () => {
    if (activeView === 'pedidos') return '/gestion/tienda/pedidos';
    if (activeView === 'top_ventas') return '/gestion/tienda/top-ventas';
    return '/gestion/tienda';
  };

  const handleCloseNewProductSheet = () => {
    setIsNewProductSheetOpen(false);
    setEditingShopProductId(null);
    if (typeof window !== 'undefined' && window.location.pathname.includes('/productos/nuevo')) {
      setAdminTab('shop');
      window.history.replaceState(
        {},
        '',
        buildClubAdminPath(getCurrentShopRoute(), currentTenant.slug)
      );
    }
    const saved = consumeScrollSnapshot('origin:shop');
    if (typeof saved === 'number' && typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    }
  };

  const handleCloseNewOrderSheet = () => {
    setIsNewOrderSheetOpen(false);
    setLastCreatedOrderId(null);
    if (typeof window !== 'undefined' && (window.location.pathname.includes('/pedidos/nuevo') || window.location.pathname.includes('/nuevo-pedido'))) {
      window.history.replaceState(
        {},
        '',
        buildClubAdminPath(getCurrentShopRoute(), currentTenant.slug)
      );
    }
    const saved = consumeScrollSnapshot('origin:shop_embedded');
    if (typeof saved === 'number' && typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    }
  };

  // Filtrado de pedidos (respeta "Todas las sedes" o la sede seleccionada + filtros locales de estado y fecha)
  const venueScopedOrders = useMemo(() => {
    const defaultVenueId = realVenues[0]?.id || 'venue-san-mateo';
    if (isReception) {
      return catalogSyncedOrders.filter((o) => (o.venueId || defaultVenueId) === effectiveVenueId);
    }
    if (!isMultiVenueActive || !selectedVenueId || selectedVenueId === 'all') {
      return catalogSyncedOrders;
    }
    return catalogSyncedOrders.filter((o) => (o.venueId || defaultVenueId) === selectedVenueId);
  }, [catalogSyncedOrders, isReception, effectiveVenueId, isMultiVenueActive, selectedVenueId, realVenues]);

  const liveTodayScopedOrders = useMemo(
    () =>
      venueScopedOrders.filter((o) => {
        const c = (o.createdAt || '').toLowerCase();
        return c.includes('hoy') || c.includes('ahora');
      }),
    [venueScopedOrders]
  );

  const liveTodayRevenue = useMemo(
    () => roundCurrency(liveTodayScopedOrders.reduce((acc, o) => acc + o.totalAmount, 0)),
    [liveTodayScopedOrders]
  );

  // Derivación íntegra desde los pedidos visibles (venueScopedOrders) y productos del catálogo (productList)
  const ordersWithDate = useMemo(
    () =>
      venueScopedOrders.map((order) => {
        const parsedDate = parseShopOrderDate(order.createdAt);
        return {
          order,
          year: parsedDate.getFullYear(),
          month: parsedDate.getMonth(),
          day: parsedDate.getDate(),
        };
      }),
    [venueScopedOrders]
  );

  const currentMonthOrderEntries = useMemo(
    () =>
      ordersWithDate.filter(
        (entry) => entry.year === currentDateParts.year && entry.month === currentDateParts.month
      ),
    [ordersWithDate, currentDateParts]
  );

  const currentMonthRevenue = useMemo(
    () => roundCurrency(currentMonthOrderEntries.reduce((sum, entry) => sum + entry.order.totalAmount, 0)),
    [currentMonthOrderEntries]
  );

  const currentMonthOrdersCount = currentMonthOrderEntries.length;

  const previousMonthParts = useMemo(() => {
    if (currentDateParts.month === 0) {
      return { year: currentDateParts.year - 1, month: 11 };
    }
    return { year: currentDateParts.year, month: currentDateParts.month - 1 };
  }, [currentDateParts]);

  const previousMonthRevenue = useMemo(
    () =>
      roundCurrency(
        ordersWithDate
          .filter(
            (entry) =>
              entry.year === previousMonthParts.year && entry.month === previousMonthParts.month
          )
          .reduce((sum, entry) => sum + entry.order.totalAmount, 0)
      ),
    [ordersWithDate, previousMonthParts]
  );

  const monthlyVariationPct =
    previousMonthRevenue > 0
      ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
      : 0;

  const monthlyAvgTicket =
    currentMonthOrdersCount > 0
      ? roundCurrency(currentMonthRevenue / currentMonthOrdersCount)
      : 0;

  // Serie Día: días del mes actual (su suma coincide siempre con el KPI Facturación mes)
  const dailySales = useMemo(() => {
    const daysInMonth = new Date(currentDateParts.year, currentDateParts.month + 1, 0).getDate();
    const maxOrderDay = currentMonthOrderEntries.reduce((max, entry) => Math.max(max, entry.day), 1);
    const maxDayToShow = Math.min(daysInMonth, Math.max(currentDateParts.day, maxOrderDay));

    const totalsByDay = new Map<number, { sales: number; orders: number }>();
    currentMonthOrderEntries.forEach((entry) => {
      const prev = totalsByDay.get(entry.day) || { sales: 0, orders: 0 };
      prev.sales = roundCurrency(prev.sales + entry.order.totalAmount);
      prev.orders += 1;
      totalsByDay.set(entry.day, prev);
    });

    const monthName = monthsMeta[currentDateParts.month].fullLabel;
    return Array.from({ length: maxDayToShow }, (_, idx) => {
      const dayNum = idx + 1;
      const bucket = totalsByDay.get(dayNum) || { sales: 0, orders: 0 };
      return {
        label: String(dayNum),
        fullLabel: st('shop.chart.dayLabel', { day: dayNum, month: monthName }),
        sales: bucket.sales,
        orders: bucket.orders,
      };
    });
  }, [currentDateParts, currentMonthOrderEntries, monthsMeta, adminLanguage]);

  // Serie Mes: 12 meses del año actual (el mes actual coincide con el KPI Facturación mes)
  const monthlySales = useMemo(() => {
    const totalsByMonth = new Map<number, { sales: number; orders: number }>();
    ordersWithDate.forEach((entry) => {
      if (entry.year !== currentDateParts.year) return;
      const prev = totalsByMonth.get(entry.month) || { sales: 0, orders: 0 };
      prev.sales = roundCurrency(prev.sales + entry.order.totalAmount);
      prev.orders += 1;
      totalsByMonth.set(entry.month, prev);
    });

    return monthsMeta.map((meta, monthIdx) => {
      const bucket = totalsByMonth.get(monthIdx) || { sales: 0, orders: 0 };
      return {
        label: meta.label,
        fullLabel: `${meta.fullLabel} ${currentDateParts.year}`,
        sales: bucket.sales,
        orders: bucket.orders,
      };
    });
  }, [ordersWithDate, currentDateParts.year, monthsMeta]);

  // Serie Año: años con pedidos visibles más año anterior y actual
  const yearlySales = useMemo(() => {
    const yearsFromOrders = ordersWithDate.map((entry) => entry.year);
    const minYear = Math.min(currentDateParts.year - 1, ...yearsFromOrders);
    const maxYear = Math.max(currentDateParts.year, ...yearsFromOrders);

    const totalsByYear = new Map<number, { sales: number; orders: number }>();
    ordersWithDate.forEach((entry) => {
      const prev = totalsByYear.get(entry.year) || { sales: 0, orders: 0 };
      prev.sales = roundCurrency(prev.sales + entry.order.totalAmount);
      prev.orders += 1;
      totalsByYear.set(entry.year, prev);
    });

    const years: { label: string; fullLabel: string; sales: number; orders: number }[] = [];
    for (let y = minYear; y <= maxYear; y++) {
      const bucket = totalsByYear.get(y) || { sales: 0, orders: 0 };
      years.push({
        label: String(y),
        fullLabel: st('shop.chart.yearLabel', { year: y }),
        sales: bucket.sales,
        orders: bucket.orders,
      });
    }
    return years;
  }, [ordersWithDate, currentDateParts.year, adminLanguage]);

  const currentMonthSeriesPoint = monthlySales[currentDateParts.month] || {
    label: monthsMeta[currentDateParts.month].label,
    fullLabel: `${monthsMeta[currentDateParts.month].fullLabel} ${currentDateParts.year}`,
    sales: currentMonthRevenue,
    orders: currentMonthOrdersCount,
  };
  const previousMonthSeriesPoint = {
    label: monthsMeta[previousMonthParts.month].label,
    fullLabel: monthsMeta[previousMonthParts.month].fullLabel,
    sales: previousMonthRevenue,
  };

  const chartData =
    timeRange === 'day' ? dailySales : timeRange === 'year' ? yearlySales : monthlySales;
  const chartTotalSales = useMemo(
    () => roundCurrency(chartData.reduce((sum, point) => sum + point.sales, 0)),
    [chartData]
  );
  const chartTotalOrders = useMemo(
    () => chartData.reduce((sum, point) => sum + point.orders, 0),
    [chartData]
  );
  const chartTotalLabel =
    timeRange === 'day'
      ? st('shop.chart.totalMonth', { month: monthsMeta[currentDateParts.month].fullLabel })
      : timeRange === 'year'
        ? st('shop.chart.totalAccum')
        : st('shop.chart.totalYear', { year: currentDateParts.year });
  const maxSale = Math.max(...chartData.map((d) => d.sales), 1);
  const safeSelectedIndex = Math.max(0, Math.min(selectedBarIndex, chartData.length - 1));
  const activeChartPoint = chartData[safeSelectedIndex];

  const handleTimeRangeChange = (nextRange: 'day' | 'month' | 'year') => {
    setTimeRange(nextRange);
    if (nextRange === 'day') {
      const todayIdx = Math.min(currentDateParts.day - 1, Math.max(0, dailySales.length - 1));
      setSelectedBarIndex(todayIdx);
    } else if (nextRange === 'year') {
      const currentYearIdx = yearlySales.findIndex((y) => y.label === String(currentDateParts.year));
      setSelectedBarIndex(currentYearIdx >= 0 ? currentYearIdx : Math.max(0, yearlySales.length - 1));
    } else {
      setSelectedBarIndex(currentDateParts.month);
    }
  };

  // Top Ventas del Mes: TODOS los productos del catálogo ordenados por ingresos del mes (suma === Facturación mes)
  const topSellersAll = useMemo(() => {
    const statsByProduct = new Map<string, { units: number; revenue: number; ordersCount: number }>();

    currentMonthOrderEntries.forEach(({ order }) => {
      const seenInOrder = new Set<string>();
      order.items.forEach((item) => {
        const prev = statsByProduct.get(item.productId) || { units: 0, revenue: 0, ordersCount: 0 };
        prev.units += item.quantity;
        prev.revenue = roundCurrency(prev.revenue + item.subtotal);
        if (!seenInOrder.has(item.productId)) {
          prev.ordersCount += 1;
          seenInOrder.add(item.productId);
        }
        statsByProduct.set(item.productId, prev);
      });
    });

    return productList
      .map((p) => {
        const stats = statsByProduct.get(p.id) || { units: 0, revenue: 0, ordersCount: 0 };
        const unitPrice = roundCurrency(p.price);
        return {
          id: `top-${p.id}`,
          productId: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          unitPrice,
          unitsSold: stats.units,
          ordersCount: stats.ordersCount,
          revenue: stats.revenue,
          stock: p.stock,
          avatar: p.imageUrl || LOCAL_PRODUCT_IMAGE_MAP[p.id] || getFallbackProductImage(p.category),
        };
      })
      .sort((a, b) => {
        if (b.revenue !== a.revenue) return b.revenue - a.revenue;
        if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold;
        return a.name.localeCompare(b.name, localeTag);
      });
  }, [productList, currentMonthOrderEntries, localeTag]);

  const topSellers = useMemo(
    () => topSellersAll.filter((item) => item.unitsSold > 0),
    [topSellersAll]
  );

  const topSellersTotalRevenue = useMemo(
    () => roundCurrency(topSellersAll.reduce((sum, item) => sum + item.revenue, 0)),
    [topSellersAll]
  );

  const topSellersTotalUnits = useMemo(
    () => topSellersAll.reduce((sum, item) => sum + item.unitsSold, 0),
    [topSellersAll]
  );

  // Filtrado de catálogo
  const filteredProducts = useMemo(() => {
    return productList.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [productList, search, selectedCategory]);

  const filteredOrders = useMemo(() => {
    return venueScopedOrders.filter((o) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.items.some((i) => i.productName.toLowerCase().includes(q));

      const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      let matchDate = true;
      if (orderDateFilter !== 'all') {
        const createdLower = (o.createdAt || '').toLowerCase();
        if (orderDateFilter === 'today') {
          matchDate = createdLower.includes('hoy') || createdLower.includes('ahora');
        } else if (orderDateFilter === 'yesterday') {
          matchDate = createdLower.includes('ayer');
        } else if (orderDateFilter === 'older') {
          matchDate = !createdLower.includes('hoy') && !createdLower.includes('ahora') && !createdLower.includes('ayer');
        }
      }
      return matchSearch && matchStatus && matchDate;
    });
  }, [venueScopedOrders, search, orderStatusFilter, orderDateFilter]);

  const handleSaveStock = () => {
    if (!stockModalProduct) return;
    const currentVenueStock = stockModalProduct.venueStock || {};
    const existingInVenue = currentVenueStock[stockAdjustmentVenue] || 0;
    const newInVenue = Math.max(0, existingInVenue + stockAdjustment);

    const updatedVenueStock = {
      ...currentVenueStock,
      [stockAdjustmentVenue]: newInVenue,
    };

    const newTotalStock = Object.values(updatedVenueStock).reduce((a, b) => a + b, 0);

    setVenueStockMap((prev) => ({
      ...prev,
      [stockModalProduct.id]: updatedVenueStock,
    }));

    const venueObj = venues?.find((v) => v.id === stockAdjustmentVenue);
    triggerDemoToast(
      st('shop.toast.stockUpdatedTitle'),
      st('shop.toast.stockUpdatedDesc', {
        name: stockModalProduct.name,
        venue: localizeVenueName(venueObj?.name || 'Sede Narón', adminLanguage),
        units: newInVenue,
        total: newTotalStock,
      }),
      'success'
    );
    setStockModalProduct(null);
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: ShopOrder['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    triggerDemoToast(
      st('shop.toast.statusUpdatedTitle'),
      st('shop.toast.statusUpdatedDesc', { id: orderId, status: getStatusLabel(newStatus).toUpperCase() }),
      'success'
    );
  };

  const handleStartSaleWithProduct = (product: Product) => {
    saveScrollSnapshot('origin:shop_embedded');
    addToCart(product);
    setOrderCart([{ product, quantity: 1 }]);
    setLastCreatedOrderId(null);
    setOrderDiscount(0);
    setIsNewOrderSheetOpen(true);
  };

  const handleCompleteOrder = () => {
    if (orderCart.length === 0) {
      triggerDemoToast(st('shop.toast.emptyCartTitle'), st('shop.toast.emptyCartDesc'), 'warning');
      return;
    }

    const venueObj = venues?.find((v) => v.id === orderVenue);
    const venueLabel = localizeVenueName(venueObj?.shortName || venueObj?.name || 'Sede Narón', adminLanguage);

    // Validación estricta de stock en la sede del pedido (nunca vender con stock 0 ni de otra sede)
    for (const ci of orderCart) {
      const prod = productList.find((p) => p.id === ci.product.id);
      if (!prod) continue;
      const vs = venueStockMap[prod.id] || prod.venueStock || {};
      const inVenue = vs[orderVenue] ?? prod.stock;
      if (inVenue < ci.quantity) {
        triggerDemoToast(
          'Stock insuficiente en sede',
          `"${ci.product.name}" solo tiene ${Math.max(0, inVenue)} ud. en ${venueLabel}.`,
          'warning'
        );
        return;
      }
    }

    const subtotal = orderCart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const total = Math.max(0, subtotal - orderDiscount);
    const orderId = `PED-${getRelativeIsoDate(0).slice(0, 4)}-${Math.floor(805 + Math.random() * 50)}`;

    const newOrder: ShopOrder = {
      id: orderId,
      customerName:
        orderCustomerType === 'member' && selectedCustomer
          ? selectedCustomer.name
          : st('shop.newOrder.walkInQuick'),
      customerType: orderCustomerType,
      memberNum: selectedCustomer?.memberNum,
      items: orderCart.map((ci) => ({
        productId: ci.product.id,
        productName: ci.product.name,
        category: ci.product.category,
        quantity: ci.quantity,
        unitPrice: ci.product.price,
        subtotal: ci.product.price * ci.quantity,
      })),
      totalAmount: total,
      paymentMethod: orderPaymentMethod,
      status: 'entregado',
      createdAt: 'Ahora mismo',
      venueId: orderVenue,
      venueName: venueObj?.name || 'Sede Narón',
    };

    setVenueStockMap((prev) => {
      const next = { ...prev };
      orderCart.forEach((cartItem) => {
        const prod = productList.find((p) => p.id === cartItem.product.id);
        if (prod) {
          const currentVs = next[prod.id] || prod.venueStock || {};
          const currentInVenue = currentVs[orderVenue] ?? prod.stock;
          next[prod.id] = {
            ...currentVs,
            [orderVenue]: Math.max(0, currentInVenue - cartItem.quantity),
          };
        }
      });
      return next;
    });

    setOrders((prev) => [newOrder, ...prev]);
    setLastCreatedOrderId(null);
    setOrderCart([]);
    setOrderDiscount(0);
    handleCloseNewOrderSheet();
    triggerDemoToast(
      st('shop.toast.saleDoneTitle'),
      st('shop.toast.saleDoneDesc', { id: orderId, amount: fmtMoney(total) }),
      'success'
    );
  };

  const resetNewOrder = () => {
    setOrderCart([]);
    setOrderDiscount(0);
    setSelectedCustomer(null);
    setLastCreatedOrderId(null);
  };

  const getProductCost = (price: number) => Math.round(price * 0.58);
  const getProductMarginPercent = (price: number) => {
    const cost = getProductCost(price);
    return Math.round(((price - cost) / price) * 100);
  };

  const getVenueStockForProduct = (p: Product & { venueStock?: Record<string, number> }) => {
    if (isAllVenues || !isMultiVenueActive) return p.stock;
    if (p.venueStock && typeof p.venueStock[effectiveVenueId] === 'number') {
      return p.venueStock[effectiveVenueId];
    }
    return p.stock;
  };

  const getProductVenueLabel = (p: Product & { venueStock?: Record<string, number> }) => {
    if (p.venueId) {
      const matched = realVenues.find((v) => v.id === p.venueId);
      return localizeVenueName(cleanVenueShortName(matched?.shortName || matched?.name, p.venueId), adminLanguage);
    }
    const stockedVenues = realVenues.filter((v) => (p.venueStock?.[v.id] ?? 0) > 0);
    if (stockedVenues.length === 1) {
      return localizeVenueName(cleanVenueShortName(stockedVenues[0].shortName || stockedVenues[0].name, stockedVenues[0].id), adminLanguage);
    }
    if (stockedVenues.length > 1) {
      return st('shop.venuesCount', { count: stockedVenues.length });
    }
    return localizeVenueName(cleanVenueShortName(realVenues[0]?.shortName || realVenues[0]?.name, realVenues[0]?.id), adminLanguage);
  };

  const totalCatalogUnits = productList.reduce((acc, p) => acc + getVenueStockForProduct(p), 0);
  const totalCatalogValue = roundCurrency(
    productList.reduce((acc, p) => acc + p.price * getVenueStockForProduct(p), 0)
  );
  const avgCatalogMarginPct =
    productList.length > 0
      ? Math.round(
          productList.reduce((acc, p) => acc + getProductMarginPercent(p.price), 0) /
            productList.length
        )
      : 0;
  const pendingOrdersCount = venueScopedOrders.filter((o) => o.status === 'pendiente' || o.status === 'preparado').length;
  const venueOrdersRevenue = roundCurrency(
    venueScopedOrders.reduce((acc, o) => acc + o.totalAmount, 0)
  );
  const todayScopedOrders = liveTodayScopedOrders;
  const todayOrdersRevenue = liveTodayRevenue;
  const deliveredOrdersCount = venueScopedOrders.filter((o) => o.status === 'entregado').length;
  const activeShopProductsCount = productList.filter((p) => getVenueStockForProduct(p) > 0).length;
  const lowStockProductsCount = productList.filter((p) => getVenueStockForProduct(p) <= 5).length;
  const activeVenueLabel = isAllVenues
    ? st('shop.allVenues')
    : localizeVenueName(
        cleanVenueShortName(
          realVenues.find((v) => v.id === effectiveVenueId)?.shortName ||
            realVenues.find((v) => v.id === effectiveVenueId)?.name,
          effectiveVenueId
        ),
        adminLanguage
      );

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150 motion-reduce:animate-none">
      {liveOrderDetail ? (
        (() => {
          const orderStatusBadgeClass =
            liveOrderDetail.status === 'entregado'
              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55'
              : liveOrderDetail.status === 'preparado'
                ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border-[#8B5CF6]/30'
                : liveOrderDetail.status === 'cancelado'
                  ? 'bg-slate-100 dark:bg-[#0E2239] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                  : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]';

          const nextStatus: ShopOrder['status'] | null =
            liveOrderDetail.status === 'pendiente'
              ? 'preparado'
              : liveOrderDetail.status === 'preparado'
                ? 'entregado'
                : null;

          const nextStatusLabel =
            nextStatus === 'preparado'
              ? adminLanguage === 'en'
                ? 'Mark ready'
                : adminLanguage === 'gl'
                  ? 'Marcar preparado'
                  : 'Marcar preparado'
              : nextStatus === 'entregado'
                ? adminLanguage === 'en'
                  ? 'Mark delivered'
                  : adminLanguage === 'gl'
                    ? 'Marcar entregado'
                    : 'Marcar entregado'
                : null;

          const shareOrderLabel =
            adminLanguage === 'en'
              ? 'Share order'
              : adminLanguage === 'gl'
                ? 'Compartir pedido'
                : 'Compartir pedido';

          const netBase = Number((liveOrderDetail.totalAmount / 1.21).toFixed(2));
          const taxAmount = Number((liveOrderDetail.totalAmount - netBase).toFixed(2));
          const venueDisplay = localizeVenueName(
            cleanVenueShortName(liveOrderDetail.venueName, liveOrderDetail.venueId),
            adminLanguage
          );
          const paymentDisplay = getPaymentLabel(liveOrderDetail.paymentMethod, true);
          const dateDisplay = localizeCreatedAt(liveOrderDetail.createdAt);

          const handleShareOrder = () => {
            const url = typeof window !== 'undefined' ? window.location.href : '';
            if (typeof navigator !== 'undefined' && navigator.clipboard && url) {
              navigator.clipboard.writeText(url).catch(() => {});
            }
            triggerDemoToast(
              liveOrderDetail.id,
              adminLanguage === 'en'
                ? 'Order link copied to clipboard.'
                : adminLanguage === 'gl'
                  ? 'Ligazón do pedido copiada ao portapapeis.'
                  : 'Enlace del pedido copiado al portapapeles.',
              'success'
            );
          };

          const handleOpenCustomer = liveOrderDetail.memberNum
            ? () => navigateToPlayerProfile(liveOrderDetail.customerName, 'pos_cafe')
            : null;

          const statusOptions: { value: ShopOrder['status']; label: string }[] = [
            { value: 'pendiente', label: st('shop.status.pendiente') },
            { value: 'preparado', label: st('shop.status.preparado') },
            { value: 'entregado', label: st('shop.status.entregado') },
            { value: 'cancelado', label: st('shop.status.cancelado') },
          ];

          return (
            <div className="max-w-3xl mx-auto w-full text-[#0B1A2D] dark:text-slate-100 pb-24 sm:pb-16 space-y-4">
              <ShopOrderDetailHeader
                order={liveOrderDetail}
                statusLabel={getStatusLabel(liveOrderDetail.status)}
                statusBadgeClass={orderStatusBadgeClass}
                statusOptions={statusOptions}
                formattedTotal={fmtMoney(liveOrderDetail.totalAmount)}
                formattedDate={dateDisplay}
                venueLabel={venueDisplay}
                paymentLabel={paymentDisplay}
                moreLabel={adminT(adminLanguage, 'dialog.more')}
                moreAriaLabel={adminT(adminLanguage, 'dialog.moreOptions')}
                viewTicketLabel={st('shop.orders.viewTicket')}
                shareLabel={shareOrderLabel}
                viewCustomerLabel={st('shop.orders.viewMemberTitle')}
                statusSectionLabel={st('shop.orders.col.status')}
                advanceLabel={nextStatusLabel}
                advanceStatus={nextStatus}
                onBack={closeOrderDetail}
                onAdvanceStatus={(s) => handleUpdateOrderStatus(liveOrderDetail.id, s)}
                onViewTicket={() => setSelectedOrderDetail(liveOrderDetail)}
                onShare={handleShareOrder}
                onViewCustomer={handleOpenCustomer}
              />

              <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 shadow-2xs space-y-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    {st('shop.orders.col.items')}
                  </h2>
                  <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {liveOrderDetail.items.reduce((acc, it) => acc + it.quantity, 0)}{' '}
                    {unitWord(liveOrderDetail.items.reduce((acc, it) => acc + it.quantity, 0))}
                  </span>
                </div>

                <div className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D]">
                  {liveOrderDetail.items.map((it, idx) => (
                    <div key={`${it.productId}-${idx}`} className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-sm font-bold text-[#0B1A2D] dark:text-white break-words">
                          <span className="tabular-nums text-[#64748B] dark:text-[#B7F229] mr-1.5">
                            {it.quantity}×
                          </span>
                          {it.productName}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                          {getCategoryLabel(it.category)} · {fmtMoney(it.unitPrice)} / {st('shop.unit.short')}
                        </div>
                      </div>
                      <div className="text-sm font-extrabold tabular-nums text-[#0B1A2D] dark:text-white shrink-0">
                        {fmtMoney(it.subtotal)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#64748B] dark:text-slate-400">
                    <span>{adminLanguage === 'en' ? 'Subtotal (excl. VAT)' : adminLanguage === 'gl' ? 'Base impoñible' : 'Base imponible'}</span>
                    <span className="tabular-nums font-semibold">{fmtMoney(netBase)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#64748B] dark:text-slate-400">
                    <span>{st('shop.doc.taxLabel')}</span>
                    <span className="tabular-nums font-semibold">{fmtMoney(taxAmount)}</span>
                  </div>
                  <div className="pt-1.5 flex items-center justify-between text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    <span>{st('shop.orders.col.total')}</span>
                    <span className="tabular-nums">{fmtMoney(liveOrderDetail.totalAmount)}</span>
                  </div>
                </div>
              </section>

              <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 shadow-2xs space-y-3 text-left">
                <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                  {st('shop.orders.col.customer')} & {st('shop.orders.col.payment').toLowerCase()}
                </h2>

                <dl className="divide-y divide-[#E5E7EB]/80 dark:divide-[#1A314D] text-xs">
                  <div className="py-2.5 first:pt-0 flex items-center justify-between gap-3">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">
                      {st('shop.orders.col.customer')}
                    </dt>
                    <dd className="font-bold text-[#0B1A2D] dark:text-white text-right">
                      {handleOpenCustomer ? (
                        <button
                          type="button"
                          onClick={handleOpenCustomer}
                          className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <span>{liveOrderDetail.customerName}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#64748B] dark:text-[#B7F229]" />
                        </button>
                      ) : (
                        liveOrderDetail.customerName
                      )}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">
                      {adminLanguage === 'en' ? 'Customer type' : adminLanguage === 'gl' ? 'Tipo de cliente' : 'Tipo de cliente'}
                    </dt>
                    <dd className="font-bold text-[#0B1A2D] dark:text-white text-right">
                      {liveOrderDetail.memberNum
                        ? `${getMemberRoleLabel(liveOrderDetail.customerName)} #${liveOrderDetail.memberNum}`
                        : st('shop.doc.walkInTax')}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">
                      {st('shop.orders.col.venue')}
                    </dt>
                    <dd className="font-bold text-[#0B1A2D] dark:text-white text-right">
                      {localizeVenueName(liveOrderDetail.venueName || venueDisplay, adminLanguage)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">
                      {st('shop.orders.col.payment')}
                    </dt>
                    <dd className="font-bold text-[#0B1A2D] dark:text-white text-right">
                      {paymentDisplay}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">
                      {adminLanguage === 'en' ? 'Date' : adminLanguage === 'gl' ? 'Data' : 'Fecha'}
                    </dt>
                    <dd className="font-bold text-[#0B1A2D] dark:text-white tabular-nums text-right">
                      {dateDisplay}
                    </dd>
                  </div>
                  <div className="py-2.5 last:pb-0 flex items-center justify-between gap-3">
                    <dt className="text-[#64748B] dark:text-slate-400 font-medium">
                      {st('shop.orders.col.status')}
                    </dt>
                    <dd className="font-bold text-[#0B1A2D] dark:text-white text-right">
                      {getStatusLabel(liveOrderDetail.status)}
                    </dd>
                  </div>
                </dl>
              </section>

              {liveOrderDetail.notes && (
                <section className="rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] p-5 shadow-2xs space-y-2 text-left">
                  <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
                    {adminLanguage === 'en' ? 'Notes' : adminLanguage === 'gl' ? 'Notas' : 'Notas'}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-300">
                    {liveOrderDetail.notes}
                  </p>
                </section>
              )}
            </div>
          );
        })()
      ) : liveProductDetail ? (
        (() => {
          const isOutOfStock = liveProductDetail.stock === 0;
          const isLowStock = liveProductDetail.stock > 0 && liveProductDetail.stock <= 4;
          const stockStatusLabel = isOutOfStock
            ? st('shop.catalog.outBadge')
            : isLowStock
              ? st('shop.catalog.lowStockBadge')
              : st('shop.catalog.inStockBadge');
          const stockBadgeClass = isOutOfStock
            ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/30'
            : isLowStock
              ? 'bg-[#8B5CF6]/12 text-[#0B1A2D] dark:bg-[#8B5CF6]/20 dark:text-white border-[#8B5CF6]/30'
              : 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55';
          const unitCost = getProductCost(liveProductDetail.price);
          const marginPct = getProductMarginPercent(liveProductDetail.price);
          const venueStockRows = realVenues.map((v, idx) => {
            const fallbackVal =
              idx === 0
                ? Math.ceil(liveProductDetail.stock * 0.4)
                : idx === 1
                  ? Math.floor(liveProductDetail.stock * 0.25)
                  : idx === 2
                    ? Math.floor(liveProductDetail.stock * 0.2)
                    : Math.max(
                        0,
                        liveProductDetail.stock -
                          Math.ceil(liveProductDetail.stock * 0.4) -
                          Math.floor(liveProductDetail.stock * 0.25) -
                          Math.floor(liveProductDetail.stock * 0.2)
                      );
            return {
              id: v.id,
              name: v.shortName || v.name,
              units: liveProductDetail.venueStock?.[v.id] ?? fallbackVal,
            };
          });

          return (
            <div className="max-w-3xl mx-auto w-full text-[#0B1A2D] dark:text-slate-100 pb-28 sm:pb-24 space-y-4">
              <AdminSectionHeader
                variant="secondary"
                eyebrow={st('shop.detail.eyebrow', { brand: liveProductDetail.brand })}
                title={liveProductDetail.name}
                compactTitle={liveProductDetail.name}
                showVenueChip={false}
                onBack={closeProductDetail}
                titleBadge={
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${stockBadgeClass}`}
                  >
                    {stockStatusLabel}
                  </span>
                }
                rightDatum={
                  <span className="text-xs font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                    {fmtMoney(liveProductDetail.price)} · {liveProductDetail.stock} {st('shop.unit.plural')}
                  </span>
                }
              />

              {/* Tarjeta resumen principal (homogénea con Detalle de reserva / partida + galería multimedia) */}
              {(() => {
                const detailGallery = (
                  liveProductDetail.images && liveProductDetail.images.length > 0
                    ? liveProductDetail.images
                    : [
                        liveProductDetail.imageUrl,
                        ...(liveProductDetail.category === 'palas'
                          ? [padelRacketNoxImg]
                          : liveProductDetail.category === 'zapatillas'
                            ? [padelBallsHeadImg]
                            : []),
                      ]
                ).filter(Boolean);
                const activeHeroImage =
                  detailGallery[Math.min(activeDetailImageIdx, Math.max(0, detailGallery.length - 1))] ||
                  liveProductDetail.imageUrl;

                return (
                  <section className="rounded-[24px] bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#0B1A2D] dark:border-[#1A314D] p-5 text-white shadow-[0_12px_30px_rgba(11,26,45,0.18)] space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <ProductThumb
                          src={activeHeroImage}
                          alt={liveProductDetail.name}
                          category={liveProductDetail.category}
                          className="w-24 h-24 rounded-2xl shrink-0 border border-white/15"
                        />
                        <div className="min-w-0 space-y-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B7F229]">
                            <Tag className="w-3.5 h-3.5 shrink-0" />
                            <span>{getCategoryLabel(liveProductDetail.category)}</span>
                          </span>
                          <p className="text-[12.5px] text-slate-300 leading-relaxed line-clamp-3">
                            {liveProductDetail.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[26px] leading-tight font-extrabold tabular-nums text-white">
                          {fmtMoney(liveProductDetail.price)}
                        </div>
                        <div className="text-[11.5px] font-medium tabular-nums text-slate-300 mt-0.5">
                          {st('shop.detail.inStockCount', { count: liveProductDetail.stock })}
                        </div>
                        {!isReception && (
                          <div className="mt-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums whitespace-nowrap">
                              {st('shop.detail.margin', { pct: marginPct })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {detailGallery.length > 0 && (
                      <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <AdminHorizontalScroll
                          fadeSurface="deep"
                          activeKey={activeDetailImageIdx}
                          className="min-w-0 flex-1"
                          trackClassName="flex items-center gap-2 py-0.5"
                        >
                          {detailGallery.map((thumbUrl, tIdx) => (
                            <button
                              key={`${thumbUrl.slice(0, 28)}-${tIdx}`}
                              type="button"
                              aria-pressed={tIdx === activeDetailImageIdx}
                              onClick={() => setActiveDetailImageIdx(tIdx)}
                              className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition shrink-0 cursor-pointer ${
                                tIdx === activeDetailImageIdx
                                  ? 'border-[#B7F229] ring-2 ring-[#B7F229]/30'
                                  : 'border-white/15 opacity-70 hover:opacity-100'
                              }`}
                              title={st('shop.detail.imgTitle', { idx: tIdx + 1 })}
                            >
                              <img
                                src={thumbUrl}
                                alt={`${liveProductDetail.name} ${tIdx + 1}`}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </AdminHorizontalScroll>
                        <span className="text-[11px] font-semibold text-slate-300 tabular-nums">
                          {st('shop.detail.mediaCounter', {
                            idx: Math.min(activeDetailImageIdx + 1, detailGallery.length),
                            total: detailGallery.length,
                          })}
                        </span>
                      </div>
                    )}
                  </section>
                );
              })()}

              {/* Rentabilidad */}
              {!isReception && (
                <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    {st('shop.detail.profitTitle')}
                  </span>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase text-[#64748B] block">{st('shop.detail.pvpVat')}</span>
                      <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] mt-0.5 block">
                        {fmtMoney(liveProductDetail.price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase text-[#64748B] block">{st('shop.detail.estCost')}</span>
                      <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-0.5 block">
                        {fmtMoney(unitCost, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase text-[#64748B] block">{st('shop.detail.stockVal')}</span>
                      <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-0.5 block">
                        {fmtMoney(liveProductDetail.price * liveProductDetail.stock, 0)}
                      </span>
                    </div>
                  </div>
                </section>
              )}

              {/* Stock por sede */}
              <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{st('shop.detail.stockByVenue')}</span>
                  </span>
                  <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                    {st('shop.detail.totalUnits', { count: liveProductDetail.stock })}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs">
                  {venueStockRows.map((v) => (
                    <div key={v.id} className="py-2.5 flex items-center justify-between gap-3">
                      <span className="font-medium text-[#64748B] dark:text-slate-300 truncate">{localizeVenueName(v.name, adminLanguage)}</span>
                      <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white shrink-0">
                        {v.units} {st('shop.unit.plural')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Ficha técnica */}
              {liveProductDetail.specs && Object.keys(liveProductDetail.specs).length > 0 && (
                <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    {st('shop.detail.specsTitle')}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-xs">
                    {Object.entries(liveProductDetail.specs).map(([k, val]) => (
                      <div key={k} className="min-w-0">
                        <span className="text-[10.5px] font-bold uppercase text-[#64748B] block truncate">{localizeSpecKey(k)}</span>
                        <span className="font-bold text-[#0B1A2D] dark:text-slate-200 mt-0.5 block truncate">
                          {localizeSpecVal(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Barra inferior fija de acciones */}
              <footer
                className={`fixed bottom-0 left-0 right-0 ${
                  isSidebarCollapsed ? 'md:left-[76px]' : 'md:left-64'
                } z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] transition-[left] duration-200`}
              >
                <div className="max-w-3xl mx-auto flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      const prod = liveProductDetail;
                      setSelectedProductDetail(null);
                      handleStartSaleWithProduct(prod);
                    }}
                    className={`flex-1 min-h-[48px] px-4 rounded-full font-extrabold text-sm transition flex items-center justify-center gap-2 ${
                      isOutOfStock
                        ? 'bg-slate-200 dark:bg-[#0E2239] text-slate-400 cursor-not-allowed'
                        : 'bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] cursor-pointer'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>{st('shop.detail.btnSell')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStockModalProduct(liveProductDetail);
                      setStockAdjustment(10);
                    }}
                    className="min-h-[48px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <Boxes className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{st('shop.detail.btnStock')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveScrollSnapshot('origin:shop');
                      setEditingShopProductId(liveProductDetail.id);
                      setIsNewProductSheetOpen(true);
                    }}
                    className="min-h-[48px] px-4 rounded-full bg-[#F5F7F8] dark:bg-[#0E2239] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-4 h-4 text-slate-500" />
                    <span>{st('shop.detail.btnEdit')}</span>
                  </button>
                </div>
              </footer>
            </div>
          );
        })()
      ) : activeView === 'top_ventas' && !isReception ? (
        (() => {
          const currentMonthName = monthsMeta[currentDateParts.month].fullLabel;

          return (
            <div className="space-y-5 animate-in fade-in duration-150 motion-reduce:animate-none">
              <AdminSectionHeader
                variant="secondary"
                eyebrow={st('shop.eyebrow')}
                title={st('shop.top.pageTitle')}
                compactTitle={st('shop.top.pageTitle')}
                showVenueChip={true}
                allowAllVenues={!isReception}
                onBack={closeTopVentasPage}
                rightDatum={
                  <span className="text-xs font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                    {fmtMoney(topSellersTotalRevenue)}
                  </span>
                }
              />

              <AdminKPIStrip
                items={[
                  {
                    label: st('shop.kpi.monthRevenue'),
                    value: fmtMoney(topSellersTotalRevenue),
                    hint: st('shop.kpi.ordersInMonth', {
                      count: currentMonthOrdersCount,
                      unit: orderWord(currentMonthOrdersCount),
                      month: currentMonthName,
                    }),
                    icon: TrendingUp,
                    accent: true,
                  },
                  {
                    label: st('shop.top.kpiUnits'),
                    value: String(topSellersTotalUnits),
                    hint: activeVenueLabel,
                    icon: Package,
                  },
                  {
                    label: st('shop.top.kpiCatalog'),
                    value: String(topSellersAll.length),
                    hint: st('shop.top.kpiWithSales', { count: topSellers.length }),
                    icon: ShoppingBag,
                  },
                  {
                    label: st('shop.kpi.avgTicket'),
                    value: fmtMoney(monthlyAvgTicket),
                    hint: currentMonthName,
                    icon: Percent,
                  },
                ]}
              />

              <section className="rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden shadow-2xs">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                      {st('shop.top.rankingTitle', { month: currentMonthName })}
                    </h2>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                      {st('shop.top.rankingSub', { venue: activeVenueLabel })}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums shrink-0">
                    {topSellersAll.length} {productWord(topSellersAll.length)}
                  </span>
                </div>

                {topSellersAll.length === 0 ? (
                  <div className="py-10 px-4 text-center text-xs text-[#64748B] dark:text-slate-400">
                    {st('shop.top.emptyCatalog')}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {topSellersAll.map((item, idx) => {
                      const matchedProduct = productList.find((p) => p.id === item.productId);
                      const sharePct =
                        topSellersTotalRevenue > 0
                          ? (item.revenue / topSellersTotalRevenue) * 100
                          : 0;
                      const venueStock = matchedProduct
                        ? getVenueStockForProduct(matchedProduct)
                        : item.stock;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => matchedProduct && openProductDetail(matchedProduct)}
                          className="w-full px-4 sm:px-5 py-3.5 flex flex-col gap-2.5 text-left hover:bg-[#F5F7F8]/80 dark:hover:bg-white/[0.025] transition cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-3 w-full">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <span
                                className={`w-7 h-7 rounded-full inline-flex items-center justify-center tabular-nums text-[11px] font-extrabold shrink-0 ${
                                  idx === 0 && item.revenue > 0
                                    ? 'bg-[#B7F229] text-[#0B1A2D]'
                                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                                }`}
                              >
                                #{idx + 1}
                              </span>
                              <ProductThumb
                                src={item.avatar}
                                alt={localizeAdminDemoText(item.name, adminLanguage)}
                                category={item.category}
                                className="w-11 h-11 rounded-xl"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white truncate">
                                  {localizeAdminDemoText(item.name, adminLanguage)}
                                </div>
                                <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums truncate mt-0.5">
                                  {item.brand} · {st('shop.newOrder.pricePerUnit', { price: fmtMoney(item.unitPrice) })} · {st('shop.form.stock')}: {venueStock}
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div
                                className={`text-sm sm:text-base font-extrabold tabular-nums ${
                                  item.revenue > 0
                                    ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                                    : 'text-[#64748B] dark:text-slate-400'
                                }`}
                              >
                                {fmtMoney(item.revenue)}
                              </div>
                              <div className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                                {item.unitsSold} {unitWord(item.unitsSold)}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 pl-10">
                            <div className="flex-1 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#071220] overflow-hidden">
                              <div
                                style={{ width: `${Math.min(100, Math.max(0, sharePct))}%` }}
                                className={`h-full rounded-full transition-all duration-200 ${
                                  item.revenue > 0
                                    ? 'bg-[#0B1A2D] dark:bg-[#B7F229]'
                                    : 'bg-transparent'
                                }`}
                              />
                            </div>
                            <span className="text-[10.5px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums w-12 text-right shrink-0">
                              {fmtNum(sharePct, 1)}%
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="px-4 sm:px-5 py-3.5 bg-[#F5F7F8] dark:bg-[#071220] border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      {st('shop.top.footerTotal', { venue: activeVenueLabel })}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                      {topSellersTotalUnits} {soldUnitWord(topSellersTotalUnits)} · {currentMonthOrdersCount} {orderWord(currentMonthOrdersCount)}
                    </div>
                  </div>
                  <div className="text-lg font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                    {fmtMoney(topSellersTotalRevenue)}
                  </div>
                </div>
              </section>
            </div>
          );
        })()
      ) : (
        <>
      {/* ======================================================================
          1. CABECERA LIMPIA + MENÚ DESPLEGABLE "+" + SELECTOR DE SEDE UNIFICADO
          ====================================================================== */}
      <AdminSectionHeader
        title={st('shop.title')}
        showVenueChip={true}
        allowAllVenues={!isReception}
        rightDatum={
          activeView === 'pedidos' ? (
            <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
              {venueScopedOrders.length} {orderWord(venueScopedOrders.length)}
            </span>
          ) : (
            <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
              {st('shop.unit.stockLabel', { count: totalCatalogUnits })}
            </span>
          )
        }
        rightSlot={
          <div className="relative shrink-0" ref={actionMenuRef}>
            <button
              type="button"
              onClick={() => setIsActionMenuOpen((prev) => !prev)}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
              title={st('shop.menu.newTitle')}
              aria-label={st('shop.menu.newTitle')}
              aria-expanded={isActionMenuOpen}
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>

            {isActionMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-xl p-1.5 z-40 animate-in fade-in slide-in-from-top-1 duration-150 motion-reduce:animate-none">
                <button
                  type="button"
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    saveScrollSnapshot('origin:shop');
                    setEditingShopProductId(null);
                    setIsNewProductSheetOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Package className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{st('shop.menu.newProduct')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    saveScrollSnapshot('origin:shop_embedded');
                    resetNewOrder();
                    setIsNewOrderSheetOpen(true);
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{st('shop.menu.newOrder')}</span>
                </button>
              </div>
            )}
          </div>
        }
      />

      <AdminHorizontalScroll
        fadeSurface="page"
        bleedOnMobile
        activeKey={activeView}
        trackClassName="flex items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'tienda'}
          onClick={() => navigateTo('tienda', '/gestion/tienda')}
          className={`${ADMIN_CHIP_BASE} ${
            activeView === 'tienda' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>{st('shop.tab.shop')}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'pedidos'}
          onClick={() => navigateTo('pedidos', '/gestion/tienda/pedidos')}
          className={`${ADMIN_CHIP_BASE} ${
            activeView === 'pedidos' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
          }`}
        >
          <Receipt className="w-3.5 h-3.5 shrink-0" />
          <span>{st('shop.tab.orders', { count: venueScopedOrders.length })}</span>
        </button>
      </AdminHorizontalScroll>

      {/* ======================================================================
          VISTA 1: TIENDA (KPIS + GRÁFICO INTERACTIVO + TOP VENTAS + CATÁLOGO)
          ====================================================================== */}
      {activeView === 'tienda' && (
        <div className="space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
          <AdminKPIStrip
            items={
              isReception
                ? [
                    {
                      label: `${st('shop.kpi.salesToday')} · Hoy`,
                      value: fmtMoney(todayOrdersRevenue),
                      hint: `Hoy · ${activeVenueLabel} · ${st('shop.kpi.ordersTodayHint', {
                        count: todayScopedOrders.length,
                        unit: orderWord(todayScopedOrders.length),
                      })}`,
                      icon: ShoppingBag,
                      accent: true,
                    },
                    {
                      label: st('shop.kpi.pendingDelivery'),
                      value: String(pendingOrdersCount),
                      hint: `${activeVenueLabel} · ${st('shop.kpi.atCounter')}`,
                      icon: Clock,
                    },
                    {
                      label: st('shop.kpi.activeItems'),
                      value: String(activeShopProductsCount),
                      hint: activeVenueLabel,
                      icon: Package,
                    },
                    {
                      label: st('shop.kpi.lowStock'),
                      value: String(lowStockProductsCount),
                      hint: `${activeVenueLabel} · ${st('shop.kpi.lowStockHint')}`,
                      icon: Tag,
                    },
                  ]
                : [
                    {
                      label: `${st('shop.kpi.monthRevenue')} · ${monthsMeta[currentDateParts.month].fullLabel}`,
                      value: fmtMoney(currentMonthSeriesPoint.sales),
                      hint:
                        previousMonthSeriesPoint.sales > 0
                          ? `${activeVenueLabel} · ${st('shop.kpi.monthVarVs', {
                              sign: monthlyVariationPct >= 0 ? '+' : '',
                              pct: fmtNum(monthlyVariationPct, 1),
                              month: previousMonthSeriesPoint.fullLabel,
                            })}`
                          : `${activeVenueLabel} · ${st('shop.kpi.ordersInMonth', {
                              count: currentMonthOrdersCount,
                              unit: orderWord(currentMonthOrdersCount),
                              month: monthsMeta[currentDateParts.month].fullLabel,
                            })}`,
                      icon: TrendingUp,
                    },
                    {
                      label: `${st('shop.kpi.salesToday')} · Hoy`,
                      value: fmtMoney(todayOrdersRevenue),
                      hint: `Hoy · ${activeVenueLabel} · ${todayScopedOrders.length} ${orderWord(todayScopedOrders.length)}`,
                      icon: ShoppingBag,
                      accent: true,
                    },
                    {
                      label: `${st('shop.kpi.avgTicket')} · ${monthsMeta[currentDateParts.month].fullLabel}`,
                      value: fmtMoney(monthlyAvgTicket),
                      hint: `${activeVenueLabel} · ${st('shop.kpi.marginHint', { pct: avgCatalogMarginPct })}`,
                      icon: Percent,
                    },
                    {
                      label: st('shop.kpi.stockValue'),
                      value: fmtMoney(totalCatalogValue),
                      hint: `${activeVenueLabel} · ${totalCatalogUnits} ${unitWord(totalCatalogUnits)}`,
                      icon: Package,
                    },
                  ]
            }
          />

          {/* Gráfico Interactivo + Top Ventas del Mes (oculto para Recepción) */}
          {!isReception && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            {/* Evolución de Ingresos (Día / Mes / Año, Responsive, Sin Desborde en Móvil) */}
            <div className="lg:col-span-7 p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4 min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    {st('shop.chart.title')}
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                    {chartTotalLabel}:{' '}
                    <strong className="text-[#0B1A2D] dark:text-[#B7F229]">
                      {fmtMoney(chartTotalSales)}
                    </strong>{' '}
                    · {chartTotalOrders} {orderWord(chartTotalOrders)}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label={st('shop.chart.aria')}
                  className="flex items-center gap-1 bg-slate-100 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] p-1 rounded-full text-xs font-bold shrink-0"
                >
                  {(
                    [
                      { id: 'day', label: st('shop.chart.day') },
                      { id: 'month', label: st('shop.chart.month') },
                      { id: 'year', label: st('shop.chart.year') },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={timeRange === opt.id}
                      onClick={() => handleTimeRangeChange(opt.id)}
                      className={`min-h-[34px] px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                        timeRange === opt.id
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Indicador Detallado del Periodo Seleccionado */}
              {activeChartPoint && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#B7F229] ring-2 ring-[#0B1A2D]/15 dark:ring-[#B7F229]/25 shrink-0" />
                    <span className="font-bold text-[#0B1A2D] dark:text-white truncate">
                      {activeChartPoint.fullLabel}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-[#64748B] dark:text-slate-400 tracking-normal tabular-nums shrink-0 whitespace-nowrap">
                      {activeChartPoint.orders} {orderWord(activeChartPoint.orders)}
                    </span>
                  </div>
                  <span className="tabular-nums font-extrabold text-sm text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                    {fmtMoney(activeChartPoint.sales)}
                  </span>
                </div>
              )}

              {/* Barras Interactivas (scroll horizontal limpio en vista Día si es estrecho) */}
              <div className="w-full overflow-x-auto no-scrollbar">
                <div
                  className={`h-56 sm:h-60 pt-9 pb-1 flex items-end gap-1 sm:gap-2 ${
                    timeRange === 'day' ? 'min-w-[420px] sm:min-w-0 w-full' : 'w-full'
                  }`}
                >
                  {chartData.map((d, i) => {
                    const heightPercent =
                      d.sales > 0 ? Math.max(12, Math.round((d.sales / maxSale) * 100)) : 4;
                    const isSelected = i === safeSelectedIndex;
                    const tooltipPositionClass =
                      i <= 1
                        ? 'left-0'
                        : i >= chartData.length - 2
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2';

                    return (
                      <button
                        key={d.label}
                        type="button"
                        onClick={() => setSelectedBarIndex(i)}
                        aria-label={`${d.fullLabel}: ${fmtMoney(d.sales)} (${d.orders} ${orderWord(d.orders)})`}
                        aria-pressed={isSelected}
                        className="flex-1 min-w-[20px] h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none relative"
                      >
                        {/* Tooltip flotante sobre la barra activa */}
                        {isSelected && (
                          <div
                            className={`absolute -top-8 z-10 px-2 py-0.5 rounded-lg bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] tabular-nums text-[10px] font-bold shadow-sm whitespace-nowrap pointer-events-none ${tooltipPositionClass}`}
                          >
                            {fmtMoney(d.sales)}
                          </div>
                        )}

                        <div className="w-full flex-1 flex items-end">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-t-lg sm:rounded-t-xl transition-all duration-150 ${
                              isSelected
                                ? 'bg-[#0B1A2D] dark:bg-[#B7F229] ring-2 ring-[#B7F229]/60 dark:ring-[#B7F229]/40'
                                : d.sales > 0
                                  ? 'bg-[#64748B]/45 dark:bg-[#64748B]/55 group-hover:bg-[#0B1A2D]/60 dark:group-hover:bg-[#B7F229]/65'
                                  : 'bg-[#E5E7EB] dark:bg-[#1A314D]/70 group-hover:bg-[#64748B]/35'
                            }`}
                          />
                        </div>

                        <span
                          className={`text-[9.5px] sm:text-[11px] font-bold truncate max-w-full transition-colors tabular-nums ${
                            isSelected
                              ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-slate-200'
                          }`}
                        >
                          {d.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top Ventas del Mes (abre página de segundo nivel con todos los productos) */}
            <div className="lg:col-span-5 p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs flex flex-col justify-between gap-3 min-w-0">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={openTopVentasPage}
                  className="w-full flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#1A314D] text-left group cursor-pointer"
                >
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition break-words">
                    {st('shop.top.cardTitle')}
                  </h2>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#64748B] dark:text-[#B7F229] group-hover:text-[#0B1A2D] dark:group-hover:text-white transition shrink-0">
                    <span>{st('shop.top.viewAll')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                {topSellers.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#64748B] dark:text-slate-400 space-y-2">
                    <p>{st('shop.top.emptyMonth')}</p>
                    <button
                      type="button"
                      onClick={openTopVentasPage}
                      className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                    >
                      {st('shop.top.viewFullList')}
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                    {topSellers.map((item, idx) => {
                      const matchedProduct = productList.find((p) => p.id === item.productId);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => matchedProduct && openProductDetail(matchedProduct)}
                          className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left text-xs hover:bg-slate-50/70 dark:hover:bg-white/[0.02] rounded-xl px-1.5 -mx-1.5 transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="tabular-nums font-bold text-[#64748B] dark:text-slate-500 w-5 text-center shrink-0">
                              #{idx + 1}
                            </span>
                            <ProductThumb
                              src={item.avatar}
                              alt={localizeAdminDemoText(item.name, adminLanguage)}
                              category={item.category}
                              className="w-11 h-11 rounded-xl"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                                {localizeAdminDemoText(item.name, adminLanguage)}
                              </div>
                              <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums truncate">
                                {item.unitsSold} {unitWord(item.unitsSold)} · {fmtMoney(item.unitPrice)} · {st('shop.form.stock')}: {matchedProduct ? getVenueStockForProduct(matchedProduct) : item.stock}
                              </div>
                            </div>
                          </div>

                          <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                            {fmtMoney(item.revenue)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-[#1A314D] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#64748B] dark:text-slate-400 font-semibold tabular-nums">
                  {st('shop.top.totalMonth', {
                    count: topSellersTotalUnits,
                    unit: unitWord(topSellersTotalUnits),
                  })}
                </span>
                <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
                  {fmtMoney(topSellersTotalRevenue)}
                </span>
              </div>
            </div>
          </div>
          )}

          {/* Catálogo de Productos (Limpio, sin carruseles ni contenedores anidados) */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={st('shop.search.catalogPh')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                    aria-label={st('shop.search.clear')}
                  >
                    ✕
                  </button>
                )}
              </div>

              <AdminHorizontalScroll
                fadeSurface="page"
                bleedOnMobile
                activeKey={selectedCategory}
                trackClassName="flex items-center gap-2"
              >
                {[
                  { id: 'all', label: st('shop.cat.all') },
                  { id: 'palas', label: st('shop.cat.palas') },
                  { id: 'zapatillas', label: st('shop.cat.zapatillas') },
                  { id: 'accesorios', label: st('shop.cat.accesorios') },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={selectedCategory === cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`${ADMIN_CHIP_BASE} ${
                      selectedCategory === cat.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </AdminHorizontalScroll>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="p-10 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-center text-xs text-slate-400">
                {st('shop.catalog.empty')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {filteredProducts.map((p) => {
                  const displayStock = getVenueStockForProduct(p);
                  const isLowStock = displayStock > 0 && displayStock <= 4;
                  const isOut = displayStock === 0;
                  const venueLabel = getProductVenueLabel(p);

                  return (
                    <div
                      key={p.id}
                      className="p-4 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/45 transition shadow-2xs flex flex-col justify-between gap-3 group"
                    >
                      <div className="space-y-3">
                        <div
                          onClick={() => openProductDetail(p)}
                          className="relative cursor-pointer"
                        >
                          <ProductThumb
                            src={p.imageUrl}
                            alt={localizeAdminDemoText(p.name, adminLanguage)}
                            category={p.category}
                            className="w-full h-40 rounded-xl"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0B1A2D]/85 text-white font-bold text-[10px] uppercase backdrop-blur-xs">
                            {p.brand}
                          </span>
                          {isLowStock && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#8B5CF6] text-white font-bold text-[10px]">
                              {st('shop.catalog.lowStockBadge')}
                            </span>
                          )}
                          {isOut && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold text-[10px]">
                              {st('shop.catalog.outBadge')}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3
                            onClick={() => openProductDetail(p)}
                            className="font-bold text-sm text-[#0B1A2D] dark:text-white line-clamp-1 cursor-pointer hover:underline"
                          >
                            {localizeAdminDemoText(p.name, adminLanguage)}
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {localizeAdminDemoText(p.description, adminLanguage)}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="tabular-nums font-extrabold text-base text-[#0B1A2D] dark:text-[#B7F229]">
                            {fmtMoney(p.price)}
                          </span>
                          <div className="flex items-center gap-1.5 min-w-0">
                            {isMultiVenueActive && isAllVenues && venueLabel && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                                <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                                <span>{venueLabel}</span>
                              </span>
                            )}
                            <span
                              className={`tabular-nums font-bold whitespace-nowrap ${
                                isOut
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : isLowStock
                                  ? 'text-[#8B5CF6]'
                                  : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {displayStock} {unitWord(displayStock)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => openProductDetail(p)}
                            className="w-full min-h-[40px] py-2 px-3 rounded-full bg-slate-100 dark:bg-[#071220] hover:bg-slate-200 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{st('shop.catalog.sheetBtn')}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isOut}
                            onClick={() => handleStartSaleWithProduct(p)}
                            className={`w-full min-h-[40px] py-2 px-3 rounded-full font-bold text-xs transition flex items-center justify-center gap-1 ${
                              isOut
                                ? 'bg-slate-200 dark:bg-[#071220] text-slate-400 cursor-not-allowed'
                                : 'bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] cursor-pointer'
                            }`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>{st('shop.catalog.sellBtn')}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================================
          VISTA 2: GESTIÓN DE PEDIDOS
          ====================================================================== */}
      {activeView === 'pedidos' && (
        <div className="space-y-6 animate-in fade-in duration-150 mb-8">
          <AdminKPIStrip
            items={
              isReception
                ? [
                    {
                      label: st('shop.kpi.ordersToday'),
                      value: String(todayScopedOrders.length),
                      hint: st('shop.kpi.yourShift'),
                      icon: Receipt,
                    },
                    {
                      label: st('shop.kpi.pending'),
                      value: String(pendingOrdersCount),
                      hint: st('shop.kpi.toDeliver'),
                      icon: Clock,
                      accent: true,
                    },
                    {
                      label: `${st('shop.kpi.paidToday')} · Hoy`,
                      value: fmtMoney(todayOrdersRevenue),
                      hint: `Hoy · ${activeVenueLabel}`,
                      icon: Euro,
                    },
                    {
                      label: st('shop.kpi.delivered'),
                      value: String(deliveredOrdersCount),
                      hint: activeVenueLabel,
                      icon: CheckCircle2,
                    },
                  ]
                : [
                    {
                      label: st('shop.kpi.totalOrders'),
                      value: String(venueScopedOrders.length),
                      hint: `Todo · ${activeVenueLabel}`,
                      icon: Receipt,
                    },
                    {
                      label: st('shop.kpi.pending'),
                      value: String(pendingOrdersCount),
                      hint: `${activeVenueLabel} · ${st('shop.kpi.toDeliver')}`,
                      icon: Clock,
                      accent: true,
                    },
                    {
                      label: `${st('shop.kpi.revenue')} · Todo`,
                      value: fmtMoney(venueOrdersRevenue),
                      hint: `Todo · ${activeVenueLabel}`,
                      icon: Euro,
                    },
                    {
                      label: `${st('shop.kpi.avgTicket')} · Todo`,
                      value: fmtMoney(venueOrdersRevenue / (venueScopedOrders.length || 1)),
                      hint: `Todo · ${activeVenueLabel}`,
                      icon: CreditCard,
                    },
                  ]
            }
          />

          {/* Buscador y Filtros de Pedidos (Sin contenedor envolvente pesado) */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={st('shop.search.ordersPh')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                    aria-label={st('shop.search.clear')}
                  >
                    ✕
                  </button>
                )}
              </div>

              <select
                value={orderDateFilter}
                onChange={(e) => setOrderDateFilter(e.target.value as typeof orderDateFilter)}
                aria-label={st('shop.search.dateAria')}
                className="min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
              >
                <option value="all">{st('shop.date.all')}</option>
                <option value="today">{st('shop.date.today')}</option>
                <option value="yesterday">{st('shop.date.yesterday')}</option>
                <option value="older">{st('shop.date.older')}</option>
              </select>
            </div>

            <AdminHorizontalScroll
              fadeSurface="page"
              bleedOnMobile
              activeKey={orderStatusFilter}
              trackClassName="flex items-center gap-2"
            >
              {([
                { id: 'all', label: st('shop.status.all') },
                { id: 'pendiente', label: st('shop.status.pendientes') },
                { id: 'preparado', label: st('shop.status.preparados') },
                { id: 'entregado', label: st('shop.status.entregados') },
              ] as const).map((statusOpt) => (
                <button
                  key={statusOpt.id}
                  type="button"
                  aria-pressed={orderStatusFilter === statusOpt.id}
                  onClick={() => setOrderStatusFilter(statusOpt.id)}
                  className={`${ADMIN_CHIP_BASE} ${
                    orderStatusFilter === statusOpt.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {statusOpt.label}
                </button>
              ))}
            </AdminHorizontalScroll>
          </div>

          {/* Listado de Pedidos: Tarjetas en móvil + Tabla en escritorio */}
          <div className="rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] overflow-hidden shadow-2xs">
            {/* Móvil (< md): Tarjetas */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-[#1A314D]">
              {filteredOrders.length === 0 ? (
                <div className="py-10 px-4 text-center text-xs text-slate-400">
                  {st('shop.orders.empty')}
                </div>
              ) : (
                filteredOrders.map((o) => {
                  const payLabel = getPaymentLabel(o.paymentMethod);

                  return (
                    <div
                      key={o.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openOrderDetail(o)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openOrderDetail(o);
                        }
                      }}
                      className="p-4 space-y-3 text-xs cursor-pointer active:bg-slate-50/80 dark:active:bg-white/[0.03] transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
                              {o.id}
                            </span>
                            <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                              {localizeCreatedAt(o.createdAt)}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                            <span className="truncate">{o.customerName}</span>
                            {o.memberNum && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigateToPlayerProfile(o.customerName, 'pos_cafe');
                                }}
                                className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline cursor-pointer shrink-0"
                              >
                                ({o.memberNum})
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                            {fmtMoney(o.totalAmount)}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {payLabel}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] px-3 py-2 space-y-1">
                        {o.items.map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300">
                            <span className="truncate">
                              <strong className="text-[#0B1A2D] dark:text-white tabular-nums">{it.quantity}x</strong>{' '}
                              {it.productName}
                            </span>
                            <span className="tabular-nums font-bold shrink-0">{fmtMoney(it.subtotal)}</span>
                          </div>
                        ))}
                        {isMultiVenueActive && (
                          <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                              <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                              <span>{localizeVenueName(cleanVenueShortName(o.venueName, o.venueId), adminLanguage)}</span>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={o.status}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as ShopOrder['status'])}
                          className={`min-h-[38px] px-3 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer border ${
                            o.status === 'entregado'
                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/50'
                              : o.status === 'preparado'
                              ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border-[#8B5CF6]/30'
                              : o.status === 'cancelado'
                              ? 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                              : 'bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          <option value="pendiente">{st('shop.status.pendiente')}</option>
                          <option value="preparado">{st('shop.status.preparado')}</option>
                          <option value="entregado">{st('shop.status.entregado')}</option>
                          <option value="cancelado">{st('shop.status.cancelado')}</option>
                        </select>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrderDetail(o);
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] transition font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{st('shop.orders.viewTicket')}</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Escritorio (>= md): Tabla completa */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-[#071220] border-b border-slate-200/80 dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4 whitespace-nowrap">{st('shop.orders.col.ticket')}</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">{st('shop.orders.col.customer')}</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">{st('shop.orders.col.items')}</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">{st('shop.orders.col.venue')}</th>
                    <th className="py-3.5 px-3 text-right whitespace-nowrap">{st('shop.orders.col.total')}</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">{st('shop.orders.col.payment')}</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">{st('shop.orders.col.status')}</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">{st('shop.orders.col.action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-xs text-slate-400">
                        {st('shop.orders.empty')}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => (
                      <tr
                        key={o.id}
                        onClick={() => openOrderDetail(o)}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition cursor-pointer"
                      >
                        <td className="py-3.5 px-4 tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                          <div>{o.id}</div>
                          <div className="text-[10px] text-[#64748B] font-normal">{localizeCreatedAt(o.createdAt)}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                            <span>{o.customerName}</span>
                            {o.memberNum && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigateToPlayerProfile(o.customerName, 'pos_cafe');
                                }}
                                className="text-[10px] text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline cursor-pointer"
                                title={st('shop.orders.viewMemberTitle')}
                              >
                                ({o.memberNum})
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5 max-w-[220px]">
                            {o.items.map((it, idx) => (
                              <div key={idx} className="text-slate-600 dark:text-slate-300 truncate">
                                <strong className="text-[#0B1A2D] dark:text-white tabular-nums">{it.quantity}x</strong> {it.productName}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                            <span>{localizeVenueName(cleanVenueShortName(o.venueName, o.venueId), adminLanguage)}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums font-extrabold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                          {fmtMoney(o.totalAmount)}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {getPaymentLabel(o.paymentMethod)}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <select
                            value={o.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as ShopOrder['status'])}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer border ${
                              o.status === 'entregado'
                                ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/50'
                                : o.status === 'preparado'
                                ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border-[#8B5CF6]/30'
                                : o.status === 'cancelado'
                                ? 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400 border-[#E5E7EB] dark:border-[#1A314D]'
                                : 'bg-slate-100 dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border-[#E5E7EB] dark:border-[#1A314D]'
                            }`}
                          >
                            <option value="pendiente">{st('shop.status.pendiente')}</option>
                            <option value="preparado">{st('shop.status.preparado')}</option>
                            <option value="entregado">{st('shop.status.entregado')}</option>
                            <option value="cancelado">{st('shop.status.cancelado')}</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrderDetail(o);
                            }}
                            className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#071220] hover:bg-[#0B1A2D] hover:text-white dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 transition font-bold text-xs cursor-pointer"
                          >
                            {st('shop.orders.viewTicketTitle')}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {/* ======================================================================
          SHEET: NUEVO PEDIDO DE MOSTRADOR
          ====================================================================== */}
      <AdminFormSheet
        isOpen={isNewOrderSheetOpen}
        onClose={handleCloseNewOrderSheet}
        title={st('shop.newOrder.title')}
        eyebrow={st('shop.eyebrow')}
        formId="shop-new-order-form"
        summaryLeft={
          orderCart.length > 0
            ? `${orderCart.reduce((a, b) => a + b.quantity, 0)} ${unitWord(orderCart.reduce((a, b) => a + b.quantity, 0))} · ${orderCustomerType === 'member' && selectedCustomer ? selectedCustomer.name : st('shop.newOrder.walkInCustomer')}`
            : st('shop.newOrder.summaryEmpty')
        }
        summaryRight={fmtMoney(
          Math.max(
            0,
            orderCart.reduce((a, b) => a + b.product.price * b.quantity, 0) - orderDiscount
          )
        )}
        submitLabel={st('shop.newOrder.submit')}
        disabled={orderCart.length === 0}
      >
        <form
          id="shop-new-order-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleCompleteOrder();
          }}
          className="space-y-4"
        >
          <div className={ADMIN_FORM_SECTION_CLASS}>
            <h3 className={`${ADMIN_FORM_SECTION_TITLE_CLASS} flex items-center gap-2`}>
              <User className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>{st('shop.newOrder.sec1')}</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setOrderCustomerType('walk_in');
                  setSelectedCustomer(null);
                }}
                className={`p-3 rounded-[16px] border text-left transition cursor-pointer ${
                  orderCustomerType === 'walk_in'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/15 dark:border-[#B7F229] dark:text-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400'
                }`}
              >
                <div className={`flex items-center justify-between mb-1 ${ADMIN_FORM_CHOICE_TITLE_CLASS}`}>
                  <span>{st('shop.newOrder.walkInCustomer')}</span>
                  {orderCustomerType === 'walk_in' && <Check className="w-4 h-4 text-[#B7F229]" />}
                </div>
                <span className={`${ADMIN_FORM_CHOICE_SUB_CLASS} opacity-80 block`}>{st('shop.newOrder.walkInDesc')}</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderCustomerType('member')}
                className={`p-3 rounded-[16px] border text-left transition cursor-pointer ${
                  orderCustomerType === 'member'
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/15 dark:border-[#B7F229] dark:text-[#B7F229]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400'
                }`}
              >
                <div className={`flex items-center justify-between mb-1 ${ADMIN_FORM_CHOICE_TITLE_CLASS}`}>
                  <span>{st('shop.newOrder.memberTitle')}</span>
                  {orderCustomerType === 'member' && <Check className="w-4 h-4 text-[#B7F229]" />}
                </div>
                <span className={`${ADMIN_FORM_CHOICE_SUB_CLASS} opacity-80 block`}>{st('shop.newOrder.memberDesc')}</span>
              </button>
            </div>

            {orderCustomerType === 'member' && (
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => {
                  const found = shopCustomers.find((c) => c.id === e.target.value);
                  setSelectedCustomer(found || null);
                }}
                className={ADMIN_INPUT_CLASS}
              >
                <option value="">{st('shop.newOrder.selectMemberPh')}</option>
                {shopCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {st('shop.newOrder.memberOption', {
                      name: c.name,
                      num: c.memberNum,
                      balance: fmtMoney(c.balance),
                    })}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className={ADMIN_FORM_SECTION_CLASS}>
            <div className="flex items-center justify-between">
              <h3 className={`${ADMIN_FORM_SECTION_TITLE_CLASS} flex items-center gap-2`}>
                <ShoppingBag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{st('shop.newOrder.sec2')}</span>
              </h3>
              <span className={ADMIN_FORM_HELPER_CLASS}>{st('shop.newOrder.tapPlusHint')}</span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#1A314D] max-h-64 overflow-y-auto">
              {productList.map((product) => {
                const venueStockCount = Math.max(0, product.venueStock?.[orderVenue] ?? product.stock);
                const otherVenuesStock = Math.max(0, product.stock - venueStockCount);
                const existingInCart = orderCart.find((ci) => ci.product.id === product.id)?.quantity || 0;
                const isOutOfStock = venueStockCount <= 0;
                const isAtMaxStock = existingInCart >= venueStockCount;
                const orderVenueObj = realVenues.find((v) => v.id === orderVenue);
                const orderVenueLabel = localizeVenueName(
                  cleanVenueShortName(orderVenueObj?.shortName || orderVenueObj?.name, orderVenue),
                  adminLanguage
                );
                return (
                  <div
                    key={product.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProductThumb
                        src={product.imageUrl}
                        alt={localizeAdminDemoText(product.name, adminLanguage)}
                        category={product.category}
                        className="w-10 h-10 rounded-xl"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                          {localizeAdminDemoText(product.name, adminLanguage)}
                        </div>
                        <div className="text-[11.5px] text-[#64748B] tabular-nums">
                          {fmtMoney(product.price)} · {st('shop.form.stock')} {orderVenueLabel}: {venueStockCount}
                          {isOutOfStock && otherVenuesStock > 0 && (
                            <span className="text-amber-700 dark:text-amber-300 font-semibold">
                              {' '}· {otherVenuesStock} en otra sede
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock || isAtMaxStock}
                      onClick={() => {
                        if (isOutOfStock) {
                          triggerDemoToast(
                            'Sin stock en sede',
                            `"${product.name}" no tiene unidades en ${orderVenueLabel}${otherVenuesStock > 0 ? ' (disponible en otra sede).' : '.'}`,
                            'warning'
                          );
                          return;
                        }
                        if (isAtMaxStock) {
                          triggerDemoToast(
                            'Stock máximo en sede',
                            `Solo hay ${venueStockCount} ud. de "${product.name}" en ${orderVenueLabel}.`,
                            'warning'
                          );
                          return;
                        }
                        const existing = orderCart.find((ci) => ci.product.id === product.id);
                        if (existing) {
                          setOrderCart((prev) =>
                            prev.map((ci) =>
                              ci.product.id === product.id ? { ...ci, quantity: ci.quantity + 1 } : ci
                            )
                          );
                        } else {
                          setOrderCart((prev) => [...prev, { product, quantity: 1 }]);
                        }
                      }}
                      className={`w-10 h-10 rounded-full inline-flex items-center justify-center font-bold transition shrink-0 ${
                        isOutOfStock || isAtMaxStock
                          ? 'bg-slate-200 dark:bg-[#071220] text-slate-400 cursor-not-allowed'
                          : 'bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] cursor-pointer'
                      }`}
                      title={st('shop.newOrder.addTitle')}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={ADMIN_FORM_SECTION_CLASS}>
            <h3 className={`${ADMIN_FORM_SECTION_TITLE_CLASS} flex items-center gap-2`}>
              <CreditCard className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>{st('shop.newOrder.sec3')}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'card', label: st('shop.pay.cardPos'), icon: CreditCard },
                { id: 'cash', label: st('shop.pay.cash'), icon: Banknote },
                { id: 'wallet', label: st('shop.pay.wallet'), icon: Wallet },
                { id: 'direct_debit', label: st('shop.pay.direct_debit'), icon: Receipt },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = orderPaymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setOrderPaymentMethod(m.id as ShopOrder['paymentMethod'])}
                    className={`p-3 rounded-[16px] border text-center font-bold flex flex-col items-center gap-1.5 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/15 dark:border-[#B7F229] dark:text-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[12px]">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {isMultiVenueActive && realVenues.length > 0 && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {st('shop.newOrder.venueLabel')}
                </label>
                <select
                  value={orderVenue}
                  onChange={(e) => setOrderVenue(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {localizeVenueName(cleanVenueShortName(v.shortName || v.name, v.id), adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1A314D] pb-2.5">
              <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>{st('shop.newOrder.summaryTitle')}</span>
              </h3>
              <span className="text-xs tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                {orderCart.reduce((a, b) => a + b.quantity, 0)} {unitWord(orderCart.reduce((a, b) => a + b.quantity, 0))}
              </span>
            </div>

            {orderCart.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 space-y-1.5">
                <ShoppingBag className="w-7 h-7 mx-auto opacity-40" />
                <div>{st('shop.newOrder.emptyCart')}</div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                  {orderCart.map((item) => (
                    <div key={item.product.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                          {localizeAdminDemoText(item.product.name, adminLanguage)}
                        </div>
                        <div className="text-[10px] text-[#64748B] tabular-nums">
                          {st('shop.newOrder.pricePerUnit', { price: fmtMoney(item.product.price) })}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                          {fmtMoney(item.product.price * item.quantity)}
                        </span>
                        <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#071220] rounded-lg p-0.5 border border-slate-200 dark:border-[#1A314D]">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.quantity === 1) {
                                setOrderCart((prev) => prev.filter((ci) => ci.product.id !== item.product.id));
                              } else {
                                setOrderCart((prev) =>
                                  prev.map((ci) =>
                                    ci.product.id === item.product.id ? { ...ci, quantity: ci.quantity - 1 } : ci
                                  )
                                );
                              }
                            }}
                            className="w-6 h-6 rounded flex items-center justify-center font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center tabular-nums font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const latestProd = productList.find((p) => p.id === item.product.id) || item.product;
                              const maxStock = Math.max(0, latestProd.venueStock?.[orderVenue] ?? latestProd.stock);
                              if (item.quantity >= maxStock) {
                                triggerDemoToast(
                                  'Stock máximo en sede',
                                  `Solo hay ${maxStock} ud. disponibles en esta sede para "${item.product.name}".`,
                                  'warning'
                                );
                                return;
                              }
                              setOrderCart((prev) =>
                                prev.map((ci) =>
                                  ci.product.id === item.product.id ? { ...ci, quantity: ci.quantity + 1 } : ci
                                )
                              );
                            }}
                            className="w-6 h-6 rounded flex items-center justify-center font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-[#1A314D] flex items-center justify-between text-xs text-[#64748B]">
                  <span>{st('shop.newOrder.discount')}</span>
                  <input
                    type="number"
                    min="0"
                    value={orderDiscount}
                    onChange={(e) => setOrderDiscount(Number(e.target.value))}
                    className="w-24 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] tabular-nums text-right"
                  />
                </div>
              </div>
            )}
          </div>
        </form>
      </AdminFormSheet>

      <NewShopProductSheet
        isOpen={isNewProductSheetOpen}
        onClose={handleCloseNewProductSheet}
      />

      {/* =====================================================================
          VISOR INTERNO: TICKET DETALLADO DE PEDIDO
          ===================================================================== */}
      <AdminDocumentViewer
        isOpen={Boolean(selectedOrderDetail)}
        onClose={() => setSelectedOrderDetail(null)}
        documentData={
          selectedOrderDetail
            ? ({
                kind: 'ticket',
                id: selectedOrderDetail.id,
                number: selectedOrderDetail.id,
                title: st('shop.doc.title', { name: selectedOrderDetail.customerName }),
                subtitle: st('shop.doc.subtitle', { tenant: currentTenant.name }),
                issueDate: localizeCreatedAt(selectedOrderDetail.createdAt),
                statusLabel: getStatusLabel(selectedOrderDetail.status),
                statusTone:
                  selectedOrderDetail.status === 'entregado'
                    ? 'paid'
                    : selectedOrderDetail.status === 'cancelado'
                    ? 'neutral'
                    : 'pending',
                venueName: localizeVenueName(selectedOrderDetail.venueName || 'Sede Narón', adminLanguage),
                paymentMethodLabel: getPaymentLabel(selectedOrderDetail.paymentMethod, true),
                recipient: {
                  label: st('shop.doc.customerLabel'),
                  name: selectedOrderDetail.customerName,
                  taxId: selectedOrderDetail.memberNum
                    ? `${getMemberRoleLabel(selectedOrderDetail.customerName)} #${selectedOrderDetail.memberNum}`
                    : st('shop.doc.walkInTax'),
                },
                items: selectedOrderDetail.items.map((item, idx) => ({
                  id: `${selectedOrderDetail.id}-${idx}`,
                  description: item.productName,
                  subtitle: getCategoryLabel(item.category),
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  taxPercent: 21,
                  total: item.subtotal,
                })),
                subtotal: Number((selectedOrderDetail.totalAmount / 1.21).toFixed(2)),
                taxLabel: st('shop.doc.taxLabel'),
                taxAmount: Number((selectedOrderDetail.totalAmount - selectedOrderDetail.totalAmount / 1.21).toFixed(2)),
                total: selectedOrderDetail.totalAmount,
                notes: selectedOrderDetail.notes,
                shareRecipientHint: selectedOrderDetail.customerName,
              } satisfies AdminDocumentPayload)
            : null
        }
      />



      {/* =====================================================================
          SHEET: AJUSTE DE STOCK MULTI-SEDE
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(stockModalProduct)}
        onClose={() => setStockModalProduct(null)}
        title={st('shop.stockModal.title')}
        subtitle={stockModalProduct?.name}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStockModalProduct(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold text-xs transition cursor-pointer"
            >
              {st('shop.stockModal.cancel')}
            </button>
            <button
              type="button"
              onClick={handleSaveStock}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer"
            >
              {st('shop.stockModal.confirm')}
            </button>
          </div>
        }
      >
        {stockModalProduct && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#64748B] truncate pr-2">{stockModalProduct.name}</span>
              <span className="tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white shrink-0">
                {stockModalProduct.stock} {unitWord(stockModalProduct.stock)}
              </span>
            </div>

            {isMultiVenue && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>{st('shop.stockModal.venue')}</label>
                <select
                  value={stockAdjustmentVenue}
                  onChange={(e) => setStockAdjustmentVenue(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {localizeVenueName(v.shortName || v.name, adminLanguage)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {st('shop.stockModal.unitsLabel')}
                </label>
                <input
                  type="number"
                  value={stockAdjustment}
                  onChange={(e) => setStockAdjustment(Number(e.target.value))}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {st('shop.stockModal.minAlert')}
                </label>
                <input
                  type="number"
                  min="1"
                  value={stockMinAlert}
                  onChange={(e) => setStockMinAlert(Number(e.target.value))}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums font-bold`}
                />
              </div>
            </div>
          </div>
        )}
      </AdminTaskSheet>
    </div>
  );
};

export default AdminShopOrders;
