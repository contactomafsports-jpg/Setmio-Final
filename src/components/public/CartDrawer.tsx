import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import playerPadelImg from '../../assets/images/player_padel_action_1794872242959.jpg';
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag, ShieldCheck } from 'lucide-react';
import { formatEuro } from '../../lib/format';
import { getClubThemeCssVars } from '../../lib/clubTheme';
import { playerT } from '../../lib/playerI18n';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueShopping?: () => void;
  usePlayerCopy?: boolean;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onContinueShopping,
  usePlayerCopy = false,
}) => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    couponCode,
    discountPercent,
    applyCoupon,
    triggerDemoToast,
    currentTenant,
    adminLanguage,
  } = useApp();

  const ct = (key: string, params?: Record<string, string | number>, fallback?: string) =>
    usePlayerCopy ? playerT(adminLanguage, key, params, fallback) : (fallback ?? key);

  const [inputCoupon, setInputCoupon] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'pickup' | 'shipping'>('pickup');
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const shippingFee = fulfillmentType === 'shipping' && subtotal < 100 ? 5.95 : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon) return;
    applyCoupon(inputCoupon);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setIsCheckingOut(true);

    setTimeout(() => {
      setIsCheckingOut(false);
      clearCart();
      onClose();
      triggerDemoToast(
        usePlayerCopy
          ? ct('cart.orderDoneTitle', undefined, 'Pedido registrado (demostración)')
          : 'Pedido Realizado (Modo Demostración)',
        usePlayerCopy
          ? ct('cart.orderDoneDesc', { club: currentTenant.shortName || currentTenant.name }, `Pedido listo para recogida en ${currentTenant.shortName || currentTenant.name}.`)
          : `Pedido registrado para recogida en ${currentTenant.name}.`,
        'success'
      );
    }, 1200);
  };

  return (
    <div
      style={getClubThemeCssVars(currentTenant.branding)}
      className="fixed inset-0 z-50 overflow-hidden bg-[#071220]/75 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#0E2239] border-l border-slate-200/80 dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-100 flex flex-col transition-colors duration-200">
          {/* Header */}
          <div className="p-5 bg-slate-50 dark:bg-[#071220] border-b border-slate-200/80 dark:border-[#1A314D] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
              <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white tracking-tight">
                {usePlayerCopy ? ct('cart.title', undefined, 'Tu cesta') : 'Tu Cesta de Compra'}
              </h2>
              <span className="text-[11px] font-mono tabular-nums text-slate-500">({cart.length})</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-[#1A314D] mb-3" />
                <p className="text-sm font-semibold text-[#0B1A2D] dark:text-slate-200">
                  {usePlayerCopy ? ct('cart.emptyTitle', undefined, 'Tu cesta está vacía') : 'Tu cesta está vacía'}
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  {usePlayerCopy
                    ? ct('cart.emptyDesc', { club: currentTenant.shortName }, `Explora las palas, zapatillas y accesorios oficiales de ${currentTenant.shortName}.`)
                    : `Explora las palas, zapatillas y accesorios oficiales de ${currentTenant.shortName}.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onContinueShopping?.();
                  }}
                  className="mt-5 min-h-[40px] px-5 py-2 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-xs font-bold text-[var(--club-accent-ink)] transition cursor-pointer"
                >
                  {usePlayerCopy ? ct('cart.continueShopping', undefined, 'Seguir comprando') : 'Seguir Comprando'}
                </button>
              </div>
            ) : (
              cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200/80 dark:border-[#1A314D] flex gap-3 text-xs"
                >
                  <img
                    src={product.imageUrl || playerPadelImg}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = playerPadelImg;
                    }}
                    className="w-16 h-16 object-cover rounded-xl bg-slate-200 dark:bg-[#0E2239] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-semibold text-[#0B1A2D] dark:text-slate-100 line-clamp-2 break-words" title={product.name}>
                        {product.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="text-slate-400 hover:text-[var(--club-emphasis-light)] dark:hover:text-[var(--club-emphasis-dark)] p-1.5 rounded-full transition cursor-pointer shrink-0"
                        title={usePlayerCopy ? ct('cart.remove', undefined, 'Eliminar') : 'Eliminar'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className={`text-[11px] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] mt-0.5 tabular-nums font-semibold whitespace-nowrap ${usePlayerCopy ? '' : 'font-mono'}`}>
                      {formatEuro(product.price)}
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      <div className="flex items-center gap-1.5 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-full p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white rounded-full cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums font-bold text-[#0B1A2D] dark:text-white text-xs">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white rounded-full cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className={`font-bold text-[#0B1A2D] dark:text-slate-200 tabular-nums whitespace-nowrap ${usePlayerCopy ? '' : 'font-mono'}`}>
                        {formatEuro(product.price * quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout */}
          {cart.length > 0 && (
            <div className="p-5 bg-slate-50 dark:bg-[#071220] border-t border-slate-200/80 dark:border-[#1A314D] space-y-3.5 text-xs">
              <div className="flex rounded-full bg-slate-200/70 dark:bg-[#0E2239] p-1 border border-slate-200/80 dark:border-[#1A314D]">
                <button
                  type="button"
                  onClick={() => setFulfillmentType('pickup')}
                  className={`flex-1 min-h-[36px] py-1.5 text-center text-xs font-semibold rounded-full transition cursor-pointer ${
                    fulfillmentType === 'pickup'
                      ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-slate-200'
                  }`}
                >
                  {usePlayerCopy ? ct('cart.pickup', undefined, 'Recogida en club (Gratis)') : 'Recogida en Club (Gratis)'}
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType('shipping')}
                  className={`flex-1 min-h-[36px] py-1.5 text-center text-xs font-semibold rounded-full transition cursor-pointer ${
                    fulfillmentType === 'shipping'
                      ? 'bg-[var(--club-primary)] text-[var(--club-primary-ink)] dark:bg-[var(--club-accent)] dark:text-[var(--club-accent-ink)]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-slate-200'
                  }`}
                >
                  {usePlayerCopy ? ct('cart.shipping', undefined, 'Envío a domicilio') : 'Envío a Domicilio'}
                </button>
              </div>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-3 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={inputCoupon}
                    onChange={(e) => setInputCoupon(e.target.value)}
                    placeholder={usePlayerCopy ? ct('cart.couponPlaceholder', undefined, 'Cupón (ej.: SANMATEO10)') : 'Cupón (ej: SANMATEO10)'}
                    className="w-full min-h-[38px] pl-8 pr-3 py-1.5 bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] rounded-xl text-xs text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[var(--club-emphasis-light)] dark:focus:border-[var(--club-emphasis-dark)] uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[38px] px-4 py-1.5 rounded-full bg-white dark:bg-[#0E2239] border border-slate-200/80 dark:border-[#1A314D] hover:border-[var(--club-emphasis-light)] dark:hover:border-[var(--club-emphasis-dark)] text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs transition cursor-pointer"
                >
                  {usePlayerCopy ? ct('cart.apply', undefined, 'Aplicar') : 'Aplicar'}
                </button>
              </form>

              {couponCode && (
                <div className={`flex items-center justify-between text-[11px] text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums font-semibold px-3 py-1.5 rounded-lg bg-[var(--club-accent-tint)] border border-[var(--club-emphasis-light)]/30 dark:border-[var(--club-emphasis-dark)]/35 ${usePlayerCopy ? '' : 'font-mono'}`}>
                  <span>
                    {usePlayerCopy
                      ? ct('cart.couponApplied', { code: couponCode, percent: discountPercent }, `Cupón ${couponCode} (${discountPercent}%)`)
                      : `Cupón ${couponCode} (${discountPercent}%)`}
                  </span>
                  <span className="whitespace-nowrap">-{formatEuro(discountAmount)}</span>
                </div>
              )}

              <div className="space-y-1.5 pt-2 border-t border-slate-200/80 dark:border-[#1A314D] text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">
                    {usePlayerCopy ? ct('cart.subtotal', undefined, 'Subtotal') : 'Subtotal'}
                  </span>
                  <span className={`tabular-nums whitespace-nowrap ${usePlayerCopy ? '' : 'font-mono'}`}>{formatEuro(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]">
                    <span>{usePlayerCopy ? ct('cart.discount', undefined, 'Descuento') : 'Descuento'}</span>
                    <span className={`tabular-nums whitespace-nowrap ${usePlayerCopy ? '' : 'font-mono'}`}>-{formatEuro(discountAmount)}</span>
                  </div>
                )}
                {fulfillmentType === 'shipping' && (
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">
                      {usePlayerCopy ? ct('cart.shippingFee', undefined, 'Gastos de envío') : 'Gastos de envío'}
                    </span>
                    <span className={`tabular-nums whitespace-nowrap ${usePlayerCopy ? '' : 'font-mono'}`}>
                      {shippingFee === 0
                        ? (usePlayerCopy ? ct('cart.free', undefined, 'Gratis') : 'Gratis')
                        : formatEuro(shippingFee)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm text-[#0B1A2D] dark:text-white pt-2 border-t border-slate-200/80 dark:border-[#1A314D]">
                  <span>{usePlayerCopy ? ct('cart.total', undefined, 'Total estimado') : 'Total estimado'}</span>
                  <span className={`text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)] tabular-nums whitespace-nowrap ${usePlayerCopy ? '' : 'font-mono'}`}>{formatEuro(total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full min-h-[44px] py-3 rounded-full bg-[var(--club-accent)] hover:opacity-90 text-[var(--club-accent-ink)] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>
                  {isCheckingOut
                    ? (usePlayerCopy ? ct('cart.processing', undefined, 'Procesando pedido...') : 'Procesando Pedido...')
                    : (usePlayerCopy ? ct('cart.checkout', undefined, 'Finalizar pedido') : 'Finalizar Pedido')}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--club-emphasis-light)] dark:text-[var(--club-emphasis-dark)]" />
                <span>
                  {usePlayerCopy
                    ? ct('cart.demoNote', undefined, 'Modo demostración. No se realizará ningún cargo real.')
                    : 'Modo demostración. Ningún cargo real será aplicado.'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
