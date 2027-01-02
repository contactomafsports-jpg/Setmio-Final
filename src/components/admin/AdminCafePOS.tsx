import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { CafeProduct, Booking, PaymentChannel, POSTransactionItem, Product } from '../../types/database';
import {
  Coffee,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  User,
  Printer,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Search,
  Calendar,
  Wallet,
  X,
  Check,
  ArrowRight,
  FileText,
  Download,
  Edit2,
  Package,
  Tag,
  Receipt,
  Calculator,
  Upload,
  Smartphone,
  ShoppingBag,
  Info,
  ExternalLink,
  Building2,
  History,
  ChevronDown,
  SlidersHorizontal,
  Share2,
  Euro,
  Layers,
  Play,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_ICON,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_CHIP_ACTIVE,
  ADMIN_CHIP_BASE,
  ADMIN_CHIP_INACTIVE,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_FORM_SECTION_CLASS,
  ADMIN_FORM_SECTION_TITLE_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_SEARCH_INPUT_CLASS,
  ADMIN_TABS_TRACK,
  ADMIN_TAB_ACTIVE,
  ADMIN_TAB_INACTIVE,
  AdminConfirmModal,
  AdminFormSection,
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  AdminSearchFilterRow,
  AdminFilterFormPage,
  AdminFilterOptionGrid,
  useAdminShell,
  useScrollResetOnOpen,
} from './AdminUI';
import { formatTime24h, getTodayIso, getRelativeIsoDate } from '../../lib/format';
import { buildClubAdminPath, localizeCourtName, localizeVenueName } from '../../lib/bookingStatus';
import { isSpainCountry } from '../../lib/countryFiscal';
import { adminT, formatAdminCurrency, formatAdminDate, formatAdminPercent, getAdminLocaleTag, localizeAdminDemoText, localizeSpanishDateText } from '../../lib/adminI18n';
import {
  computeTodayCollectionsByChannel,
  extractBookingDateIso,
  getShopProductVenueStock,
  isTransactionCollected,
  isTransactionFromToday,
  isTransactionNotFuture,
  resolveTransactionChannel,
} from '../../lib/demoMetrics';
import {
  SETMIO_COURT_INDOOR_SVG,
  SETMIO_TPV_PLACEHOLDERS,
  getSetmioProductPlaceholder,
} from './SetmioMediaSlot';
import { AdminDocumentViewer, AdminDocumentPayload } from './AdminDocumentViewer';

const DEFAULT_CAFE_CATEGORIES = ['Bebidas', 'Café', 'Snacks', 'Bocadillos', 'Grip/Pelotas'];

const SHOP_CATEGORY_LABELS: Record<string, string> = {
  palas: 'Palas',
  zapatillas: 'Zapatillas',
  paleteros: 'Paleteros',
  ropa: 'Ropa',
  accesorios: 'Accesorios',
};

const CAFE_PRESET_PRODUCT_IMAGES = [
  { key: 'pos.preset.drink', label: 'Bebida / Agua', url: SETMIO_TPV_PLACEHOLDERS.Bebidas },
  { key: 'pos.preset.cafe', label: 'Cafetería', url: SETMIO_TPV_PLACEHOLDERS['Café'] },
  { key: 'pos.preset.sandwich', label: 'Bocadillo / Tosta', url: SETMIO_TPV_PLACEHOLDERS.Bocadillos },
  { key: 'pos.preset.snack', label: 'Snack / Barrita', url: SETMIO_TPV_PLACEHOLDERS.Snacks },
  { key: 'pos.preset.balls', label: 'Bolas / Overgrip', url: SETMIO_TPV_PLACEHOLDERS['Grip/Pelotas'] },
  { key: 'pos.preset.booking', label: 'Reserva Pista', url: SETMIO_TPV_PLACEHOLDERS['Reserva Pista'] },
];

const localizePosCategory = (cat: string | undefined, lang: string | undefined): string => {
  if (!cat) return '';
  if (cat.startsWith('Tienda · ')) {
    const rest = cat.slice('Tienda · '.length);
    return `${adminT(lang, 'pos.origin.shop')} · ${localizeShopCategoryLabel(rest, lang)}`;
  }
  const key = `pos.cat.${cat}`;
  const translated = adminT(lang, key);
  return translated === key ? cat : translated;
};

const localizeShopCategoryLabel = (cat: string | undefined, lang: string | undefined): string => {
  if (!cat) return '';
  const lower = cat.toLowerCase();
  const map: Record<string, string> = {
    palas: 'palas',
    zapatillas: 'zapatillas',
    paleteros: 'paleteros',
    ropa: 'ropa',
    accesorios: 'accesorios',
  };
  const key = map[lower];
  return key ? adminT(lang, `pos.shopCat.${key}`) : cat;
};

const localizePosPaymentLabel = (raw: string | undefined, lang: string | undefined): string => {
  if (!raw) return '';
  const low = raw.toLowerCase();
  if (low === 'efectivo' || low === 'cash') return adminT(lang, 'pos.pm.cash');
  if (low === 'datáfono' || low === 'datafono' || low === 'card') return adminT(lang, 'pos.pm.card');
  if (low.includes('tarjeta')) return adminT(lang, 'pos.pm.cardSlash');
  if (low.includes('online') || low.includes('web')) return adminT(lang, 'pos.pm.online');
  if (low.includes('app') || low === 'push_charge') return adminT(lang, 'pos.pm.push_charge');
  if (low.includes('monedero') || low === 'member_wallet') return adminT(lang, 'pos.pm.member_wallet');
  if (low.includes('bizum')) return adminT(lang, 'pos.pm.bizum');
  if (low === 'tpv') return adminT(lang, 'pos.pm.tpv');
  return raw;
};

const localizePosShift = (shift: string | undefined, lang: string | undefined): string => {
  if (!shift) return '';
  const low = shift.toLowerCase();
  if (low.includes('mañana')) return adminT(lang, 'pos.shift.morning');
  if (low.includes('tarde')) return adminT(lang, 'pos.shift.afternoon');
  if (low.includes('noche')) return adminT(lang, 'pos.shift.night');
  if (low.includes('activo')) return adminT(lang, 'pos.shift.active');
  return shift;
};

const localizePosOrigin = (origin: string | undefined, lang: string | undefined): string => {
  if (!origin) return '';
  const low = origin.toLowerCase();
  if (low === 'tienda' || low === 'shop') return adminT(lang, 'pos.origin.shop');
  if (low === 'reserva' || low === 'booking') return adminT(lang, 'pos.origin.booking');
  if (low === 'monedero' || low === 'wallet') return adminT(lang, 'pos.origin.wallet');
  if (low === 'tpv' || low === 'pos') return adminT(lang, 'pos.origin.tpv');
  return origin;
};

const localizePosDateLabel = (dateStr: string | undefined, lang: string | undefined, dateIso?: string): string => {
  if (!dateStr || dateStr === 'Hoy') return adminT(lang, 'pos.payments.dateToday');
  if (dateStr === 'Ayer') return adminT(lang, 'pos.payments.dateYesterday');
  return localizeSpanishDateText(dateStr, lang, 'short', dateIso);
};

const localizePosCustomerFallback = (name: string | undefined, lang: string | undefined): string => {
  if (!name || name === 'Cliente Mostrador') return adminT(lang, 'pos.defaultCustomer');
  return name;
};

const localizePosCashierFallback = (name: string | undefined, lang: string | undefined, short = false): string => {
  if (!name || name === 'Recepción Mostrador') return adminT(lang, short ? 'pos.defaultCashierShort' : 'pos.defaultCashier');
  if (name === 'Recepción') return adminT(lang, 'pos.defaultCashierShort');
  return name;
};

const formatPosItemsCount = (count: number, lang: string | undefined, short = false): string => {
  const unit = short
    ? adminT(lang, count === 1 ? 'pos.unit.artShortOne' : 'pos.unit.artShortMany')
    : adminT(lang, count === 1 ? 'pos.unit.itemOne' : 'pos.unit.itemMany');
  return `${count} ${unit}`;
};

interface LinkedChargeMeta {
  bookingId?: string;
  participantName?: string;
  isWalletTopup?: boolean;
  memberId?: string;
  memberName?: string;
  source?: 'tpv' | 'shop';
  shopProductId?: string;
  shopBrand?: string;
  shopCategory?: string;
}

export type { POSTransactionItem };
 
export const formatVenueDisplayName = (name?: string, venueId?: string): string => {
  if (venueId === 'venue-san-mateo') return 'Narón';
  if (venueId === 'venue-coruna') return 'A Coruña';
  if (venueId === 'venue-santiago') return 'Santiago';
  if (venueId === 'venue-vigo') return 'Vigo';
  if (!name) return 'Narón';
  let clean = name.replace(/\(Vista Consolidada\)/gi, '').replace(/Vista Consolidada/gi, '');
  clean = clean.replace(/Sede\s+/gi, '').trim();
  if (clean.includes('San Mateo') || clean.includes('Narón')) return 'Narón';
  if (clean.includes('Matogrande') || clean.includes('Coruña')) return 'A Coruña';
  if (clean.includes('Santiago') || clean.includes('Compostela')) return 'Santiago';
  if (clean.includes('Vigo')) return 'Vigo';
  return clean || 'Narón';
};

export interface NewCafeProductSheetProps {
  isOpen: boolean;
  onClose: () => void;
  localVenueId?: string;
  initialCategory?: string | null;
  availableCategories?: string[];
  onCategoryCreated?: (name: string) => void;
}

export const NewCafeProductSheet: React.FC<NewCafeProductSheetProps> = ({
  isOpen,
  onClose,
  localVenueId,
  initialCategory,
  availableCategories,
  onCategoryCreated,
}) => {
  const {
    currentTenant,
    cafeProducts,
    addCafeProduct,
    updateCafeProduct,
    editingCafeProductId,
    setEditingCafeProductId,
    triggerDemoToast,
    getAccessibleVenues,
    selectedVenueId,
    adminLanguage,
  } = useApp();
  const pt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const fmtMoney = (amount: number, decimals = 2) => formatAdminCurrency(adminLanguage, amount, 'EUR', decimals);

  const concreteVenues = useMemo(
    () => getAccessibleVenues().filter((v) => v.id !== 'all'),
    [getAccessibleVenues]
  );
  const defaultVenueId =
    localVenueId && localVenueId !== 'all'
      ? localVenueId
      : selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : concreteVenues[0]?.id || 'venue-san-mateo';

  const editingProduct = useMemo(
    () => (editingCafeProductId ? cafeProducts.find((p) => p.id === editingCafeProductId) || null : null),
    [editingCafeProductId, cafeProducts]
  );

  const buildMergedCategories = (extra?: string | null) => {
    const existingCats = cafeProducts
      .map((p) => p.category)
      .filter((c) => Boolean(c) && c !== 'Reserva Pista' && c !== 'Monedero');
    const extras = extra && extra.trim() ? [extra.trim()] : [];
    return Array.from(
      new Set([...DEFAULT_CAFE_CATEGORIES, ...(availableCategories || []), ...existingCats, ...extras])
    );
  };

  const [categoryOptions, setCategoryOptions] = useState<string[]>(() =>
    buildMergedCategories(initialCategory)
  );
  const [showInlineNewCategory, setShowInlineNewCategory] = useState(false);
  const [inlineCategoryName, setInlineCategoryName] = useState('');

  const makeBlankForm = (preselectedCat?: string | null) => {
    const resolvedCat =
      preselectedCat && preselectedCat.trim() && preselectedCat !== 'all'
        ? preselectedCat.trim()
        : DEFAULT_CAFE_CATEGORIES[0];
    return {
      name: '',
      category: resolvedCat,
      price: 2.5,
      stock: 50,
      imageUrl: getSetmioProductPlaceholder(resolvedCat),
      venueId: defaultVenueId,
    };
  };

  const [productFormData, setProductFormData] = useState(() => makeBlankForm(initialCategory));

  useEffect(() => {
    if (!isOpen) return;
    const preCat = editingProduct ? editingProduct.category : initialCategory;
    setCategoryOptions(buildMergedCategories(preCat));
    if (editingProduct) {
      setProductFormData({
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price,
        stock: editingProduct.stock,
        imageUrl: editingProduct.imageUrl || getSetmioProductPlaceholder(editingProduct.category),
        venueId: editingProduct.venueId || defaultVenueId,
      });
    } else {
      setProductFormData(makeBlankForm(initialCategory));
    }
    setShowInlineNewCategory(false);
    setInlineCategoryName('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingProduct, defaultVenueId, initialCategory, availableCategories]);

  const handleClose = () => {
    setEditingCafeProductId(null);
    onClose();
  };

  const handleCreateInlineCategory = () => {
    const clean = inlineCategoryName.trim();
    if (!clean) return;
    if (!categoryOptions.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCategoryOptions((prev) => [...prev, clean]);
    }
    onCategoryCreated?.(clean);
    setProductFormData((prev) => ({ ...prev, category: clean }));
    setShowInlineNewCategory(false);
    setInlineCategoryName('');
    triggerDemoToast(pt('pos.toast.catCreatedTitle'), pt('pos.toast.catSelectedDesc', { name: clean }), 'success');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productFormData.name.trim()) {
      triggerDemoToast(pt('pos.toast.error'), pt('pos.toast.nameRequired'), 'warning');
      return;
    }

    const assignedVenue = concreteVenues.find((v) => v.id === productFormData.venueId);
    const venueName = assignedVenue?.name || concreteVenues[0]?.name || 'Sede Narón';
    const resolvedImage =
      productFormData.imageUrl.trim() || getSetmioProductPlaceholder(productFormData.category);

    if (editingProduct) {
      updateCafeProduct(editingProduct.id, {
        name: productFormData.name.trim(),
        category: productFormData.category,
        price: Number(productFormData.price) || 0,
        stock: Math.max(0, Number(productFormData.stock) || 0),
        imageUrl: resolvedImage,
        venueId: productFormData.venueId,
        venueName,
      });
      triggerDemoToast(pt('pos.toast.prodUpdatedTitle'), pt('pos.toast.prodUpdatedDesc', { name: productFormData.name.trim() }), 'success');
    } else {
      addCafeProduct({
        name: productFormData.name.trim(),
        category: productFormData.category,
        price: Number(productFormData.price) || 0,
        stock: Math.max(0, Number(productFormData.stock) || 0),
        active: true,
        imageUrl: resolvedImage,
        tenantId: currentTenant.id,
        venueId: productFormData.venueId,
        venueName,
      });
      triggerDemoToast(pt('pos.toast.prodAddedTitle'), pt('pos.toast.prodAddedDesc', { name: productFormData.name.trim() }), 'success');
    }

    handleClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={editingProduct ? pt('pos.form.titleEdit') : pt('pos.form.titleNew')}
      eyebrow={pt('pos.form.eyebrow')}
      summaryLeft={`${localizePosCategory(productFormData.category, adminLanguage)} · ${Number(productFormData.stock) || 0} ${pt('pos.unit.plural')}`}
      summaryRight={fmtMoney(Number(productFormData.price) || 0)}
      submitLabel={editingProduct ? pt('pos.form.saveEdit') : pt('pos.form.saveNew')}
      formId="new-cafe-product-sheet-form"
    >
      <form
        id="new-cafe-product-sheet-form"
        onSubmit={handleSubmit}
        className="space-y-4 pb-6"
      >
        <AdminFormSection title={pt('pos.form.sectionTitle')}>
        <div>
          <label className={ADMIN_FORM_LABEL_CLASS}>
            {pt('pos.form.name')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={productFormData.name}
            onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
            placeholder={pt('pos.form.namePh')}
            className={`${ADMIN_INPUT_CLASS} font-semibold`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className={`${ADMIN_FORM_LABEL_CLASS} mb-0`}>
              {pt('pos.form.category')} <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setShowInlineNewCategory(!showInlineNewCategory)}
              className="min-h-[36px] px-3 rounded-full text-[12px] font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] flex items-center gap-1 cursor-pointer transition"
            >
              {showInlineNewCategory ? (
                <span>{pt('pos.form.cancel')}</span>
              ) : (
                <>
                  <Plus className="w-3 h-3 stroke-[2.5]" />
                  <span>{pt('pos.form.addCat')}</span>
                </>
              )}
            </button>
          </div>

          {showInlineNewCategory ? (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={pt('pos.form.newCatPh')}
                value={inlineCategoryName}
                onChange={(e) => setInlineCategoryName(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} flex-1 border-[#0B1A2D] dark:border-[#B7F229] font-semibold`}
              />
              <button
                type="button"
                onClick={handleCreateInlineCategory}
                className="min-h-[46px] px-5 py-2.5 bg-[#0B1A2D] hover:bg-[#132A45] text-white rounded-full font-bold text-[13px] flex items-center gap-1.5 cursor-pointer shrink-0 transition"
              >
                <Check className="w-3.5 h-3.5 text-[#B7F229]" />
                <span>{pt('pos.form.create')}</span>
              </button>
            </div>
          ) : (
            <select
              required
              value={productFormData.category}
              onChange={(e) => setProductFormData({ ...productFormData, category: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {localizePosCategory(c, adminLanguage)}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {pt('pos.form.price')} <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              step="0.10"
              min="0"
              required
              value={productFormData.price}
              onChange={(e) => setProductFormData({ ...productFormData, price: parseFloat(e.target.value) || 0 })}
              className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
            />
          </div>

          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {pt('pos.form.stock')}
            </label>
            <input
              type="number"
              min="0"
              value={productFormData.stock}
              onChange={(e) => setProductFormData({ ...productFormData, stock: parseInt(e.target.value, 10) || 0 })}
              className={`${ADMIN_INPUT_CLASS} font-bold tabular-nums`}
            />
          </div>
        </div>

        {concreteVenues.length > 0 && (
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              {pt('pos.form.venue')}
            </label>
            <select
              value={productFormData.venueId}
              onChange={(e) => setProductFormData({ ...productFormData, venueId: e.target.value })}
              className={`${ADMIN_INPUT_CLASS} font-semibold`}
            >
              {concreteVenues.map((v) => (
                <option key={`prod-form-venue-${v.id}`} value={v.id}>
                  {localizeVenueName(v.shortName || v.name, adminLanguage)}
                </option>
              ))}
            </select>
          </div>
        )}

        </AdminFormSection>

        <AdminFormSection title={pt('pos.form.image')}>

          {productFormData.imageUrl && (
            <div className="relative rounded-[20px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] h-36 flex items-center justify-center">
              <img
                src={productFormData.imageUrl}
                alt={pt('pos.form.imgPreviewAlt')}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getSetmioProductPlaceholder(productFormData.category);
                }}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setProductFormData({ ...productFormData, imageUrl: '' })}
                className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center bg-[#0B1A2D]/80 hover:bg-[#0B1A2D] text-white transition cursor-pointer"
                title={pt('pos.form.removeImgTitle')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div>
            <span className={`${ADMIN_FORM_HELPER_CLASS} block mb-1.5`}>
              {pt('pos.form.presetsHint')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CAFE_PRESET_PRODUCT_IMAGES.map((imgItem) => (
                <button
                  key={imgItem.key}
                  type="button"
                  onClick={() => setProductFormData({ ...productFormData, imageUrl: imgItem.url })}
                  className={`min-h-[36px] px-3 py-1 rounded-full text-[12px] font-bold border transition cursor-pointer ${
                    productFormData.imageUrl === imgItem.url
                      ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  {pt(imgItem.key)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={productFormData.imageUrl}
              onChange={(e) => setProductFormData({ ...productFormData, imageUrl: e.target.value })}
              placeholder={pt('pos.form.imgUrlPh')}
              className={`${ADMIN_INPUT_CLASS} flex-1`}
            />
            <label className="min-h-[46px] px-4 py-2.5 bg-[#F5F7F8] hover:bg-[#E5E7EB]/60 dark:bg-[#071220] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 font-bold rounded-full cursor-pointer flex items-center gap-1.5 shrink-0 transition text-[13px] border border-[#E5E7EB] dark:border-[#1A314D]">
              <Upload className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>{pt('pos.form.upload')}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                      if (evt.target?.result) {
                        setProductFormData({ ...productFormData, imageUrl: String(evt.target.result) });
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          </div>
        </AdminFormSection>
      </form>
    </AdminFormSheet>
  );
};

interface CafeProductMediaItem {
  url: string;
  type: 'image' | 'video';
}

type CafeProductExtended = CafeProduct & {
  unit?: string;
  iva?: number;
  vat?: number;
  taxRate?: number;
  sku?: string;
  reference?: string;
  code?: string;
  images?: Array<string | { url: string; type?: 'image' | 'video' }>;
  media?: Array<{ url: string; type?: 'image' | 'video' }>;
  videoUrl?: string;
};

interface CafeProductDetailSheetProps {
  product: CafeProduct | null;
  venueLabel?: string;
  onClose: () => void;
  onEdit?: (product: CafeProduct) => void;
  onDelete?: (product: CafeProduct) => void;
}

const CafeProductDetailSheet: React.FC<CafeProductDetailSheetProps> = ({
  product,
  venueLabel,
  onClose,
  onEdit,
  onDelete,
}) => {
  const { adminLanguage } = useApp();
  const pt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const fmtMoney = (amount: number, decimals = 2) => formatAdminCurrency(adminLanguage, amount, 'EUR', decimals);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [failedMediaUrls, setFailedMediaUrls] = useState<Record<string, boolean>>({});
  const [isFullscreenMediaOpen, setIsFullscreenMediaOpen] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const canSwipeSheetRef = useRef(false);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveMediaIndex(0);
    setFailedMediaUrls({});
    setIsFullscreenMediaOpen(false);
    setDragOffsetY(0);
    setIsDragging(false);
    touchStartYRef.current = null;
    touchStartXRef.current = null;
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreenMediaOpen) {
          setIsFullscreenMediaOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, isFullscreenMediaOpen, onClose]);

  const extendedProduct = product as CafeProductExtended | null;

  const mediaItems = useMemo<CafeProductMediaItem[]>(() => {
    if (!extendedProduct) return [];
    const collected: CafeProductMediaItem[] = [];
    const seen = new Set<string>();

    const pushMedia = (rawUrl?: string, type: 'image' | 'video' = 'image') => {
      const clean = typeof rawUrl === 'string' ? rawUrl.trim() : '';
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      const inferredType: 'image' | 'video' =
        type === 'video' || /\.(mp4|webm|ogg)(\?|$)/i.test(clean) ? 'video' : 'image';
      collected.push({ url: clean, type: inferredType });
    };

    pushMedia(extendedProduct.imageUrl, 'image');

    if (Array.isArray(extendedProduct.images)) {
      extendedProduct.images.forEach((entry) => {
        if (typeof entry === 'string') {
          pushMedia(entry, 'image');
        } else if (entry && typeof entry.url === 'string') {
          pushMedia(entry.url, entry.type || 'image');
        }
      });
    }

    if (Array.isArray(extendedProduct.media)) {
      extendedProduct.media.forEach((entry) => {
        if (entry && typeof entry.url === 'string') {
          pushMedia(entry.url, entry.type || 'image');
        }
      });
    }

    if (typeof extendedProduct.videoUrl === 'string') {
      pushMedia(extendedProduct.videoUrl, 'video');
    }

    return collected;
  }, [extendedProduct]);

  if (!product || !extendedProduct) return null;

  const safeMediaIndex = activeMediaIndex < mediaItems.length ? activeMediaIndex : 0;
  const activeMedia = mediaItems[safeMediaIndex] || null;
  const hasUsableActiveMedia = Boolean(activeMedia && !failedMediaUrls[activeMedia.url]);
  const hasMultipleMedia = mediaItems.length > 1;

  const stockCount = Math.max(0, Number(product.stock) || 0);
  const stockUnit =
    typeof extendedProduct.unit === 'string' && extendedProduct.unit.trim()
      ? extendedProduct.unit.trim()
      : pt('pos.unit.plural');
  const isOutOfStock = stockCount === 0;
  const isLowStock = stockCount > 0 && stockCount <= 5;

  const isFeaturedOnPos = product.isFeatured !== false;
  const statusText =
    product.active === false
      ? pt('pos.status.inactive')
      : isFeaturedOnPos
        ? pt('pos.status.activeFeatured')
        : pt('pos.status.active');

  const rawVat = extendedProduct.iva ?? extendedProduct.taxRate ?? extendedProduct.vat;
  const vatValue =
    typeof rawVat === 'number' && Number.isFinite(rawVat) ? `${rawVat}%` : null;

  const rawRef = extendedProduct.reference || extendedProduct.sku || extendedProduct.code;
  const referenceValue =
    typeof rawRef === 'string' && rawRef.trim() ? rawRef.trim() : null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartYRef.current = touch.clientY;
    touchStartXRef.current = touch.clientX;
    const bodyEl = bodyScrollRef.current;
    const touchedInBody = bodyEl ? bodyEl.contains(e.target as Node) : false;
    canSwipeSheetRef.current = !touchedInBody || !bodyEl || bodyEl.scrollTop <= 0;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null || touchStartXRef.current === null || !canSwipeSheetRef.current) {
      return;
    }
    const touch = e.touches[0];
    const deltaY = touch.clientY - touchStartYRef.current;
    const deltaX = touch.clientX - touchStartXRef.current;

    if (!isDragging) {
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 6) {
        canSwipeSheetRef.current = false;
        return;
      }
      if (deltaY <= 8) return;
    }

    if (deltaY > 0) {
      setIsDragging(true);
      setDragOffsetY(Math.min(deltaY, 320));
    } else {
      setDragOffsetY(0);
    }
  };

  const handleTouchEnd = () => {
    const shouldClose = isDragging && dragOffsetY > 90;
    touchStartYRef.current = null;
    touchStartXRef.current = null;
    canSwipeSheetRef.current = false;
    setIsDragging(false);
    setDragOffsetY(0);
    if (shouldClose) {
      onClose();
    }
  };

  const renderPlaceholderIcon = (iconSizeClass = 'w-8 h-8') => (
    <div className="w-full h-full flex items-center justify-center bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-400">
      <Package className={`${iconSizeClass} stroke-[1.75]`} />
    </div>
  );

  const sheetNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-[105] flex items-end sm:items-center justify-center bg-[#071220]/70 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={
          dragOffsetY > 0
            ? {
                transform: `translateY(${dragOffsetY}px)`,
                transition: 'none',
              }
            : undefined
        }
        className={`w-full sm:max-w-[460px] md:max-w-[500px] max-h-[90dvh] sm:max-h-[86dvh] bg-white dark:bg-[#0E2239] border-t sm:border border-[#E5E7EB] dark:border-[#1A314D] rounded-t-[28px] sm:rounded-[28px] border-b-0 sm:border-b shadow-2xl flex flex-col overflow-hidden text-[#0B1A2D] dark:text-white animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200 motion-reduce:animate-none ${
          isDragging ? '' : 'transition-transform duration-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Asa móvil */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#1A314D]" />
        </div>

        {/* Cabecera única integrada */}
        <div className="px-5 pt-3.5 sm:pt-5 pb-4 flex items-start gap-3.5 shrink-0">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[18px] overflow-hidden border border-[#E5E7EB] dark:border-[#1A314D] bg-[#F5F7F8] dark:bg-[#071220] shrink-0">
            {hasUsableActiveMedia && activeMedia ? (
              <button
                type="button"
                onClick={() => setIsFullscreenMediaOpen(true)}
                className="w-full h-full relative block group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F229]"
                title={pt('pos.detail.zoomTitle')}
                aria-label={pt('pos.detail.zoomAria', { name: product.name })}
              >
                {activeMedia.type === 'video' ? (
                  <>
                    <video
                      src={activeMedia.url}
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                      onError={() =>
                        setFailedMediaUrls((prev) => ({ ...prev, [activeMedia.url]: true }))
                      }
                    />
                    <span className="absolute inset-0 bg-[#0B1A2D]/35 flex items-center justify-center">
                      <span className="w-8 h-8 rounded-full bg-white/90 text-[#0B1A2D] flex items-center justify-center shadow-xs">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                    </span>
                  </>
                ) : (
                  <img
                    src={activeMedia.url}
                    alt={product.name}
                    onError={() =>
                      setFailedMediaUrls((prev) => ({ ...prev, [activeMedia.url]: true }))
                    }
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                )}
              </button>
            ) : (
              renderPlaceholderIcon('w-8 h-8')
            )}
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="text-[19px] sm:text-[21px] leading-snug font-extrabold tracking-tight text-[#0B1A2D] dark:text-white break-words">
              {product.name}
            </h2>
            <p className="text-[13px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
              {localizePosCategory(product.category, adminLanguage)}
            </p>
            <div className="text-[22px] sm:text-[24px] leading-tight font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-1.5">
              {fmtMoney(product.price)}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] -mt-1 -mr-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label={pt('pos.detail.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cuerpo desplazable */}
        <div
          ref={bodyScrollRef}
          className="flex-1 overflow-y-auto overscroll-contain px-5 pb-5 space-y-4"
        >
          {/* Tira horizontal de miniaturas solo si hay más de 1 recurso multimedia */}
          {hasMultipleMedia && (
            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-0.5">
              {mediaItems.map((item, idx) => {
                const isSelected = idx === safeMediaIndex;
                const isFailed = Boolean(failedMediaUrls[item.url]);
                return (
                  <button
                    key={`${item.url}-${idx}`}
                    type="button"
                    onClick={() => setActiveMediaIndex(idx)}
                    aria-label={pt('pos.detail.viewMedia', { index: idx + 1 })}
                    aria-pressed={isSelected}
                    className={`w-14 h-14 rounded-[12px] overflow-hidden shrink-0 border-2 transition cursor-pointer bg-[#F5F7F8] dark:bg-[#071220] relative ${
                      isSelected
                        ? 'border-[#B7F229] ring-2 ring-[#B7F229]/40'
                        : 'border-[#E5E7EB] dark:border-[#1A314D] opacity-75 hover:opacity-100'
                    }`}
                  >
                    {isFailed ? (
                      renderPlaceholderIcon('w-5 h-5')
                    ) : item.type === 'video' ? (
                      <>
                        <video
                          src={item.url}
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                          onError={() =>
                            setFailedMediaUrls((prev) => ({ ...prev, [item.url]: true }))
                          }
                        />
                        <span className="absolute inset-0 bg-[#0B1A2D]/35 flex items-center justify-center">
                          <Play className="w-4 h-4 text-white fill-current" />
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.url}
                        alt={`${product.name} ${idx + 1}`}
                        onError={() =>
                          setFailedMediaUrls((prev) => ({ ...prev, [item.url]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Filas de datos del sistema global */}
          <div className="border-t border-[#E5E7EB] dark:border-[#1A314D] divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                {pt('pos.detail.stock')}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {isOutOfStock && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/12 text-rose-600 dark:text-rose-400">
                    {pt('pos.noStock')}
                  </span>
                )}
                {isLowStock && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#8B5CF6] dark:text-white border border-[#8B5CF6]/30">
                    {pt('pos.lowStock')}
                  </span>
                )}
                <span className="text-[13.5px] font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                  {stockCount} {stockUnit}
                </span>
              </div>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-4">
              <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                {pt('pos.detail.status')}
              </span>
              <span
                className={`text-[13.5px] font-bold ${
                  product.active === false
                    ? 'text-[#64748B] dark:text-slate-400'
                    : 'text-[#0B1A2D] dark:text-white'
                }`}
              >
                {statusText}
              </span>
            </div>

            {venueLabel && (product.venueId || product.venueName) && (
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                  {pt('pos.detail.venue')}
                </span>
                <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white text-right truncate">
                  {venueLabel}
                </span>
              </div>
            )}

            {vatValue && (
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                  {pt('pos.detail.vat')}
                </span>
                <span className="text-[13.5px] font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                  {vatValue}
                </span>
              </div>
            )}

            {referenceValue && (
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                  {pt('pos.detail.ref')}
                </span>
                <span className="text-[13.5px] font-bold tabular-nums text-[#0B1A2D] dark:text-white">
                  {referenceValue}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Pie fijo */}
        {(onDelete || onEdit) && (
          <div className="px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white dark:bg-[#0E2239] flex items-center gap-3 shrink-0">
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(product)}
                className="min-h-[48px] px-4 rounded-full text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 dark:hover:bg-rose-500/15 transition cursor-pointer shrink-0 inline-flex items-center justify-center"
              >
                {pt('pos.detail.delete')}
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(product)}
                className="flex-1 min-h-[48px] px-5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-sm transition cursor-pointer active:scale-[0.98] inline-flex items-center justify-center"
              >
                {pt('pos.detail.edit')}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Visor a pantalla completa de imagen/vídeo */}
      {isFullscreenMediaOpen && hasUsableActiveMedia && activeMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pt('pos.detail.fullViewAria', { name: product.name })}
          className="fixed inset-0 z-[120] bg-[#071220]/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setIsFullscreenMediaOpen(false);
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreenMediaOpen(false);
            }}
            className="fixed top-4 right-4 z-[125] w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white/12 hover:bg-white/22 border border-white/20 text-white flex items-center justify-center transition cursor-pointer"
            aria-label={pt('pos.detail.closeFullAria')}
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="max-w-full max-h-[85dvh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {activeMedia.type === 'video' ? (
              <video
                src={activeMedia.url}
                controls
                autoPlay
                playsInline
                className="max-w-full max-h-[85dvh] rounded-[20px] shadow-2xl bg-black"
              />
            ) : (
              <img
                src={activeMedia.url}
                alt={product.name}
                className="max-w-full max-h-[85dvh] object-contain rounded-[18px] shadow-2xl"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
};

export const NewCafeProductPage: React.FC = () => {
  return <AdminCafePOS defaultOpenNewProduct={true} />;
};

export const AdminCafePOS: React.FC<{
  defaultOpenNewProduct?: boolean;
}> = ({ defaultOpenNewProduct = false }) => {
  const {
    currentTenant,
    cafeProducts,
    addCafeProduct,
    updateCafeProduct,
    deleteCafeProduct,
    recordCafeSale,
    products,
    decrementProductStock,
    posTransactions,
    recordPosTransaction,
    triggerDemoToast,
    courts,
    bookings,
    markBookingPaid,
    posPendingCharge,
    setPosPendingCharge,
    setAdminTab,
    setEditingCafeProductId,
    saveScrollSnapshot,
    consumeScrollSnapshot,
    isMultiVenue,
    venues,
    getAccessibleVenues,
    selectedVenue,
    selectedVenueId,
    isConsolidatedView,
    isClubOpen,
    toggleClubOpenState,
    currentUser,
    customers,
    updateCustomer,
    t,
    adminLanguage,
  } = useApp();
  const pt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const fmtMoney = (amount: number, decimals = 2) => formatAdminCurrency(adminLanguage, amount, 'EUR', decimals);

  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';

  const SHIFT_OPEN_HM = '08:30';
  const SHIFT_CLOSE_HM = '23:30';
  const SHIFT_OPEN_MINUTES = 8 * 60 + 30;
  const SHIFT_CLOSE_MINUTES = 23 * 60 + 30;
  const RECEPTION_OPENING_FLOAT = 150;

  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [isReceptionShiftClosed, setIsReceptionShiftClosed] = useState(false);
  const [receptionShiftClosedAtHm, setReceptionShiftClosedAtHm] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const nowDateObj = useMemo(() => new Date(nowTick), [nowTick]);
  const nowMinutes = nowDateObj.getHours() * 60 + nowDateObj.getMinutes();
  const nowHm = useMemo(() => formatTime24h(nowDateObj), [nowDateObj]);

  const receptionShiftState: 'pending' | 'active' | 'closed' = isReceptionShiftClosed
    ? 'closed'
    : nowMinutes < SHIFT_OPEN_MINUTES
    ? 'pending'
    : nowMinutes >= SHIFT_CLOSE_MINUTES
    ? 'closed'
    : 'active';

  const receptionShiftBadgeLabel =
    receptionShiftState === 'pending'
      ? `Abre a las ${SHIFT_OPEN_HM}`
      : receptionShiftState === 'closed'
      ? receptionShiftClosedAtHm
        ? `Turno cerrado · ${receptionShiftClosedAtHm}`
        : `Turno cerrado · Cierre ${SHIFT_CLOSE_HM}`
      : pt('pos.shift.active');

  const isTransactionWithinCutoff = (tx: POSTransactionItem, todayIso: string) => {
    if (!isTransactionFromToday(tx, todayIso)) return false;
    if (!tx.time) return true;
    const match = tx.time.match(/(\d{1,2}):(\d{2})/);
    if (!match) return true;
    const txMinutes = Number(match[1]) * 60 + Number(match[2]);
    if (!Number.isFinite(txMinutes)) return true;
    return txMinutes <= nowMinutes;
  };

  const { isSidebarCollapsed } = useAdminShell();

  useEffect(() => {
    const savedY = consumeScrollSnapshot('origin:pos_cafe');
    if (typeof savedY === 'number') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [posCatalogSource, setPosCatalogSource] = useState<'tpv' | 'shop'>('tpv');
  const catalogColumnRef = useRef<HTMLDivElement | null>(null);
  const handleSwitchCatalogSource = (nextSource: 'tpv' | 'shop') => {
    if (posCatalogSource === nextSource) return;
    const col = catalogColumnRef.current;
    const headerEl =
      typeof document !== 'undefined'
        ? (document.querySelector('[data-admin-header="true"]') as HTMLElement | null)
        : null;
    const headerHeight = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 56;
    const colTop = col ? col.getBoundingClientRect().top + window.scrollY : null;
    const shouldAlignCatalogTop =
      colTop !== null && window.scrollY > Math.max(0, colTop - headerHeight);

    setPosCatalogSource(nextSource);

    if (shouldAlignCatalogTop && colTop !== null) {
      requestAnimationFrame(() => {
        window.scrollTo({
          top: Math.max(0, Math.round(colTop - headerHeight)),
          behavior: 'auto',
        });
      });
    }
  };
  const [posProductSearch, setPosProductSearch] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeShopCategory, setActiveShopCategory] = useState<string>('all');
  const [selectedShopProductDetail, setSelectedShopProductDetail] = useState<Product | null>(null);
  const [posCart, setPosCart] = useState<{ product: CafeProduct; qty: number; meta?: LinkedChargeMeta }[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<string>('card');
  const [sessionSalesTotalOverride, setSessionSalesTotalOverride] = useState<number | null>(null);

  const configuredMethods = currentTenant.settings?.paymentMethods;
  const availablePaymentMethods = useMemo(() => {
    const list: Array<{ id: string; label: string; icon: any }> = [];

    // 1. Efectivo
    if (configuredMethods ? configuredMethods.cash !== false : true) {
      list.push({ id: 'cash', label: adminT(adminLanguage, 'pos.pm.cash'), icon: Banknote });
    }
    // 2. Datáfono (unificado TPV físico / Stripe Terminal)
    if (
      configuredMethods
        ? configuredMethods.manualPos !== false || configuredMethods.stripeTerminal !== false
        : true
    ) {
      list.push({ id: 'card', label: adminT(adminLanguage, 'pos.pm.card'), icon: CreditCard });
    }
    // 3. Cobro App
    if (configuredMethods ? configuredMethods.pushCharge !== false : true) {
      list.push({ id: 'push_charge', label: adminT(adminLanguage, 'pos.pm.push_charge'), icon: Smartphone });
    }
    // 4. Monedero
    if (configuredMethods ? configuredMethods.wallet !== false : true) {
      list.push({ id: 'member_wallet', label: adminT(adminLanguage, 'pos.pm.member_wallet'), icon: Wallet });
    }

    if (list.length === 0) {
      list.push({ id: 'cash', label: adminT(adminLanguage, 'pos.pm.cash'), icon: Banknote });
    }
    return list;
  }, [configuredMethods, adminLanguage]);

  useEffect(() => {
    if (availablePaymentMethods.length > 0 && !availablePaymentMethods.some((m) => m.id === paymentMethod)) {
      setPaymentMethod(availablePaymentMethods[0].id);
    }
  }, [availablePaymentMethods, paymentMethod]);

  const accessibleVenuesList = getAccessibleVenues();
  const concreteVenues = useMemo(
    () => (accessibleVenuesList || []).filter((v) => v.id !== 'all'),
    [accessibleVenuesList]
  );
  const hasMultipleVenues = Boolean(isMultiVenue) && concreteVenues.length > 1;
  const isAllPosVenues =
    !isReception && hasMultipleVenues && (isConsolidatedView || selectedVenueId === 'all');
  const consultationVenueId = isAllPosVenues
    ? 'all'
    : selectedVenueId && selectedVenueId !== 'all' && concreteVenues.some((v) => v.id === selectedVenueId)
      ? selectedVenueId
      : concreteVenues[0]?.id || 'venue-san-mateo';

  // Sede local independiente para cobrar tickets y dar de alta/gestionar stock sin cambiar la sede global
  const [localPosVenueId, setLocalPosVenueId] = useState<string>(() =>
    selectedVenueId && selectedVenueId !== 'all'
      ? selectedVenueId
      : concreteVenues[0]?.id || 'venue-san-mateo'
  );

  useEffect(() => {
    if (selectedVenueId && selectedVenueId !== 'all') {
      setLocalPosVenueId(selectedVenueId);
    }
  }, [selectedVenueId]);

  const resolvedLocalPosVenueId = useMemo(() => {
    if (concreteVenues.some((v) => v.id === localPosVenueId)) return localPosVenueId;
    return concreteVenues[0]?.id || 'venue-san-mateo';
  }, [concreteVenues, localPosVenueId]);

  const localPosVenue = useMemo(
    () => concreteVenues.find((v) => v.id === resolvedLocalPosVenueId) || concreteVenues[0] || selectedVenue,
    [concreteVenues, resolvedLocalPosVenueId, selectedVenue]
  );

  // Ajustar líneas de Tienda en ticket si cambia la sede operativa local y varía el stock disponible
  useEffect(() => {
    setPosCart((prev) => {
      let changed = false;
      const next = prev
        .map((item) => {
          if (item.meta?.source !== 'shop' || !item.meta.shopProductId) return item;
          const shopProd = products.find((p) => p.id === item.meta?.shopProductId);
          if (!shopProd) return item;
          const avail = getShopProductVenueStock(shopProd, resolvedLocalPosVenueId, Boolean(isMultiVenue));
          if (avail < item.qty) {
            changed = true;
            return {
              ...item,
              qty: avail,
              product: { ...item.product, stock: avail, price: shopProd.price },
            };
          }
          if (item.product.stock !== avail || item.product.price !== shopProd.price) {
            changed = true;
            return {
              ...item,
              product: { ...item.product, stock: avail, price: shopProd.price },
            };
          }
          return item;
        })
        .filter((item) => item.qty > 0);
      return changed ? next : prev;
    });
  }, [resolvedLocalPosVenueId, products, isMultiVenue]);

  const posVenueFilter = consultationVenueId;

  // Navegación Nivel 2: Gestión Integral de Catálogo e Inventario
  const [isCatalogManagementOpen, setIsCatalogManagementOpen] = useState<boolean>(() => {
    if (isReception || typeof window === 'undefined') return false;
    const subview = window.sessionStorage.getItem('setmio_pos_return_subview');
    if (subview === 'catalog') {
      window.sessionStorage.removeItem('setmio_pos_return_subview');
      return true;
    }
    return false;
  });
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('all');
  const [catalogStockFilter, setCatalogStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [isCatalogFiltersOpen, setIsCatalogFiltersOpen] = useState(false);
  const [draftCatalogCategory, setDraftCatalogCategory] = useState('all');
  const [draftCatalogStock, setDraftCatalogStock] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const catalogVenueFilter = consultationVenueId;

  // Modal Nivel 3: Pagos Consolidados (Historial Global de Todos los Turnos y Recepcionistas)
  const [transactionsModalOpen, setTransactionsModalOpen] = useState(false);
  const [selectedPaymentDetail, setSelectedPaymentDetail] = useState<POSTransactionItem | null>(null);
  const [highlightedTxId, setHighlightedTxId] = useState<string | null>(null);
  const [posViewerDoc, setPosViewerDoc] = useState<AdminDocumentPayload | null>(null);

  const openCatalogView = () => {
    if (isReception) return;
    saveScrollSnapshot('origin:pos_cafe_sub');
    setIsCatalogFiltersOpen(false);
    setIsCatalogManagementOpen(true);
  };

  const closeCatalogView = () => {
    setIsCatalogFiltersOpen(false);
    setIsCatalogManagementOpen(false);
    const saved = consumeScrollSnapshot('origin:pos_cafe_sub');
    if (saved !== null) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    }
  };

  const openTransactionsView = () => {
    saveScrollSnapshot('origin:pos_cafe_sub');
    setIsPaymentFiltersOpen(false);
    setTransactionsModalOpen(true);
  };

  const closeTransactionsView = () => {
    setIsPaymentFiltersOpen(false);
    setTransactionsModalOpen(false);
    const saved = consumeScrollSnapshot('origin:pos_cafe_sub');
    if (saved !== null) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    }
  };

  // Filtros Avanzados para Pagos Globales (2º nivel formulario)
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'completed' | 'pending' | 'refunded'>('all');
  const [paymentDateFilter, setPaymentDateFilter] = useState<string>('today');
  const [isPaymentFiltersOpen, setIsPaymentFiltersOpen] = useState(false);
  const [draftPaymentMethod, setDraftPaymentMethod] = useState<string>('all');
  const [draftPaymentStatus, setDraftPaymentStatus] = useState<'all' | 'completed' | 'pending' | 'refunded'>('all');
  const [draftPaymentDate, setDraftPaymentDate] = useState<string>('today');
  const [paymentSearch, setPaymentSearch] = useState<string>('');

  // Deep-link desde notificaciones hacia un cobro concreto (?tx=TX-...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let clearTimer: number | null = null;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const txId = params.get('tx');
      if (!txId) return;
      const target = posTransactions.find((item) => item.id === txId);
      if (!target) return;
      setIsPaymentFiltersOpen(false);
      setTransactionsModalOpen(true);
      setPaymentMethodFilter('all');
      setPaymentStatusFilter('all');
      setPaymentDateFilter('all');
      setPaymentSearch('');
      setHighlightedTxId(txId);
      setSelectedPaymentDetail(target);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = document.querySelector(`[data-pos-tx-id="${txId}"]`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
      if (clearTimer) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        setHighlightedTxId((prev) => (prev === txId ? null : prev));
      }, 4500);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [posTransactions]);

  const activeCatalogFiltersCount =
    (catalogCategoryFilter !== 'all' ? 1 : 0) +
    (catalogStockFilter !== 'all' ? 1 : 0);

  const activePaymentFiltersCount =
    (paymentMethodFilter !== 'all' ? 1 : 0) +
    (paymentStatusFilter !== 'all' ? 1 : 0) +
    (paymentDateFilter !== 'today' ? 1 : 0);

  const openCatalogFiltersPage = () => {
    saveScrollSnapshot('origin:pos_catalog_filters');
    setDraftCatalogCategory(catalogCategoryFilter);
    setDraftCatalogStock(catalogStockFilter);
    setIsCatalogFiltersOpen(true);
  };

  const closeCatalogFiltersPage = () => {
    setIsCatalogFiltersOpen(false);
    const saved = consumeScrollSnapshot('origin:pos_catalog_filters');
    if (saved !== null) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
      });
    }
  };

  const applyCatalogFilters = () => {
    setCatalogCategoryFilter(draftCatalogCategory);
    setCatalogStockFilter(draftCatalogStock);
    closeCatalogFiltersPage();
  };

  const clearCatalogFilters = () => {
    setDraftCatalogCategory('all');
    setDraftCatalogStock('all');
  };

  const openPaymentFiltersPage = () => {
    saveScrollSnapshot('origin:pos_payment_filters');
    setDraftPaymentMethod(paymentMethodFilter);
    setDraftPaymentStatus(paymentStatusFilter);
    setDraftPaymentDate(paymentDateFilter);
    setIsPaymentFiltersOpen(true);
  };

  const closePaymentFiltersPage = () => {
    setIsPaymentFiltersOpen(false);
    const saved = consumeScrollSnapshot('origin:pos_payment_filters');
    if (saved !== null) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
      });
    }
  };

  const applyPaymentFilters = () => {
    setPaymentMethodFilter(draftPaymentMethod);
    setPaymentStatusFilter(draftPaymentStatus);
    setPaymentDateFilter(draftPaymentDate);
    closePaymentFiltersPage();
  };

  const clearPaymentFilters = () => {
    setDraftPaymentMethod('all');
    setDraftPaymentStatus('all');
    setDraftPaymentDate('today');
  };

  const [isChargeConfirmOpen, setIsChargeConfirmOpen] = useState(false);

  // Transacciones del turno filtradas en tiempo real por sede y hora de corte
  const activeShiftTransactions = useMemo(() => {
    const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
    return posTransactions.filter((tx) => {
      if (!isReception && resolveTransactionChannel(tx) !== 'counter') return false;
      if (isAllPosVenues) return true;
      return (tx.venueId || defaultVenueId) === consultationVenueId;
    });
  }, [posTransactions, isReception, isAllPosVenues, consultationVenueId, concreteVenues]);

  const activeShiftTodayTransactions = useMemo(() => {
    const todayIso = getTodayIso();
    return activeShiftTransactions.filter((tx) =>
      isTransactionFromToday(tx, todayIso) && isTransactionCollected(tx, todayIso, nowMinutes)
    );
  }, [activeShiftTransactions, nowMinutes]);

  const activeShiftSalesTotal = useMemo(() => {
    const sum = activeShiftTodayTransactions.reduce((acc, tx) => acc + tx.amount, 0);
    return Math.round(sum * 100) / 100;
  }, [activeShiftTodayTransactions]);

  const sessionSalesTotal =
    !isReception && sessionSalesTotalOverride !== null
      ? sessionSalesTotalOverride
      : activeShiftSalesTotal;
  const setSessionSalesTotal = (val: number | ((prev: number) => number)) => {
    if (typeof val === 'function') {
      setSessionSalesTotalOverride((prev) => val(prev !== null ? prev : activeShiftSalesTotal));
    } else {
      setSessionSalesTotalOverride(val);
    }
  };

  useEffect(() => {
    setSessionSalesTotalOverride(null);
  }, [consultationVenueId]);

  // Modal: Asignar Reserva / Pago de Jugador
  const showAssignVenueFilter = !isReception && hasMultipleVenues;
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignTab, setAssignTab] = useState<'bookings' | 'wallet'>('bookings');
  const [assignVenueFilter, setAssignVenueFilter] = useState<string>('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [walletSearch, setWalletSearch] = useState('');
  const [selectedWalletMember, setSelectedWalletMember] = useState<{
    id: string;
    name: string;
    memberNum: string;
    balance: number;
    venueId?: string;
    venueName?: string;
  } | null>(null);
  const [walletAmount, setWalletAmount] = useState<number>(20);
  const [customWalletInput, setCustomWalletInput] = useState<string>('');

  useEffect(() => {
    if (!assignModalOpen) return;
    if (showAssignVenueFilter) {
      setAssignVenueFilter(isAllPosVenues ? 'all' : consultationVenueId);
    } else {
      setAssignVenueFilter(concreteVenues[0]?.id || 'all');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignModalOpen, showAssignVenueFilter]);

  // Modal: Arqueo / Cierre de Caja (siempre sede local sin cambiar selector global)
  const [arqueoModalOpen, setArqueoModalOpen] = useState(false);
  const [isCloseShiftConfirmOpen, setIsCloseShiftConfirmOpen] = useState(false);
  const [isQuickActionSheetOpen, setIsQuickActionSheetOpen] = useState(false);
  const [arqueoVenueFilter, setArqueoVenueFilter] = useState<string>(resolvedLocalPosVenueId);
  const [isArqueoVenueSelectorOpen, setIsArqueoVenueSelectorOpen] = useState(false);

  useEffect(() => {
    setArqueoVenueFilter(resolvedLocalPosVenueId);
  }, [resolvedLocalPosVenueId]);

  const arqueoTransactions = useMemo(() => {
    const todayIso = getTodayIso();
    const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
    return posTransactions.filter((tx) => {
      if (!isReception && resolveTransactionChannel(tx) !== 'counter') return false;
      if (!isTransactionFromToday(tx, todayIso) || !isTransactionCollected(tx, todayIso, nowMinutes)) {
        return false;
      }
      return (tx.venueId || defaultVenueId) === arqueoVenueFilter;
    });
  }, [posTransactions, isReception, arqueoVenueFilter, concreteVenues, nowMinutes]);

  const arqueoSalesTotal = useMemo(() => {
    if (
      !isReception &&
      sessionSalesTotalOverride === 0 &&
      arqueoVenueFilter === resolvedLocalPosVenueId
    ) {
      return 0;
    }
    return Math.round(arqueoTransactions.reduce((acc, t) => acc + t.amount, 0) * 100) / 100;
  }, [arqueoTransactions, isReception, sessionSalesTotalOverride, arqueoVenueFilter, resolvedLocalPosVenueId]);

  const arqueoMethodStats = useMemo(() => {
    const isCard = (pm: string) =>
      pm.includes('tarjeta') || pm.includes('datáfono') || pm.includes('stripe') || pm.includes('terminal');
    const isCash = (pm: string) => pm.includes('efectivo');

    let card = 0;
    let cardCount = 0;
    let cash = 0;
    let cashCount = 0;
    let wallet = 0;
    let walletCount = 0;
    let counterTotal = 0;
    let counterCount = 0;
    let digitalTotal = 0;
    let digitalCount = 0;

    if (arqueoSalesTotal !== 0) {
      for (const tx of arqueoTransactions) {
        const pm = (tx.paymentMethod || '').toLowerCase();
        const amt = Number(tx.amount || 0);
        if (isCard(pm)) {
          card += amt;
          cardCount += 1;
        } else if (isCash(pm)) {
          cash += amt;
          cashCount += 1;
        } else {
          wallet += amt;
          walletCount += 1;
        }

        if (resolveTransactionChannel(tx) === 'counter') {
          counterTotal += amt;
          counterCount += 1;
        } else {
          digitalTotal += amt;
          digitalCount += 1;
        }
      }
    }

    return {
      card: Math.round(card * 100) / 100,
      cardCount,
      cash: Math.round(cash * 100) / 100,
      cashCount,
      wallet: Math.round(wallet * 100) / 100,
      walletCount,
      counterTotal: Math.round(counterTotal * 100) / 100,
      counterCount,
      digitalTotal: Math.round(digitalTotal * 100) / 100,
      digitalCount,
    };
  }, [arqueoTransactions, arqueoSalesTotal]);

  const arqueoCardTotal = arqueoMethodStats.card;
  const arqueoCashTotal = arqueoMethodStats.cash;
  const arqueoWalletTotal = arqueoMethodStats.wallet;
  const arqueoOpeningFloat = RECEPTION_OPENING_FLOAT;
  const arqueoExpectedDrawerCash = Math.round((arqueoOpeningFloat + arqueoCashTotal) * 100) / 100;

  const arqueoCategoryBreakdown = useMemo(() => {
    if (arqueoSalesTotal === 0) {
      return { bebidasSnacks: 0, cafe: 0, bookings: 0, topupsMaterial: 0 };
    }
    let bebidasSnacks = 0;
    let cafe = 0;
    let bookingsSum = 0;
    let topupsMaterial = 0;

    arqueoTransactions.forEach((tx) => {
      if (tx.items && tx.items.length > 0) {
        tx.items.forEach((it) => {
          const lineTotal = Number((it.qty * it.unitPrice).toFixed(2));
          const cat = (it.category || '').toLowerCase();
          if (cat === 'bebidas' || cat === 'snacks' || cat === 'bocadillos') {
            bebidasSnacks += lineTotal;
          } else if (cat === 'café' || cat === 'cafe') {
            cafe += lineTotal;
          } else if (cat === 'reserva pista' || cat === 'clase') {
            bookingsSum += lineTotal;
          } else {
            topupsMaterial += lineTotal;
          }
        });
      } else {
        const c = tx.concept.toLowerCase();
        if (c.includes('reserva') || c.includes('clase')) {
          bookingsSum += tx.amount;
        } else if (c.includes('recarga') || c.includes('grip') || c.includes('bola') || c.includes('protector')) {
          topupsMaterial += tx.amount;
        } else if (c.includes('café') || c.includes('cafe')) {
          cafe += tx.amount;
        } else {
          bebidasSnacks += tx.amount;
        }
      }
    });

    return {
      bebidasSnacks: Number(bebidasSnacks.toFixed(2)),
      cafe: Number(cafe.toFixed(2)),
      bookings: Number(bookingsSum.toFixed(2)),
      topupsMaterial: Number(topupsMaterial.toFixed(2)),
    };
  }, [arqueoTransactions, arqueoSalesTotal]);

  // Catálogo / Detalle secundario de Producto TPV
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [selectedProductDetail, setSelectedProductDetail] = useState<CafeProduct | null>(null);
  const [productToDelete, setProductToDelete] = useState<CafeProduct | null>(null);
  const [returnToDetailProductId, setReturnToDetailProductId] = useState<string | null>(null);

  useScrollResetOnOpen(isCatalogManagementOpen || transactionsModalOpen);

  const liveProductDetail = useMemo(
    () =>
      selectedProductDetail
        ? cafeProducts.find((p) => p.id === selectedProductDetail.id) || selectedProductDetail
        : null,
    [cafeProducts, selectedProductDetail]
  );

  const openProductDetail = (prod: CafeProduct) => {
    setReturnToDetailProductId(null);
    setSelectedProductDetail(prod);
  };

  const closeProductDetail = () => {
    setReturnToDetailProductId(null);
    setSelectedProductDetail(null);
  };

  const getFallbackProductImage = (cat?: string) => getSetmioProductPlaceholder(cat);

  // Club members synchronized from unified customers store
  const walletMembers = useMemo(() => {
    const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
    const scopedVenueId = posVenueFilter && posVenueFilter !== 'all' ? posVenueFilter : defaultVenueId;
    const scopedCustomers = isReception
      ? customers.filter((c) => (c.venueId || defaultVenueId) === scopedVenueId)
      : customers;
    return scopedCustomers.map((c) => {
      const resolvedVenueId = c.venueId || defaultVenueId;
      const venueObj = concreteVenues.find((v) => v.id === resolvedVenueId) || venues.find((v) => v.id === resolvedVenueId);
      return {
        id: c.id,
        name: c.name,
        memberNum: c.memberNum || (c.isMember ? adminT(adminLanguage, 'pos.memberBadge') : adminT(adminLanguage, 'pos.casualBadge')),
        balance: c.balance ?? 0,
        venueId: resolvedVenueId,
        venueName: formatVenueDisplayName(venueObj?.shortName || venueObj?.name, resolvedVenueId),
      };
    });
  }, [customers, adminLanguage, isReception, posVenueFilter, concreteVenues, venues]);

  // 1. Detect and Preload pending charge from Booking Drawer / Agenda
  useEffect(() => {
    if (posPendingCharge) {
      const customProd: CafeProduct = {
        id: `charge-${Date.now()}`,
        name: posPendingCharge.concept,
        price: posPendingCharge.amount,
        category: 'Reserva Pista',
        active: true,
        stock: 999,
        imageUrl: SETMIO_COURT_INDOOR_SVG,
      };

      setPosCart((prev) => [
        ...prev,
        {
          product: customProd,
          qty: 1,
          meta: {
            bookingId: posPendingCharge.reservationId,
            participantName: posPendingCharge.playerName,
          },
        },
      ]);

      triggerDemoToast(
        pt('pos.toast.preloadedTitle'),
        pt('pos.toast.preloadedDesc', { concept: posPendingCharge.concept, amount: fmtMoney(posPendingCharge.amount) }),
        'success'
      );

      setPosPendingCharge(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posPendingCharge, setPosPendingCharge, triggerDemoToast]);

  // Product categories management
  const [customCategories, setCustomCategories] = useState<string[]>([
    'Bebidas',
    'Café',
    'Snacks',
    'Bocadillos',
    'Grip/Pelotas',
  ]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryOld, setEditingCategoryOld] = useState<string | null>(null);
  const [editingCategoryNew, setEditingCategoryNew] = useState('');
  const [newProductPreselectedCategory, setNewProductPreselectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => ['all', ...customCategories], [customCategories]);

  const getUniqueVisibleCategoryProducts = (catName: string): CafeProduct[] => {
    const seen = new Set<string>();
    const unique: CafeProduct[] = [];
    for (const p of cafeProducts) {
      if (p.category !== catName) continue;
      const matchVenue = isAllPosVenues || !p.venueId || p.venueId === consultationVenueId;
      if (!matchVenue) continue;
      const key = p.name.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(p);
    }
    return unique;
  };

  const closeCategoryModal = () => {
    setIsCategoryModalOpen(false);
    setEditingCategoryOld(null);
    setEditingCategoryNew('');
    setNewCategoryName('');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (customCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      triggerDemoToast(pt('pos.toast.notice'), pt('pos.toast.catExists'), 'warning');
      return;
    }
    setCustomCategories((prev) => [...prev, clean]);
    setNewCategoryName('');
    triggerDemoToast(pt('pos.toast.catCreatedTitle'), pt('pos.toast.catCreatedDesc', { name: clean }), 'success');
  };

  const handleSaveEditCategory = (oldName: string) => {
    const clean = editingCategoryNew.trim();
    if (!clean || clean === oldName) {
      setEditingCategoryOld(null);
      return;
    }
    setCustomCategories((prev) => prev.map((c) => (c === oldName ? clean : c)));
    if (activeCategory === oldName) setActiveCategory(clean);
    setEditingCategoryOld(null);
    setEditingCategoryNew('');
    triggerDemoToast(pt('pos.toast.catUpdatedTitle'), pt('pos.toast.catUpdatedDesc', { name: clean }), 'success');
  };

  const handleDeleteCategory = (catName: string) => {
    setCustomCategories((prev) => prev.filter((c) => c !== catName));
    if (activeCategory === catName) setActiveCategory('all');
    triggerDemoToast(pt('pos.toast.catDeletedTitle'), pt('pos.toast.catDeletedDesc', { name: localizePosCategory(catName, adminLanguage) }), 'success');
  };

  const normalizedPosSearch = posProductSearch.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const raw = cafeProducts.filter((p) => {
      const matchCategory = activeCategory === 'all' || p.category === activeCategory;
      const matchVenue = isAllPosVenues || !p.venueId || p.venueId === consultationVenueId;
      const matchSearch =
        !normalizedPosSearch ||
        p.name.toLowerCase().includes(normalizedPosSearch) ||
        p.category.toLowerCase().includes(normalizedPosSearch);
      return matchCategory && matchVenue && matchSearch;
    });
    if (!isAllPosVenues) {
      return raw.map((p) => ({ ...p, venueCount: 1 }));
    }
    const grouped = new Map<string, CafeProduct & { venueCount: number }>();
    for (const p of raw) {
      const key = `${p.name.trim().toLowerCase()}__${(p.category || '').trim().toLowerCase()}`;
      const existing = grouped.get(key);
      if (!existing) {
        grouped.set(key, { ...p, stock: Math.max(0, Number(p.stock) || 0), venueCount: 1 });
      } else {
        const nextStock = existing.stock + Math.max(0, Number(p.stock) || 0);
        const keepNew = (Number(p.stock) || 0) > (existing.stock || 0);
        grouped.set(key, {
          ...(keepNew ? p : existing),
          stock: nextStock,
          venueCount: existing.venueCount + 1,
        });
      }
    }
    return Array.from(grouped.values());
  }, [cafeProducts, activeCategory, isAllPosVenues, consultationVenueId, normalizedPosSearch]);

  const shopCatalogWithVenueStock = useMemo(() => {
    return products.map((p) => ({
      ...p,
      venueStockCount: getShopProductVenueStock(p, resolvedLocalPosVenueId, Boolean(isMultiVenue)),
    }));
  }, [products, resolvedLocalPosVenueId, isMultiVenue]);

  const shopCategoryOptions = useMemo(() => {
    const present = Array.from(new Set(products.map((p) => p.category)));
    return ['all', ...present];
  }, [products]);

  const filteredShopProducts = useMemo(() => {
    return shopCatalogWithVenueStock.filter((p) => {
      const matchCat = activeShopCategory === 'all' || p.category === activeShopCategory;
      const catLabel = (SHOP_CATEGORY_LABELS[p.category] || p.category).toLowerCase();
      const matchSearch =
        !normalizedPosSearch ||
        p.name.toLowerCase().includes(normalizedPosSearch) ||
        p.brand.toLowerCase().includes(normalizedPosSearch) ||
        catLabel.includes(normalizedPosSearch);
      return matchCat && matchSearch;
    });
  }, [shopCatalogWithVenueStock, activeShopCategory, normalizedPosSearch]);

  const tpvSearchMatchesCount = useMemo(() => {
    if (!normalizedPosSearch) return 0;
    const raw = cafeProducts.filter((p) => {
      const matchVenue = isAllPosVenues || !p.venueId || p.venueId === consultationVenueId;
      return (
        matchVenue &&
        (p.name.toLowerCase().includes(normalizedPosSearch) ||
          p.category.toLowerCase().includes(normalizedPosSearch))
      );
    });
    if (!isAllPosVenues) return raw.length;
    return new Set(
      raw.map((p) => `${p.name.trim().toLowerCase()}__${(p.category || '').trim().toLowerCase()}`)
    ).size;
  }, [cafeProducts, isAllPosVenues, consultationVenueId, normalizedPosSearch]);

  const shopSearchMatchesCount = useMemo(() => {
    if (!normalizedPosSearch) return 0;
    return shopCatalogWithVenueStock.filter((p) => {
      const catLabel = (SHOP_CATEGORY_LABELS[p.category] || p.category).toLowerCase();
      return (
        p.name.toLowerCase().includes(normalizedPosSearch) ||
        p.brand.toLowerCase().includes(normalizedPosSearch) ||
        catLabel.includes(normalizedPosSearch)
      );
    }).length;
  }, [shopCatalogWithVenueStock, normalizedPosSearch]);

  const addItemToPOS = (p: CafeProduct) => {
    const availStock = Math.max(0, Number(p.stock) || 0);
    const existingQty = posCart.find((item) => item.product.id === p.id && item.meta?.source !== 'shop')?.qty || 0;
    const venueNameLabel = isAllPosVenues
      ? pt('pos.allVenues')
      : formatVenueDisplayName(
          p.venueName || selectedVenue?.shortName || selectedVenue?.name,
          p.venueId || consultationVenueId
        );

    if (availStock <= 0) {
      triggerDemoToast(
        pt('pos.toast.noStockVenueTitle'),
        pt('pos.toast.noStockVenueDesc', { name: p.name, venue: venueNameLabel }),
        'warning'
      );
      return;
    }

    if (existingQty >= availStock) {
      triggerDemoToast(
        pt('pos.toast.maxStockTitle'),
        pt('pos.toast.maxStockDesc', { count: availStock, name: p.name, venue: venueNameLabel }),
        'warning'
      );
      return;
    }

    setPosCart((prev) => {
      const exists = prev.find((item) => item.product.id === p.id && item.meta?.source !== 'shop');
      if (exists) {
        return prev.map((item) =>
          item.product.id === p.id && item.meta?.source !== 'shop'
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const addShopItemToPOS = (shopProd: Product & { venueStockCount?: number }) => {
    const venueStockCount =
      typeof shopProd.venueStockCount === 'number'
        ? shopProd.venueStockCount
        : getShopProductVenueStock(shopProd, resolvedLocalPosVenueId, Boolean(isMultiVenue));
    const cartId = `shop:${shopProd.id}`;
    const existingQty = posCart.find((item) => item.product.id === cartId)?.qty || 0;
    const venueNameLabel = formatVenueDisplayName(
      localPosVenue?.shortName || localPosVenue?.name,
      resolvedLocalPosVenueId
    );

    if (venueStockCount <= 0) {
      triggerDemoToast(
        pt('pos.toast.noStockVenueTitle'),
        pt('pos.toast.noStockVenueDesc', { name: shopProd.name, venue: venueNameLabel }),
        'warning'
      );
      return;
    }

    if (existingQty >= venueStockCount) {
      triggerDemoToast(
        pt('pos.toast.maxStockTitle'),
        pt('pos.toast.maxStockDesc', { count: venueStockCount, name: shopProd.name, venue: venueNameLabel }),
        'warning'
      );
      return;
    }

    const catLabel = SHOP_CATEGORY_LABELS[shopProd.category] || shopProd.category;
    const wrappedProduct: CafeProduct = {
      id: cartId,
      tenantId: shopProd.tenantId,
      venueId: resolvedLocalPosVenueId,
      venueName: venueNameLabel,
      name: shopProd.name,
      category: catLabel,
      price: shopProd.price,
      stock: venueStockCount,
      active: true,
      imageUrl: shopProd.imageUrl,
    };

    setPosCart((prev) => {
      const exists = prev.find((item) => item.product.id === cartId);
      if (exists) {
        return prev.map((item) =>
          item.product.id === cartId
            ? { ...item, qty: item.qty + 1, product: wrappedProduct }
            : item
        );
      }
      return [
        ...prev,
        {
          product: wrappedProduct,
          qty: 1,
          meta: {
            source: 'shop',
            shopProductId: shopProd.id,
            shopBrand: shopProd.brand,
            shopCategory: catLabel,
          },
        },
      ];
    });
  };

  const updateQty = (id: string, delta: number) => {
    if (delta > 0) {
      const targetLine = posCart.find((item) => item.product.id === id);
      if (targetLine?.meta?.source === 'shop' && targetLine.meta.shopProductId) {
        const shopProd = products.find((p) => p.id === targetLine.meta?.shopProductId);
        const avail = shopProd
          ? getShopProductVenueStock(shopProd, resolvedLocalPosVenueId, Boolean(isMultiVenue))
          : targetLine.product.stock;
        if (targetLine.qty + delta > avail) {
          const venueNameLabel = formatVenueDisplayName(
            localPosVenue?.shortName || localPosVenue?.name,
            resolvedLocalPosVenueId
          );
          triggerDemoToast(
            pt('pos.toast.maxStockTitle'),
            pt('pos.toast.maxStockDesc', { count: avail, name: targetLine.product.name, venue: venueNameLabel }),
            'warning'
          );
          return;
        }
      } else if (targetLine && !targetLine.meta?.bookingId && !targetLine.meta?.isWalletTopup) {
        const avail = Math.max(0, Number(targetLine.product.stock) || 0);
        if (targetLine.qty + delta > avail) {
          const venueNameLabel = isAllPosVenues
            ? pt('pos.allVenues')
            : formatVenueDisplayName(
                targetLine.product.venueName || selectedVenue?.shortName || selectedVenue?.name,
                targetLine.product.venueId || consultationVenueId
              );
          triggerDemoToast(
            pt('pos.toast.maxStockTitle'),
            pt('pos.toast.maxStockDesc', { count: avail, name: targetLine.product.name, venue: venueNameLabel }),
            'warning'
          );
          return;
        }
      }
    }
    setPosCart((prev) =>
      prev
        .map((item) => (item.product.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const cartTotal = Math.round(posCart.reduce((acc, item) => acc + item.product.price * item.qty, 0) * 100) / 100;
  const activePaymentMethodObj = availablePaymentMethods.find((m) => m.id === paymentMethod) || availablePaymentMethods[0];

  const handleChargeSale = () => {
    if (posCart.length === 0) return;

    const chosenVenueId = resolvedLocalPosVenueId;
    const chosenVenueName = formatVenueDisplayName(
      localPosVenue?.shortName || localPosVenue?.name,
      chosenVenueId
    );

    posCart.forEach((item) => {
      if (item.meta?.bookingId) {
        markBookingPaid(item.meta.bookingId, item.meta.participantName, { recordLedger: false });
      }
      if (item.meta?.isWalletTopup && item.meta.memberId) {
        const target = customers.find((c) => c.id === item.meta?.memberId);
        if (target) {
          const added = item.product.price * item.qty;
          updateCustomer(target.id, {
            balance: Number((target.balance + added).toFixed(2)),
          });
        }
      }
      if (item.meta?.source === 'shop' && item.meta.shopProductId) {
        decrementProductStock(item.meta.shopProductId, item.qty, chosenVenueId);
      } else if (!item.meta?.bookingId && !item.meta?.isWalletTopup) {
        recordCafeSale(item.product, item.qty, { silent: true });
      }
    });

    const methodLabel = availablePaymentMethods.find((m) => m.id === paymentMethod)?.label || 'TPV';
    const txChannel: PaymentChannel = paymentMethod === 'push_charge' ? 'app' : 'counter';
    const hasTopupItem = posCart.some((i) => i.meta?.isWalletTopup);
    const hasParticipantItem = posCart.some((i) => i.meta?.participantName);
    const linkedBookingId = posCart.find((i) => i.meta?.bookingId)?.meta?.bookingId;
    const participantMeta = posCart.find((i) => i.meta?.participantName)?.meta?.participantName;
    const txConceptType = hasTopupItem
      ? 'wallet_topup'
      : linkedBookingId
      ? hasParticipantItem
        ? 'booking_share'
        : 'booking_full'
      : 'pos_consumption';

    const customerMetaId = posCart.find((i) => i.meta?.memberId)?.meta?.memberId;
    const customerMeta =
      posCart.find((i) => i.meta?.memberName)?.meta?.memberName ||
      participantMeta ||
      (linkedBookingId ? bookings.find((b) => b.id === linkedBookingId)?.creatorName : undefined) ||
      'Cliente Mostrador';
    const matchedCustomer =
      (customerMetaId ? customers.find((c) => c.id === customerMetaId) : undefined) ||
      customers.find((c) => c.name.trim().toLowerCase() === customerMeta.trim().toLowerCase());

    if (
      paymentMethod === 'member_wallet' &&
      matchedCustomer &&
      !hasTopupItem
    ) {
      updateCustomer(matchedCustomer.id, {
        balance: Math.max(0, Number((matchedCustomer.balance - cartTotal).toFixed(2))),
      });
    }

    const nowHour = new Date().getHours();
    const shiftLabel =
      nowHour < 14 ? 'Turno Mañana' : nowHour < 20 ? 'Turno Tarde' : 'Turno Noche';

    const createdTx = recordPosTransaction({
      time: formatTime24h(new Date()),
      date: 'Hoy',
      dateIso: getTodayIso(),
      shift: shiftLabel,
      concept: posCart.map((i) => `${i.qty}x ${i.product.name}`).join(', '),
      conceptType: txConceptType,
      amount: Number(cartTotal.toFixed(2)),
      paymentMethod: methodLabel,
      channel: txChannel,
      venueId: chosenVenueId,
      venueName: chosenVenueName,
      customerId: matchedCustomer?.id,
      customerName: customerMeta,
      bookingId: linkedBookingId,
      participantName: participantMeta,
      cashierName: currentUser?.name || 'Recepción Mostrador',
      items: posCart.map((i) => ({
        name: i.product.name,
        qty: i.qty,
        unitPrice: i.product.price,
        category: i.meta?.source === 'shop' ? `Tienda · ${i.meta.shopCategory || i.product.category}` : i.product.category,
        origin: i.meta?.bookingId
          ? 'Reserva'
          : i.meta?.isWalletTopup
          ? 'Monedero'
          : i.meta?.source === 'shop'
          ? 'Tienda'
          : 'TPV',
      })),
    });

    if (sessionSalesTotalOverride !== null) {
      setSessionSalesTotal((prev) => prev + cartTotal);
    }

    triggerDemoToast(
      pt('pos.toast.salePaidTitle'),
      pt('pos.toast.salePaidDesc', { id: createdTx.id, venue: chosenVenueName, amount: fmtMoney(cartTotal), method: methodLabel }),
      'success'
    );
    setIsChargeConfirmOpen(false);
    setPosCart([]);
  };

  // Assign Full Booking to Cart
  const handleAssignFullBooking = (booking: Booking) => {
    const startH = booking.startTime.split('T')[1]?.slice(0, 5) || '';
    const courtLabel = localizeCourtName(booking.courtName, adminLanguage);
    const itemProd: CafeProduct = {
      id: `booking-${booking.id}-${Date.now()}`,
      name: pt('pos.assign.bookingLineName', { court: courtLabel, time: startH }),
      price: booking.totalPrice,
      category: 'Reserva Pista',
      active: true,
      stock: 999,
      imageUrl: SETMIO_COURT_INDOOR_SVG,
    };

    setPosCart((prev) => [
      ...prev,
      {
        product: itemProd,
        qty: 1,
        meta: {
          bookingId: booking.id,
        },
      },
    ]);

    setAssignModalOpen(false);
    triggerDemoToast(pt('pos.toast.bookingAssignedTitle'), pt('pos.toast.bookingAssignedDesc', { court: courtLabel, amount: fmtMoney(booking.totalPrice) }), 'success');
  };

  // Assign Split Participant to Cart
  const handleAssignParticipant = (booking: Booking, p: { name: string; amount: number; paid: boolean }) => {
    const courtLabel = localizeCourtName(booking.courtName, adminLanguage);
    const itemProd: CafeProduct = {
      id: `split-${booking.id}-${p.name}-${Date.now()}`,
      name: pt('pos.assign.splitLineName', { court: courtLabel, name: p.name }),
      price: p.amount || booking.totalPrice / 4,
      category: 'Reserva Pista',
      active: true,
      stock: 999,
      imageUrl: SETMIO_COURT_INDOOR_SVG,
    };

    setPosCart((prev) => [
      ...prev,
      {
        product: itemProd,
        qty: 1,
        meta: {
          bookingId: booking.id,
          participantName: p.name,
        },
      },
    ]);

    setAssignModalOpen(false);
    triggerDemoToast(pt('pos.toast.shareAssignedTitle'), pt('pos.toast.shareAssignedDesc', { name: p.name, amount: fmtMoney(itemProd.price) }), 'success');
  };

  // Assign Wallet Top-up
  const handleAddWalletTopup = () => {
    if (!selectedWalletMember) return;
    const finalAmount =
      !isReception && customWalletInput ? parseFloat(customWalletInput) : walletAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) {
      triggerDemoToast(pt('pos.toast.invalidAmountTitle'), pt('pos.toast.invalidAmountDesc'), 'warning');
      return;
    }

    const itemProd: CafeProduct = {
      id: `wallet-${selectedWalletMember.id}-${Date.now()}`,
      name: pt('pos.assign.walletLineName', { name: selectedWalletMember.name, num: selectedWalletMember.memberNum }),
      price: finalAmount,
      category: 'Monedero',
      active: true,
      stock: 999,
      imageUrl: getSetmioProductPlaceholder('Default'),
    };

    setPosCart((prev) => [
      ...prev,
      {
        product: itemProd,
        qty: 1,
        meta: {
          isWalletTopup: true,
          memberId: selectedWalletMember.id,
          memberName: selectedWalletMember.name,
        },
      },
    ]);

    setAssignModalOpen(false);
    triggerDemoToast(pt('pos.toast.walletAddedTitle'), pt('pos.toast.walletAddedDesc', { amount: fmtMoney(finalAmount), name: selectedWalletMember.name }), 'success');
  };

  const openPosTransactionDoc = (tx: POSTransactionItem, kind: 'ticket' | 'recibo') => {
    const resolvedStatus = tx.status || 'completed';
    setPosViewerDoc({
      kind,
      id: `${kind}-${tx.id}`,
      number: kind === 'recibo' ? `REC-${tx.id}` : tx.id,
      title: kind === 'recibo' ? pt('pos.doc.receiptTitle', { concept: tx.concept }) : pt('pos.doc.ticketTitle', { concept: tx.concept }),
      subtitle: `${currentTenant.name} · ${formatVenueDisplayName(tx.venueName, tx.venueId)}`,
      issueDate: `${localizePosDateLabel(tx.date, adminLanguage, tx.dateIso)} · ${tx.time}`,
      statusLabel:
        resolvedStatus === 'pending'
          ? pt('pos.status.pending')
          : resolvedStatus === 'refunded'
          ? pt('pos.status.refunded')
          : pt('pos.status.paid'),
      statusTone: resolvedStatus === 'pending' ? 'pending' : 'paid',
      venueName: formatVenueDisplayName(tx.venueName, tx.venueId),
      paymentMethodLabel: localizePosPaymentLabel(tx.paymentMethod, adminLanguage),
      recipient: {
        label: pt('pos.payDetail.customer'),
        name: localizePosCustomerFallback(tx.customerName, adminLanguage),
      },
      items:
        tx.items && tx.items.length > 0
          ? tx.items.map((item, idx) => ({
              id: `${tx.id}-${idx}`,
              description: item.name,
              subtitle: item.origin
                ? item.category?.startsWith(item.origin)
                  ? localizePosCategory(item.category, adminLanguage)
                  : `${localizePosOrigin(item.origin, adminLanguage)}${item.category ? ` · ${localizePosCategory(item.category, adminLanguage)}` : ''}`
                : localizePosCategory(item.category, adminLanguage) || localizePosShift(tx.shift, adminLanguage),
              quantity: item.qty,
              unitPrice: item.unitPrice,
              taxPercent: 10,
              total: Number((item.qty * item.unitPrice).toFixed(2)),
            }))
          : [
              {
                id: tx.id,
                description: tx.concept,
                quantity: 1,
                unitPrice: tx.amount,
                taxPercent: 10,
                total: tx.amount,
              },
            ],
      subtotal: Number((tx.amount / 1.1).toFixed(2)),
      taxLabel: pt('pos.doc.taxLabel'),
      taxAmount: Number((tx.amount - tx.amount / 1.1).toFixed(2)),
      total: tx.amount,
      notes: pt('pos.doc.notes', { name: localizePosCashierFallback(tx.cashierName || currentUser?.name, adminLanguage) }),
      shareRecipientHint: tx.customerName || pt('pos.defaultCustomer'),
    });
  };

  // Abrir Ticket de Arqueo en el visor interno
  const handlePrintThermalArqueo = () => {
    const venueLabel = formatVenueDisplayName(
      venues.find((v) => v.id === arqueoVenueFilter)?.name,
      arqueoVenueFilter
    );
    setPosViewerDoc({
      kind: 'ticket',
      id: `arqueo-${arqueoVenueFilter}`,
      number: `ARQ-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`,
      title: pt('pos.doc.arqueoTitle', { venue: venueLabel }),
      subtitle: pt('pos.doc.arqueoSubtitle', { tenant: currentTenant.name }),
      issueDate: pt('pos.doc.arqueoDate', { date: formatAdminDate(adminLanguage, new Date()) }),
      statusLabel: isReception ? receptionShiftBadgeLabel : pt('pos.shift.active'),
      statusTone: isReception && receptionShiftState === 'pending' ? 'pending' : 'paid',
      venueName: venueLabel,
      paymentMethodLabel: pt('pos.doc.arqueoMethod'),
      items: [
        { id: 'arq-card', description: `${pt('pos.doc.arqueoCard')} (${arqueoMethodStats.cardCount})`, quantity: 1, unitPrice: Number(arqueoCardTotal.toFixed(2)), total: Number(arqueoCardTotal.toFixed(2)) },
        { id: 'arq-cash', description: `${pt('pos.doc.arqueoCash')} (${arqueoMethodStats.cashCount})`, quantity: 1, unitPrice: Number(arqueoCashTotal.toFixed(2)), total: Number(arqueoCashTotal.toFixed(2)) },
        { id: 'arq-wallet', description: `${pt('pos.doc.arqueoWallet')} (${arqueoMethodStats.walletCount})`, quantity: 1, unitPrice: Number(arqueoWalletTotal.toFixed(2)), total: Number(arqueoWalletTotal.toFixed(2)) },
        ...(isReception
          ? [
              {
                id: 'arq-float',
                description: `Fondo inicial de caja (no sumado a ventas)`,
                quantity: 1,
                unitPrice: 0,
                total: 0,
              },
            ]
          : []),
      ],
      total: arqueoSalesTotal,
      notes: isReception
        ? `${pt('pos.doc.arqueoNotes', { name: localizePosCashierFallback(currentUser?.name, adminLanguage) })} · ${arqueoTransactions.length} cobros · Efectivo esperado: ${fmtMoney(arqueoExpectedDrawerCash)} (${fmtMoney(arqueoOpeningFloat)} fondo + ${fmtMoney(arqueoCashTotal)} efectivo) · Corte ${nowHm}.`
        : pt('pos.doc.arqueoNotes', { name: localizePosCashierFallback(currentUser?.name, adminLanguage) }),
      shareRecipientHint: currentTenant.contactEmail || currentTenant.name,
    });
  };

  // Export Arqueo CSV
  const handleExportArqueoCSV = () => {
    if (isReception) return;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        [pt('pos.arqueo.csvConcept'), pt('pos.arqueo.csvMethod'), pt('pos.arqueo.csvAmount')].join(','),
        [pt('pos.arqueo.csvCard'), pt('pos.pm.card'), arqueoCardTotal.toFixed(2)],
        [pt('pos.arqueo.csvCash'), pt('pos.arqueo.csvCashMethod'), arqueoCashTotal.toFixed(2)],
        [pt('pos.arqueo.csvWallet'), pt('pos.arqueo.csvWalletMethod'), arqueoWalletTotal.toFixed(2)],
        [pt('pos.arqueo.csvTotal'), pt('pos.arqueo.csvConsolidated'), arqueoSalesTotal.toFixed(2)],
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `arqueo-caja-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerDemoToast(pt('pos.arqueo.toastExportTitle'), pt('pos.arqueo.toastExportDesc'), 'success');
  };

  // Abrir sheet 94% de creación/edición de producto TPV sobre la vista actual
  const [isProductSheetOpen, setIsProductSheetOpen] = useState<boolean>(!isReception && defaultOpenNewProduct);

  useEffect(() => {
    if (defaultOpenNewProduct && !isReception) {
      setIsProductSheetOpen(true);
    }
  }, [defaultOpenNewProduct, isReception]);

  const openNewProductModal = (preselectedCategory?: string) => {
    if (isReception) return;
    saveScrollSnapshot('origin:pos_cafe');
    setEditingCafeProductId(null);
    setNewProductPreselectedCategory(
      typeof preselectedCategory === 'string' && preselectedCategory.trim()
        ? preselectedCategory.trim()
        : null
    );
    setIsProductSheetOpen(true);
  };

  const openEditProductModal = (prod: CafeProduct) => {
    if (isReception) return;
    saveScrollSnapshot('origin:pos_cafe');
    setNewProductPreselectedCategory(null);
    setEditingCafeProductId(prod.id);
    setIsProductSheetOpen(true);
  };

  const handleCloseProductSheet = () => {
    setIsProductSheetOpen(false);
    setEditingCafeProductId(null);
    setNewProductPreselectedCategory(null);
    if (returnToDetailProductId) {
      const targetProd = cafeProducts.find((p) => p.id === returnToDetailProductId) || null;
      setReturnToDetailProductId(null);
      if (targetProd) {
        setSelectedProductDetail(targetProd);
      }
    }
    if (typeof window !== 'undefined' && window.location.pathname.includes('/productos/nuevo')) {
      setAdminTab('pos_cafe');
      window.history.replaceState(
        {},
        '',
        buildClubAdminPath(isCatalogManagementOpen ? '/gestion/tpv/productos' : '/gestion/tpv', currentTenant.slug)
      );
    }
    const savedY = consumeScrollSnapshot('origin:pos_cafe');
    if (typeof savedY === 'number' && typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
        });
      });
    }
  };

  // Helper: Conmutar producto destacado en mostrador TPV (destacadoEnTPV / isFeatured)
  const toggleProductFeatured = (prod: CafeProduct) => {
    const nextFeatured = prod.isFeatured === false;
    updateCafeProduct(prod.id, { isFeatured: nextFeatured });
    triggerDemoToast(
      nextFeatured ? pt('pos.toast.featuredAddedTitle') : pt('pos.toast.featuredRemovedTitle'),
      pt(nextFeatured ? 'pos.toast.featuredAddedDesc' : 'pos.toast.featuredRemovedDesc', { name: prod.name }),
      'info'
    );
  };

  // Helper: Ajuste rápido de existencias de inventario
  const adjustStock = (prod: CafeProduct, delta: number) => {
    const newStock = Math.max(0, (prod.stock || 0) + delta);
    updateCafeProduct(prod.id, { stock: newStock });
    triggerDemoToast(pt('pos.toast.stockUpdatedTitle'), pt('pos.toast.stockUpdatedDesc', { name: prod.name, stock: newStock }), 'success');
  };

  // Productos de la sede elegida (alimenta el dashboard KPI de Productos TPV)
  const venueCatalogProducts = useMemo(() => {
    const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
    return cafeProducts.filter((p) => {
      if (catalogVenueFilter === 'all') return true;
      return (p.venueId || defaultVenueId) === catalogVenueFilter;
    });
  }, [cafeProducts, catalogVenueFilter, concreteVenues]);

  // Productos filtrados para la Vista Nivel 2 de Catálogo Completo e Inventario
  const filteredCatalogProducts = useMemo(() => {
    const term = catalogSearch.toLowerCase().trim();
    return venueCatalogProducts.filter((p) => {
      const matchCat = catalogCategoryFilter === 'all' || p.category === catalogCategoryFilter;
      const stockCount = Math.max(0, Number(p.stock) || 0);
      const matchStock =
        catalogStockFilter === 'all' ||
        (catalogStockFilter === 'in_stock' && stockCount > 5) ||
        (catalogStockFilter === 'low_stock' && stockCount > 0 && stockCount <= 5) ||
        (catalogStockFilter === 'out_of_stock' && stockCount === 0);
      const matchTerm = !term || p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
      return matchCat && matchStock && matchTerm;
    });
  }, [venueCatalogProducts, catalogCategoryFilter, catalogStockFilter, catalogSearch]);

  const activeCatalogVenueLabel = useMemo(
    () =>
      isAllPosVenues
        ? adminT(adminLanguage, 'pos.allVenues')
        : formatVenueDisplayName(selectedVenue?.shortName || selectedVenue?.name, consultationVenueId),
    [isAllPosVenues, selectedVenue, consultationVenueId, adminLanguage]
  );

  const todayCollections = useMemo(
    () =>
      computeTodayCollectionsByChannel(
        posTransactions,
        posVenueFilter,
        getTodayIso(),
        concreteVenues[0]?.id || 'venue-san-mateo',
        nowMinutes
      ),
    [posTransactions, posVenueFilter, concreteVenues, nowMinutes]
  );

  const posVenuePayments = useMemo(() => {
    const todayIso = getTodayIso();
    const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
    return posTransactions.filter((tx) => {
      if (isReception && !isTransactionWithinCutoff(tx, todayIso)) return false;
      if (!isReception && !isTransactionNotFuture(tx, todayIso, nowMinutes)) return false;
      if (posVenueFilter === 'all') return true;
      return (tx.venueId || defaultVenueId) === posVenueFilter;
    });
  }, [posTransactions, posVenueFilter, isReception, concreteVenues, nowMinutes]);

  // Pagos Consolidados Multi-Turno y Multi-Canal con Filtros Avanzados
  const filteredGlobalPayments = useMemo(() => {
    const todayIso = getTodayIso();
    const yesterdayIso = getRelativeIsoDate(-1);
    const weekAgoIso = getRelativeIsoDate(-6);
    const monthPrefix = todayIso.slice(0, 7);
    return posVenuePayments.filter((tx) => {
      // 1. Filtro Método de Pago
      if (paymentMethodFilter !== 'all') {
        const pm = tx.paymentMethod?.toLowerCase() || '';
        if (paymentMethodFilter === 'Tarjeta') {
          if (!pm.includes('tarjeta') && !pm.includes('datáfono') && !pm.includes('stripe')) return false;
        } else if (paymentMethodFilter === 'Pago Online') {
          if (!pm.includes('online') && !pm.includes('web')) return false;
        } else if (paymentMethodFilter === 'Cobro App') {
          if (!pm.includes('app')) return false;
        } else if (!pm.includes(paymentMethodFilter.toLowerCase())) {
          return false;
        }
      }
      // 2. Filtro Estado
      const txStatus = tx.status || 'completed';
      if (paymentStatusFilter !== 'all' && txStatus !== paymentStatusFilter) {
        return false;
      }
      // 3. Filtro Fecha
      if (paymentDateFilter !== 'all') {
        const txIso =
          tx.dateIso ||
          (tx.date === 'Hoy' ? todayIso : tx.date === 'Ayer' ? yesterdayIso : '');
        if (paymentDateFilter === 'today') {
          if (tx.date !== 'Hoy' && txIso !== todayIso) return false;
        } else if (paymentDateFilter === 'yesterday') {
          if (tx.date !== 'Ayer' && txIso !== yesterdayIso) return false;
        } else if (paymentDateFilter === 'week') {
          if (!txIso || txIso < weekAgoIso || txIso > todayIso) return false;
        } else if (paymentDateFilter === 'month') {
          if (!txIso || !txIso.startsWith(monthPrefix)) return false;
        } else if (txIso !== paymentDateFilter) {
          return false;
        }
      }
      // 4. Búsqueda de texto
      if (paymentSearch.trim()) {
        const q = paymentSearch.toLowerCase().trim();
        const matchConcept = tx.concept.toLowerCase().includes(q);
        const matchCustomer = tx.customerName?.toLowerCase().includes(q);
        const matchId = tx.id.toLowerCase().includes(q);
        if (!matchConcept && !matchCustomer && !matchId) return false;
      }
      return true;
    });
  }, [
    posVenuePayments,
    paymentMethodFilter,
    paymentStatusFilter,
    paymentDateFilter,
    paymentSearch,
  ]);

  const activePaymentsPeriodLabel = useMemo(() => {
    if (isReception) return 'Hoy';
    if (paymentDateFilter === 'today') return 'Hoy';
    if (paymentDateFilter === 'yesterday') return 'Ayer';
    if (paymentDateFilter === 'week') return 'Esta semana';
    if (paymentDateFilter === 'month') return 'Este mes';
    if (paymentDateFilter === 'all') return 'Todo';
    return formatAdminDate(adminLanguage, paymentDateFilter);
  }, [isReception, paymentDateFilter, adminLanguage]);

  const activePaymentsVenueLabel = useMemo(
    () =>
      isAllPosVenues
        ? pt('pos.allVenues')
        : formatVenueDisplayName(selectedVenue?.shortName || selectedVenue?.name, consultationVenueId),
    [isAllPosVenues, selectedVenue, consultationVenueId, pt]
  );

  const bookingPaymentBreakdown = useMemo(() => {
    const todayIso = getTodayIso();
    let counterAmount = 0;
    let onlineAmount = 0;
    let appAmount = 0;

    for (const tx of filteredGlobalPayments) {
      if (!isTransactionFromToday(tx, todayIso)) continue;
      if (!isTransactionCollected(tx, todayIso, nowMinutes)) continue;
      const isBookingConcept =
        Boolean(tx.bookingId) ||
        tx.conceptType === 'booking_share' ||
        tx.conceptType === 'booking_full' ||
        /reserva/i.test(tx.concept || '');
      if (!isBookingConcept) continue;

      const ch = resolveTransactionChannel(tx);
      const amt = Number(tx.amount || 0);
      if (ch === 'counter') counterAmount += amt;
      else if (ch === 'online') onlineAmount += amt;
      else appAmount += amt;
    }

    counterAmount = Math.round(counterAmount * 100) / 100;
    onlineAmount = Math.round(onlineAmount * 100) / 100;
    appAmount = Math.round(appAmount * 100) / 100;
    const collectedBookingsTotal =
      Math.round((counterAmount + onlineAmount + appAmount) * 100) / 100;

    return {
      collectedBookingsTotal,
      counterAmount,
      onlineAmount,
      appAmount,
    };
  }, [filteredGlobalPayments, nowMinutes]);

  const globalPaymentsSummary = useMemo(() => {
    const todayIso = getTodayIso();
    let card = 0;
    let cash = 0;
    let other = 0;
    let pendingTotal = 0;
    let pendingCount = 0;
    let refundedTotal = 0;
    let refundedCount = 0;
    let collectedCount = 0;
    for (const t of filteredGlobalPayments) {
      const txStatus = t.status || 'completed';
      const amt = Number(t.amount || 0);
      if (txStatus === 'pending') {
        pendingTotal += amt;
        pendingCount += 1;
        continue;
      }
      if (txStatus === 'refunded') {
        refundedTotal += amt;
        refundedCount += 1;
        continue;
      }
      if (!isTransactionNotFuture(t, todayIso, nowMinutes)) {
        continue;
      }
      collectedCount += 1;
      const pm = (t.paymentMethod || '').toLowerCase();
      if (pm.includes('tarjeta') || pm.includes('datáfono') || pm.includes('stripe') || pm.includes('terminal')) {
        card += amt;
      } else if (pm.includes('efectivo')) {
        cash += amt;
      } else {
        other += amt;
      }
    }
    card = Math.round(card * 100) / 100;
    cash = Math.round(cash * 100) / 100;
    other = Math.round(other * 100) / 100;
    pendingTotal = Math.round(pendingTotal * 100) / 100;
    refundedTotal = Math.round(refundedTotal * 100) / 100;
    const total = Math.round((card + cash + other) * 100) / 100;
    return {
      total,
      card,
      cash,
      other,
      collectedCount,
      pendingTotal,
      pendingCount,
      refundedTotal,
      refundedCount,
    };
  }, [filteredGlobalPayments, nowMinutes]);

  const filteredTransactions = posTransactions.filter((tx) => {
    if ((isReception || hasMultipleVenues) && posVenueFilter !== 'all') {
      const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
      return (tx.venueId || defaultVenueId) === posVenueFilter;
    }
    return true;
  });

  const filteredBookings = useMemo(() => {
    const todayIso = getTodayIso();
    const term = bookingSearch.toLowerCase().trim();
    const defaultVenueId = concreteVenues[0]?.id || 'venue-san-mateo';
    const targetVenueId = isReception
      ? posVenueFilter && posVenueFilter !== 'all'
        ? posVenueFilter
        : defaultVenueId
      : assignVenueFilter;
    return bookings
      .filter((b) => {
        if (b.status === 'canceled') return false;
        if (!term && extractBookingDateIso(b.startTime) !== todayIso) return false;
        const matchTerm =
          !term ||
          b.creatorName.toLowerCase().includes(term) ||
          b.courtName.toLowerCase().includes(term) ||
          (b.participants || []).some((p) => p.name.toLowerCase().includes(term));
        if (!matchTerm) return false;
        if (isReception || (showAssignVenueFilter && assignVenueFilter !== 'all')) {
          const bVenue = b.venueId || courts.find((c) => c.id === b.courtId)?.venueId || defaultVenueId;
          if (bVenue !== targetVenueId) return false;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [bookings, bookingSearch, isReception, showAssignVenueFilter, assignVenueFilter, posVenueFilter, courts, concreteVenues]);

  const filteredMembers = useMemo(() => {
    const term = walletSearch.toLowerCase().trim();
    return walletMembers.filter((m) => {
      if (showAssignVenueFilter && assignVenueFilter !== 'all' && m.venueId !== assignVenueFilter) {
        return false;
      }
      return !term || m.name.toLowerCase().includes(term) || m.memberNum.toLowerCase().includes(term);
    });
  }, [walletMembers, walletSearch, showAssignVenueFilter, assignVenueFilter]);

  return (
    <div
      className={`max-w-7xl mx-auto ${
        posCart.length > 0 && !isCatalogManagementOpen && !transactionsModalOpen
          ? 'pb-44 lg:pb-16'
          : 'pb-28 sm:pb-16'
      } space-y-6 sm:space-y-7 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased`}
    >
      {/* ======================================================================
          1. CABECERA LIMPIA Y SIMÉTRICA CON SELECTOR DE SEDE + ACCIÓN +48
          ====================================================================== */}
      {!isCatalogManagementOpen && !transactionsModalOpen && (
        <div className="space-y-5">
          <AdminSectionHeader
            title={pt('pos.title')}
            allowAllVenues={!isReception}
            rightSlot={
              <button
                type="button"
                onClick={() => setIsQuickActionSheetOpen(true)}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                title={pt('pos.quickActionsTitle')}
                aria-label={pt('pos.quickActionsTitle')}
              >
                <Plus className="w-5 h-5 stroke-2" />
              </button>
            }
          />

          <AdminKPIStrip
            mobileColumns={3}
            density="compact"
            items={[
              {
                label: `${pt('pos.kpi.counterCash')} · Hoy`,
                value: fmtMoney(sessionSalesTotal),
                hint: isReception
                  ? `Hoy hasta las ${nowHm} · ${formatVenueDisplayName(selectedVenue?.shortName || selectedVenue?.name, consultationVenueId)}`
                  : isAllPosVenues
                  ? `Hoy · ${pt('pos.allVenues')}`
                  : `Hoy · ${pt('pos.kpi.counterVenue', {
                      venue: formatVenueDisplayName(selectedVenue?.shortName || selectedVenue?.name, consultationVenueId),
                    })}`,
                icon: Euro,
                accent: true,
              },
              {
                label: pt('pos.kpi.charges'),
                value: pt('pos.kpi.ticketsCount', { count: activeShiftTodayTransactions.length }),
                hint: isReception ? 'Todos los canales' : pt('pos.kpi.counterOnly'),
                icon: ShoppingBag,
              },
              {
                label: pt('pos.kpi.avgTicket'),
                value: fmtMoney(
                  activeShiftTodayTransactions.length > 0
                    ? sessionSalesTotal / activeShiftTodayTransactions.length
                    : 0
                ),
                hint: isReception ? receptionShiftBadgeLabel : pt('pos.kpi.counterAvg'),
                icon: Receipt,
              },
            ]}
          />

        {/* Retícula Simétrica de Acciones Principales (3 para Recepción sin Catálogo, 2x2 para Admin) */}
        <div className={`grid ${isReception ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'} gap-3 w-full pt-1`}>
          {/* 1. Asignar Reserva */}
          <button
            type="button"
            onClick={() => setAssignModalOpen(true)}
            className="w-full min-h-[56px] px-3.5 sm:px-4 py-2 rounded-[20px] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex items-center justify-start text-left gap-2 sm:gap-3 transition active:scale-95 cursor-pointer group min-w-0"
            title={pt('pos.action.assignBookingTitle')}
          >
            <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#132A45] flex items-center justify-center shrink-0 text-[#64748B] dark:text-slate-300 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors">
              <Calendar className="w-4 h-4 stroke-[2.2]" />
            </div>
            <span className="text-[13px] sm:text-sm font-bold text-[#0B1A2D] dark:text-white leading-tight break-words">
              {pt('pos.action.assignBooking')}
            </span>
          </button>

          {/* 2. Pagos */}
          <button
            type="button"
            onClick={openTransactionsView}
            className="w-full min-h-[56px] px-3.5 sm:px-4 py-2 rounded-[20px] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex items-center justify-start text-left gap-2 sm:gap-3 transition active:scale-95 cursor-pointer group min-w-0"
            title={pt('pos.action.paymentsTitle')}
          >
            <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#132A45] flex items-center justify-center shrink-0 text-[#64748B] dark:text-slate-300 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors">
              <Receipt className="w-4 h-4 stroke-[2.2]" />
            </div>
            <span className="text-[13px] sm:text-sm font-bold text-[#0B1A2D] dark:text-white leading-tight break-words">
              {pt('pos.action.payments')}
            </span>
            <span className="ml-auto text-xs px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#132A45] text-[#64748B] dark:text-slate-300 font-bold tabular-nums shrink-0 whitespace-nowrap">
              {posVenuePayments.length}
            </span>
          </button>

          {/* 3. Productos (Solo Admin) */}
          {!isReception && (
            <button
              type="button"
              onClick={openCatalogView}
              className="w-full min-h-[56px] px-3.5 sm:px-4 py-2 rounded-[20px] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex items-center justify-start text-left gap-2 sm:gap-3 transition active:scale-95 cursor-pointer group min-w-0"
              title={pt('pos.action.productsTitle')}
            >
              <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#132A45] flex items-center justify-center shrink-0 text-[#64748B] dark:text-slate-300 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors">
                <ShoppingBag className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-[13px] sm:text-sm font-bold text-[#0B1A2D] dark:text-white leading-tight break-words">
                {pt('pos.action.products')}
              </span>
            </button>
          )}

          {/* 4. Arqueo de Caja */}
          <button
            type="button"
            onClick={() => setArqueoModalOpen(true)}
            className="w-full min-h-[56px] px-3.5 sm:px-4 py-2 rounded-[20px] bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex items-center justify-start text-left gap-2 sm:gap-3 transition active:scale-95 cursor-pointer group min-w-0"
            title={pt('pos.action.cashCloseTitle')}
          >
            <div className="w-9 h-9 rounded-full bg-[#F5F7F8] dark:bg-[#132A45] flex items-center justify-center shrink-0 text-[#64748B] dark:text-slate-300 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors">
              <Calculator className="w-4 h-4 stroke-[2.2]" />
            </div>
            <span className="text-[13px] sm:text-sm font-bold text-[#0B1A2D] dark:text-white leading-tight break-words">
              {pt('pos.action.cashClose')}
            </span>
          </button>
        </div>
        </div>
      )}

      {/* ======================================================================
          NIVEL 2: PÁGINA DE DETALLE - PRODUCTOS TPV
          ====================================================================== */}
      {isCatalogManagementOpen && isCatalogFiltersOpen && (
        <AdminFilterFormPage
          eyebrow={pt('pos.catalog.title')}
          onBack={closeCatalogFiltersPage}
          onApply={applyCatalogFilters}
          onClear={clearCatalogFilters}
        >
          <AdminFormSection>
            <AdminFilterOptionGrid
              label={pt('pos.catalog.filterCategory')}
              value={draftCatalogCategory}
              onChange={setDraftCatalogCategory}
              options={[
                { value: 'all', label: pt('pos.catalog.filterAllF') },
                ...categories
                  .filter((c) => c !== 'all')
                  .map((c) => ({ value: c, label: localizePosCategory(c, adminLanguage) })),
              ]}
            />
          </AdminFormSection>

          <AdminFormSection>
            <AdminFilterOptionGrid
              label={pt('pos.catalog.filterStockStatus')}
              value={draftCatalogStock}
              onChange={(val) => setDraftCatalogStock(val as 'all' | 'in_stock' | 'low_stock' | 'out_of_stock')}
              options={[
                { value: 'all', label: pt('pos.catalog.filterAllM') },
                { value: 'in_stock', label: pt('pos.catalog.stockIn') },
                { value: 'low_stock', label: pt('pos.catalog.stockLow') },
                { value: 'out_of_stock', label: pt('pos.catalog.stockOut') },
              ]}
            />
          </AdminFormSection>
        </AdminFilterFormPage>
      )}

      {isCatalogManagementOpen && !isCatalogFiltersOpen && (
        <div className="space-y-4 animate-in fade-in duration-150" data-level="2">
          <div className="space-y-5">
            <AdminSectionHeader
              variant="secondary"
              title={pt('pos.catalog.title')}
              allowAllVenues={!isReception}
              showVenueChip={true}
              onBack={closeCatalogView}
              rightDatum={
                <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                  {filteredCatalogProducts.length} {pt('pos.unit.prodShort')}
                </span>
              }
              rightSlot={
                <button
                  type="button"
                  onClick={() => openNewProductModal()}
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
                  title={pt('pos.catalog.newProduct')}
                  aria-label={pt('pos.catalog.newProduct')}
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </button>
              }
            />

            <AdminKPIStrip
              items={[
                {
                  label: pt('pos.catalog.kpiProducts'),
                  value: String(venueCatalogProducts.length),
                  hint: isAllPosVenues
                    ? pt('pos.allVenues')
                    : pt('pos.catalog.kpiInVenue', { venue: activeCatalogVenueLabel }),
                  icon: Package,
                },
                {
                  label: pt('pos.catalog.kpiFeatured'),
                  value: String(venueCatalogProducts.filter((p) => p.isFeatured !== false).length),
                  hint: isAllPosVenues
                    ? pt('pos.catalog.kpiCounter')
                    : pt('pos.catalog.kpiCounterVenue', { venue: activeCatalogVenueLabel }),
                  icon: Tag,
                  accent: true,
                },
                {
                  label: pt('pos.catalog.kpiInventory'),
                  value: `${venueCatalogProducts.reduce((sum, p) => sum + (p.stock || 0), 0)} ${pt('pos.unit.plural')}`,
                  hint: isAllPosVenues
                    ? pt('pos.catalog.kpiTotalStock')
                    : pt('pos.catalog.kpiVenueStock', { venue: activeCatalogVenueLabel }),
                  icon: Layers,
                },
                isReception
                  ? {
                      label: pt('pos.catalog.kpiLowStock'),
                      value: String(venueCatalogProducts.filter((p) => (p.stock || 0) <= 5).length),
                      hint: pt('pos.catalog.kpiLowStockHint', { venue: activeCatalogVenueLabel }),
                      icon: Clock,
                    }
                  : {
                      label: pt('pos.catalog.kpiValue'),
                      value: fmtMoney(venueCatalogProducts.reduce((sum, p) => sum + p.price * (p.stock || 0), 0)),
                      hint: isAllPosVenues
                        ? pt('pos.catalog.kpiTotalPvp')
                        : pt('pos.catalog.kpiVenuePvp', { venue: activeCatalogVenueLabel }),
                      icon: Euro,
                    },
              ]}
            />

            {/* Buscador grande + icono de filtros en la misma fila */}
            <AdminSearchFilterRow
              searchValue={catalogSearch}
              onSearchChange={setCatalogSearch}
              placeholder={pt('pos.catalog.searchPh')}
              onOpenFilters={openCatalogFiltersPage}
              activeFiltersCount={activeCatalogFiltersCount}
              filterAriaLabel={
                activeCatalogFiltersCount > 0
                  ? pt('pos.catalog.filterAriaCount', { count: activeCatalogFiltersCount })
                  : pt('pos.catalog.filterAria')
              }
            />

            {/* Listado de Artículos con Diseño Minimalista */}
            <div className="space-y-2">
              {filteredCatalogProducts.length === 0 ? (
                <div className="p-10 text-center text-slate-500 dark:text-slate-400 text-xs bg-white dark:bg-[#0E2239] rounded-[20px] border border-slate-200/80 dark:border-[#1A314D] space-y-3">
                  <Package className="w-10 h-10 mx-auto opacity-40 text-slate-400" />
                  <p>{pt('pos.catalog.empty')}</p>
                  {(catalogSearch || activeCatalogFiltersCount > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCatalogSearch('');
                        setCatalogCategoryFilter('all');
                        setCatalogStockFilter('all');
                      }}
                      className={ADMIN_BTN_SECONDARY}
                    >
                      {pt('pos.catalog.clearFilters')}
                    </button>
                  )}
                </div>
              ) : (
                filteredCatalogProducts.map((prod) => {
                  const isFeatured = prod.isFeatured !== false;
                  const itemVenueName = formatVenueDisplayName(
                    prod.venueName || venues.find((v) => v.id === prod.venueId)?.shortName || venues.find((v) => v.id === prod.venueId)?.name,
                    prod.venueId
                  );
                  const stockCount = Math.max(0, Number(prod.stock) || 0);
                  const stockLabelText = isAllPosVenues
                    ? pt('pos.catalog.stockAt', { venue: itemVenueName })
                    : pt('pos.catalog.stockAt', { venue: activeCatalogVenueLabel });

                  return (
                    <div
                      key={prod.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openProductDetail(prod)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openProductDetail(prod);
                        }
                      }}
                      className="p-3 sm:p-3.5 bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs cursor-pointer"
                    >
                      {/* Imagen + Datos del Producto (Nombre, Categoría, Sede, Precio sin solapamiento) */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200/80 dark:border-[#1A314D] relative">
                          <img
                            src={prod.imageUrl || getFallbackProductImage(prod.category)}
                            alt={prod.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = getFallbackProductImage(prod.category);
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="font-bold text-xs sm:text-sm text-[#0B1A2D] dark:text-white line-clamp-2 break-words"
                              title={prod.name}
                            >
                              {prod.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-[10px] uppercase shrink-0">
                              {localizePosCategory(prod.category, adminLanguage)}
                            </span>
                            {isAllPosVenues && (
                              <span className="px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 font-bold text-[10.5px] inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                                <Building2 className="w-3 h-3 text-[#64748B] dark:text-slate-400 shrink-0" />
                                <span>{itemVenueName}</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-sm sm:text-base text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                              {fmtMoney(prod.price)}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              · {stockLabelText}:{' '}
                              <strong
                                className={`tabular-nums ${
                                  stockCount === 0
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : stockCount <= 5
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-[#0B1A2D] dark:text-slate-200'
                                }`}
                              >
                                {stockCount} {pt('pos.unit.plural')}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Control de Stock, Botón Destacado y Acciones */}
                      <div
                        className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Control de Stock (+ / -) */}
                        <div className="flex items-center gap-1 bg-slate-50 dark:bg-[#071220] p-1 rounded-full border border-slate-200/80 dark:border-[#1A314D]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              adjustStock(prod, -1);
                            }}
                            className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-black cursor-pointer text-xs transition shadow-2xs"
                            title={pt('pos.catalog.decStock')}
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-bold text-xs text-[#0B1A2D] dark:text-white tabular-nums">
                            {prod.stock}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              adjustStock(prod, 1);
                            }}
                            className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-black cursor-pointer text-xs transition shadow-2xs"
                            title={pt('pos.catalog.incStock')}
                          >
                            +
                          </button>
                        </div>

                        {/* Toggle Destacado en Mostrador (Simplificado a 'Destacado') */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleProductFeatured(prod);
                          }}
                          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer select-none ${
                            isFeatured
                              ? 'bg-[#B7F229]/22 dark:bg-[#B7F229]/20 border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229]'
                              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                          }`}
                          title={isFeatured ? pt('pos.catalog.featuredOnTitle') : pt('pos.catalog.featuredOffTitle')}
                        >
                          {isFeatured ? (
                            <Check className="w-3 h-3 stroke-[2.5] shrink-0" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                          )}
                          <span>{pt('pos.catalog.featured')}</span>
                        </button>

                        {/* Acciones Detalle, Editar y Eliminar */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openProductDetail(prod);
                            }}
                            className="w-10 h-10 rounded-full text-slate-400 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] hover:bg-slate-100 dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer"
                            title={pt('pos.catalog.detailsTitle')}
                          >
                            <Info className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditProductModal(prod);
                            }}
                            className="w-10 h-10 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
                            title={pt('pos.catalog.editTitle')}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setProductToDelete(prod);
                            }}
                            className="w-10 h-10 rounded-full text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center justify-center transition cursor-pointer"
                            title={pt('pos.catalog.deleteTitle')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. POS Interface: Product Catalog + Fast Ticket Register */}
      {!isCatalogManagementOpen && !transactionsModalOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Products Grid */}
        <div ref={catalogColumnRef} className="lg:col-span-7 space-y-3.5 min-w-0">
          {/* Pestañas origen (TPV / Tienda) ancladas bajo la barra superior */}
          <div className="sticky top-14 z-30 -mx-4 px-4 sm:-mx-7 sm:px-7 lg:mx-0 lg:px-0 py-2 bg-[#F5F7F8]/95 dark:bg-[#0B1A2D]/95 backdrop-blur-md border-b border-[#E5E7EB]/70 dark:border-[#1A314D]/80">
            <div
              role="tablist"
              aria-label={pt('pos.source.aria')}
              className="grid grid-cols-2 w-full sm:inline-grid sm:w-auto p-1 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={posCatalogSource === 'tpv'}
                onClick={() => handleSwitchCatalogSource('tpv')}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                  posCatalogSource === 'tpv'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                <Coffee className="w-3.5 h-3.5 shrink-0" />
                <span>{pt('pos.source.tpv')}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={posCatalogSource === 'shop'}
                onClick={() => handleSwitchCatalogSource('shop')}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                  posCatalogSource === 'shop'
                    ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>{pt('pos.source.shop')}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                    posCatalogSource === 'shop'
                      ? 'bg-white/15 text-white dark:bg-[#0B1A2D]/15 dark:text-[#0B1A2D]'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300'
                  }`}
                >
                  {shopCatalogWithVenueStock.length}
                </span>
              </button>
            </div>
          </div>

          {/* Buscador rápido + botón fijo de categorías (en Productos TPV) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={posProductSearch}
                onChange={(e) => setPosProductSearch(e.target.value)}
                placeholder={
                  posCatalogSource === 'tpv'
                    ? pt('pos.search.phTpv')
                    : pt('pos.search.phShop')
                }
                aria-label={pt('pos.search.aria')}
                className="w-full min-h-[48px] h-12 pl-10 pr-10 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-sm font-medium text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
              />
              {posProductSearch && (
                <button
                  type="button"
                  onClick={() => setPosProductSearch('')}
                  aria-label={pt('pos.search.clear')}
                  className="w-8 h-8 rounded-full hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#64748B] dark:text-slate-400 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {posCatalogSource === 'tpv' && !isReception && (
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className={ADMIN_BTN_ICON}
                title={pt('pos.categories.btnTitle')}
                aria-label={pt('pos.categories.btnTitle')}
              >
                <SlidersHorizontal className="w-5 h-5 stroke-[2.2]" />
              </button>
            )}
          </div>

          {/* Categories bar */}
          {posCatalogSource === 'tpv' ? (
            <div className="-mx-4 sm:-mx-7 lg:mx-0 overflow-x-auto hide-scrollbar overscroll-x-contain pb-1">
              <div className="flex items-center gap-2 w-max min-w-full px-4 sm:px-7 lg:px-0 py-0.5">
                {categories.map((c) => {
                  const isActive = activeCategory === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveCategory(c)}
                      className={`${ADMIN_CHIP_BASE} ${
                        isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {c === 'all' ? pt('pos.filter.allItems') : localizePosCategory(c, adminLanguage)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 pb-1">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-[14px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs">
                <span className="font-semibold text-[#64748B] dark:text-slate-300 flex items-center gap-1.5 min-w-0">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span className="truncate">{pt('pos.shopBanner.title')}</span>
                </span>
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap shrink-0">
                  {formatVenueDisplayName(localPosVenue?.shortName || localPosVenue?.name, resolvedLocalPosVenueId)}
                </span>
              </div>

              <AdminHorizontalScroll
                fadeSurface="page"
                activeKey={activeShopCategory}
                className="min-w-0"
                trackClassName="flex items-center gap-2"
              >
                {shopCategoryOptions.map((cat) => {
                  const isActive = activeShopCategory === cat;
                  return (
                    <button
                      key={`shop-cat-${cat}`}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveShopCategory(cat)}
                      className={`${ADMIN_CHIP_BASE} ${
                        isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      {cat === 'all' ? pt('pos.filter.allShop') : localizeShopCategoryLabel(cat, adminLanguage)}
                    </button>
                  );
                })}
              </AdminHorizontalScroll>
            </div>
          )}

          {/* Sugerencia rápida si hay resultados en la otra pestaña */}
          {normalizedPosSearch && posCatalogSource === 'tpv' && shopSearchMatchesCount > 0 && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-[14px] bg-[#B7F229]/15 dark:bg-[#B7F229]/12 border border-[#B7F229]/45 text-xs">
              <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                {shopSearchMatchesCount === 1
                  ? pt('pos.matchInShop', { count: shopSearchMatchesCount })
                  : pt('pos.matchInShopPlural', { count: shopSearchMatchesCount })}
              </span>
              <button
                type="button"
                onClick={() => handleSwitchCatalogSource('shop')}
                className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] hover:underline whitespace-nowrap cursor-pointer"
              >
                {pt('pos.viewInShop')}
              </button>
            </div>
          )}
          {normalizedPosSearch && posCatalogSource === 'shop' && tpvSearchMatchesCount > 0 && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-[14px] bg-[#B7F229]/15 dark:bg-[#B7F229]/12 border border-[#B7F229]/45 text-xs">
              <span className="font-semibold text-[#0B1A2D] dark:text-slate-200">
                {tpvSearchMatchesCount === 1
                  ? pt('pos.matchInTpv', { count: tpvSearchMatchesCount })
                  : pt('pos.matchInTpvPlural', { count: tpvSearchMatchesCount })}
              </span>
              <button
                type="button"
                onClick={() => handleSwitchCatalogSource('tpv')}
                className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] hover:underline whitespace-nowrap cursor-pointer"
              >
                {pt('pos.viewInTpv')}
              </button>
            </div>
          )}

          {/* Touch item cards con Imagen de Vista Previa Arriba (2 col móvil sin truncar, 3 col tablet/desktop) */}
          {posCatalogSource === 'tpv' ? (
            filteredProducts.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B] dark:text-slate-400 bg-white dark:bg-[#0E2239] rounded-[22px] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
                <Package className="w-8 h-8 mx-auto opacity-40" />
                <p>{pt('pos.emptyTpv')}</p>
                {shopSearchMatchesCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setPosCatalogSource('shop')}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    {pt('pos.viewCountInShop', { count: shopSearchMatchesCount })}
                  </button>
                )}
              </div>
            ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredProducts.map((prod) => {
                const isTpvOutOfStock = Math.max(0, Number(prod.stock) || 0) <= 0;
                const venueCount = (prod as CafeProduct & { venueCount?: number }).venueCount || 1;
                return (
                <div
                  key={prod.id}
                  role="button"
                  tabIndex={0}
                  aria-disabled={isTpvOutOfStock}
                  onClick={() => addItemToPOS(prod)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      addItemToPOS(prod);
                    }
                  }}
                  className={`p-3 sm:p-3.5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-left transition flex flex-col group shadow-xs overflow-hidden select-none min-w-0 ${
                    isTpvOutOfStock
                      ? 'opacity-70 cursor-not-allowed'
                      : 'hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 hover:shadow-md hover:scale-[1.01] active:scale-[0.98] cursor-pointer'
                  }`}
                >
                  {/* 1. Imagen Superior con Badges Superpuestos */}
                  <div className="relative w-full h-24 sm:h-28 rounded-[15px] overflow-hidden bg-[#F5F7F8] dark:bg-[#071220] shrink-0">
                    <img
                      src={prod.imageUrl || getFallbackProductImage(prod.category)}
                      alt={prod.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getFallbackProductImage(prod.category);
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Botón rápido ver detalle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openProductDetail(prod);
                      }}
                      className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-[#0B1A2D]/80 hover:bg-[#0B1A2D] text-white flex items-center justify-center transition z-10 cursor-pointer"
                      title={pt('pos.viewDetailTitle')}
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>

                    {/* Badge de Categoría Superpuesto en esquina superior izquierda (solo tablet+) */}
                    <span className="hidden sm:inline-block absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0B1A2D]/85 backdrop-blur-xs text-[10px] font-bold text-white uppercase tracking-wider shadow-xs max-w-[68%] leading-tight">
                      {localizePosCategory(prod.category, adminLanguage)}
                    </span>

                    {/* Badge de Stock en esquina superior derecha */}
                    <span
                      className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 px-2 py-0.5 rounded-md backdrop-blur-xs text-[10px] font-bold shadow-xs whitespace-nowrap tabular-nums ${
                        isTpvOutOfStock
                          ? 'bg-rose-600 text-white'
                          : 'bg-white/95 dark:bg-[#071220]/95 text-[#0B1A2D] dark:text-slate-200'
                      }`}
                    >
                      {isTpvOutOfStock ? pt('pos.outOfStock') : `${prod.stock} ${pt('pos.unit.short')}`}
                    </span>
                  </div>

                  {/* 2. Información Inferior: Título completo sin truncar, etiqueta sede si consolidado y Precio/Botón */}
                  <div className="flex flex-col flex-1 justify-between pt-2.5 sm:pt-3 space-y-2 min-w-0">
                    <div className="space-y-1 min-w-0">
                      {isAllPosVenues && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10px] font-bold whitespace-nowrap max-w-full">
                          <Building2 className="w-2.5 h-2.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                          <span className="truncate">
                            {venueCount > 1
                              ? `${venueCount} sedes`
                              : formatVenueDisplayName(
                                  prod.venueName || venues.find((v) => v.id === prod.venueId)?.shortName,
                                  prod.venueId
                                )}
                          </span>
                        </span>
                      )}
                      <div
                        className="font-bold text-[13px] sm:text-sm text-[#0B1A2D] dark:text-white group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition break-words leading-snug"
                        title={prod.name}
                      >
                        {prod.name}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] gap-2">
                      <span className="font-extrabold text-[14px] sm:text-base text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap tabular-nums">
                        {fmtMoney(prod.price)}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 group-hover:bg-[#B7F229] group-hover:text-[#0B1A2D] group-hover:border-[#B7F229] flex items-center justify-center transition-colors shrink-0">
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
            )
          ) : filteredShopProducts.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#64748B] dark:text-slate-400 bg-white dark:bg-[#0E2239] rounded-[22px] border border-[#E5E7EB] dark:border-[#1A314D] space-y-2.5">
              <ShoppingBag className="w-8 h-8 mx-auto opacity-40" />
              <p>{pt('pos.emptyShop')}</p>
              {tpvSearchMatchesCount > 0 && (
                <button
                  type="button"
                  onClick={() => setPosCatalogSource('tpv')}
                  className={ADMIN_BTN_SECONDARY}
                >
                  {pt('pos.viewCountInTpv', { count: tpvSearchMatchesCount })}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredShopProducts.map((shopProd) => {
                const venueStockCount = shopProd.venueStockCount;
                const isOutOfStock = venueStockCount <= 0;
                const catLabel = localizeShopCategoryLabel(shopProd.category, adminLanguage);
                return (
                  <div
                    key={`shop-card-${shopProd.id}`}
                    role="button"
                    tabIndex={0}
                    aria-disabled={isOutOfStock}
                    onClick={() => addShopItemToPOS(shopProd)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        addShopItemToPOS(shopProd);
                      }
                    }}
                    className={`p-3 sm:p-3.5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-left transition flex flex-col group shadow-xs overflow-hidden select-none min-w-0 ${
                      isOutOfStock
                        ? 'opacity-70 cursor-not-allowed'
                        : 'hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 hover:shadow-md hover:scale-[1.01] active:scale-[0.98] cursor-pointer'
                    }`}
                  >
                    <div className="relative w-full h-24 sm:h-28 rounded-[15px] overflow-hidden bg-[#F5F7F8] dark:bg-[#071220] shrink-0">
                      <img
                        src={shopProd.imageUrl || getFallbackProductImage(SHOP_CATEGORY_LABELS[shopProd.category] || shopProd.category)}
                        alt={shopProd.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackProductImage(SHOP_CATEGORY_LABELS[shopProd.category] || shopProd.category);
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedShopProductDetail(shopProd);
                        }}
                        className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-[#0B1A2D]/80 hover:bg-[#0B1A2D] text-white flex items-center justify-center transition z-10 cursor-pointer"
                        title={pt('pos.viewShopDetailTitle')}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>

                      <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 px-2 py-0.5 rounded-md bg-[#0B1A2D] text-[10px] font-bold text-[#B7F229] uppercase tracking-wider shadow-xs whitespace-nowrap">
                        {pt('pos.origin.shop')}
                      </span>

                      <span
                        className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 px-2 py-0.5 rounded-md backdrop-blur-xs text-[10px] font-bold shadow-xs whitespace-nowrap tabular-nums ${
                          isOutOfStock
                            ? 'bg-rose-600 text-white'
                            : 'bg-white/95 dark:bg-[#071220]/95 text-[#0B1A2D] dark:text-slate-200'
                        }`}
                      >
                        {isOutOfStock ? pt('pos.outOfStock') : `${venueStockCount} ${pt('pos.unit.short')}`}
                      </span>
                    </div>

                    <div className="flex flex-col flex-1 justify-between pt-2.5 sm:pt-3 space-y-2 min-w-0">
                      <div className="space-y-1 min-w-0">
                        <div className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400 truncate">
                          {shopProd.brand} · {catLabel}
                        </div>
                        <div
                          className="font-bold text-[13px] sm:text-sm text-[#0B1A2D] dark:text-white group-hover:text-[#0B1A2D]/80 dark:group-hover:text-[#B7F229] transition break-words leading-snug"
                          title={shopProd.name}
                        >
                          {shopProd.name}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] gap-2">
                        <span className="font-extrabold text-[14px] sm:text-base text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap tabular-nums">
                          {fmtMoney(shopProd.price)}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                            isOutOfStock
                              ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                              : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 group-hover:bg-[#B7F229] group-hover:text-[#0B1A2D] group-hover:border-[#B7F229]'
                          }`}
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ticket / POS Cart Register & Últimos Pagos */}
        <div className="lg:col-span-5 space-y-7 min-w-0">
          <div
            id="pos-ticket-section"
            className="bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[22px] p-5 sm:p-6 shadow-sm space-y-5 min-w-0 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] dark:border-[#1A314D] pb-3.5 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#0B1A2D]/8 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-lg sm:text-[20px] text-[#0B1A2D] dark:text-white tracking-tight break-words">
                  {pt('pos.ticket.title')}
                </h2>
                <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D] whitespace-nowrap tabular-nums shrink-0">
                  {formatPosItemsCount(posCart.reduce((acc, i) => acc + i.qty, 0), adminLanguage, true)}
                </span>
              </div>
              {posCart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPosCart([])}
                  className="text-xs sm:text-[13px] font-bold text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  {pt('pos.ticket.clear')}
                </button>
              )}
            </div>

            {hasMultipleVenues && (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs">
                <div className="min-w-0">
                  <label
                    htmlFor="pos-local-venue-select"
                    className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5"
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span className="truncate">{pt('pos.ticket.localVenue')}</span>
                  </label>
                  {isAllPosVenues && (
                    <span className="text-[10.5px] text-[#64748B] dark:text-slate-400 block truncate">
                      {pt('pos.ticket.noGlobalChange')}
                    </span>
                  )}
                </div>
                <select
                  id="pos-local-venue-select"
                  value={resolvedLocalPosVenueId}
                  onChange={(e) => setLocalPosVenueId(e.target.value)}
                  className="min-h-[38px] max-w-[175px] px-3 py-1.5 rounded-[12px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] cursor-pointer"
                >
                  {concreteVenues.map((v) => (
                    <option key={`ticket-local-${v.id}`} value={v.id}>
                      {formatVenueDisplayName(v.shortName || v.name, v.id)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Cart items list (sin doble scroll en móvil) */}
            <div className="space-y-3 lg:max-h-72 lg:overflow-y-auto lg:pr-1">
              {posCart.length === 0 ? (
                <div className="py-10 text-center text-[#64748B] dark:text-slate-400 text-sm">
                  <ShoppingCart className="w-9 h-9 mx-auto mb-2.5 text-slate-300 dark:text-slate-600" />
                  {pt('pos.ticket.empty')}
                </div>
              ) : (
                posCart.map(({ product, qty, meta }, index) => {
                  const isShopOrigin = meta?.source === 'shop';
                  const originBadgeLabel = meta?.bookingId
                    ? pt('pos.origin.booking')
                    : meta?.isWalletTopup
                    ? pt('pos.origin.wallet')
                    : isShopOrigin
                    ? pt('pos.origin.shop')
                    : pt('pos.origin.tpv');
                  const originSubtext = meta?.bookingId
                    ? pt('pos.ticket.linkedBooking')
                    : meta?.isWalletTopup
                    ? pt('pos.ticket.walletTopup')
                    : isShopOrigin
                    ? `${meta?.shopBrand ? `${meta.shopBrand} · ` : ''}${localizeShopCategoryLabel(meta?.shopCategory || product.category, adminLanguage)}`
                    : localizePosCategory(product.category, adminLanguage);

                  return (
                  <div
                    key={`${product.id}-${index}`}
                    className="p-3.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-sm min-w-0"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start gap-2 min-w-0 flex-wrap">
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                            isShopOrigin
                              ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229]/20 dark:text-[#B7F229] border border-[#0B1A2D] dark:border-[#B7F229]/45'
                              : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border border-[#E5E7EB] dark:border-[#1A314D]'
                          }`}
                        >
                          {originBadgeLabel}
                        </span>
                        <span
                          className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug"
                          title={localizeAdminDemoText(product.name, adminLanguage)}
                        >
                          {localizeAdminDemoText(product.name, adminLanguage)}
                        </span>
                      </div>
                      <div className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 break-words tabular-nums">
                        {originSubtext} · {pt('pos.ticket.unitPrice', { price: fmtMoney(product.price) })}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center border border-[#E5E7EB] dark:border-[#1A314D] rounded-full overflow-hidden bg-white dark:bg-[#0E2239]">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, -1)}
                          className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 font-bold text-sm tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-black text-sm w-16 text-right text-[#0B1A2D] dark:text-white whitespace-nowrap tabular-nums">
                        {fmtMoney(product.price * qty)}
                      </span>
                    </div>
                  </div>
                  );
                })
              )}
            </div>

            {/* Payment Method Selector (Filtered by Club Settings) */}
            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
              <span className="text-xs sm:text-[13px] font-semibold text-[#64748B] dark:text-slate-300 block">
                {pt('pos.ticket.paymentMethodLabel')}
              </span>{' '}
              <div className={`grid ${availablePaymentMethods.length <= 2 ? 'grid-cols-2' : availablePaymentMethods.length <= 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'} gap-2`}>
                {availablePaymentMethods.map((m) => {
                  const IconComponent = m.icon;
                  const isSelected = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-full text-xs sm:text-[13px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 min-w-0 ${
                        isSelected
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#132A45] border border-[#0B1A2D] dark:border-[#B7F229] shadow-xs'
                          : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D]'
                      }`}
                    >
                      <IconComponent className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <span className="leading-tight">{m.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#B7F229] shrink-0 stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cart Total & Action */}
            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm min-w-0">
                <span className="text-[#64748B] dark:text-slate-300 font-medium">{pt('pos.selectedPaymentMethod')}</span>{' '}
                <span className="font-bold inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B1A2D]/8 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229] border border-[#0B1A2D]/15 dark:border-[#B7F229]/30 whitespace-nowrap shrink-0">
                  {activePaymentMethodObj && <activePaymentMethodObj.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />}
                  <span>{activePaymentMethodObj?.label}</span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#64748B] dark:text-slate-300 whitespace-nowrap">{pt('pos.ticket.totalToCharge')}</span>{' '}
                <span className="text-2xl sm:text-3xl font-black text-[#0B1A2D] dark:text-white tracking-tight whitespace-nowrap tabular-nums">
                  {fmtMoney(cartTotal)}
                </span>
              </div>

              {/* Botón CTA principal de cobro en Verde Lima Setmio */}
              <button
                type="button"
                onClick={() => setIsChargeConfirmOpen(true)}
                disabled={posCart.length === 0}
                className="w-full min-h-[48px] py-3.5 px-5 rounded-full bg-[#B7F229] hover:brightness-95 disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-[#132A45] dark:disabled:text-slate-300 disabled:border disabled:border-slate-300 dark:disabled:border-[#1A314D] disabled:opacity-100 disabled:cursor-not-allowed text-[#0B1A2D] font-black text-sm sm:text-base shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 whitespace-nowrap"
              >
                <CheckCircle2 className="w-4.5 h-4.5 stroke-[2.5] shrink-0" />
                <span>
                  {activePaymentMethodObj?.id === 'card'
                    ? pt('pos.ticket.chargeCard')
                    : activePaymentMethodObj?.id === 'cash'
                      ? pt('pos.ticket.chargeCash')
                      : activePaymentMethodObj?.id === 'member_wallet'
                        ? pt('pos.ticket.chargeWallet')
                        : activePaymentMethodObj?.id === 'push_charge'
                          ? pt('pos.ticket.chargeApp')
                          : pt('pos.ticket.chargeGeneric', { method: activePaymentMethodObj?.label || pt('pos.pm.tpv') })}
                </span>
              </button>
            </div>
          </div>

          {/* Bloque de los Últimos Pagos Registrados (Limpio, Sin subtítulo '5 en turno', Clic abre Detalle del Pago) */}
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[20px] leading-[26px] font-bold text-[#0B1A2D] dark:text-white tracking-tight break-words">
                  {pt('pos.recent.title')}
                </h3>
              </div>
              <button
                type="button"
                onClick={openTransactionsView}
                className="text-sm font-semibold text-[#0B1A2D] dark:text-slate-200 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                {pt('pos.recent.viewAll')}
              </button>
            </div>

            {activeShiftTransactions.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D]">
                {pt('pos.recent.empty')}
              </div>
            ) : (
              <div className="space-y-3">
                {activeShiftTransactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    onClick={() => setSelectedPaymentDetail(tx)}
                    className="p-5 sm:p-6 rounded-[22px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs hover:border-[#0B1A2D]/35 dark:hover:border-[#B7F229]/45 transition flex items-center justify-between gap-3 sm:gap-4 text-sm cursor-pointer group min-w-0 overflow-hidden"
                    title={pt('pos.recent.clickTitle')}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-baseline gap-2 min-w-0 flex-wrap">
                        <span className="font-bold text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap tabular-nums">{tx.time}</span>
                        <span className="font-bold text-slate-900 dark:text-white break-words text-xs sm:text-sm group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors">{tx.concept}</span>
                      </div>
                      <div className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
                        <span className="break-words">{localizePosCustomerFallback(tx.customerName, adminLanguage)}</span>
                        <span className="shrink-0">·</span>
                        <span className="text-[#0B1A2D] dark:text-[#B7F229] font-semibold shrink-0">{localizePosPaymentLabel(tx.paymentMethod, adminLanguage)}</span>
                        <span className="shrink-0 hidden sm:inline">·</span>
                        <span className="text-slate-700 dark:text-slate-200 font-medium hidden sm:inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{localizePosCashierFallback(tx.cashierName, adminLanguage)}</span>
                        </span>
                        <span className="shrink-0">·</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap">
                          <Building2 className="w-3 h-3 text-[#64748B] dark:text-slate-400 shrink-0" />
                          <span>{formatVenueDisplayName(tx.venueName, tx.venueId)}</span>
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <div className="font-black text-sm sm:text-base text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap tabular-nums">
                        +{fmtMoney(tx.amount)}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/22 border border-[#B7F229]/55 px-2 py-0.5 rounded whitespace-nowrap">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                        <span>{pt('pos.status.paid')}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Barra flotante sticky de resumen del ticket en móvil (encima del dock) */}
      {!isCatalogManagementOpen && !transactionsModalOpen && posCart.length > 0 && (
        <div className="fixed bottom-[calc(88px+env(safe-area-inset-bottom))] inset-x-3 lg:hidden z-30">
          <div className="bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#1A314D] text-white rounded-[22px] p-2.5 pl-3.5 shadow-[0_12px_30px_rgba(11,26,45,0.28)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                document.getElementById('pos-ticket-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-4 h-4 text-[#B7F229]" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-slate-300 font-semibold truncate tabular-nums">
                  {formatPosItemsCount(posCart.reduce((acc, i) => acc + i.qty, 0), adminLanguage)} · {activePaymentMethodObj?.label || pt('pos.pm.tpv')}
                </div>
                <div className="text-base font-extrabold text-white tabular-nums leading-tight">
                  {fmtMoney(cartTotal)}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  document.getElementById('pos-ticket-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="min-h-[40px] h-10 px-4 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition cursor-pointer"
              >
                {pt('pos.ticket.short')}
              </button>
              <button
                type="button"
                onClick={() => setIsChargeConfirmOpen(true)}
                className="min-h-[40px] h-10 px-4 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-extrabold text-xs transition cursor-pointer active:scale-95"
              >
                {pt('pos.ticket.chargeBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          NIVEL 2: PÁGINA DE DETALLE - PAGOS
          ====================================================================== */}
      {transactionsModalOpen && isPaymentFiltersOpen && (
        <AdminFilterFormPage
          eyebrow={pt('pos.payments.eyebrow')}
          onBack={closePaymentFiltersPage}
          onApply={applyPaymentFilters}
          onClear={clearPaymentFilters}
        >
          <AdminFormSection>
            <AdminFilterOptionGrid
              label={pt('pos.payments.filterMethod')}
              value={draftPaymentMethod}
              onChange={setDraftPaymentMethod}
              options={[
                { value: 'all', label: pt('pos.catalog.filterAllM') },
                { value: 'Tarjeta', label: pt('pos.pm.cardSlash') },
                { value: 'Efectivo', label: pt('pos.pm.cash') },
                { value: 'Monedero', label: pt('pos.pm.member_wallet') },
                { value: 'Pago Online', label: pt('pos.pm.online') },
                { value: 'Cobro App', label: pt('pos.pm.push_charge') },
                ...(isSpainCountry(currentTenant?.country)
                  ? [{ value: 'Bizum', label: pt('pos.pm.bizum') }]
                  : []),
              ]}
            />
          </AdminFormSection>

          <AdminFormSection>
            <AdminFilterOptionGrid
              label={pt('pos.payments.filterStatus')}
              value={draftPaymentStatus}
              onChange={(val) => setDraftPaymentStatus(val as 'all' | 'completed' | 'pending' | 'refunded')}
              options={[
                { value: 'all', label: pt('pos.catalog.filterAllM') },
                { value: 'completed', label: pt('pos.status.paid') },
                { value: 'pending', label: pt('pos.status.pending') },
                { value: 'refunded', label: pt('pos.status.refunded') },
              ]}
            />
          </AdminFormSection>

          <AdminFormSection>
            <AdminFilterOptionGrid
              label={pt('pos.payments.filterDate')}
              columnsClass="grid-cols-3"
              value={
                draftPaymentDate === 'all' ||
                draftPaymentDate === 'today' ||
                draftPaymentDate === 'yesterday' ||
                draftPaymentDate === 'week' ||
                draftPaymentDate === 'month'
                  ? draftPaymentDate
                  : 'custom'
              }
              onChange={(val) => {
                if (val === 'custom') {
                  setDraftPaymentDate(getTodayIso());
                } else {
                  setDraftPaymentDate(val);
                }
              }}
              options={[
                { value: 'today', label: pt('pos.payments.dateToday') },
                ...(isReception
                  ? []
                  : [
                      { value: 'yesterday', label: pt('pos.payments.dateYesterday') },
                      { value: 'week', label: 'Esta semana' },
                      { value: 'month', label: 'Este mes' },
                      { value: 'all', label: pt('pos.catalog.filterAllF') },
                    ]),
              ]}
            />

            {!isReception && (
              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="pos-payment-filter-date"
                  className={ADMIN_FORM_LABEL_CLASS}
                >
                  {pt('pos.payments.filterDateSpecific')}
                </label>
                <input
                  id="pos-payment-filter-date"
                  type="date"
                  value={
                    draftPaymentDate === 'today'
                      ? getTodayIso()
                      : draftPaymentDate === 'yesterday'
                      ? getRelativeIsoDate(-1)
                      : draftPaymentDate === 'all'
                      ? ''
                      : draftPaymentDate
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraftPaymentDate(val || 'all');
                  }}
                  className={`${ADMIN_INPUT_CLASS} tabular-nums`}
                />
              </div>
            )}
          </AdminFormSection>
        </AdminFilterFormPage>
      )}

      {transactionsModalOpen && !isPaymentFiltersOpen && (
        <div className="space-y-4 animate-in fade-in duration-150" data-level="2">
          <div className="space-y-5">
            <AdminSectionHeader
              variant="secondary"
              title={pt('pos.payments.title')}
              allowAllVenues={!isReception}
              showVenueChip={true}
              onBack={closeTransactionsView}
              rightDatum={
                <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                  {fmtMoney(globalPaymentsSummary.total)}
                </span>
              }
              rightSlot={
                !isReception ? (
                  <button
                    type="button"
                    onClick={handleExportArqueoCSV}
                    className="min-h-[48px] px-4 py-2 rounded-full bg-white dark:bg-[#0E2239] hover:bg-slate-50 dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-slate-200/80 dark:border-[#1A314D] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span className="hidden sm:inline">{pt('pos.payments.exportCsv')}</span>
                  </button>
                ) : undefined
              }
            />

            <AdminKPIStrip
              items={[
                {
                  label: isReception ? pt('pos.payments.kpiToday') : `${pt('pos.payments.kpiTotal')} · ${activePaymentsPeriodLabel}`,
                  value: fmtMoney(globalPaymentsSummary.total),
                  hint: `${activePaymentsPeriodLabel} · ${activePaymentsVenueLabel} (${globalPaymentsSummary.collectedCount} cobros)`,
                  icon: Euro,
                  accent: true,
                },
                {
                  label: pt('pos.pm.cardSlash'),
                  value: fmtMoney(globalPaymentsSummary.card),
                  hint: `${activePaymentsPeriodLabel} · ${activePaymentsVenueLabel}`,
                  icon: CreditCard,
                },
                {
                  label: pt('pos.pm.cash'),
                  value: fmtMoney(globalPaymentsSummary.cash),
                  hint: `${activePaymentsPeriodLabel} · ${activePaymentsVenueLabel}`,
                  icon: Banknote,
                },
                {
                  label: pt('pos.payments.kpiWallet'),
                  value: fmtMoney(globalPaymentsSummary.other),
                  hint: `${activePaymentsPeriodLabel} · ${activePaymentsVenueLabel}`,
                  icon: Wallet,
                },
              ]}
            />

            {(globalPaymentsSummary.pendingCount > 0 || globalPaymentsSummary.refundedCount > 0) && (
              <div className="px-4 py-2.5 rounded-[16px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                <span className="font-semibold">
                  Excluidos del total cobrado ({activePaymentsPeriodLabel}):
                </span>
                <div className="flex flex-wrap items-center gap-3 tabular-nums font-bold">
                  {globalPaymentsSummary.pendingCount > 0 && (
                    <span className="text-amber-700 dark:text-amber-300">
                      Pendientes ({globalPaymentsSummary.pendingCount}): {fmtMoney(globalPaymentsSummary.pendingTotal)}
                    </span>
                  )}
                  {globalPaymentsSummary.refundedCount > 0 && (
                    <span className="text-rose-700 dark:text-rose-300">
                      Reembolsados ({globalPaymentsSummary.refundedCount}): -{fmtMoney(globalPaymentsSummary.refundedTotal)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Cuadre del día por canal */}
            <div className="px-4 py-3 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0B1A2D] dark:text-white">
                {isReception ? 'Cobros de hoy por canal:' : pt('pos.payments.bookingsToday')}{' '}
                <span className="text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                  {fmtMoney(
                    isReception
                      ? todayCollections.totalAmount
                      : bookingPaymentBreakdown.collectedBookingsTotal
                  )}
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#132A45]">
                  {pt('pos.channel.counter')}{' '}
                  {fmtMoney(
                    isReception ? todayCollections.counterAmount : bookingPaymentBreakdown.counterAmount
                  )}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/25 text-sky-800 dark:text-sky-200">
                  {pt('pos.channel.online')}{' '}
                  {fmtMoney(
                    isReception ? todayCollections.onlineAmount : bookingPaymentBreakdown.onlineAmount
                  )}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229]">
                  {pt('pos.channel.app')}{' '}
                  {fmtMoney(
                    isReception ? todayCollections.appAmount : bookingPaymentBreakdown.appAmount
                  )}
                </span>
              </div>
            </div>

            {/* Buscador grande + icono de filtros en la misma fila */}
            <AdminSearchFilterRow
              searchValue={paymentSearch}
              onSearchChange={setPaymentSearch}
              placeholder={pt('pos.payments.searchPh')}
              onOpenFilters={openPaymentFiltersPage}
              activeFiltersCount={activePaymentFiltersCount}
              filterAriaLabel={
                activePaymentFiltersCount > 0
                  ? pt('pos.payments.filterAriaCount', { count: activePaymentFiltersCount })
                  : pt('pos.payments.filterAria')
              }
            />

            {/* Listado Vertical de Pagos en Tarjetas Minimalistas (Design System Global) */}
            <div className="space-y-2">
              {filteredGlobalPayments.length === 0 ? (
                <div className="p-10 text-center text-slate-500 dark:text-slate-400 text-xs bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] space-y-3">
                  <Receipt className="w-10 h-10 mx-auto opacity-40 text-slate-400" />
                  <p>{pt('pos.payments.empty')}</p>
                  {(paymentSearch || activePaymentFiltersCount > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentSearch('');
                        setPaymentMethodFilter('all');
                        setPaymentStatusFilter('all');
                        setPaymentDateFilter('today');
                      }}
                      className={ADMIN_BTN_SECONDARY}
                    >
                      {pt('pos.catalog.clearFilters')}
                    </button>
                  )}
                </div>
              ) : (
                filteredGlobalPayments.map((tx) => {
                  const txChannel = resolveTransactionChannel(tx);
                  const txStatus = tx.status || 'completed';
                  const channelBadgeClass =
                    txChannel === 'online'
                      ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-200 border border-sky-200/80 dark:border-sky-800/50'
                      : txChannel === 'app'
                      ? 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/50'
                      : 'bg-slate-100 dark:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200 border border-slate-200/80 dark:border-[#1A314D]';
                  const statusBadgeClass =
                    txStatus === 'pending'
                      ? 'text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/40'
                      : txStatus === 'refunded'
                      ? 'text-rose-700 dark:text-rose-300 bg-rose-500/15 border-rose-500/40'
                      : 'text-[#0B1A2D] dark:text-[#B7F229] bg-[#B7F229]/22 border-[#B7F229]/55';
                  const statusBadgeLabel =
                    txStatus === 'pending'
                      ? pt('pos.status.pending')
                      : txStatus === 'refunded'
                      ? pt('pos.status.refunded')
                      : pt('pos.status.paid');
                  const channelBadgeLabel =
                    txChannel === 'online'
                      ? pt('pos.channel.online')
                      : txChannel === 'app'
                      ? pt('pos.channel.app')
                      : pt('pos.channel.counter');
                  return (
                  <div
                    key={tx.id}
                    data-pos-tx-id={tx.id}
                    onClick={() => setSelectedPaymentDetail(tx)}
                    className={`p-3.5 bg-white dark:bg-[#0E2239] rounded-[22px] border shadow-2xs transition flex items-center justify-between gap-3 text-xs cursor-pointer group ${
                      highlightedTxId === tx.id
                        ? 'border-[#0B1A2D] dark:border-[#B7F229] ring-2 ring-[#B7F229] bg-[#F0FCCF]/40 dark:bg-[#B7F229]/10'
                        : 'border-slate-200/80 dark:border-[#1A314D] hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                    title={pt('pos.payments.clickRowTitle')}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-400 text-[11px] tabular-nums shrink-0">
                          {localizePosDateLabel(tx.date, adminLanguage, tx.dateIso)} · {tx.time}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold tabular-nums shrink-0">
                          #{tx.id}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${channelBadgeClass}`}>
                          {channelBadgeLabel}
                        </span>
                        {tx.shift && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#132A45] text-slate-600 dark:text-slate-300 shrink-0">
                            {localizePosShift(tx.shift, adminLanguage)}
                          </span>
                        )}
                        <span className="font-bold text-[#0B1A2D] dark:text-white break-words group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] transition-colors">
                          {tx.concept}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {localizePosCustomerFallback(tx.customerName, adminLanguage)}
                        </span>
                        <span>·</span>
                        <span className="text-[#0B1A2D] dark:text-slate-200 font-semibold">{localizePosPaymentLabel(tx.paymentMethod, adminLanguage)}</span>
                        <span>·</span>
                        <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{localizePosCashierFallback(tx.cashierName, adminLanguage, true)}</span>
                        </span>
                        {(tx.venueName || tx.venueId) && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
                            <Building2 className="w-3 h-3 text-[#64748B] dark:text-slate-400 shrink-0" />
                            <span>{formatVenueDisplayName(tx.venueName, tx.venueId)}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-3">
                      <div>
                        <div className="font-black text-sm sm:text-base text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                          {txStatus === 'refunded' ? '-' : '+'}{fmtMoney(tx.amount)}
                        </div>
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold border px-1.5 py-0.5 rounded ${statusBadgeClass}`}>
                          {txStatus === 'completed' && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                          <span>{statusBadgeLabel}</span>
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0B1A2D] dark:group-hover:text-[#B7F229] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                  );
                })
              )}

              {/* Totalizador inferior minimalista */}
              {filteredGlobalPayments.length > 0 && (
                <div className="p-3.5 bg-white dark:bg-[#0E2239] rounded-[22px] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-semibold">
                    {pt('pos.payments.showing', {
                      shown: filteredGlobalPayments.length,
                      total: posVenuePayments.length,
                    })}
                  </span>
                  <span className="font-black text-base sm:text-lg text-[#0B1A2D] dark:text-white tabular-nums">
                    {fmtMoney(globalPaymentsSummary.total)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          2.6 MODAL: PÁGINA DE DETALLES ESPECÍFICOS DEL PAGO SELECCIONADO
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedPaymentDetail)}
        onClose={() => setSelectedPaymentDetail(null)}
        title={
          selectedPaymentDetail
            ? pt('pos.payDetail.title', { id: selectedPaymentDetail.id })
            : pt('pos.payDetail.titleFallback')
        }
        subtitle={
          selectedPaymentDetail
            ? `${localizePosDateLabel(selectedPaymentDetail.date, adminLanguage, selectedPaymentDetail.dateIso)} · ${selectedPaymentDetail.time} · ${
                (selectedPaymentDetail.status || 'completed') === 'pending'
                  ? pt('pos.status.pending')
                  : (selectedPaymentDetail.status || 'completed') === 'refunded'
                  ? pt('pos.status.refunded')
                  : pt('pos.status.paid')
              }`
            : undefined
        }
      >
        {selectedPaymentDetail && (
          <div className="space-y-4">
            {/* Tarjeta de Importe Destacado */}
            <div className="p-4 rounded-[20px] bg-[#0B1A2D] text-white border border-[#1A314D] shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">
                  {pt('pos.payDetail.amountPaid')}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-[#B7F229] tabular-nums mt-0.5">
                  {fmtMoney(selectedPaymentDetail.amount)}
                </div>
              </div>
              <div className="text-right text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {pt('pos.payDetail.method')}
                </span>
                <span className="font-bold text-white inline-flex items-center gap-1.5 mt-0.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#B7F229]" />
                  {localizePosPaymentLabel(selectedPaymentDetail.paymentMethod, adminLanguage)}
                </span>
              </div>
            </div>

            {/* Ficha Resumen de Sede, Atendido por y Cliente */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {pt('pos.payDetail.venue')}
                </span>
                <div className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                  {formatVenueDisplayName(selectedPaymentDetail.venueName, selectedPaymentDetail.venueId)}
                </div>
              </div>

              <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {pt('pos.payDetail.attendedBy')}
                </span>
                <div className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                  {localizePosCashierFallback(selectedPaymentDetail.cashierName || currentUser?.name, adminLanguage)}
                </div>
              </div>

              <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {pt('pos.payDetail.customer')}
                </span>
                <div className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                  {localizePosCustomerFallback(selectedPaymentDetail.customerName, adminLanguage)}
                </div>
              </div>

              <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {pt('pos.payDetail.register')}
                </span>
                <div className="font-bold text-[#0B1A2D] dark:text-white break-words leading-snug">
                  {pt('pos.payDetail.registerVal')}
                </div>
              </div>
            </div>

            {/* Desglose de Conceptos / Artículos */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {pt('pos.payDetail.linesTitle')}
              </h4>
              <div className="rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] p-3.5 divide-y divide-slate-200/60 dark:divide-slate-800 text-xs">
                {selectedPaymentDetail.items && selectedPaymentDetail.items.length > 0 ? (
                  selectedPaymentDetail.items.map((item, idx) => (
                    <div key={idx} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {item.origin && (
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold uppercase tracking-wider shrink-0 ${
                                item.origin === 'Tienda'
                                  ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229]/20 dark:text-[#B7F229]'
                                  : 'bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 border border-slate-200 dark:border-[#1A314D]'
                              }`}
                            >
                              {localizePosOrigin(item.origin, adminLanguage)}
                            </span>
                          )}
                          <span className="font-bold text-[#0B1A2D] dark:text-white truncate">
                            {localizeAdminDemoText(item.name, adminLanguage)}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                          {item.qty} {pt('pos.unit.short')} × {fmtMoney(item.unitPrice)}
                          {item.category ? ` · ${localizePosCategory(item.category, adminLanguage)}` : ''}
                        </div>
                      </div>
                      <div className="font-bold text-[#0B1A2D] dark:text-white tabular-nums shrink-0">
                        {fmtMoney(item.qty * item.unitPrice)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-1 flex items-center justify-between">
                    <span className="font-bold text-[#0B1A2D] dark:text-white">
                      {selectedPaymentDetail.concept}
                    </span>
                    <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">
                      {fmtMoney(selectedPaymentDetail.amount)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Totales e Impuestos */}
            <div className="p-3.5 rounded-[16px] bg-slate-100/70 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] text-xs space-y-1.5">
              <div className="flex justify-between text-slate-500">
                <span>{pt('pos.payDetail.subtotal')}</span>{' '}
                <span className="tabular-nums">{fmtMoney(selectedPaymentDetail.amount / 1.1)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{pt('pos.payDetail.tax')}</span>{' '}
                <span className="tabular-nums">
                  {fmtMoney(selectedPaymentDetail.amount - selectedPaymentDetail.amount / 1.1)}
                </span>
              </div>
              <div className="flex justify-between font-black text-[#0B1A2D] dark:text-white pt-1 border-t border-slate-200/80 dark:border-[#1A314D]">
                <span>{pt('pos.payDetail.total')}</span>{' '}
                <span className="text-sm tabular-nums">{fmtMoney(selectedPaymentDetail.amount)}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPosTransactionDoc(selectedPaymentDetail, 'ticket')}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <Receipt className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{pt('pos.payDetail.viewTicket')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openPosTransactionDoc(selectedPaymentDetail, 'recibo')}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <FileText className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                  <span>{pt('pos.payDetail.viewReceipt')}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPaymentDetail(null)}
                className={ADMIN_BTN_PRIMARY}
              >
                {pt('pos.payDetail.close')}
              </button>
            </div>
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          3. MODAL: CIERRE / ARQUEO DE CAJA DEL TURNO (SEDE ÚNICA)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={arqueoModalOpen}
        onClose={() => setArqueoModalOpen(false)}
        title={pt('pos.arqueo.title')}
        subtitle={formatVenueDisplayName(venues.find((v) => v.id === arqueoVenueFilter)?.name, arqueoVenueFilter)}
        surface="canvas"
        footer={
          <div className="space-y-2.5">
            <div className={`grid ${isReception ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5 w-full`}>
              {!isReception && (
                <button
                  type="button"
                  onClick={handleExportArqueoCSV}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <Download className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{pt('pos.arqueo.export')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePrintThermalArqueo}
                className={ADMIN_BTN_SECONDARY}
              >
                <Receipt className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                <span>{pt('pos.arqueo.viewTicket')}</span>
              </button>
            </div>

            <button
              type="button"
              disabled={isReception && (receptionShiftState === 'closed' || receptionShiftState === 'pending')}
              onClick={() => setIsCloseShiftConfirmOpen(true)}
              className={`w-full ${ADMIN_BTN_PRIMARY} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>
                {isReception && receptionShiftState === 'pending'
                  ? `Turno pendiente (${SHIFT_OPEN_HM})`
                  : isReception && receptionShiftState === 'closed'
                  ? 'Turno cerrado'
                  : pt('pos.arqueo.closeShift')}
              </span>
            </button>
          </div>
        }
      >
        <div className="space-y-4 pb-2">
          {/* Selector de Sede Operativa Única */}
          <div className="relative">
            <div className={`${ADMIN_CARD_CLASS} flex items-center justify-between gap-3 p-3 shadow-2xs`}>
              <button
                type="button"
                disabled={concreteVenues.length <= 1}
                onClick={() => setIsArqueoVenueSelectorOpen(!isArqueoVenueSelectorOpen)}
                className={`flex items-center gap-2.5 group select-none min-w-0 text-left ${
                  concreteVenues.length > 1 ? 'cursor-pointer' : 'cursor-default'
                }`}
                title={concreteVenues.length > 1 ? pt('pos.arqueo.changeVenueTitle') : undefined}
              >
                <div className="w-10 h-10 rounded-[14px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 shrink-0">
                  <Building2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                      {localizeVenueName(
                        venues.find((v) => v.id === arqueoVenueFilter)?.shortName ||
                          venues.find((v) => v.id === arqueoVenueFilter)?.name ||
                          formatVenueDisplayName(undefined, arqueoVenueFilter),
                        adminLanguage
                      )}
                    </span>
                    {concreteVenues.length > 1 && (
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] dark:text-slate-400 group-hover:text-[#0B1A2D] dark:group-hover:text-white transition-transform shrink-0 ${
                          isArqueoVenueSelectorOpen ? 'rotate-180 text-[#0B1A2D] dark:text-white' : ''
                        }`}
                      />
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 block">
                    {pt('pos.arqueo.singleVenue')}
                  </span>
                </div>
              </button>

              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border select-none shrink-0 ${
                  isReception && receptionShiftState === 'pending'
                    ? 'bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-300'
                    : isReception && receptionShiftState === 'closed'
                    ? 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                    : 'bg-[#B7F229]/22 dark:bg-[#B7F229]/15 border-[#B7F229]/55 text-[#0B1A2D] dark:text-[#B7F229]'
                }`}
              >
                {(!isReception || receptionShiftState === 'active') ? (
                  <Check className="w-3 h-3 stroke-[2.5]" />
                ) : (
                  <Clock className="w-3 h-3 stroke-[2.2]" />
                )}
                <span className="text-[11px] font-bold">
                  {isReception ? receptionShiftBadgeLabel : pt('pos.shift.active')}
                </span>
              </div>
            </div>

            {isArqueoVenueSelectorOpen && concreteVenues.length > 1 && (
              <div className={`${ADMIN_CARD_CLASS} mt-2 p-2 shadow-lg space-y-1`}>
                {concreteVenues.map((venue) => {
                  const isSelected = arqueoVenueFilter === venue.id;
                  return (
                    <button
                      key={venue.id}
                      type="button"
                      onClick={() => {
                        setArqueoVenueFilter(venue.id);
                        setIsArqueoVenueSelectorOpen(false);
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2 rounded-[14px] text-xs font-bold transition text-left cursor-pointer ${
                        isSelected
                          ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                          : 'hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#B7F229] dark:text-[#0B1A2D]' : 'text-[#64748B] dark:text-slate-400'}`} />
                        <span className="break-words">{localizeVenueName(venue.name, adminLanguage)}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tarjeta resumen del turno */}
          <div className="p-5 rounded-[20px] bg-[#0B1A2D] dark:bg-[#071220] text-white border border-[#1A314D] shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-300 uppercase tracking-wider text-[10.5px]">
                {`Total del turno · ${arqueoTransactions.length} ${arqueoTransactions.length === 1 ? 'pago' : 'pagos'}`}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] tracking-wider uppercase ${
                  isReception && receptionShiftState === 'pending'
                    ? 'bg-amber-400 text-[#0B1A2D]'
                    : isReception && receptionShiftState === 'closed'
                    ? 'bg-slate-600 text-white'
                    : 'bg-[#B7F229] text-[#0B1A2D]'
                }`}
              >
                {isReception ? receptionShiftBadgeLabel : pt('pos.shift.active')}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#B7F229] tracking-tight tabular-nums">
                {fmtMoney(arqueoSalesTotal)}
              </div>
              <div className="text-right text-[11px] text-slate-300 space-y-0.5">
                <div>{nowDateObj.toLocaleDateString(getAdminLocaleTag(adminLanguage), { weekday: 'short', day: 'numeric', month: 'short' })}</div>
                <div className="text-slate-300 tabular-nums">
                  {isReception
                    ? `Horario ${SHIFT_OPEN_HM}–${SHIFT_CLOSE_HM} · Corte ${nowHm}`
                    : `Apertura ${SHIFT_OPEN_HM} · Corte ${nowHm}`}
                </div>
              </div>
            </div>
            <div className="text-[11.5px] text-slate-200 bg-white/8 border border-white/10 rounded-[14px] px-3.5 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 tabular-nums">
              <span>
                Mostrador ({arqueoMethodStats.counterCount}): <strong className="text-white">{fmtMoney(arqueoMethodStats.counterTotal)}</strong>
              </span>
              <span>
                App / Online ({arqueoMethodStats.digitalCount}): <strong className="text-white">{fmtMoney(arqueoMethodStats.digitalTotal)}</strong>
              </span>
            </div>
            <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between text-[11.5px] text-slate-300 gap-2">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                <span>{formatVenueDisplayName(venues.find((v) => v.id === arqueoVenueFilter)?.name, arqueoVenueFilter)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#B7F229] shrink-0" />
                <span className="break-words">{pt('pos.arqueo.responsible', { name: localizePosCashierFallback(currentUser?.name, adminLanguage) })}</span>
              </div>
            </div>
          </div>

          {/* Efectivo esperado en cajón (Fondo inicial + Efectivo cobrado) */}
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-2.5 text-xs shadow-2xs`}>
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 flex items-center gap-1.5">
                <Banknote className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>Efectivo esperado en caja</span>
              </h4>
              <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                {arqueoMethodStats.cashCount} {arqueoMethodStats.cashCount === 1 ? 'cobro' : 'cobros'}
              </span>
            </div>
            <div className="space-y-1.5 pt-0.5 text-[13px]">
              <div className="flex justify-between items-center text-[#64748B] dark:text-slate-300">
                <span>Fondo inicial</span>
                <span className="font-semibold text-[#0B1A2D] dark:text-slate-100 tabular-nums">{fmtMoney(arqueoOpeningFloat)}</span>
              </div>
              <div className="flex justify-between items-center text-[#64748B] dark:text-slate-300">
                <span>+ Efectivo cobrado</span>
                <span className="font-semibold text-[#0B1A2D] dark:text-slate-100 tabular-nums">{fmtMoney(arqueoCashTotal)}</span>
              </div>
              <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#1A314D] flex justify-between items-center">
                <span className="font-bold text-[#0B1A2D] dark:text-white">= Efectivo esperado</span>
                <span className="text-[17px] font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                  {fmtMoney(arqueoExpectedDrawerCash)}
                </span>
              </div>
            </div>
          </div>

          {/* Desglose por Método de Pago */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-0.5">
              {pt('pos.arqueo.byMethod')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className={`${ADMIN_CARD_CLASS} p-3.5 sm:p-4 space-y-1.5 shadow-2xs`}>
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
                  <CreditCard className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{pt('pos.pm.card')}</span>
                </span>
                <div className="text-xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                  {fmtMoney(arqueoCardTotal)}
                </div>
                <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                  {arqueoMethodStats.cardCount} {arqueoMethodStats.cardCount === 1 ? 'pago' : 'pagos'} ·{' '}
                  {arqueoSalesTotal > 0 ? Math.round((arqueoCardTotal / arqueoSalesTotal) * 100) : 0}%
                </div>
              </div>

              <div className={`${ADMIN_CARD_CLASS} p-3.5 sm:p-4 space-y-1.5 shadow-2xs`}>
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
                  <Banknote className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{pt('pos.pm.cash')}</span>
                </span>
                <div className="text-xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                  {fmtMoney(arqueoCashTotal)}
                </div>
                <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                  {arqueoMethodStats.cashCount} {arqueoMethodStats.cashCount === 1 ? 'pago' : 'pagos'} ·{' '}
                  {arqueoSalesTotal > 0 ? Math.round((arqueoCashTotal / arqueoSalesTotal) * 100) : 0}%
                </div>
              </div>

              <div className={`${ADMIN_CARD_CLASS} p-3.5 sm:p-4 space-y-1.5 shadow-2xs`}>
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#0B1A2D] dark:text-slate-200">
                  <Wallet className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{isReception ? 'App / Monedero / Otros' : pt('pos.pm.member_wallet')}</span>
                </span>
                <div className="text-xl font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">
                  {fmtMoney(arqueoWalletTotal)}
                </div>
                <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                  {arqueoMethodStats.walletCount} {arqueoMethodStats.walletCount === 1 ? 'pago' : 'pagos'} ·{' '}
                  {arqueoSalesTotal > 0 ? Math.round((arqueoWalletTotal / arqueoSalesTotal) * 100) : 0}%
                </div>
              </div>
            </div>
          </div>

          {/* Métricas por Categoría */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-0.5">
              {pt('pos.arqueo.byCategory')}
            </h4>
            <div className={`${ADMIN_CARD_CLASS} p-4 divide-y divide-[#E5E7EB] dark:divide-[#1A314D] text-[13px] shadow-2xs`}>
              <div className="flex justify-between items-center pb-2.5">
                <span className="text-[#64748B] dark:text-slate-300 font-medium">{pt('pos.arqueo.catDrinks')}</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">{fmtMoney(arqueoCategoryBreakdown.bebidasSnacks)}</span>
              </div>
              <div className="flex justify-between items-center py-2.5">
                <span className="text-[#64748B] dark:text-slate-300 font-medium">{pt('pos.arqueo.catCafe')}</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">{fmtMoney(arqueoCategoryBreakdown.cafe)}</span>
              </div>
              <div className="flex justify-between items-center py-2.5">
                <span className="text-[#64748B] dark:text-slate-300 font-medium">{pt('pos.arqueo.catBookings')}</span>
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                  {fmtMoney(arqueoCategoryBreakdown.bookings)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2.5">
                <span className="text-[#64748B] dark:text-slate-300 font-medium">{pt('pos.arqueo.catTopups')}</span>
                <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">{fmtMoney(arqueoCategoryBreakdown.topupsMaterial)}</span>
              </div>
            </div>
          </div>
        </div>
      </AdminTaskSheet>

      <AdminConfirmModal
        isOpen={isCloseShiftConfirmOpen}
        onClose={() => setIsCloseShiftConfirmOpen(false)}
        onConfirm={() => {
          setIsCloseShiftConfirmOpen(false);
          if (isReception) {
            setIsReceptionShiftClosed(true);
            setReceptionShiftClosedAtHm(nowHm);
            setArqueoModalOpen(false);
            triggerDemoToast(
              pt('pos.arqueo.toastClosedTitle'),
              `Cierre registrado con ${arqueoTransactions.length} cobros · ${fmtMoney(arqueoSalesTotal)} · Efectivo esperado ${fmtMoney(arqueoExpectedDrawerCash)}.`,
              'success'
            );
            return;
          }
          setSessionSalesTotal(0);
          setArqueoModalOpen(false);
          triggerDemoToast(
            pt('pos.arqueo.toastClosedTitle'),
            pt('pos.arqueo.toastClosedDesc', { amount: fmtMoney(arqueoSalesTotal) }),
            'success'
          );
        }}
        title="Confirmar cierre de turno"
        description={`Se cerrará el arqueo de ${formatVenueDisplayName(venues.find((v) => v.id === arqueoVenueFilter)?.name, arqueoVenueFilter)}.`}
        confirmLabel={pt('pos.arqueo.closeShift')}
        cancelLabel="Cancelar"
        tone="primary"
        detailContent={
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">Pagos del turno</span>
              <span className="font-bold text-[#0B1A2D] dark:text-white tabular-nums">{arqueoTransactions.length}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">Total recaudado</span>
              <span className="font-extrabold text-[#0B1A2D] dark:text-white tabular-nums">{fmtMoney(arqueoSalesTotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-slate-400">Efectivo esperado</span>
              <span className="font-extrabold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">{fmtMoney(arqueoExpectedDrawerCash)}</span>
            </div>
          </div>
        }
      />

      {/* ======================================================================
          4. SHEET: GESTIÓN DE CATÁLOGO DE PRODUCTOS (CRUD)
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={catalogModalOpen}
        onClose={() => setCatalogModalOpen(false)}
        title={pt('pos.catalog.modalTitle')}
        subtitle={pt('pos.catalog.modalSubtitle')}
        maxWidthClass="sm:max-w-2xl"
        footer={
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => openNewProductModal()}
              className={ADMIN_BTN_PRIMARY}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{pt('pos.catalog.newProduct')}</span>
            </button>
            <button
              type="button"
              onClick={() => setCatalogModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              {pt('pos.detail.close')}
            </button>
          </div>
        }
      >
        <div className="space-y-2">
          {cafeProducts.map((p) => (
            <div
              key={p.id}
              className="p-3 rounded-[20px] bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between gap-3 text-xs hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 transition cursor-pointer"
              onClick={() => setSelectedProductDetail(p)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={p.imageUrl || getFallbackProductImage(p.category)}
                  alt={localizeAdminDemoText(p.name, adminLanguage)}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackProductImage(p.category);
                  }}
                  className="w-10 h-10 rounded-[14px] object-cover bg-slate-200 dark:bg-slate-800 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                    {localizeAdminDemoText(p.name, adminLanguage)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {localizePosCategory(p.category, adminLanguage)} · {pt('pos.catalog.stockInline')}{' '}
                    <strong className="text-slate-700 dark:text-slate-300 tabular-nums">
                      {p.stock} {pt('pos.unit.plural')}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                <span className="font-black text-sm text-[#0B1A2D] dark:text-white mr-1 tabular-nums">
                  {fmtMoney(p.price)}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedProductDetail(p)}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-200 dark:bg-[#132A45] text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition cursor-pointer"
                  title={pt('pos.viewDetailTitle')}
                >
                  <Info className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => openEditProductModal(p)}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-200 dark:bg-[#132A45] text-slate-700 dark:text-slate-200 hover:bg-[#0B1A2D] hover:text-white dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] transition cursor-pointer"
                  title={pt('pos.catalog.editTitle')}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setProductToDelete(p)}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F5F7F8] dark:bg-[#132A45] text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white transition cursor-pointer"
                  title={pt('pos.catalog.deleteTitle')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </AdminTaskSheet>



      {/* ======================================================================
          SHEET / MODAL: FICHA BREVE DE PRODUCTO TPV
          ====================================================================== */}
      <CafeProductDetailSheet
        product={liveProductDetail}
        venueLabel={
          liveProductDetail && (liveProductDetail.venueId || liveProductDetail.venueName)
            ? formatVenueDisplayName(
                liveProductDetail.venueName ||
                  venues.find((v) => v.id === liveProductDetail.venueId)?.shortName ||
                  venues.find((v) => v.id === liveProductDetail.venueId)?.name,
                liveProductDetail.venueId
              )
            : undefined
        }
        onClose={closeProductDetail}
        onEdit={
          isReception
            ? undefined
            : (prod) => {
                setReturnToDetailProductId(prod.id);
                setSelectedProductDetail(null);
                openEditProductModal(prod);
              }
        }
        onDelete={
          isReception
            ? undefined
            : (prod) => {
                setReturnToDetailProductId(prod.id);
                setSelectedProductDetail(null);
                setProductToDelete(prod);
              }
        }
      />

      {/* ======================================================================
          SHEET / MODAL: FICHA BREVE DE PRODUCTO DE TIENDA EN TPV
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={Boolean(selectedShopProductDetail)}
        onClose={() => setSelectedShopProductDetail(null)}
        title={selectedShopProductDetail?.name || pt('pos.shopDetail.fallbackTitle')}
        subtitle={
          selectedShopProductDetail
            ? pt('pos.shopDetail.subtitle', {
                brand: selectedShopProductDetail.brand,
                cat: localizeShopCategoryLabel(selectedShopProductDetail.category, adminLanguage),
              })
            : undefined
        }
        footer={
          selectedShopProductDetail ? (
            <button
              type="button"
              disabled={
                getShopProductVenueStock(
                  selectedShopProductDetail,
                  resolvedLocalPosVenueId,
                  Boolean(isMultiVenue)
                ) <= 0
              }
              onClick={() => {
                addShopItemToPOS(selectedShopProductDetail);
                setSelectedShopProductDetail(null);
              }}
              className={`w-full ${ADMIN_BTN_PRIMARY} min-h-[48px] disabled:opacity-50`}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{pt('pos.shopDetail.addToTicket', { price: fmtMoney(selectedShopProductDetail.price) })}</span>
            </button>
          ) : undefined
        }
      >
        {selectedShopProductDetail && (
          <div className="space-y-4">
            <div className="w-full h-48 rounded-[18px] overflow-hidden bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
              <img
                src={selectedShopProductDetail.imageUrl || getFallbackProductImage(selectedShopProductDetail.category)}
                alt={selectedShopProductDetail.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block">
                  {pt('pos.shopDetail.price')}
                </span>
                <span className="text-lg font-black text-[#0B1A2D] dark:text-[#B7F229] tabular-nums">
                  {fmtMoney(selectedShopProductDetail.price)}
                </span>
              </div>
              <div className="p-3 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block">
                  {pt('pos.shopDetail.stockAt', {
                    venue: formatVenueDisplayName(localPosVenue?.shortName || localPosVenue?.name, resolvedLocalPosVenueId),
                  })}
                </span>
                <span className="text-lg font-black text-[#0B1A2D] dark:text-white tabular-nums">
                  {getShopProductVenueStock(
                    selectedShopProductDetail,
                    resolvedLocalPosVenueId,
                    Boolean(isMultiVenue)
                  )}{' '}
                  {pt('pos.unit.plural')}
                </span>
              </div>
            </div>

            {selectedShopProductDetail.description && (
              <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selectedShopProductDetail.description}
              </p>
            )}

            {selectedShopProductDetail.specs && Object.keys(selectedShopProductDetail.specs).length > 0 && (
              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] px-3.5 text-xs">
                {Object.entries(selectedShopProductDetail.specs).map(([k, v]) => (
                  <div key={k} className="py-2.5 flex items-center justify-between gap-3">
                    <span className="font-medium text-[#64748B] dark:text-slate-400">{k}</span>
                    <span className="font-bold text-[#0B1A2D] dark:text-white text-right">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </AdminTaskSheet>

      {/* ======================================================================
          MODAL: CONFIRMACIÓN PARA ELIMINAR PRODUCTO
          ====================================================================== */}
      <AdminConfirmModal
        isOpen={Boolean(productToDelete)}
        onClose={() => {
          const fallbackProd =
            (returnToDetailProductId
              ? cafeProducts.find((p) => p.id === returnToDetailProductId)
              : null) || productToDelete;
          setProductToDelete(null);
          if (returnToDetailProductId && fallbackProd) {
            setSelectedProductDetail(fallbackProd);
          }
          setReturnToDetailProductId(null);
        }}
        onConfirm={() => {
          if (!productToDelete) return;
          deleteCafeProduct(productToDelete.id);
          triggerDemoToast(
            pt('pos.toast.prodDeletedTitle'),
            pt('pos.toast.prodDeletedDesc', { name: productToDelete.name }),
            'info'
          );
          setProductToDelete(null);
          setReturnToDetailProductId(null);
        }}
        title={pt('pos.deleteConfirm.title')}
        description={pt('pos.deleteConfirm.desc')}
        confirmLabel={pt('pos.deleteConfirm.confirm')}
        tone="danger"
        detailContent={
          productToDelete ? (
            <div className="font-bold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
              "{productToDelete.name}" · {fmtMoney(productToDelete.price)}
            </div>
          ) : undefined
        }
      />

      {/* ======================================================================
          5. MODAL: ASIGNAR RESERVA O RECARGA DE MONEDERO
          ====================================================================== */}
      <AdminTaskSheet
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title={pt('pos.assign.title')}
        surface="canvas"
      >
        <div className="space-y-4">
          <div className={`${ADMIN_TABS_TRACK} w-full`}>
            <button
              type="button"
              onClick={() => setAssignTab('bookings')}
              className={`flex-1 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                assignTab === 'bookings' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              {pt('pos.assign.tabBookings', { count: filteredBookings.length })}
            </button>
            <button
              type="button"
              onClick={() => setAssignTab('wallet')}
              className={`flex-1 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                assignTab === 'wallet' ? ADMIN_TAB_ACTIVE : ADMIN_TAB_INACTIVE
              }`}
            >
              {pt('pos.assign.tabWallet')}
            </button>
          </div>

          {showAssignVenueFilter && (
            <div className="space-y-1.5">
              <AdminHorizontalScroll className="flex items-center gap-2 pb-0.5">
                <button
                  type="button"
                  aria-pressed={assignVenueFilter === 'all'}
                  onClick={() => setAssignVenueFilter('all')}
                  className={`${ADMIN_CHIP_BASE} ${
                    assignVenueFilter === 'all' ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{pt('pos.allVenues')}</span>
                </button>
                {concreteVenues.map((v) => {
                  const isActive = assignVenueFilter === v.id;
                  const label = formatVenueDisplayName(v.shortName || v.name, v.id);
                  return (
                    <button
                      key={`assign-venue-${v.id}`}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setAssignVenueFilter(v.id);
                        if (selectedWalletMember && selectedWalletMember.venueId !== v.id) {
                          setSelectedWalletMember(null);
                        }
                      }}
                      className={`${ADMIN_CHIP_BASE} ${
                        isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                      }`}
                    >
                      <span>{label}</span>
                    </button>
                  );
                })}
              </AdminHorizontalScroll>
            </div>
          )}

          {/* TAB 1: RESERVAS */}
          {assignTab === 'bookings' && (
            <div className="space-y-3 text-xs">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder={pt('pos.assign.searchBookingPh')}
                  className={ADMIN_SEARCH_INPUT_CLASS}
                />
                {bookingSearch && (
                  <button
                    type="button"
                    onClick={() => setBookingSearch('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-0.5">
                {filteredBookings.length === 0 ? (
                  <div className={`${ADMIN_CARD_CLASS} p-8 text-center text-[#64748B] dark:text-slate-400 text-xs shadow-2xs`}>
                    {pt('pos.assign.emptyBookings')}
                  </div>
                ) : (
                  filteredBookings.map((b) => {
                    const startH = b.startTime.split('T')[1]?.slice(0, 5) || '';
                    const resolvedBVenueId = b.venueId || courts.find((c) => c.id === b.courtId)?.venueId;
                    const bookingVenueLabel = formatVenueDisplayName(
                      b.venueShortName || b.venueName,
                      resolvedBVenueId
                    );
                    return (
                      <div
                        key={b.id}
                        className={`${ADMIN_CARD_CLASS} p-3.5 space-y-2.5 shadow-2xs`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-[#0B1A2D] dark:text-white text-[13px]">
                                {localizeCourtName(b.courtName, adminLanguage)} ({startH})
                              </span>
                              {showAssignVenueFilter && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap">
                                  <Building2 className="w-2.5 h-2.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                                  <span>{bookingVenueLabel}</span>
                                </span>
                              )}
                            </div>
                            <div className="text-[11.5px] text-[#64748B] dark:text-slate-400">{pt('pos.assign.holder', { name: b.creatorName })}</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAssignFullBooking(b)}
                            className="min-h-[42px] px-4 py-1.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition whitespace-nowrap"
                          >
                            {pt('pos.assign.payFull', { amount: fmtMoney(b.totalPrice) })}
                          </button>
                        </div>

                        {b.participants && b.participants.length > 0 && (
                          <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block mb-1.5">
                              {pt('pos.assign.splitLabel')}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {b.participants.map((p, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleAssignParticipant(b, p)}
                                  className="min-h-[40px] px-3 py-2 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] text-left text-[11.5px] transition flex items-center justify-between gap-2 cursor-pointer active:scale-95"
                                >
                                  <span className="font-semibold text-[#0B1A2D] dark:text-slate-200 truncate">
                                    {p.name}
                                  </span>
                                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] shrink-0 tabular-nums">
                                    +{fmtMoney(p.amount || b.totalPrice / 4)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: RECARGA DE MONEDERO */}
          {assignTab === 'wallet' && (
            <div className="space-y-4 text-xs">
              <div className="space-y-2.5">
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  {pt('pos.assign.selectMember')}
                </label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={walletSearch}
                    onChange={(e) => setWalletSearch(e.target.value)}
                    placeholder={pt('pos.assign.searchMemberPh')}
                    className={ADMIN_SEARCH_INPUT_CLASS}
                  />
                  {walletSearch && (
                    <button
                      type="button"
                      onClick={() => setWalletSearch('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {filteredMembers.length === 0 ? (
                  <div className={`${ADMIN_CARD_CLASS} p-6 text-center text-[#64748B] dark:text-slate-400 text-xs shadow-2xs`}>
                    No hay socios disponibles con este filtro.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-0.5">
                    {filteredMembers.map((m) => {
                      const isSelected = selectedWalletMember?.id === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedWalletMember(m)}
                          className={`${ADMIN_CARD_CLASS} p-3 text-left transition cursor-pointer shadow-2xs space-y-1 ${
                            isSelected
                              ? 'border-[#0B1A2D] ring-1 ring-[#0B1A2D] dark:border-[#B7F229] dark:ring-[#B7F229] bg-[#B7F229]/12 dark:bg-[#B7F229]/10'
                              : 'hover:border-[#64748B]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-[#0B1A2D] dark:text-white text-[13px] break-words">
                              {m.name}
                            </span>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5 stroke-[2.5]" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                            {pt('pos.assign.memberBalance', { num: m.memberNum, balance: fmtMoney(m.balance) })}
                          </div>
                          {showAssignVenueFilter && m.venueName && (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold">
                              <Building2 className="w-2.5 h-2.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                              <span>{m.venueName}</span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedWalletMember && (
                <div className={`${ADMIN_CARD_CLASS} p-4 space-y-3 shadow-2xs`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-[13.5px] text-[#0B1A2D] dark:text-white">
                      {pt('pos.assign.amountFor', { name: selectedWalletMember.name })}
                    </div>
                    {showAssignVenueFilter && selectedWalletMember.venueName && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold">
                        <Building2 className="w-2.5 h-2.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                        <span>{selectedWalletMember.venueName}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {[10, 20, 50].map((amt) => {
                      const isActive = walletAmount === amt && !customWalletInput;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => { setWalletAmount(amt); setCustomWalletInput(''); }}
                          className={`${ADMIN_CHIP_BASE} ${
                            isActive ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                          }`}
                        >
                          +{amt} €
                        </button>
                      );
                    })}

                    {!isReception && (
                      <input
                        type="number"
                        placeholder={pt('pos.assign.customAmountPh')}
                        value={customWalletInput}
                        onChange={(e) => setCustomWalletInput(e.target.value)}
                        className={`${ADMIN_INPUT_CLASS} min-h-[38px] w-36 text-xs tabular-nums`}
                      />
                    )}
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddWalletTopup}
                      className={`w-full sm:w-auto ${ADMIN_BTN_PRIMARY}`}
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>{pt('pos.assign.addTopupBtn')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </AdminTaskSheet>

      {/* ======================================================================
          SHEET: GESTIÓN DE CATEGORÍAS DEL TPV (PLANTILLA GLOBAL 34A/34B)
          ====================================================================== */}
      <AdminFormSheet
        isOpen={isCategoryModalOpen}
        onClose={closeCategoryModal}
        title={pt('pos.catModal.title')}
        eyebrow={pt('pos.catModal.subtitle')}
        maxWidthClass="sm:max-w-lg"
        hideCancel
        submitLabel={pt('pos.detail.close')}
        onSubmitClick={closeCategoryModal}
      >
        <div className="space-y-4 pb-4">
          <AdminFormSection title={pt('pos.catModal.createLabel')}>
            <form onSubmit={handleAddCategory} className="flex items-center gap-2 min-w-0">
              <div className="relative flex-1 min-w-0">
                <Tag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder={pt('pos.catModal.placeholder')}
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
              <button
                type="submit"
                disabled={!newCategoryName.trim()}
                className="min-h-[46px] px-4 py-2 rounded-full bg-[#B7F229] hover:brightness-95 disabled:opacity-50 text-[#0B1A2D] font-bold text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-xs shrink-0 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{pt('pos.catModal.addBtn')}</span>
              </button>
            </form>
          </AdminFormSection>

          <div className="space-y-3">
            <div className="px-1 text-[11.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              {pt('pos.catModal.activeCount', { count: customCategories.length })}
            </div>

            {customCategories.length === 0 ? (
              <AdminFormSection>
                <div className="text-center py-6 text-[13px] text-[#64748B] dark:text-slate-400">
                  {pt('pos.catModal.empty')}
                </div>
              </AdminFormSection>
            ) : (
              customCategories.map((cat) => {
                const isEditing = editingCategoryOld === cat;
                const catProducts = getUniqueVisibleCategoryProducts(cat);
                const displayCat = localizePosCategory(cat, adminLanguage);

                return (
                  <AdminFormSection key={cat}>
                    {isEditing ? (
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="text"
                          value={editingCategoryNew}
                          onChange={(e) => setEditingCategoryNew(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEditCategory(cat);
                            if (e.key === 'Escape') setEditingCategoryOld(null);
                          }}
                          autoFocus
                          className={`${ADMIN_INPUT_CLASS} flex-1 min-w-0 font-semibold`}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEditCategory(cat)}
                          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#B7F229] text-[#0B1A2D] hover:brightness-95 transition cursor-pointer shrink-0"
                          title={pt('pos.catModal.saveName')}
                          aria-label={pt('pos.catModal.saveName')}
                        >
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategoryOld(null)}
                          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white transition cursor-pointer shrink-0"
                          title={pt('pos.catModal.cancel')}
                          aria-label={pt('pos.catModal.cancel')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2.5 min-w-0">
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#B7F229] shrink-0" />
                            <h4 className="text-[15px] font-extrabold leading-snug text-[#0B1A2D] dark:text-white break-words min-w-0 flex-1">
                              {displayCat}
                            </h4>
                          </div>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 font-bold tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                            {formatPosItemsCount(catProducts.length, adminLanguage)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              closeCategoryModal();
                              openNewProductModal(cat);
                            }}
                            className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#B7F229]/22 dark:bg-[#B7F229]/20 hover:bg-[#B7F229]/35 text-[#0B1A2D] dark:text-[#B7F229] border border-[#B7F229]/55 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                            title={pt('pos.catModal.addProdTitle')}
                          >
                            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>{pt('pos.catModal.addProdBtn')}</span>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryOld(cat);
                                setEditingCategoryNew(cat);
                              }}
                              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white transition cursor-pointer"
                              title={pt('pos.catModal.editTitle')}
                              aria-label={pt('pos.catModal.editTitle')}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-300 dark:hover:text-white transition cursor-pointer"
                              title={pt('pos.catModal.deleteTitle')}
                              aria-label={pt('pos.catModal.deleteTitle')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {catProducts.length > 0 && (
                          <div className="pt-3 border-t border-[#E5E7EB]/80 dark:border-[#1A314D] flex flex-wrap gap-1.5">
                            {catProducts.map((p) => (
                              <span
                                key={p.id}
                                title={`${p.name} (${fmtMoney(p.price)})`}
                                className="inline-flex items-center gap-1.5 max-w-full min-w-0 px-2.5 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB]/80 dark:border-[#1A314D] text-[11.5px] text-[#0B1A2D] dark:text-slate-200"
                              >
                                <span className="font-semibold truncate min-w-0">{p.name}</span>
                                <span className="text-[#64748B] dark:text-slate-400 tabular-nums shrink-0">{fmtMoney(p.price)}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </AdminFormSection>
                );
              })
            )}
          </div>
        </div>
      </AdminFormSheet>

      {/* TICKET TÉRMICO OCULTO EN PANTALLA, VISIBLE EN IMPRESIÓN (80MM / 58MM) */}
      <div className="hidden thermal-ticket-print">
        <div style={{ textAlign: 'center', marginBottom: '8px' }}>
          <h2 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0' }}>{currentTenant.name.toUpperCase()}</h2>
          <p style={{ margin: '2px 0' }}>{pt('pos.thermal.headerSub')}</p>
          <p style={{ margin: '2px 0' }}>{currentTenant.address || 'Polígono San Mateo, Narón'}</p>
          <p style={{ margin: '2px 0' }}>
            {selectedPaymentDetail
              ? pt('pos.thermal.receiptHeader', { id: selectedPaymentDetail.id })
              : pt('pos.thermal.closeHeader')}
          </p>
          <hr style={{ borderTop: '1px dashed #0B1A2D', margin: '6px 0' }} />
        </div>

        <div style={{ fontSize: '11px', marginBottom: '6px' }}>
          <div>{pt('pos.thermal.date')} {formatAdminDate(adminLanguage, new Date())} {formatTime24h(new Date(), true)}</div>
          <div>{pt('pos.thermal.servedBy')} {localizePosCashierFallback(currentUser?.name, adminLanguage)}</div>
          <div>{pt('pos.thermal.status')} {selectedPaymentDetail ? pt('pos.thermal.statusPaid') : pt('pos.thermal.statusClosed')}</div>
          <hr style={{ borderTop: '1px dashed #0B1A2D', margin: '6px 0' }} />
        </div>

        {selectedPaymentDetail ? (
          <div style={{ fontSize: '11px' }}>
            <div style={{ margin: '4px 0', fontWeight: 'bold' }}>{pt('pos.thermal.itemsTitle')}</div>
            {selectedPaymentDetail.items?.map((it, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', margin: '2px 0' }}>
                <span>{it.qty}x {it.name}</span>
                <span>{fmtMoney(it.qty * it.unitPrice)}</span>
              </div>
            ))}
            <hr style={{ borderTop: '1px dashed #0B1A2D', margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '13px', margin: '5px 0' }}>
              <span>{pt('pos.thermal.totalPaid')}</span>{' '}
              <span>{fmtMoney(selectedPaymentDetail.amount)}</span>
            </div>
            <div>{pt('pos.thermal.method')} {localizePosPaymentLabel(selectedPaymentDetail.paymentMethod, adminLanguage)}</div>
          </div>
        ) : (
          <div style={{ fontSize: '11px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '3px 0' }}>
              <span>{pt('pos.thermal.cardSales')}</span>{' '}
              <span>{fmtMoney(arqueoCardTotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '3px 0' }}>
              <span>{pt('pos.thermal.cashSales')}</span>{' '}
              <span>{fmtMoney(arqueoCashTotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '3px 0' }}>
              <span>{pt('pos.thermal.walletSales')}</span>{' '}
              <span>{fmtMoney(arqueoWalletTotal)}</span>
            </div>
            <hr style={{ borderTop: '1px dashed #0B1A2D', margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '13px', margin: '5px 0' }}>
              <span>{pt('pos.thermal.shiftTotal')}</span>{' '}
              <span>{fmtMoney(arqueoSalesTotal)}</span>
            </div>
            <hr style={{ borderTop: '1px dashed #0B1A2D', margin: '6px 0' }} />
          </div>
        )}

        <div style={{ textAlign: 'center', fontSize: '10px', marginTop: '10px' }}>
          <p>{pt('pos.thermal.footer1')}</p>
          <p>{pt('pos.thermal.footer2')}</p>
        </div>
      </div>

      <AdminTaskSheet
        isOpen={isQuickActionSheetOpen}
        onClose={() => setIsQuickActionSheetOpen(false)}
        title={pt('pos.quickActionsTitle')}
        subtitle={pt('pos.quickActionsSubtitle')}
      >
        <div className="space-y-2.5">
          {!isReception && (
            <button
              type="button"
              onClick={() => {
                setIsQuickActionSheetOpen(false);
                openNewProductModal();
              }}
              className="w-full min-h-[54px] p-4 rounded-2xl bg-[#B7F229]/20 hover:bg-[#B7F229]/30 border border-[#B7F229]/60 flex items-center justify-between gap-3 text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#B7F229] text-[#0B1A2D] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">{pt('pos.quick.newProduct')}</div>
                  <div className="text-xs text-[#64748B] dark:text-slate-300">{pt('pos.quick.newProductDesc')}</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsQuickActionSheetOpen(false);
              setAssignModalOpen(true);
            }}
            className="w-full min-h-[54px] p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[#132A45] text-[#B7F229] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">{pt('pos.quick.assignBooking')}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-300">{pt('pos.quick.assignBookingDesc')}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsQuickActionSheetOpen(false);
              setArqueoModalOpen(true);
            }}
            className="w-full min-h-[54px] p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white flex items-center justify-center shrink-0">
                <Calculator className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">{pt('pos.quick.cashClose')}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-300">{pt('pos.quick.cashCloseDesc')}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsQuickActionSheetOpen(false);
              openTransactionsView();
            }}
            className="w-full min-h-[54px] p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#071220] hover:bg-slate-100 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3 text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-white flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0B1A2D] dark:text-white">{pt('pos.quick.paymentHistory')}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-300">{pt('pos.quick.paymentHistoryDesc')}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>
        </div>
      </AdminTaskSheet>

      <AdminDocumentViewer
        isOpen={Boolean(posViewerDoc)}
        onClose={() => setPosViewerDoc(null)}
        documentData={posViewerDoc}
      />

      <NewCafeProductSheet
        isOpen={isProductSheetOpen}
        onClose={handleCloseProductSheet}
        localVenueId={resolvedLocalPosVenueId}
        initialCategory={newProductPreselectedCategory}
        availableCategories={customCategories}
        onCategoryCreated={(name) =>
          setCustomCategories((prev) =>
            prev.some((c) => c.toLowerCase() === name.toLowerCase()) ? prev : [...prev, name]
          )
        }
      />

      <AdminConfirmModal
        isOpen={isChargeConfirmOpen}
        title={pt('pos.chargeConfirm.title')}
        description={pt('pos.chargeConfirm.desc', {
          venue: formatVenueDisplayName(localPosVenue?.shortName || localPosVenue?.name, resolvedLocalPosVenueId),
          total: fmtMoney(cartTotal),
          method: activePaymentMethodObj?.label || pt('pos.pm.tpv'),
          items: formatPosItemsCount(posCart.reduce((acc, i) => acc + i.qty, 0), adminLanguage),
        })}
        confirmLabel={pt('pos.chargeConfirm.confirm', { total: fmtMoney(cartTotal) })}
        onClose={() => setIsChargeConfirmOpen(false)}
        onConfirm={handleChargeSale}
      />
    </div>
  );
};

export default AdminCafePOS;
