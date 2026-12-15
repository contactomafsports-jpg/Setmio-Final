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
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  AdminFormFooter,
  AdminFormHeader,
  AdminHorizontalScroll,
  AdminKPIStrip,
  AdminTaskSheet,
  useAdminShell,
  useScrollResetOnOpen,
} from './AdminUI';
import { formatEuro } from '../../lib/format';
import { buildClubAdminPath } from '../../lib/bookingStatus';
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

const INITIAL_ORDERS: ShopOrder[] = [
  {
    id: 'PED-2026-804',
    customerName: 'Carlos Méndez',
    customerType: 'member',
    memberNum: 'SM-408',
    items: [
      { productId: 'prod-1', productName: 'Bullpadel Vertex 04 2026', category: 'palas', quantity: 1, unitPrice: 285.0, subtotal: 285.0 },
      { productId: 'prod-4', productName: 'Tripack Pelotas Head Padel Pro S', category: 'accesorios', quantity: 2, unitPrice: 7.0, subtotal: 14.0 },
    ],
    totalAmount: 299.0,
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
      { productId: 'prod-3', productName: 'Asics Gel-Resolution Padel Clay', category: 'zapatillas', quantity: 1, unitPrice: 145.0, subtotal: 145.0 },
    ],
    totalAmount: 145.0,
    paymentMethod: 'wallet',
    status: 'preparado',
    createdAt: 'Hoy, 11:20',
    venueId: 'venue-coruna',
    venueName: 'Sede A Coruña',
    notes: 'Preparado en recepción para entrega antes de su partido.',
  },
  {
    id: 'PED-2026-802',
    customerName: 'Diego Soto',
    customerType: 'member',
    memberNum: 'SM-409',
    items: [
      { productId: 'prod-4', productName: 'Cajón 24 Botes Pelotas Head Padel Pro S', category: 'accesorios', quantity: 1, unitPrice: 120.0, subtotal: 120.0 },
      { productId: 'prod-5', productName: 'Pack 3 Overgrips Wilson Pro Comfort', category: 'accesorios', quantity: 3, unitPrice: 6.0, subtotal: 18.0 },
    ],
    totalAmount: 138.0,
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
      { productId: 'prod-5', productName: 'Pack 3 Overgrips Wilson Pro Comfort', category: 'accesorios', quantity: 2, unitPrice: 6.0, subtotal: 12.0 },
      { productId: 'prod-4', productName: 'Bote Pelotas Head Padel Pro S', category: 'accesorios', quantity: 1, unitPrice: 7.0, subtotal: 7.0 },
    ],
    totalAmount: 19.0,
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
      { productId: 'prod-2', productName: 'Nox AT10 Genius 18K Agustín Tapia', category: 'palas', quantity: 1, unitPrice: 299.0, subtotal: 299.0 },
    ],
    totalAmount: 299.0,
    paymentMethod: 'card',
    status: 'pendiente',
    createdAt: '10/12/2026',
    venueId: 'venue-san-mateo',
    venueName: 'Sede Narón',
    notes: 'Pendiente de llegada de almacén principal.',
  },
];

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

export const NewShopProductPage: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    editingShopProductId,
    setEditingShopProductId,
    setAdminTab,
    triggerDemoToast,
    currentTenant,
    getAccessibleVenues,
    isMultiVenue,
    selectedVenueId,
  } = useApp();

  useScrollResetOnOpen(true);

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

  const [form, setForm] = useState({
    name: editingProduct?.name || '',
    brand: editingProduct?.brand || 'Bullpadel',
    category: (editingProduct?.category || 'palas') as Product['category'],
    price: editingProduct?.price ?? 180,
    costPrice: editingProduct ? Math.round(editingProduct.price * 0.58) : 110,
    stock: editingProduct?.stock ?? 8,
    targetVenue: editingProduct?.venueId || defaultVenueId,
    imageUrl: editingProduct?.imageUrl || padelRacketVertexImg,
    description:
      editingProduct?.description ||
      'Pala oficial de competición con fibra de carbono 12K y tubular 100% de grafeno.',
  });

  const [galleryImages, setGalleryImages] = useState<string[]>(() => {
    if (editingProduct?.images && editingProduct.images.length > 0) {
      return editingProduct.images;
    }
    if (editingProduct?.imageUrl) {
      return [editingProduct.imageUrl];
    }
    return [padelRacketVertexImg];
  });
  const [newMediaUrl, setNewMediaUrl] = useState('');

  useEffect(() => {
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
    }
  }, [editingProduct, defaultVenueId]);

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

  const handleBack = () => {
    setEditingShopProductId(null);
    const returnSub =
      typeof window !== 'undefined' ? window.sessionStorage.getItem('setmio_shop_return_subview') : null;
    setAdminTab('shop');
    if (typeof window !== 'undefined') {
      window.history.pushState(
        {},
        '',
        buildClubAdminPath(returnSub === 'pedidos' ? '/gestion/tienda/pedidos' : '/gestion/tienda', currentTenant.slug)
      );
    }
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

    handleBack();
  };

  return (
    <div className="max-w-3xl mx-auto pb-28 sm:pb-24 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
      <AdminFormHeader
        title={editingProduct ? 'Editar producto' : 'Nuevo producto'}
        eyebrow="Tienda y pedidos"
        onBack={handleBack}
      />

      <form
        id="new-shop-product-form"
        onSubmit={handleSubmit}
        className="p-5 sm:p-6 rounded-[24px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] shadow-2xs space-y-4 text-xs"
      >
        <div>
          <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">
            Nombre del Producto *
          </label>
          <input
            type="text"
            required
            placeholder="Ej: Siux Diablo Revolution 3 Pro"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-sm font-semibold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Marca</label>
            <input
              type="text"
              required
              value={form.brand}
              onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-sm font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Categoría</label>
            <select
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as Product['category'] }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-sm font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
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
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">PVP (€)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] tabular-nums text-sm font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Coste (€)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={form.costPrice}
              onChange={(e) => setForm((prev) => ({ ...prev, costPrice: Number(e.target.value) }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] tabular-nums text-sm font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Stock</label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm((prev) => ({ ...prev, stock: Number(e.target.value) }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] tabular-nums text-sm font-bold text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
            />
          </div>
        </div>

        {isMultiVenue && realVenues.length > 0 && (
          <div>
            <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Sede Inicial</label>
            <select
              value={form.targetVenue}
              onChange={(e) => setForm((prev) => ({ ...prev, targetVenue: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-sm font-medium text-[#0B1A2D] dark:text-white"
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
          <label className="block font-bold text-[#0B1A2D] dark:text-slate-200 mb-1.5">Descripción</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            className="w-full px-3.5 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-xs font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
          />
        </div>

        {/* Galería multimedia reordenable */}
        <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#8B5CF6]" />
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
              <Upload className="w-3.5 h-3.5 text-[#8B5CF6]" />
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
                        className="w-7 h-7 rounded-full bg-[#8B5CF6]/12 text-[#8B5CF6] dark:text-[#C4B5FD] flex items-center justify-center cursor-pointer"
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
                      className="w-7 h-7 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center disabled:opacity-30 cursor-pointer"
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
                  className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F7F8] dark:bg-[#071220] hover:border-[#8B5CF6] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold text-[#0B1A2D] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#8B5CF6]" />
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

      <AdminFormFooter
        summaryLeft={`${form.brand || 'Producto'} · ${Number(form.stock) || 0} uds`}
        summaryRight={formatEuro(Number(form.price) || 0)}
        onCancel={handleBack}
        submitLabel={editingProduct ? 'Guardar cambios' : 'Guardar Producto'}
        formId="new-shop-product-form"
      />
    </div>
  );
};

export const AdminShopOrders: React.FC = () => {
  const {
    products,
    triggerDemoToast,
    currentTenant,
    isMultiVenue,
    venues,
    selectedVenueId,
    navigateToPlayerProfile,
    addToCart,
    customers,
    setAdminTab,
    setEditingShopProductId,
    saveScrollSnapshot,
    consumeScrollSnapshot,
  } = useApp();
  const { isSidebarCollapsed } = useAdminShell();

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
  const realVenues = useMemo(() => (venues || []).filter((v) => v.id !== 'all'), [venues]);
  const isMultiVenueActive = Boolean(isMultiVenue) && realVenues.length > 1;
  const effectiveVenueId =
    selectedVenueId && selectedVenueId !== 'all'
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

  // Vista activa: 'tienda' | 'pedidos' | 'new_order'
  const [activeView, setActiveView] = useState<'tienda' | 'pedidos' | 'new_order'>(() => {
    if (typeof window !== 'undefined') {
      const returnView = window.sessionStorage.getItem('setmio_shop_return_subview');
      if (returnView === 'pedidos' || returnView === 'tienda') {
        window.sessionStorage.removeItem('setmio_shop_return_subview');
        return returnView;
      }
      const p = window.location.pathname;
      if (p.includes('/pedidos/nuevo') || p.includes('/nuevo-pedido')) return 'new_order';
      if (p.includes('/pedidos')) return 'pedidos';
    }
    return 'tienda';
  });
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
      const sanMateo = Math.ceil(total * 0.6);
      const coruna = Math.floor(total * 0.25);
      const santiago = Math.max(0, total - sanMateo - coruna);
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
        },
      };
    });
  }, [products, venueStockMap]);

  // Pedidos
  const [orders, setOrders] = useState<ShopOrder[]>(() => {
    try {
      const saved = localStorage.getItem('setmio_demo_shop_orders_v2');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('setmio_demo_shop_orders_v2', JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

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

  const navigateTo = (view: 'tienda' | 'pedidos' | 'new_order', subRoute: string) => {
    if (view === 'new_order' && activeView !== 'new_order') {
      orderOriginViewRef.current = activeView === 'pedidos' ? 'pedidos' : 'tienda';
      saveScrollSnapshot('origin:shop_embedded');
    }
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subRoute, currentTenant.slug));
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleBackFromNewOrder = () => {
    const returnView = orderOriginViewRef.current || 'tienda';
    const subRoute = returnView === 'pedidos' ? '/gestion/tienda/pedidos' : '/gestion/tienda';
    setActiveView(returnView);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildClubAdminPath(subRoute, currentTenant.slug));
    }
    const saved = consumeScrollSnapshot('origin:shop_embedded');
    if (saved !== null) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        });
      });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  // Datos de gráfico
  const monthlySales = useMemo(
    () => [
      { label: 'Ene', fullLabel: 'Enero', sales: 4200, orders: 48 },
      { label: 'Feb', fullLabel: 'Febrero', sales: 3800, orders: 41 },
      { label: 'Mar', fullLabel: 'Marzo', sales: 5600, orders: 62 },
      { label: 'Abr', fullLabel: 'Abril', sales: 6100, orders: 70 },
      { label: 'May', fullLabel: 'Mayo', sales: 7400, orders: 84 },
      { label: 'Jun', fullLabel: 'Junio', sales: 8900, orders: 98 },
      { label: 'Jul', fullLabel: 'Julio', sales: 9200, orders: 104 },
      { label: 'Ago', fullLabel: 'Agosto', sales: 7800, orders: 86 },
      { label: 'Sep', fullLabel: 'Septiembre', sales: 11200, orders: 128 },
      { label: 'Oct', fullLabel: 'Octubre', sales: 12450, orders: 142 },
      { label: 'Nov', fullLabel: 'Noviembre', sales: 13100, orders: 150 },
      { label: 'Dic', fullLabel: 'Diciembre', sales: 14800, orders: 168 },
    ],
    []
  );

  const dailySales = useMemo(
    () => [
      { label: 'Lun', fullLabel: 'Lunes', sales: 380, orders: 4 },
      { label: 'Mar', fullLabel: 'Martes', sales: 520, orders: 6 },
      { label: 'Mié', fullLabel: 'Miércoles', sales: 450, orders: 5 },
      { label: 'Jue', fullLabel: 'Jueves', sales: 680, orders: 8 },
      { label: 'Vie', fullLabel: 'Viernes', sales: 940, orders: 11 },
      { label: 'Sáb', fullLabel: 'Sábado', sales: 1450, orders: 18 },
      { label: 'Dom', fullLabel: 'Domingo', sales: 1120, orders: 14 },
    ],
    []
  );

  const chartData = timeRange === 'month' ? monthlySales : dailySales;
  const maxSale = Math.max(...chartData.map((d) => d.sales), 1);
  const safeSelectedIndex = Math.min(selectedBarIndex, chartData.length - 1);
  const activeChartPoint = chartData[safeSelectedIndex];

  const handleTimeRangeChange = (nextRange: 'month' | 'day') => {
    setTimeRange(nextRange);
    setSelectedBarIndex(nextRange === 'month' ? monthlySales.length - 1 : dailySales.length - 1);
  };

  // Top Ventas del Mes con miniaturas locales verificadas (sin iconos de imagen rota)
  const topSellers = useMemo(
    () => [
      {
        id: 'top-1',
        productId: 'prod-1',
        name: 'Bullpadel Vertex 04 2026',
        brand: 'Bullpadel',
        category: 'palas',
        unitsSold: 34,
        revenue: 8840,
        stock: 7,
        avatar: padelRacketVertexImg,
      },
      {
        id: 'top-2',
        productId: 'prod-4',
        name: 'Cajón 24 Botes Head Padel Pro S',
        brand: 'Head',
        category: 'accesorios',
        unitsSold: 62,
        revenue: 7440,
        stock: 35,
        avatar: padelBallsHeadImg,
      },
      {
        id: 'top-3',
        productId: 'prod-2',
        name: 'Nox AT10 Genius 18K Tapia',
        brand: 'Nox',
        category: 'palas',
        unitsSold: 28,
        revenue: 7280,
        stock: 4,
        avatar: padelRacketNoxImg,
      },
      {
        id: 'top-4',
        productId: 'prod-3',
        name: 'Zapatillas Asics Gel-Resolution',
        brand: 'Asics',
        category: 'zapatillas',
        unitsSold: 41,
        revenue: 5330,
        stock: 12,
        avatar: padelShoesAsicsImg,
      },
    ],
    []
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

  // Filtrado de pedidos (respeta "Todas las sedes" o la sede seleccionada + filtros locales de estado y fecha)
  const venueScopedOrders = useMemo(() => {
    if (!isMultiVenueActive || !selectedVenueId || selectedVenueId === 'all') {
      return orders;
    }
    return orders.filter((o) => !o.venueId || o.venueId === selectedVenueId);
  }, [orders, isMultiVenueActive, selectedVenueId]);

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
    addToCart(product);
    setOrderCart([{ product, quantity: 1 }]);
    setLastCreatedOrderId(null);
    setOrderDiscount(0);
    navigateTo('new_order', '/gestion/tienda/pedidos/nuevo');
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
    setLastCreatedOrderId(orderId);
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

  const totalCatalogUnits = productList.reduce((acc, p) => acc + p.stock, 0);
  const totalCatalogValue = productList.reduce((acc, p) => acc + p.price * p.stock, 0);
  const pendingOrdersCount = venueScopedOrders.filter((o) => o.status === 'pendiente' || o.status === 'preparado').length;
  const venueOrdersRevenue = venueScopedOrders.reduce((acc, o) => acc + o.totalAmount, 0);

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
              ? 'bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#C4B5FD] border-[#8B5CF6]/35'
              : 'bg-[#B7F229]/22 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/55';
          const unitCost = getProductCost(liveProductDetail.price);
          const marginPct = getProductMarginPercent(liveProductDetail.price);
          const venueStockRows = (realVenues.length > 0
            ? realVenues
            : [
                { id: 'venue-san-mateo', shortName: 'Sede Narón', name: 'Sede Narón' },
                { id: 'venue-coruna', shortName: 'Sede A Coruña', name: 'Sede A Coruña' },
                { id: 'venue-santiago', shortName: 'Sede Santiago', name: 'Sede Santiago' },
              ]
          ).map((v, idx) => {
            const fallbackVal =
              idx === 0
                ? Math.ceil(liveProductDetail.stock * 0.6)
                : idx === 1
                  ? Math.floor(liveProductDetail.stock * 0.25)
                  : Math.max(
                      0,
                      liveProductDetail.stock -
                        Math.ceil(liveProductDetail.stock * 0.6) -
                        Math.floor(liveProductDetail.stock * 0.25)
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
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B7F229] text-[#0B1A2D] text-[11px] font-extrabold tabular-nums whitespace-nowrap">
                            Margen ~{marginPct}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {detailGallery.length > 0 && (
                      <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 overflow-x-auto">
                          {detailGallery.map((thumbUrl, tIdx) => (
                            <button
                              key={`${thumbUrl.slice(0, 28)}-${tIdx}`}
                              type="button"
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
                        </div>
                        <span className="text-[11px] font-semibold text-slate-300 tabular-nums">
                          Multimedia {Math.min(activeDetailImageIdx + 1, detailGallery.length)}/{detailGallery.length}
                        </span>
                      </div>
                    )}
                  </section>
                );
              })()}

              {/* Rentabilidad */}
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

              {/* Stock por sede */}
              <section className="rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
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
                        : 'bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] cursor-pointer'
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
                    <Boxes className="w-4 h-4 text-[#8B5CF6]" />
                    <span>Stock</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveScrollSnapshot('origin:shop');
                      if (typeof window !== 'undefined') {
                        window.sessionStorage.setItem(
                          'setmio_shop_return_subview',
                          activeView === 'pedidos' ? 'pedidos' : 'tienda'
                        );
                      }
                      setEditingShopProductId(liveProductDetail.id);
                      setSelectedProductDetail(null);
                      setAdminTab('new_product');
                      if (typeof window !== 'undefined') {
                        window.history.pushState(
                          {},
                          '',
                          buildClubAdminPath('/gestion/tienda/productos/nuevo', currentTenant.slug)
                        );
                      }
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
      {activeView === 'new_order' ? (
        <AdminFormHeader
          title="Nuevo pedido"
          eyebrow="Tienda y pedidos"
          onBack={handleBackFromNewOrder}
        />
      ) : (
        <>
          <AdminSectionHeader
            title="Tienda y pedidos"
            showVenueChip={activeView === 'pedidos'}
            allowAllVenues={activeView === 'pedidos'}
            rightDatum={
              activeView === 'pedidos' ? (
                <span className="text-xs font-bold tabular-nums text-[#0B1A2D] dark:text-[#B7F229] whitespace-nowrap">
                  {venueScopedOrders.length} pedidos
                </span>
              ) : undefined
            }
            rightSlot={
              <div className="relative shrink-0" ref={actionMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsActionMenuOpen((prev) => !prev)}
                  className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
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
                        if (typeof window !== 'undefined') {
                          window.sessionStorage.setItem('setmio_shop_return_subview', activeView === 'pedidos' ? 'pedidos' : 'tienda');
                        }
                        setEditingShopProductId(null);
                        setAdminTab('new_product');
                        if (typeof window !== 'undefined') {
                          window.history.pushState(
                            {},
                            '',
                            buildClubAdminPath('/gestion/tienda/productos/nuevo', currentTenant.slug)
                          );
                        }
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
                        resetNewOrder();
                        navigateTo('new_order', '/gestion/tienda/pedidos/nuevo');
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-[14px] text-left text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                      <span>Nuevo Pedido</span>
                    </button>
                  </div>
                )}
              </div>
            }
          />

          <div className="p-1 bg-[#E5E7EB]/60 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-full grid grid-cols-2 gap-1 w-full text-xs sm:text-sm select-none shadow-2xs">
            <button
              type="button"
              onClick={() => navigateTo('tienda', '/gestion/tienda')}
              className={`min-h-[42px] px-4 py-2 rounded-full font-bold transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                activeView === 'tienda'
                  ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Tienda</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('pedidos', '/gestion/tienda/pedidos')}
              className={`min-h-[42px] px-4 py-2 rounded-full font-bold transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                activeView === 'pedidos'
                  ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-xs'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white'
              }`}
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span>Pedidos</span>
              <span className="tabular-nums text-[11px] opacity-75">({venueScopedOrders.length})</span>
            </button>
          </div>
        </>
      )}

      {/* ======================================================================
          VISTA 1: TIENDA (KPIS + GRÁFICO INTERACTIVO + TOP VENTAS + CATÁLOGO)
          ====================================================================== */}
      {activeView === 'tienda' && (
        <div className="space-y-6 animate-in fade-in duration-150 motion-reduce:animate-none">
          <AdminKPIStrip
            items={[
              {
                label: 'Facturación mes',
                value: formatEuro(12450),
                hint: '+18,4% vs anterior',
                tone: 'delta',
              },
              {
                label: 'Ventas hoy',
                value: formatEuro(680),
                hint: '8 pedidos',
                tone: 'accent',
              },
              {
                label: 'Ticket medio',
                value: formatEuro(87.6),
                hint: 'Margen 42%',
              },
              {
                label: 'Valor del stock',
                value: formatEuro(totalCatalogValue),
                hint: `${totalCatalogUnits} uds`,
              },
            ]}
          />

          {/* Gráfico Interactivo + Top Ventas del Mes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            {/* Evolución de Ingresos (Responsive, Sin Desborde en Móvil) */}
            <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-4 min-w-0 overflow-hidden">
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
                              ? 'bg-[#0B1A2D] dark:bg-[#B7F229] ring-2 ring-[#B7F229]/60 dark:ring-[#8B5CF6]/50'
                              : 'bg-slate-200/90 dark:bg-[#1A314D] group-hover:bg-[#8B5CF6]/55 dark:group-hover:bg-[#8B5CF6]/65'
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
            <div className="lg:col-span-5 p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#1A314D]">
                <h2 className="text-base font-bold text-[#0B1A2D] dark:text-white break-words">
                  Top Ventas del Mes
                </h2>
                <span className="text-[11px] font-bold text-[#8B5CF6] dark:text-[#B7F229] shrink-0">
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
                            {item.unitsSold} uds · Stock: {item.stock}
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

          {/* Catálogo de Productos (Limpio, sin carruseles ni contenedores anidados) */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar producto o marca..."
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
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-2xs'
                        : 'bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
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
                  const isLowStock = p.stock > 0 && p.stock <= 4;
                  const isOut = p.stock === 0;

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
                        <div className="flex items-center justify-between text-xs">
                          <span className="tabular-nums font-extrabold text-base text-[#0B1A2D] dark:text-[#B7F229]">
                            {formatEuro(p.price)}
                          </span>
                          <span
                            className={`tabular-nums font-bold ${
                              isOut
                                ? 'text-rose-600 dark:text-rose-400'
                                : isLowStock
                                ? 'text-[#6D28D9] dark:text-[#C4B5FD]'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {p.stock} uds
                          </span>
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
                                : 'bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] cursor-pointer'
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
            items={[
              {
                label: 'Total pedidos',
                value: String(venueScopedOrders.length),
                hint: 'Tickets emitidos',
              },
              {
                label: 'Pendientes / prep.',
                value: String(pendingOrdersCount),
                hint: 'Por entregar',
                tone: pendingOrdersCount > 0 ? 'accent' : 'neutral',
              },
              {
                label: 'Facturación',
                value: formatEuro(venueOrdersRevenue),
                hint: '100% cobrado',
                tone: 'delta',
              },
              {
                label: 'Ticket medio',
                value: formatEuro(venueOrdersRevenue / (venueScopedOrders.length || 1)),
                hint: 'Promedio compra',
              },
            ]}
          />

          {/* Buscador y Filtros de Pedidos (Sin contenedor envolvente pesado) */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar por Nº de pedido, cliente o producto..."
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
                  onClick={() => setOrderStatusFilter(st.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    orderStatusFilter === st.id
                      ? 'bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] shadow-2xs'
                      : 'bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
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
                                className="text-[11px] text-[#8B5CF6] dark:text-[#B7F229] font-bold hover:underline cursor-pointer shrink-0"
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
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-[#E5E7EB] dark:border-[#1A314D]">
                          {o.venueName || 'Sede Narón'}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as ShopOrder['status'])}
                          className={`min-h-[38px] px-3 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer border ${
                            o.status === 'entregado'
                              ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] border-[#B7F229]/50'
                              : o.status === 'preparado'
                              ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD] border-[#8B5CF6]/30'
                              : o.status === 'cancelado'
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'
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
                                className="text-[10px] text-[#8B5CF6] dark:text-[#B7F229] font-bold hover:underline cursor-pointer"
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
                        <td className="py-3.5 px-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {o.venueName || 'Sede Narón'}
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
                                ? 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#6D28D9] dark:text-[#C4B5FD] border-[#8B5CF6]/30'
                                : o.status === 'cancelado'
                                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'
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

      {/* ======================================================================
          VISTA 3: NUEVO PEDIDO DE MOSTRADOR
          ====================================================================== */}
      {activeView === 'new_order' && (
        <div className="space-y-6 animate-in fade-in duration-150 mb-8">
          {lastCreatedOrderId ? (
            <div className="p-8 rounded-3xl bg-white dark:bg-[#0E2239] border border-[#B7F229]/60 text-center space-y-4 max-w-xl mx-auto shadow-lg">
              <div className="w-16 h-16 rounded-2xl bg-[#F0FCCF] dark:bg-[#B7F229]/20 text-[#0B1A2D] dark:text-[#B7F229] mx-auto flex items-center justify-center border border-[#B7F229]/40">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs uppercase font-bold text-[#0B1A2D] dark:text-[#B7F229] tabular-nums tracking-wider">
                  Ticket Registrado: {lastCreatedOrderId}
                </span>
                <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-white mt-1">
                  Venta Completada con Éxito
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  El stock de los productos se ha actualizado en tiempo real y el importe ha quedado registrado en pedidos.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-2 justify-center">
                <button
                  type="button"
                  onClick={resetNewOrder}
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] font-bold text-xs transition shadow-2xs cursor-pointer"
                >
                  Nuevo Pedido
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('pedidos', '/gestion/tienda/pedidos')}
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-slate-100 dark:bg-[#071220] text-slate-700 dark:text-slate-300 font-bold text-xs transition cursor-pointer"
                >
                  Ver Pedidos
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Izquierda: Cliente, Artículos y Pago */}
              <div className="lg:col-span-7 space-y-5">
                <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>1. Identificación del Cliente</span>
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setOrderCustomerType('walk_in');
                        setSelectedCustomer(null);
                      }}
                      className={`p-3 rounded-[16px] border text-left font-bold transition cursor-pointer ${
                        orderCustomerType === 'walk_in'
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/15 dark:border-[#B7F229] dark:text-[#B7F229]'
                          : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span>Cliente Mostrador</span>
                        {orderCustomerType === 'walk_in' && <Check className="w-4 h-4 text-[#B7F229]" />}
                      </div>
                      <span className="text-[10px] font-normal opacity-80 block">Venta rápida sin ficha</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderCustomerType('member')}
                      className={`p-3 rounded-[16px] border text-left font-bold transition cursor-pointer ${
                        orderCustomerType === 'member'
                          ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229]/15 dark:border-[#B7F229] dark:text-[#B7F229]'
                          : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span>Socio del Club</span>
                        {orderCustomerType === 'member' && <Check className="w-4 h-4 text-[#B7F229]" />}
                      </div>
                      <span className="text-[10px] font-normal opacity-80 block">Permite cargo en monedero</span>
                    </button>
                  </div>

                  {orderCustomerType === 'member' && (
                    <select
                      value={selectedCustomer?.id || ''}
                      onChange={(e) => {
                        const found = shopCustomers.find((c) => c.id === e.target.value);
                        setSelectedCustomer(found || null);
                      }}
                      className="w-full min-h-[44px] px-3 py-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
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

                <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>2. Seleccionar Artículos</span>
                    </h3>
                    <span className="text-xs text-slate-400">Pulsa + para añadir</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-[#1A314D] max-h-80 overflow-y-auto">
                    {productList.map((product) => {
                      const isOutOfStock = product.stock <= 0;
                      return (
                        <div
                          key={product.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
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
                              <div className="text-[11px] text-[#64748B] tabular-nums">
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
                                : 'bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#B7F229] dark:hover:bg-[#a3db20] text-white dark:text-[#0B1A2D] cursor-pointer'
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

                <div className="p-5 rounded-[22px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#8B5CF6]" />
                    <span>3. Método de Cobro</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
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
                              : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-[11px]">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isMultiVenue && (
                    <select
                      value={orderVenue}
                      onChange={(e) => setOrderVenue(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] rounded-[15px] text-xs font-medium text-[#0B1A2D] dark:text-white"
                    >
                      <option value="venue-san-mateo">Sede Narón</option>
                      <option value="venue-coruna">Sede A Coruña</option>
                      <option value="venue-santiago">Sede Santiago</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Derecha: Ticket */}
              <div className="lg:col-span-5 p-5 sm:p-6 rounded-[20px] bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] shadow-2xs space-y-4 lg:sticky lg:top-20">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1A314D] pb-3">
                  <h3 className="text-base font-bold text-[#0B1A2D] dark:text-white flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#8B5CF6]" />
                    <span>Resumen del Pedido</span>
                  </h3>
                  <span className="text-xs tabular-nums font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                    {orderCart.reduce((a, b) => a + b.quantity, 0)} uds
                  </span>
                </div>

                {orderCart.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400 space-y-2">
                    <ShoppingBag className="w-8 h-8 mx-auto opacity-40" />
                    <div>Tu cesta está vacía.</div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="divide-y divide-slate-100 dark:divide-[#1A314D] max-h-60 overflow-y-auto">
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
                                className="w-5 h-5 rounded flex items-center justify-center font-bold cursor-pointer"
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
                                className="w-5 h-5 rounded flex items-center justify-center font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-[#1A314D] space-y-2 text-xs">
                      <div className="flex items-center justify-between text-[#64748B]">
                        <span>Descuento (€):</span>
                        <input
                          type="number"
                          min="0"
                          value={orderDiscount}
                          onChange={(e) => setOrderDiscount(Number(e.target.value))}
                          className="w-24 min-h-[40px] px-2.5 py-1.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] tabular-nums text-right"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-[#1A314D] text-sm font-bold">
                        <span>Total a Cobrar:</span>
                        <span className="text-xl tabular-nums font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
                          {formatEuro(
                            Math.max(
                              0,
                              orderCart.reduce((a, b) => a + b.product.price * b.quantity, 0) - orderDiscount
                            )
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {!lastCreatedOrderId && (
            <AdminFormFooter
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
              onCancel={handleBackFromNewOrder}
              submitLabel="Cobrar y Emitir Ticket"
              onSubmitClick={handleCompleteOrder}
              disabled={orderCart.length === 0}
            />
          )}
        </div>
      )}

        </>
      )}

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
                    ? 'danger'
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
                  taxId: selectedOrderDetail.memberNum ? `Socio #${selectedOrderDetail.memberNum}` : 'Cliente mostrador',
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
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#a6df17] text-[#0B1A2D] font-bold text-xs transition cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        }
      >
        {stockModalProduct && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-[16px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between">
              <span className="text-[#64748B] truncate pr-2">{stockModalProduct.name}</span>
              <span className="tabular-nums font-bold text-sm text-[#0B1A2D] dark:text-white shrink-0">
                {stockModalProduct.stock} uds
              </span>
            </div>

            {isMultiVenue && (
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sede</label>
                <select
                  value={stockAdjustmentVenue}
                  onChange={(e) => setStockAdjustmentVenue(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] text-[#0B1A2D] dark:text-white"
                >
                  {realVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.shortName || v.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Unidades (+ / -)
                </label>
                <input
                  type="number"
                  value={stockAdjustment}
                  onChange={(e) => setStockAdjustment(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] tabular-nums text-[#0B1A2D] dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Alerta mínima
                </label>
                <input
                  type="number"
                  min="1"
                  value={stockMinAlert}
                  onChange={(e) => setStockMinAlert(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2.5 bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] rounded-[15px] tabular-nums text-[#0B1A2D] dark:text-white"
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
