import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types/database';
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
  AdminFormSheet,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  useAdminShell,
} from './AdminUI';
import { formatEuro, formatNumberEs } from '../../lib/format';
import { buildClubAdminPath, cleanVenueShortName } from '../../lib/bookingStatus';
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

const INITIAL_ORDERS: ShopOrder[] = [
  {
    id: 'PED-2026-804',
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
    createdAt: 'Hoy, 12:45',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    notes: 'Recogido en mostrador de tienda.',
  },
  {
    id: 'PED-2026-803',
    customerName: 'Laura Gómez',
    customerType: 'member',
    memberNum: 'SM-410',
    items: [
      { productId: 'prod-3', productName: 'Asics Gel-Resolution Padel Clay', category: 'zapatillas', quantity: 1, unitPrice: 139.95, subtotal: 139.95 },
    ],
    totalAmount: 139.95,
    paymentMethod: 'wallet',
    status: 'preparado',
    createdAt: 'Hoy, 11:20',
    venueId: 'venue-coruna',
    venueName: 'Sede A Coruña',
    notes: 'Preparado en recepción para entrega antes de su partido.',
  },
  {
    id: 'PED-2026-799',
    customerName: 'Lucas Piñeiro',
    customerType: 'member',
    memberNum: 'SM-415',
    items: [
      { productId: 'prod-4', productName: 'Tripack Pelotas Head Padel Pro S (3 botes)', category: 'accesorios', quantity: 2, unitPrice: 18.5, subtotal: 37.0 },
    ],
    totalAmount: 37.0,
    paymentMethod: 'card',
    status: 'entregado',
    createdAt: 'Hoy, 10:15',
    venueId: 'venue-vigo',
    venueName: 'Sede Vigo',
    notes: 'Recogido en recepción de Arena Rías Baixas.',
  },
  {
    id: 'PED-2026-802',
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
    id: 'PED-2026-801',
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
    id: 'PED-2026-800',
    customerName: 'Marcos Varela',
    customerType: 'member',
    memberNum: 'SM-411',
    items: [
      { productId: 'prod-2', productName: 'Nox AT10 Genius 18K Agustín Tapia', category: 'palas', quantity: 1, unitPrice: 279.0, subtotal: 279.0 },
    ],
    totalAmount: 279.0,
    paymentMethod: 'card',
    status: 'pendiente',
    createdAt: '10/12/2026',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    notes: 'Pendiente de llegada de almacén centralizado.',
  },
];

const MONTHS_META: { label: string; fullLabel: string }[] = [
  { label: 'Ene', fullLabel: 'enero' },
  { label: 'Feb', fullLabel: 'febrero' },
  { label: 'Mar', fullLabel: 'marzo' },
  { label: 'Abr', fullLabel: 'abril' },
  { label: 'May', fullLabel: 'mayo' },
  { label: 'Jun', fullLabel: 'junio' },
  { label: 'Jul', fullLabel: 'julio' },
  { label: 'Ago', fullLabel: 'agosto' },
  { label: 'Sep', fullLabel: 'septiembre' },
  { label: 'Oct', fullLabel: 'octubre' },
  { label: 'Nov', fullLabel: 'noviembre' },
  { label: 'Dic', fullLabel: 'diciembre' },
];

const MONTHLY_SERIES_BY_VENUE: Record<string, { sales: number; orders: number }[]> = {
  'venue-san-mateo': [
    { sales: 1620, orders: 18 },
    { sales: 1450, orders: 16 },
    { sales: 2140, orders: 24 },
    { sales: 2320, orders: 27 },
    { sales: 2820, orders: 32 },
    { sales: 3390, orders: 37 },
    { sales: 3500, orders: 40 },
    { sales: 2970, orders: 33 },
    { sales: 4260, orders: 49 },
    { sales: 4740, orders: 54 },
    { sales: 4980, orders: 57 },
    { sales: 5620, orders: 64 },
  ],
  'venue-coruna': [
    { sales: 1050, orders: 12 },
    { sales: 950, orders: 10 },
    { sales: 1400, orders: 15 },
    { sales: 1525, orders: 18 },
    { sales: 1850, orders: 21 },
    { sales: 2225, orders: 25 },
    { sales: 2300, orders: 26 },
    { sales: 1950, orders: 22 },
    { sales: 2800, orders: 32 },
    { sales: 3110, orders: 36 },
    { sales: 3275, orders: 37 },
    { sales: 3700, orders: 42 },
  ],
  'venue-santiago': [
    { sales: 840, orders: 10 },
    { sales: 760, orders: 8 },
    { sales: 1120, orders: 13 },
    { sales: 1220, orders: 14 },
    { sales: 1480, orders: 17 },
    { sales: 1780, orders: 19 },
    { sales: 1840, orders: 20 },
    { sales: 1560, orders: 17 },
    { sales: 2240, orders: 26 },
    { sales: 2490, orders: 28 },
    { sales: 2620, orders: 30 },
    { sales: 2960, orders: 34 },
  ],
  'venue-vigo': [
    { sales: 690, orders: 8 },
    { sales: 640, orders: 7 },
    { sales: 940, orders: 10 },
    { sales: 1035, orders: 11 },
    { sales: 1250, orders: 14 },
    { sales: 1505, orders: 17 },
    { sales: 1560, orders: 18 },
    { sales: 1320, orders: 14 },
    { sales: 1900, orders: 21 },
    { sales: 2110, orders: 24 },
    { sales: 2225, orders: 26 },
    { sales: 2520, orders: 28 },
  ],
};

const WEEKDAYS_META: { label: string; fullLabel: string }[] = [
  { label: 'Lun', fullLabel: 'Lunes' },
  { label: 'Mar', fullLabel: 'Martes' },
  { label: 'Mié', fullLabel: 'Miércoles' },
  { label: 'Jue', fullLabel: 'Jueves' },
  { label: 'Vie', fullLabel: 'Viernes' },
  { label: 'Sáb', fullLabel: 'Sábado' },
  { label: 'Dom', fullLabel: 'Domingo' },
];

const DAILY_SERIES_BY_VENUE: Record<string, { sales: number; orders: number }[]> = {
  'venue-san-mateo': [
    { sales: 145, orders: 2 },
    { sales: 195, orders: 2 },
    { sales: 170, orders: 2 },
    { sales: 326.95, orders: 1 },
    { sales: 360, orders: 4 },
    { sales: 550, orders: 7 },
    { sales: 425, orders: 5 },
  ],
  'venue-coruna': [
    { sales: 95, orders: 1 },
    { sales: 130, orders: 2 },
    { sales: 110, orders: 1 },
    { sales: 139.95, orders: 1 },
    { sales: 235, orders: 3 },
    { sales: 365, orders: 5 },
    { sales: 280, orders: 4 },
  ],
  'venue-santiago': [
    { sales: 75, orders: 1 },
    { sales: 105, orders: 1 },
    { sales: 90, orders: 1 },
    { sales: 0, orders: 0 },
    { sales: 190, orders: 2 },
    { sales: 290, orders: 3 },
    { sales: 225, orders: 3 },
  ],
  'venue-vigo': [
    { sales: 65, orders: 0 },
    { sales: 90, orders: 1 },
    { sales: 80, orders: 1 },
    { sales: 37, orders: 1 },
    { sales: 155, orders: 2 },
    { sales: 245, orders: 3 },
    { sales: 190, orders: 2 },
  ],
};

const TOP_SELLER_MONTH_UNITS_BY_VENUE: Record<string, Record<string, number>> = {
  'venue-san-mateo': {
    'prod-1': 6,
    'prod-2': 5,
    'prod-3': 7,
    'prod-4': 32,
  },
  'venue-coruna': {
    'prod-1': 4,
    'prod-2': 3,
    'prod-3': 5,
    'prod-4': 22,
  },
  'venue-santiago': {
    'prod-1': 3,
    'prod-2': 3,
    'prod-3': 4,
    'prod-4': 18,
  },
  'venue-vigo': {
    'prod-1': 3,
    'prod-2': 2,
    'prod-3': 4,
    'prod-4': 16,
  },
};

const LOCAL_PRODUCT_IMAGE_MAP: Record<string, string> = {
  'prod-1': padelRacketVertexImg,
  'prod-2': padelRacketNoxImg,
  'prod-3': padelShoesAsicsImg,
  'prod-4': padelBallsHeadImg,
};

const CLUB_MEDIA_PRESETS: { id: string; label: string; url: string }[] = [
  { id: 'preset-vertex', label: 'Pala Vertex', url: padelRacketVertexImg },
  { id: 'preset-nox', label: 'Pala Nox', url: padelRacketNoxImg },
  { id: 'preset-shoes', label: 'Calzado Padel', url: padelShoesAsicsImg },
  { id: 'preset-balls', label: 'Pelotas Pro', url: padelBallsHeadImg },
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
  } = useApp();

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
    description:
      'Pala oficial de competición con fibra de carbono 12K y tubular 100% de grafeno.',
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
      triggerDemoToast('Nombre requerido', 'Indica el nombre del producto.', 'warning');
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
      triggerDemoToast('Producto actualizado', `"${form.name.trim()}" guardado con ${resolvedGallery.length} imagen(es).`, 'success');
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
        'Producto creado',
        `"${form.name.trim()}" añadido al catálogo con ${resolvedGallery.length} imagen(es).`,
        'success'
      );
    }

    handleClose();
  };

  return (
    <AdminFormSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={editingProduct ? 'Editar producto' : 'Nuevo producto'}
      eyebrow="Tienda y pedidos"
      summaryLeft={`${form.brand || 'Producto'} · ${Number(form.stock) || 0} uds`}
      summaryRight={formatEuro(Number(form.price) || 0)}
      submitLabel={editingProduct ? 'Guardar cambios' : 'Guardar Producto'}
      formId="new-shop-product-sheet-form"
    >
      <form
        id="new-shop-product-sheet-form"
        onSubmit={handleSubmit}
        className={ADMIN_FORM_SECTION_CLASS}
      >
        <h3 className={ADMIN_FORM_SECTION_TITLE_CLASS}>Ficha del producto</h3>
        <div>
          <label className={ADMIN_FORM_LABEL_CLASS}>
            Nombre del Producto *
          </label>
          <input
            type="text"
            required
            placeholder="Ej: Siux Diablo Revolution 3 Pro"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className={`${ADMIN_INPUT_CLASS} font-semibold`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>Marca</label>
            <input
              type="text"
              required
              value={form.brand}
              onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>Categoría</label>
            <select
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as Product['category'] }))}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="palas">Palas</option>
              <option value="zapatillas">Calzado</option>
              <option value="ropa">Textil</option>
              <option value="accesorios">Pelotas & Accesorios</option>
              <option value="paleteros">Paleteros</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>PVP (€)</label>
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
            <label className={ADMIN_FORM_LABEL_CLASS}>Coste (€)</label>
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
            <label className={ADMIN_FORM_LABEL_CLASS}>Stock</label>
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
            <label className={ADMIN_FORM_LABEL_CLASS}>Sede Inicial</label>
            <select
              value={form.targetVenue}
              onChange={(e) => setForm((prev) => ({ ...prev, targetVenue: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            >
              {realVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.shortName || v.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className={ADMIN_FORM_LABEL_CLASS}>Descripción</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className={`${ADMIN_INPUT_CLASS} min-h-[84px]`}
          />
        </div>

        {/* Galería multimedia reordenable */}
        <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
              <div>
                <span className="font-bold text-[#0B1A2D] dark:text-white block">
                  Galería multimedia ({galleryImages.length})
                </span>
                <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                  La posición #1 es la portada visible en catálogo y TPV. Puedes reordenar las fotos.
                </span>
              </div>
            </div>
            <label className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:bg-[#E5E7EB]/70 dark:hover:bg-[#132A45] border border-[#E5E7EB] dark:border-[#1A314D] font-bold text-[11px] text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
              <span>Subir foto</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadMediaFiles}
                className="sr-only"
              />
            </label>
          </div>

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
                    alt={`Multimedia ${idx + 1}`}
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
                    {idx === 0 ? 'Portada #1' : `#${idx + 1}`}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveGalleryItem(idx, -1)}
                      disabled={idx === 0}
                      className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 disabled:opacity-35 cursor-pointer"
                      title="Mover antes"
                      aria-label="Mover antes"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveGalleryItem(idx, 1)}
                      disabled={idx === galleryImages.length - 1}
                      className="w-7 h-7 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center text-[#0B1A2D] dark:text-slate-200 disabled:opacity-35 cursor-pointer"
                      title="Mover después"
                      aria-label="Mover después"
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
                        title="Fijar como portada"
                        aria-label="Fijar como portada"
                      >
                        <Star className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(idx)}
                      disabled={galleryImages.length <= 1}
                      className="w-7 h-7 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center disabled:opacity-30 cursor-pointer transition"
                      title="Eliminar imagen"
                      aria-label="Eliminar imagen"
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
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                placeholder="https://... (pegar URL de imagen adicional)"
                className="flex-1 min-h-[40px] px-3.5 py-2 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
              />
              <button
                type="button"
                disabled={!newMediaUrl.trim()}
                onClick={handleAddMediaUrl}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] font-bold text-xs cursor-pointer whitespace-nowrap disabled:opacity-40"
              >
                Añadir URL
              </button>
            </div>
          </div>
        </div>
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
  } = useApp();
  const { isSidebarCollapsed } = useAdminShell();
  const isReception = currentUser?.role === 'RECEPTION' || currentUser?.role === 'STAFF';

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

  // Vista activa: 'tienda' | 'pedidos'
  const [activeView, setActiveView] = useState<'tienda' | 'pedidos'>(() => {
    if (typeof window !== 'undefined') {
      const returnView = window.sessionStorage.getItem('setmio_shop_return_subview');
      if (returnView === 'pedidos' || returnView === 'tienda') {
        window.sessionStorage.removeItem('setmio_shop_return_subview');
        return returnView;
      }
      const p = window.location.pathname;
      if (p.includes('/pedidos')) return 'pedidos';
    }
    return 'tienda';
  });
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

  // Pedidos (persistidos en v4 tras limpiar referencias fuera de catálogo)
  const [orders, setOrders] = useState<ShopOrder[]>(() => {
    try {
      const saved = localStorage.getItem('setmio_demo_shop_orders_v4');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('setmio_demo_shop_orders_v4', JSON.stringify(orders));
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

  // Gráfico interactivo de Evolución de Ingresos
  const [timeRange, setTimeRange] = useState<'month' | 'day'>('month');
  const [selectedBarIndex, setSelectedBarIndex] = useState<number>(11);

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

  const navigateTo = (view: 'tienda' | 'pedidos', subRoute: string) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subRoute, currentTenant.slug));
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleCloseNewProductSheet = () => {
    setIsNewProductSheetOpen(false);
    setEditingShopProductId(null);
    if (typeof window !== 'undefined' && window.location.pathname.includes('/productos/nuevo')) {
      setAdminTab('shop');
      window.history.replaceState(
        {},
        '',
        buildClubAdminPath(activeView === 'pedidos' ? '/gestion/tienda/pedidos' : '/gestion/tienda', currentTenant.slug)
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
        buildClubAdminPath(activeView === 'pedidos' ? '/gestion/tienda/pedidos' : '/gestion/tienda', currentTenant.slug)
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

  const liveExtraPosOrders = useMemo(
    () => venueScopedOrders.filter((o) => (o.createdAt || '').toLowerCase().includes('ahora')),
    [venueScopedOrders]
  );

  const liveExtraPosRevenue = useMemo(
    () => roundCurrency(liveExtraPosOrders.reduce((acc, o) => acc + o.totalAmount, 0)),
    [liveExtraPosOrders]
  );

  // Datos de gráfico (derivados de las 4 sedes reales; al filtrar por sede se recalculan todas las barras y KPIs)
  const activeSeriesVenues = useMemo(() => {
    if (!isReception && isAllVenues) {
      return realVenues.map((v) => v.id);
    }
    return [effectiveVenueId];
  }, [isReception, isAllVenues, realVenues, effectiveVenueId]);

  const monthlySales = useMemo(() => {
    return MONTHS_META.map((meta, monthIdx) => {
      const base = activeSeriesVenues.reduce(
        (acc, vId) => {
          const point = MONTHLY_SERIES_BY_VENUE[vId]?.[monthIdx];
          if (point) {
            acc.sales += point.sales;
            acc.orders += point.orders;
          }
          return acc;
        },
        { sales: 0, orders: 0 }
      );
      const isCurrentMonth = monthIdx === MONTHS_META.length - 1;
      return {
        label: meta.label,
        fullLabel: meta.fullLabel,
        sales: roundCurrency(base.sales + (isCurrentMonth ? liveExtraPosRevenue : 0)),
        orders: base.orders + (isCurrentMonth ? liveExtraPosOrders.length : 0),
      };
    });
  }, [activeSeriesVenues, liveExtraPosRevenue, liveExtraPosOrders.length]);

  const dailySales = useMemo(() => {
    const todayWeekdayIdx = (new Date().getDay() + 6) % 7;
    return WEEKDAYS_META.map((meta, dayIdx) => {
      if (dayIdx === todayWeekdayIdx) {
        return {
          label: meta.label,
          fullLabel: meta.fullLabel,
          sales: liveTodayRevenue,
          orders: liveTodayScopedOrders.length,
        };
      }
      const base = activeSeriesVenues.reduce(
        (acc, vId) => {
          const point = DAILY_SERIES_BY_VENUE[vId]?.[dayIdx];
          if (point) {
            acc.sales += point.sales;
            acc.orders += point.orders;
          }
          return acc;
        },
        { sales: 0, orders: 0 }
      );
      return {
        label: meta.label,
        fullLabel: meta.fullLabel,
        sales: roundCurrency(base.sales),
        orders: base.orders,
      };
    });
  }, [activeSeriesVenues, liveTodayRevenue, liveTodayScopedOrders.length]);

  const currentMonthSeriesPoint = monthlySales[monthlySales.length - 1] || {
    label: 'Dic',
    fullLabel: 'diciembre',
    sales: 0,
    orders: 0,
  };
  const previousMonthSeriesPoint = monthlySales[monthlySales.length - 2] || {
    label: 'Nov',
    fullLabel: 'noviembre',
    sales: 0,
    orders: 0,
  };
  const monthlyVariationPct =
    previousMonthSeriesPoint.sales > 0
      ? ((currentMonthSeriesPoint.sales - previousMonthSeriesPoint.sales) /
          previousMonthSeriesPoint.sales) *
        100
      : 0;
  const monthlyAvgTicket =
    currentMonthSeriesPoint.orders > 0
      ? roundCurrency(currentMonthSeriesPoint.sales / currentMonthSeriesPoint.orders)
      : 0;

  const chartData = timeRange === 'month' ? monthlySales : dailySales;
  const maxSale = Math.max(...chartData.map((d) => d.sales), 1);
  const safeSelectedIndex = Math.min(selectedBarIndex, chartData.length - 1);
  const activeChartPoint = chartData[safeSelectedIndex];

  const handleTimeRangeChange = (nextRange: 'month' | 'day') => {
    setTimeRange(nextRange);
    setSelectedBarIndex(nextRange === 'month' ? monthlySales.length - 1 : dailySales.length - 1);
  };

  // Top Ventas del Mes: estrictamente productos del catálogo a precio real de catálogo, sin superar jamás la facturación del mes
  const topSellers = useMemo(() => {
    const rawItems = productList
      .map((p) => {
        const baseUnits = activeSeriesVenues.reduce(
          (sum, vId) => sum + (TOP_SELLER_MONTH_UNITS_BY_VENUE[vId]?.[p.id] ?? 0),
          0
        );
        const extraUnits = liveExtraPosOrders.reduce(
          (sum, o) =>
            sum +
            o.items
              .filter((it) => it.productId === p.id)
              .reduce((itemAcc, it) => itemAcc + it.quantity, 0),
          0
        );
        const unitsSold = baseUnits + extraUnits;
        const unitPrice = roundCurrency(p.price);
        return {
          id: `top-${p.id}`,
          productId: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          unitPrice,
          unitsSold,
          revenue: roundCurrency(unitsSold * unitPrice),
          stock: p.stock,
          avatar: p.imageUrl || LOCAL_PRODUCT_IMAGE_MAP[p.id] || getFallbackProductImage(p.category),
        };
      })
      .filter((item) => item.unitsSold > 0)
      .sort((a, b) => b.revenue - a.revenue);

    // Garantizar matemáticamente que la suma del Top nunca supera la facturación del mes de la gráfica
    const monthlyCeiling = currentMonthSeriesPoint.sales;
    let runningTotal = rawItems.reduce((sum, item) => sum + item.revenue, 0);
    if (runningTotal > monthlyCeiling) {
      const adjusted = rawItems.map((item) => ({ ...item }));
      for (let idx = 0; idx < adjusted.length && runningTotal > monthlyCeiling; idx++) {
        while (adjusted[idx].unitsSold > 1 && runningTotal > monthlyCeiling) {
          adjusted[idx].unitsSold -= 1;
          adjusted[idx].revenue = roundCurrency(adjusted[idx].unitsSold * adjusted[idx].unitPrice);
          runningTotal = roundCurrency(adjusted.reduce((sum, it) => sum + it.revenue, 0));
        }
      }
      return adjusted.filter((it) => it.revenue > 0 && it.unitsSold > 0).sort((a, b) => b.revenue - a.revenue);
    }
    return rawItems;
  }, [productList, activeSeriesVenues, liveExtraPosOrders, currentMonthSeriesPoint.sales]);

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
      'Stock Actualizado',
      `Inventario de "${stockModalProduct.name}" actualizado en ${venueObj?.name || 'Sede Seleccionada'}: ${newInVenue} uds (${newTotalStock} totales).`,
      'success'
    );
    setStockModalProduct(null);
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: ShopOrder['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    triggerDemoToast(
      'Estado del Pedido Actualizado',
      `El pedido ${orderId} ahora está marcado como "${newStatus.toUpperCase()}".`,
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
      triggerDemoToast('Cesta vacía', 'Añade al menos un producto para procesar el pedido.', 'warning');
      return;
    }

    const subtotal = orderCart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const total = Math.max(0, subtotal - orderDiscount);
    const orderId = `PED-2026-${Math.floor(805 + Math.random() * 50)}`;
    const venueObj = venues?.find((v) => v.id === orderVenue);

    const newOrder: ShopOrder = {
      id: orderId,
      customerName: orderCustomerType === 'member' && selectedCustomer ? selectedCustomer.name : 'Cliente Mostrador (Venta Rápida)',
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
      'Venta Completada',
      `Ticket #${orderId} registrado por ${formatEuro(total)}. Stock actualizado.`,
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
      return cleanVenueShortName(matched?.shortName || matched?.name, p.venueId);
    }
    const stockedVenues = realVenues.filter((v) => (p.venueStock?.[v.id] ?? 0) > 0);
    if (stockedVenues.length === 1) {
      return cleanVenueShortName(stockedVenues[0].shortName || stockedVenues[0].name, stockedVenues[0].id);
    }
    if (stockedVenues.length > 1) {
      return `${stockedVenues.length} sedes`;
    }
    return cleanVenueShortName(realVenues[0]?.shortName || realVenues[0]?.name, realVenues[0]?.id);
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

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150 motion-reduce:animate-none">
      {liveProductDetail ? (
        (() => {
          const isOutOfStock = liveProductDetail.stock === 0;
          const isLowStock = liveProductDetail.stock > 0 && liveProductDetail.stock <= 4;
          const stockStatusLabel = isOutOfStock ? 'Agotado' : isLowStock ? 'Stock bajo' : 'En stock';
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
                eyebrow={`${liveProductDetail.brand} · Tienda Pro`}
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
                    {formatEuro(liveProductDetail.price)} · {liveProductDetail.stock} uds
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
                            <span>{liveProductDetail.category}</span>
                          </span>
                          <p className="text-[12.5px] text-slate-300 leading-relaxed line-clamp-3">
                            {liveProductDetail.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[26px] leading-tight font-extrabold tabular-nums text-white">
                          {formatEuro(liveProductDetail.price)}
                        </div>
                        <div className="text-[11.5px] font-medium tabular-nums text-slate-300 mt-0.5">
                          {liveProductDetail.stock} uds en stock
                        </div>
                        {!isReception && (
                          <div className="mt-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums whitespace-nowrap">
                              Margen ~{marginPct}%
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
                              title={`Imagen ${tIdx + 1}`}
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
                          Multimedia {Math.min(activeDetailImageIdx + 1, detailGallery.length)}/{detailGallery.length}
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
                    Rentabilidad e inventario
                  </span>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase text-[#64748B] block">PVP c/IVA</span>
                      <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] mt-0.5 block">
                        {formatEuro(liveProductDetail.price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase text-[#64748B] block">Coste est.</span>
                      <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-0.5 block">
                        {formatEuro(unitCost, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase text-[#64748B] block">Valor stock</span>
                      <span className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white mt-0.5 block">
                        {formatEuro(liveProductDetail.price * liveProductDetail.stock, 0)}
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
                    <span>Stock por sede</span>
                  </span>
                  <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229]">
                    Total {liveProductDetail.stock} uds
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-[#1A314D] text-xs">
                  {venueStockRows.map((v) => (
                    <div key={v.id} className="py-2.5 flex items-center justify-between gap-3">
                      <span className="font-medium text-[#64748B] dark:text-slate-300 truncate">{v.name}</span>
                      <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white shrink-0">
                        {v.units} uds
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Ficha técnica */}
              {liveProductDetail.specs && Object.keys(liveProductDetail.specs).length > 0 && (
                <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Especificaciones técnicas
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-xs">
                    {Object.entries(liveProductDetail.specs).map(([k, val]) => (
                      <div key={k} className="min-w-0">
                        <span className="text-[10.5px] font-bold uppercase text-[#64748B] block truncate">{k}</span>
                        <span className="font-bold text-[#0B1A2D] dark:text-slate-200 mt-0.5 block truncate">
                          {val}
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
                } z-30 bg-white/95 dark:bg-[#071220]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1A314D] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,26,45,0.08)] transition-[left] duration-200`}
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
                    <span>Vender</span>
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
                    <span>Stock</span>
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
                    <span>Editar</span>
                  </button>
                </div>
              </footer>
            </div>
          );
        })()
      ) : (
        <>
      {/* ======================================================================
          1. CABECERA LIMPIA + MENÚ DESPLEGABLE "+" + SELECTOR DE SEDE UNIFICADO
          ====================================================================== */}
      <AdminSectionHeader
        title="Tienda y pedidos"
        showVenueChip={true}
        allowAllVenues={!isReception}
        rightDatum={
          activeView === 'pedidos' ? (
            <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
              {venueScopedOrders.length} {venueScopedOrders.length === 1 ? 'pedido' : 'pedidos'}
            </span>
          ) : (
            <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
              {totalCatalogUnits} uds stock
            </span>
          )
        }
        rightSlot={
          <div className="relative shrink-0" ref={actionMenuRef}>
            <button
              type="button"
              onClick={() => setIsActionMenuOpen((prev) => !prev)}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
              title="Nuevo Producto o Nuevo Pedido"
              aria-label="Nuevo Producto o Nuevo Pedido"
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
                  <span>Nuevo Producto</span>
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
                  <span>Nuevo Pedido</span>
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
          <span>Tienda</span>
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
          <span>Pedidos ({venueScopedOrders.length})</span>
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
                      label: 'Ventas hoy',
                      value: formatEuro(todayOrdersRevenue),
                      hint: `${todayScopedOrders.length} ${todayScopedOrders.length === 1 ? 'pedido hoy' : 'pedidos hoy'}`,
                      icon: ShoppingBag,
                      accent: true,
                    },
                    {
                      label: 'Pendientes entrega',
                      value: String(pendingOrdersCount),
                      hint: 'En mostrador',
                      icon: Clock,
                    },
                    {
                      label: 'Artículos activos',
                      value: String(activeShopProductsCount),
                      hint: 'En esta sede',
                      icon: Package,
                    },
                    {
                      label: 'Stock bajo',
                      value: String(lowStockProductsCount),
                      hint: 'Stock ≤ 5 uds',
                      icon: Tag,
                    },
                  ]
                : [
                    {
                      label: 'Facturación mes',
                      value: formatEuro(currentMonthSeriesPoint.sales),
                      hint: `${monthlyVariationPct >= 0 ? '+' : ''}${formatNumberEs(monthlyVariationPct, 1)}% vs ${previousMonthSeriesPoint.fullLabel}`,
                      icon: TrendingUp,
                    },
                    {
                      label: 'Ventas hoy',
                      value: formatEuro(todayOrdersRevenue),
                      hint: `${todayScopedOrders.length} ${todayScopedOrders.length === 1 ? 'pedido' : 'pedidos'}`,
                      icon: ShoppingBag,
                      accent: true,
                    },
                    {
                      label: 'Ticket medio',
                      value: formatEuro(monthlyAvgTicket),
                      hint: `Margen ${avgCatalogMarginPct}%`,
                      icon: Percent,
                    },
                    {
                      label: 'Valor del stock',
                      value: formatEuro(totalCatalogValue),
                      hint: `${totalCatalogUnits} uds`,
                      icon: Package,
                    },
                  ]
            }
          />

          {/* Gráfico Interactivo + Top Ventas del Mes (oculto para Recepción) */}
          {!isReception && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            {/* Evolución de Ingresos (Responsive, Sin Desborde en Móvil) */}
            <div className="lg:col-span-7 p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4 min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white">
                    Evolución de Ingresos
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Toca cualquier barra para consultar la cifra exacta
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D] p-1 rounded-full text-xs font-bold shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTimeRangeChange('month')}
                    className={`min-h-[34px] px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                      timeRange === 'month'
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    Meses
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTimeRangeChange('day')}
                    className={`min-h-[34px] px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                      timeRange === 'day'
                        ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    Semana
                  </button>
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
                      {activeChartPoint.orders}{' '}pedidos
                    </span>
                  </div>
                  <span className="tabular-nums font-extrabold text-sm text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                    {formatEuro(activeChartPoint.sales)}
                  </span>
                </div>
              )}

              {/* Barras Interactivas (100% ajustadas al ancho móvil) */}
              <div className="w-full h-52 sm:h-56 pt-9 pb-1 flex items-end gap-1 sm:gap-2">
                {chartData.map((d, i) => {
                  const heightPercent = Math.max(12, Math.round((d.sales / maxSale) * 100));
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
                      aria-label={`${d.fullLabel}: ${formatEuro(d.sales)} (${d.orders} pedidos)`}
                      aria-pressed={isSelected}
                      className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none relative"
                    >
                      {/* Tooltip flotante sobre la barra activa */}
                      {isSelected && (
                        <div
                          className={`absolute -top-8 z-10 px-2 py-0.5 rounded-lg bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D] tabular-nums text-[10px] font-bold shadow-sm whitespace-nowrap pointer-events-none ${tooltipPositionClass}`}
                        >
                          {formatEuro(d.sales)}
                        </div>
                      )}

                      <div className="w-full flex-1 flex items-end">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-t-lg sm:rounded-t-xl transition-all duration-150 ${
                            isSelected
                              ? 'bg-[#0B1A2D] dark:bg-[#B7F229] ring-2 ring-[#B7F229]/60 dark:ring-[#B7F229]/40'
                              : 'bg-slate-200/90 dark:bg-[#1A314D] group-hover:bg-[#0B1A2D]/40 dark:group-hover:bg-[#B7F229]/50'
                          }`}
                        />
                      </div>

                      <span
                        className={`text-[9px] sm:text-[11px] font-bold truncate max-w-full transition-colors ${
                          isSelected
                            ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                            : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'
                        }`}
                      >
                        {d.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Top Ventas del Mes (Sin Cajas Anidadas + Miniaturas Uniformes) */}
            <div className="lg:col-span-5 p-4 sm:p-5 rounded-[20px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#1A314D]">
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white break-words">
                  Top Ventas del Mes
                </h2>
                <span className="text-[11px] font-bold text-[#64748B] dark:text-[#B7F229] shrink-0">
                  Ranking
                </span>
              </div>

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
                          alt={item.name}
                          category={item.category}
                          className="w-11 h-11 rounded-xl"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums truncate">
                            {item.unitsSold} uds · {formatEuro(item.unitPrice)} · Stock: {matchedProduct ? getVenueStockForProduct(matchedProduct) : item.stock}
                          </div>
                        </div>
                      </div>

                      <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229] shrink-0">
                        {formatEuro(item.revenue)}
                      </span>
                    </button>
                  );
                })}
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
                  placeholder="Buscar producto o marca"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                    aria-label="Limpiar búsqueda"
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
                  { id: 'all', label: 'Todos' },
                  { id: 'palas', label: 'Palas' },
                  { id: 'zapatillas', label: 'Calzado' },
                  { id: 'accesorios', label: 'Pelotas & Grips' },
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
                No hay productos que coincidan con tu búsqueda.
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
                            alt={p.name}
                            category={p.category}
                            className="w-full h-40 rounded-xl"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0B1A2D]/85 text-white font-bold text-[10px] uppercase backdrop-blur-xs">
                            {p.brand}
                          </span>
                          {isLowStock && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#8B5CF6] text-white font-bold text-[10px]">
                              Stock bajo
                            </span>
                          )}
                          {isOut && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold text-[10px]">
                              Agotado
                            </span>
                          )}
                        </div>

                        <div>
                          <h3
                            onClick={() => openProductDetail(p)}
                            className="font-bold text-sm text-[#0B1A2D] dark:text-white line-clamp-1 cursor-pointer hover:underline"
                          >
                            {p.name}
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {p.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="tabular-nums font-extrabold text-base text-[#0B1A2D] dark:text-[#B7F229]">
                            {formatEuro(p.price)}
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
                              {displayStock} uds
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
                            <span>Ficha</span>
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
                            <span>Vender</span>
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
                      label: 'Pedidos hoy',
                      value: String(todayScopedOrders.length),
                      hint: 'En tu turno',
                      icon: Receipt,
                    },
                    {
                      label: 'Pendientes',
                      value: String(pendingOrdersCount),
                      hint: 'Por entregar',
                      icon: Clock,
                      accent: true,
                    },
                    {
                      label: 'Cobrado hoy',
                      value: formatEuro(todayOrdersRevenue),
                      hint: 'Mostrador hoy',
                      icon: Euro,
                    },
                    {
                      label: 'Entregados',
                      value: String(deliveredOrdersCount),
                      hint: 'Completados en sede',
                      icon: CheckCircle2,
                    },
                  ]
                : [
                    {
                      label: 'Total pedidos',
                      value: String(venueScopedOrders.length),
                      hint: 'Tickets emitidos',
                      icon: Receipt,
                    },
                    {
                      label: 'Pendientes',
                      value: String(pendingOrdersCount),
                      hint: 'Por entregar',
                      icon: Clock,
                      accent: true,
                    },
                    {
                      label: 'Facturación',
                      value: formatEuro(venueOrdersRevenue),
                      hint: '100% cobrado',
                      icon: Euro,
                    },
                    {
                      label: 'Ticket medio',
                      value: formatEuro(venueOrdersRevenue / (venueScopedOrders.length || 1)),
                      hint: 'Promedio compra',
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
                  placeholder="Buscar por número de pedido, cliente o producto"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-full bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs sm:text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="w-8 h-8 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] cursor-pointer"
                    aria-label="Limpiar búsqueda"
                  >
                    ✕
                  </button>
                )}
              </div>

              <select
                value={orderDateFilter}
                onChange={(e) => setOrderDateFilter(e.target.value as typeof orderDateFilter)}
                aria-label="Filtrar pedidos por fecha"
                className="min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] shadow-2xs"
              >
                <option value="all">Fecha: Todas</option>
                <option value="today">Hoy</option>
                <option value="yesterday">Ayer</option>
                <option value="older">Anteriores</option>
              </select>
            </div>

            <AdminHorizontalScroll
              fadeSurface="page"
              bleedOnMobile
              activeKey={orderStatusFilter}
              trackClassName="flex items-center gap-2"
            >
              {([
                { id: 'all', label: 'Todos' },
                { id: 'pendiente', label: 'Pendientes' },
                { id: 'preparado', label: 'Preparados' },
                { id: 'entregado', label: 'Entregados' },
              ] as const).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={orderStatusFilter === st.id}
                  onClick={() => setOrderStatusFilter(st.id)}
                  className={`${ADMIN_CHIP_BASE} ${
                    orderStatusFilter === st.id ? ADMIN_CHIP_ACTIVE : ADMIN_CHIP_INACTIVE
                  }`}
                >
                  {st.label}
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
                  No hay pedidos que coincidan con los filtros seleccionados.
                </div>
              ) : (
                filteredOrders.map((o) => {
                  const payLabel =
                    o.paymentMethod === 'card'
                      ? 'Tarjeta'
                      : o.paymentMethod === 'cash'
                      ? 'Efectivo'
                      : o.paymentMethod === 'wallet'
                      ? 'Monedero'
                      : 'Domiciliación';

                  return (
                    <div key={o.id} className="p-4 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
                              {o.id}
                            </span>
                            <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                              {o.createdAt}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                            <span className="truncate">{o.customerName}</span>
                            {o.memberNum && (
                              <button
                                type="button"
                                onClick={() => navigateToPlayerProfile(o.customerName, 'pos_cafe')}
                                className="text-[11px] text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline cursor-pointer shrink-0"
                              >
                                ({o.memberNum})
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-base font-extrabold tabular-nums text-[#0B1A2D] dark:text-white">
                            {formatEuro(o.totalAmount)}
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
                            <span className="tabular-nums font-bold shrink-0">{formatEuro(it.subtotal)}</span>
                          </div>
                        ))}
                        {isMultiVenueActive && (
                          <div className="pt-1.5 border-t border-[#E5E7EB] dark:border-[#1A314D] flex items-center">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 text-[10.5px] font-bold whitespace-nowrap shrink-0">
                              <Building2 className="w-3 h-3 text-[#64748B] dark:text-[#B7F229] shrink-0" />
                              <span>{cleanVenueShortName(o.venueName, o.venueId)}</span>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={o.status}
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
                          <option value="pendiente">Pendiente</option>
                          <option value="preparado">Preparado</option>
                          <option value="entregado">Entregado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => setSelectedOrderDetail(o)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B1A2D] dark:bg-white text-white dark:text-[#0B1A2D] transition font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver ticket</span>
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
                    <th className="py-3.5 px-4 whitespace-nowrap">Ticket</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Cliente</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Artículos</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Sede</th>
                    <th className="py-3.5 px-3 text-right whitespace-nowrap">Total</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Pago</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Estado</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-xs text-slate-400">
                        No hay pedidos que coincidan con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition">
                        <td className="py-3.5 px-4 tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                          <div>{o.id}</div>
                          <div className="text-[10px] text-[#64748B] font-normal">{o.createdAt}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#0B1A2D] dark:text-white flex items-center gap-1.5">
                            <span>{o.customerName}</span>
                            {o.memberNum && (
                              <button
                                type="button"
                                onClick={() => navigateToPlayerProfile(o.customerName, 'pos_cafe')}
                                className="text-[10px] text-[#0B1A2D] dark:text-[#B7F229] font-bold hover:underline cursor-pointer"
                                title="Ver ficha socio"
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
                            <span>{cleanVenueShortName(o.venueName, o.venueId)}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums font-extrabold text-[#0B1A2D] dark:text-white whitespace-nowrap">
                          {formatEuro(o.totalAmount)}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {o.paymentMethod === 'card' && 'Tarjeta'}
                          {o.paymentMethod === 'cash' && 'Efectivo'}
                          {o.paymentMethod === 'wallet' && 'Monedero'}
                          {o.paymentMethod === 'direct_debit' && 'Domiciliación'}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <select
                            value={o.status}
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
                            <option value="pendiente">Pendiente</option>
                            <option value="preparado">Preparado</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedOrderDetail(o)}
                            className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#071220] hover:bg-[#0B1A2D] hover:text-white dark:hover:bg-[#B7F229] dark:hover:text-[#0B1A2D] text-[#0B1A2D] dark:text-slate-200 transition font-bold text-xs cursor-pointer"
                          >
                            Ver Ticket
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
        title="Nuevo pedido"
        eyebrow="Tienda y pedidos"
        formId="shop-new-order-form"
        summaryLeft={
          orderCart.length > 0
            ? `${orderCart.reduce((a, b) => a + b.quantity, 0)} uds · ${orderCustomerType === 'member' && selectedCustomer ? selectedCustomer.name : 'Cliente Mostrador'}`
            : 'Añade artículos al pedido'
        }
        summaryRight={formatEuro(
          Math.max(
            0,
            orderCart.reduce((a, b) => a + b.product.price * b.quantity, 0) - orderDiscount
          )
        )}
        submitLabel="Cobrar y Emitir Ticket"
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
              <span>1. Identificación del Cliente</span>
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
                  <span>Cliente Mostrador</span>
                  {orderCustomerType === 'walk_in' && <Check className="w-4 h-4 text-[#B7F229]" />}
                </div>
                <span className={`${ADMIN_FORM_CHOICE_SUB_CLASS} opacity-80 block`}>Venta rápida sin ficha</span>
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
                  <span>Socio del Club</span>
                  {orderCustomerType === 'member' && <Check className="w-4 h-4 text-[#B7F229]" />}
                </div>
                <span className={`${ADMIN_FORM_CHOICE_SUB_CLASS} opacity-80 block`}>Permite cargo en monedero</span>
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
                <option value="">-- Elige un socio del club --</option>
                {shopCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.memberNum}) — Saldo: {formatEuro(c.balance)}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className={ADMIN_FORM_SECTION_CLASS}>
            <div className="flex items-center justify-between">
              <h3 className={`${ADMIN_FORM_SECTION_TITLE_CLASS} flex items-center gap-2`}>
                <ShoppingBag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                <span>2. Seleccionar Artículos</span>
              </h3>
              <span className={ADMIN_FORM_HELPER_CLASS}>Pulsa + para añadir</span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#1A314D] max-h-64 overflow-y-auto">
              {productList.map((product) => {
                const isOutOfStock = product.stock <= 0;
                return (
                  <div
                    key={product.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProductThumb
                        src={product.imageUrl}
                        alt={product.name}
                        category={product.category}
                        className="w-10 h-10 rounded-xl"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                          {product.name}
                        </div>
                        <div className="text-[11.5px] text-[#64748B] tabular-nums">
                          {formatEuro(product.price)} · Stock: {product.stock}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => {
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
                        isOutOfStock
                          ? 'bg-slate-200 dark:bg-[#071220] text-slate-400 cursor-not-allowed'
                          : 'bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:brightness-95 text-white dark:text-[#0B1A2D] cursor-pointer'
                      }`}
                      title="Añadir al pedido"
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
              <span>3. Método de Cobro</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'card', label: 'Tarjeta / TPV', icon: CreditCard },
                { id: 'cash', label: 'Efectivo', icon: Banknote },
                { id: 'wallet', label: 'Monedero', icon: Wallet },
                { id: 'direct_debit', label: 'Domiciliación', icon: Receipt },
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
                  Sede de cobro y stock
                </label>
                <select
                  value={orderVenue}
                  onChange={(e) => setOrderVenue(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {cleanVenueShortName(v.shortName || v.name, v.id)}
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
                <span>Resumen del Pedido</span>
              </h3>
              <span className="text-xs tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                {orderCart.reduce((a, b) => a + b.quantity, 0)} uds
              </span>
            </div>

            {orderCart.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 space-y-1.5">
                <ShoppingBag className="w-7 h-7 mx-auto opacity-40" />
                <div>Tu cesta está vacía.</div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
                  {orderCart.map((item) => (
                    <div key={item.product.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1A2D] dark:text-white truncate">
                          {item.product.name}
                        </div>
                        <div className="text-[10px] text-[#64748B] tabular-nums">
                          {formatEuro(item.product.price)} / ud
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="tabular-nums font-bold text-[#0B1A2D] dark:text-white">
                          {formatEuro(item.product.price * item.quantity)}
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
                  <span>Descuento (€):</span>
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
                title: `Ticket de tienda · ${selectedOrderDetail.customerName}`,
                subtitle: `${currentTenant.name} · Tienda Pro`,
                issueDate: selectedOrderDetail.createdAt,
                statusLabel:
                  selectedOrderDetail.status === 'entregado'
                    ? 'Entregado'
                    : selectedOrderDetail.status === 'preparado'
                    ? 'Preparado'
                    : selectedOrderDetail.status === 'cancelado'
                    ? 'Cancelado'
                    : 'Pendiente',
                statusTone:
                  selectedOrderDetail.status === 'entregado'
                    ? 'paid'
                    : selectedOrderDetail.status === 'cancelado'
                    ? 'neutral'
                    : 'pending',
                venueName: selectedOrderDetail.venueName || 'Sede Narón',
                paymentMethodLabel:
                  selectedOrderDetail.paymentMethod === 'card'
                    ? 'Tarjeta / TPV'
                    : selectedOrderDetail.paymentMethod === 'cash'
                    ? 'Efectivo'
                    : selectedOrderDetail.paymentMethod === 'wallet'
                    ? 'Monedero socio'
                    : 'Domiciliación',
                recipient: {
                  label: 'Cliente',
                  name: selectedOrderDetail.customerName,
                  taxId: selectedOrderDetail.memberNum
                    ? `${getMemberRoleLabel(selectedOrderDetail.customerName)} #${selectedOrderDetail.memberNum}`
                    : 'Cliente mostrador',
                },
                items: selectedOrderDetail.items.map((item, idx) => ({
                  id: `${selectedOrderDetail.id}-${idx}`,
                  description: item.productName,
                  subtitle: item.category,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  taxPercent: 21,
                  total: item.subtotal,
                })),
                subtotal: Number((selectedOrderDetail.totalAmount / 1.21).toFixed(2)),
                taxLabel: 'IVA incluido (21%)',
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
        title="Ajuste de stock"
        subtitle={stockModalProduct?.name}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStockModalProduct(null)}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 font-bold text-xs transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveStock}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] font-bold text-xs transition cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        }
      >
        {stockModalProduct && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#64748B] truncate pr-2">{stockModalProduct.name}</span>
              <span className="tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white shrink-0">
                {stockModalProduct.stock} uds
              </span>
            </div>

            {isMultiVenue && (
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>Sede</label>
                <select
                  value={stockAdjustmentVenue}
                  onChange={(e) => setStockAdjustmentVenue(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.shortName || v.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={ADMIN_FORM_LABEL_CLASS}>
                  Unidades (+ / -)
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
                  Alerta mínima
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
