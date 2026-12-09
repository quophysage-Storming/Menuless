import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { CheckCircle2, ShoppingCart } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { Order, OrderType, PaymentMethod } from '../types';
import { DishImage } from './DishImage';

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
}

const STATUS_LABELS: Record<Order['status'], { label: string; color: string; bg: string }> = {
  new: { label: 'Order received', color: '#1B1B1B', bg: '#F6F6F6' },
  confirmed: { label: 'Confirmed by kitchen', color: '#1D4ED8', bg: '#EFF6FF' },
  preparing: { label: 'Preparing your order', color: '#C2410C', bg: '#FFF7ED' },
  ready: { label: 'Ready!', color: '#15803D', bg: '#F0FDF4' },
  served: { label: 'Served', color: '#4B5563', bg: '#F3F4F6' },
  cancelled: { label: 'Cancelled', color: '#E53935', bg: '#FEF2F2' },
};

export const CartSheet: React.FC<CartSheetProps> = ({ open, onClose }) => {
  const {
    config,
    cart,
    orders,
    prefs,
    cartCount,
    cartSubtotal,
    setCartQty,
    clearCart,
    placeOrder,
    updateOrderStatus,
    formatMoney,
    showToast,
  } = useMenuly();

  const [orderType, setOrderType] = useState<OrderType>(prefs.lastType || 'dine_in');
  const [table, setTable] = useState(prefs.lastTable || '');
  const [customer, setCustomer] = useState(prefs.name || '');
  const [phone, setPhone] = useState(prefs.lastPhone || '');
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>(prefs.lastPay || 'cash');
  const [shakeField, setShakeField] = useState<'table' | 'phone' | 'sheet' | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [cashierAnim, setCashierAnim] = useState<object | null>(null);
  const [sending, setSending] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setOrderType(
        !config.dineIn && config.takeaway
          ? 'takeaway'
          : config.dineIn && !config.takeaway
            ? 'dine_in'
            : prefs.lastType || 'dine_in'
      );
      setTable(prefs.lastTable || '');
      setCustomer(prefs.name || '');
      setPhone(prefs.lastPhone || '');
      setPayment(prefs.lastPay || 'cash');
      setPlacedOrderId(null);
      setSending(false);
      setConfirmClearOpen(false);
    }
  }, [
    open,
    config.dineIn,
    config.takeaway,
    prefs.lastTable,
    prefs.name,
    prefs.lastPhone,
    prefs.lastType,
    prefs.lastPay,
  ]);

  useEffect(() => {
    if (placedOrderId && !cashierAnim) {
      fetch('/lottie/burger_cashier_lottie.json')
        .then((r) => r.json())
        .then((data) => setCashierAnim(data))
        .catch(() => undefined);
    }
  }, [placedOrderId, cashierAnim]);

  useEffect(() => {
    if (!open || !placedOrderId) return undefined;
    const rawDb =
      new URLSearchParams(window.location.search).get('db')?.trim() ||
      (import.meta.env?.VITE_FIREBASE_DATABASE_URL as string | undefined)?.trim() ||
      '';
    if (!rawDb) return undefined;
    const cleaned = rawDb.replace(/\/+$/, '');
    const base = cleaned.startsWith('http') ? cleaned : `https://${cleaned}`;
    const root = (
      (import.meta.env?.VITE_MENULY_ROOT_PATH as string | undefined)?.trim() || 'menuly'
    ).replace(/^\/+|\/+$/g, '');
    const url = `${base}/${root}/orders/${placedOrderId}/status.json`;

    let es: EventSource | null = null;
    try {
      es = new EventSource(url);
      const handleEvent = (ev: MessageEvent) => {
        try {
          const parsed = JSON.parse(ev.data) as { data?: unknown };
          if (typeof parsed.data === 'string') {
            const st = parsed.data as Order['status'];
            if (st in STATUS_LABELS) {
              updateOrderStatus(placedOrderId, st);
            }
          }
        } catch {
          // ignore malformed status update
        }
      };
      es.addEventListener('put', handleEvent as EventListener);
      es.addEventListener('patch', handleEvent as EventListener);
    } catch {
      // ignore SSE unsupported
    }
    return () => {
      if (es) es.close();
    };
  }, [open, placedOrderId]);

  if (!open) return null;

  const placedOrder = placedOrderId ? orders.find((o) => o.id === placedOrderId) : null;
  const serviceFee = Number(((cartSubtotal * config.serviceFeePercent) / 100).toFixed(2));
  const total = Number((cartSubtotal + serviceFee).toFixed(2));
  const hasRemoteDb = Boolean(
    typeof window !== 'undefined' &&
      (new URLSearchParams(window.location.search).get('db') ||
        (import.meta.env?.VITE_FIREBASE_DATABASE_URL as string | undefined))
  );

  const triggerShake = (field: 'table' | 'phone' | 'sheet', msg: string) => {
    showToast(msg);
    setShakeField(field);
    window.setTimeout(() => setShakeField(null), 400);
  };

  const handleSubmit = () => {
    if (sending) return;
    if (!config.orderingOpen) {
      triggerShake('sheet', config.closedMessage || 'Ordering is closed right now');
      return;
    }
    if (orderType === 'dine_in' && config.requireTable && !table.trim()) {
      triggerShake('table', 'Please enter your table number');
      return;
    }
    if (orderType === 'dine_in' && config.tables > 0 && table.trim().length > 0) {
      const n = Number.parseInt(table.trim(), 10);
      if (!Number.isFinite(n) || String(n) !== table.trim() || n < 1 || n > config.tables) {
        triggerShake('table', `Tables are numbered 1 to ${config.tables}`);
        return;
      }
    }
    const digits = phone.replace(/[^0-9]/g, '');
    const phoneBad =
      phone.trim().length === 0
        ? config.requirePhone
        : digits.length < 9 || digits.length > 13;
    if (phoneBad) {
      triggerShake(
        'phone',
        phone.trim().length === 0
          ? 'Please enter your phone number'
          : 'Please enter a valid phone number'
      );
      return;
    }
    if (config.minOrder > 0 && cartSubtotal < config.minOrder) {
      triggerShake('sheet', `Minimum order is ${formatMoney(config.minOrder)}`);
      return;
    }

    setSending(true);
    const order = placeOrder({
      type: orderType,
      table: table.trim(),
      customer: customer.trim() || 'Guest',
      phone: phone.trim(),
      note: note.trim(),
      payment,
    });
    setSending(false);
    if (order) {
      setNote('');
      setPlacedOrderId(order.id);
    }
  };

  const blocked =
    !config.orderingOpen || (config.minOrder > 0 && cartSubtotal < config.minOrder);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col max-h-[90vh] ${
          shakeField === 'sheet' ? 'animate-shake' : ''
        }`}
      >
        {/* Top Handle & Header (matches Checkout in menuless_user.swb) */}
        <div className="px-6 pt-3 pb-2 shrink-0">
          <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-bold text-[#1B1B1B]">Checkout</h2>
            {!placedOrder && cart.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="text-[13px] font-medium text-[#E53935] hover:underline py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Order Placed Success View */}
        {placedOrder ? (
          <div className="px-6 pb-7 pt-2 overflow-y-auto text-center">
            <div className="h-[190px] w-full flex items-center justify-center">
              {cashierAnim ? (
                <Lottie animationData={cashierAnim} loop autoplay className="h-full" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[#E8F1EC] flex items-center justify-center text-[#2E6B4E]">
                  <CheckCircle2 size={44} />
                </div>
              )}
            </div>

            <h3 className="mt-1.5 text-[24px] font-bold text-[#1B1B1B]">Order placed! 🎉</h3>
            <p className="mt-2 text-[15px] text-[#8E8E93]">
              {placedOrder.type === 'dine_in'
                ? placedOrder.table
                  ? `We’ll bring everything to table ${placedOrder.table}.`
                  : 'We’ll bring everything to your table.'
                : 'We’ll let you know when it is ready for pickup.'}
            </p>

            <div className="mt-4 inline-block px-6 py-2.5 rounded-[16px] bg-[#E8F1EC] text-[#2E6B4E] text-[20px] font-bold">
              #{placedOrder.code}
            </div>

            <div className="mt-3.5">
              <span
                className="inline-block px-4 py-2 rounded-full text-[14px] font-medium"
                style={{
                  backgroundColor: STATUS_LABELS[placedOrder.status].bg,
                  color: STATUS_LABELS[placedOrder.status].color,
                }}
              >
                {STATUS_LABELS[placedOrder.status].label}
              </span>
            </div>

            <p className="mt-3.5 text-[13px] text-[#8E8E93]">
              {hasRemoteDb
                ? 'This updates live while the kitchen works on your order.'
                : 'Demo mode: this order was not sent to a kitchen.'}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 px-9 h-[54px] rounded-[28px] bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold cursor-pointer"
            >
              Back to menu
            </button>
          </div>
        ) : cart.length === 0 ? (
          /* Empty Cart View — real vector ShoppingCart icon instead of cart img */
          <div className="py-12 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#F6F6F6] border border-[#E6E6E6] mx-auto flex items-center justify-center text-[#2E6B4E]">
              <ShoppingCart size={34} strokeWidth={2} />
            </div>
            <h3 className="mt-5 text-[18px] font-bold text-[#1B1B1B]">Your cart is empty</h3>
            <p className="mt-1.5 text-[14px] text-[#8E8E93] max-w-xs mx-auto">
              Add something tasty from the menu and it will show up here.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-8 h-[50px] rounded-[28px] bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold transition-colors cursor-pointer"
            >
              Browse the menu
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 pb-6 pt-1 overflow-y-auto flex-1">
              {/* Notice Banner */}
              {(!config.orderingOpen ||
                (config.minOrder > 0 && cartSubtotal < config.minOrder)) && (
                <div className="mb-3 rounded-2xl bg-[#FFF3EE] border border-[#FFD7CC] px-4 py-2.5 text-[13px] text-[#E53935] font-medium">
                  {!config.orderingOpen
                    ? config.closedMessage || 'Ordering is closed right now.'
                    : `Minimum order is ${formatMoney(config.minOrder)}.`}
                </div>
              )}

              {/* Order Type (Dine in / Takeaway) */}
              {config.dineIn && config.takeaway && (
                <div className="mt-2">
                  <p className="text-[13px] font-medium text-[#8E8E93] mb-2">Order type</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setOrderType('dine_in')}
                      className={`h-[48px] rounded-[27px] text-[14px] border transition-colors cursor-pointer ${
                        orderType === 'dine_in'
                          ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white font-bold'
                          : 'bg-white border-[#E6E6E6] text-[#1B1B1B] font-medium hover:bg-[#F6F6F6]'
                      }`}
                    >
                      Dine in
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('takeaway')}
                      className={`h-[48px] rounded-[27px] text-[14px] border transition-colors cursor-pointer ${
                        orderType === 'takeaway'
                          ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white font-bold'
                          : 'bg-white border-[#E6E6E6] text-[#1B1B1B] font-medium hover:bg-[#F6F6F6]'
                      }`}
                    >
                      Takeaway
                    </button>
                  </div>
                </div>
              )}

              {/* Table number */}
              {orderType === 'dine_in' && (
                <div className={`mt-4 ${shakeField === 'table' ? 'animate-shake' : ''}`}>
                  <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                    Table number
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    value={table}
                    onChange={(e) => setTable(e.target.value)}
                    placeholder={
                      config.tables > 0 ? `Table number (1–${config.tables})` : 'Table number'
                    }
                    className="w-full h-[52px] rounded-[14px] border border-[#D5D9DC] px-4 text-[15px] font-medium text-[#1B1B1B] placeholder:text-[#9A9A9A] outline-none focus:border-[#2E6B4E]"
                  />
                </div>
              )}

              {/* Your name */}
              <div className="mt-4">
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                  Your name
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Optional"
                  className="w-full h-[52px] rounded-[14px] border border-[#D5D9DC] px-4 text-[15px] font-medium text-[#1B1B1B] placeholder:text-[#9A9A9A] outline-none focus:border-[#2E6B4E]"
                />
              </div>

              {/* Phone number */}
              <div className={`mt-4 ${shakeField === 'phone' ? 'animate-shake' : ''}`}>
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                  {config.requirePhone ? 'Phone number' : 'Phone number (optional)'}
                </label>
                <input
                  type="tel"
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 024 123 4567"
                  className="w-full h-[52px] rounded-[14px] border border-[#D5D9DC] px-4 text-[15px] font-medium text-[#1B1B1B] placeholder:text-[#9A9A9A] outline-none focus:border-[#2E6B4E]"
                />
              </div>

              {/* Notes for the kitchen */}
              <div className="mt-4">
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                  Notes for the kitchen (optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={140}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Allergies, no onions, extra sauce..."
                  className="w-full rounded-[14px] border border-[#D5D9DC] px-4 py-3 text-[15px] font-medium text-[#1B1B1B] placeholder:text-[#9A9A9A] outline-none focus:border-[#2E6B4E] resize-none"
                />
              </div>

              {/* Your order items */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[16px] font-bold text-[#1B1B1B]">Your order</h3>
                  <span className="text-[13px] font-medium text-[#8E8E93]">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="divide-y divide-[#E6E6E6]">
                  {cart.map((line) => (
                    <div key={line.id} className="py-3 flex items-center gap-3">
                      <div className="w-[64px] h-[64px] rounded-[18px] bg-[#F6F6F6] flex items-center justify-center shrink-0">
                        <DishImage
                          item={{
                            id: line.id,
                            name: line.name,
                            category: line.category,
                            image: line.image,
                          }}
                          size={54}
                          glow="none"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-bold text-[#1B1B1B] line-clamp-2 leading-snug">
                          {line.name}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#8E8E93]">
                          {formatMoney(line.price)} each
                        </p>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <div className="flex items-center">
                          <button
                            type="button"
                            aria-label={`Decrease ${line.name}`}
                            onClick={() => setCartQty(line.id, line.qty - 1)}
                            className="w-[30px] h-[30px] rounded-full bg-[#F6F6F6] text-[#1B1B1B] flex items-center justify-center hover:bg-[#EAEAEA] cursor-pointer"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M5 11h14v2H5z" />
                            </svg>
                          </button>
                          <span className="w-[30px] text-center text-[15px] font-bold text-[#1B1B1B]">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${line.name}`}
                            onClick={() => setCartQty(line.id, line.qty + 1)}
                            className="w-[30px] h-[30px] rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] cursor-pointer"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                            </svg>
                          </button>
                        </div>
                        <span className="mt-2 text-[14px] font-bold text-[#1B1B1B]">
                          {formatMoney(line.price * line.qty)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment */}
              <div className="mt-4">
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                  Payment (pay at the counter)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPayment('cash')}
                    className={`h-[48px] rounded-[27px] text-[14px] border transition-colors cursor-pointer ${
                      payment === 'cash'
                        ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white font-bold'
                        : 'bg-white border-[#E6E6E6] text-[#1B1B1B] font-medium hover:bg-[#F6F6F6]'
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayment('momo')}
                    className={`h-[48px] rounded-[27px] text-[14px] border transition-colors cursor-pointer ${
                      payment === 'momo'
                        ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white font-bold'
                        : 'bg-white border-[#E6E6E6] text-[#1B1B1B] font-medium hover:bg-[#F6F6F6]'
                    }`}
                  >
                    Momo
                  </button>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-5 rounded-[20px] border border-[#E6E6E6] bg-white px-[18px] py-4 space-y-2.5">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#8E8E93]">Subtotal</span>
                  <span className="font-medium text-[#1B1B1B]">{formatMoney(cartSubtotal)}</span>
                </div>
                {config.serviceFeePercent > 0 && (
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#8E8E93]">Service charge</span>
                    <span className="font-medium text-[#1B1B1B]">{formatMoney(serviceFee)}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-[#E6E6E6] flex items-center justify-between">
                  <span className="text-[16px] font-bold text-[#1B1B1B]">Total</span>
                  <span className="text-[18px] font-bold text-[#1B1B1B]">{formatMoney(total)}</span>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="border-t border-[#E6E6E6] bg-white rounded-b-[28px] px-6 py-3.5 flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[12px] font-medium text-[#8E8E93]">Total</p>
                <p className="text-[20px] font-bold text-[#1B1B1B]">{formatMoney(total)}</p>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className={`min-w-[150px] h-[54px] px-7 rounded-[28px] bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[16px] font-bold transition-colors cursor-pointer ${
                  blocked || sending ? 'opacity-50' : 'opacity-100'
                }`}
              >
                {sending
                  ? 'Placing order…'
                  : !config.orderingOpen
                    ? 'Ordering closed'
                    : 'Place order'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Confirm Clear Cart Dialog (matches sheets.confirm in menuless_user.swb) */}
      {confirmClearOpen && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setConfirmClearOpen(false);
          }}
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[28px] p-6 shadow-2xl"
          >
            <h3 className="text-[19px] font-bold text-[#1B1B1B]">Clear your cart?</h3>
            <p className="mt-2 text-[14px] text-[#8E8E93] leading-snug">
              All dishes will be removed from this order.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="h-[50px] rounded-[28px] bg-[#F6F6F6] hover:bg-[#ECECEC] text-[#1B1B1B] text-[15px] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setConfirmClearOpen(false);
                }}
                className="h-[50px] rounded-[28px] bg-[#E53935] hover:bg-[#C62828] text-white text-[15px] font-bold cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
