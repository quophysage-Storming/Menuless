import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { CheckCircle2, Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { Order, OrderType, PaymentMethod } from '../types';
import { DishImage } from './DishImage';

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenOrders: () => void;
}

const STATUS_LABELS: Record<Order['status'], { label: string; color: string; bg: string }> = {
  new: { label: 'Sent to kitchen', color: '#2E6B4E', bg: '#EBF5F0' },
  confirmed: { label: 'Confirmed', color: '#1D4ED8', bg: '#EFF6FF' },
  preparing: { label: 'Preparing your order', color: '#C2410C', bg: '#FFF7ED' },
  ready: { label: 'Ready for pickup / serving', color: '#15803D', bg: '#F0FDF4' },
  served: { label: 'Served', color: '#4B5563', bg: '#F3F4F6' },
  cancelled: { label: 'Cancelled', color: '#B91C1C', bg: '#FEF2F2' },
};

export const CartSheet: React.FC<CartSheetProps> = ({ open, onClose, onOpenOrders }) => {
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
    formatMoney,
    showToast,
  } = useMenuly();

  const [orderType, setOrderType] = useState<OrderType>(prefs.lastType || 'dine_in');
  const [table, setTable] = useState(prefs.lastTable || '');
  const [customer, setCustomer] = useState(prefs.name || '');
  const [phone, setPhone] = useState(prefs.lastPhone || '');
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>(prefs.lastPay || 'cash');
  const [shake, setShake] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [cashierAnim, setCashierAnim] = useState<object | null>(null);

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
    }
  }, [open, config.dineIn, config.takeaway, prefs.lastTable, prefs.name, prefs.lastPhone, prefs.lastType, prefs.lastPay]);

  useEffect(() => {
    if (placedOrderId && !cashierAnim) {
      fetch('/lottie/burger_cashier_lottie.json')
        .then((r) => r.json())
        .then((data) => setCashierAnim(data))
        .catch(() => undefined);
    }
  }, [placedOrderId, cashierAnim]);

  if (!open) return null;

  const placedOrder = placedOrderId ? orders.find((o) => o.id === placedOrderId) : null;
  const serviceFee = Number(((cartSubtotal * config.serviceFeePercent) / 100).toFixed(2));
  const total = Number((cartSubtotal + serviceFee).toFixed(2));

  const triggerShake = (msg: string) => {
    showToast(msg);
    setShake(true);
    window.setTimeout(() => setShake(false), 400);
  };

  const handleSubmit = () => {
    if (!config.orderingOpen) {
      triggerShake(config.closedMessage || 'Ordering is closed right now');
      return;
    }
    if (orderType === 'dine_in' && config.requireTable && !table.trim()) {
      triggerShake('Please enter your table number');
      return;
    }
    if (config.requirePhone && !phone.trim()) {
      triggerShake('Please enter your phone number');
      return;
    }
    if (config.minOrder > 0 && cartSubtotal < config.minOrder) {
      triggerShake(`Minimum order is ${formatMoney(config.minOrder)}`);
      return;
    }

    const order = placeOrder({
      type: orderType,
      table: table.trim(),
      customer: customer.trim() || 'Guest',
      phone: phone.trim(),
      note: note.trim(),
      payment,
    });
    if (order) {
      setNote('');
      setPlacedOrderId(order.id);
    }
  };

  const tableOptions = Array.from({ length: Math.max(0, config.tables) }, (_, idx) =>
    String(idx + 1)
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col max-h-[92vh] ${
          shake ? 'animate-shake' : ''
        }`}
      >
        {/* Top Handle & Header */}
        <div className="px-6 pt-3 pb-3 border-b border-[#F2F2F2] shrink-0">
          <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[20px] font-bold text-[#1B1B1B]">
              {placedOrder ? 'Order placed' : 'Checkout'}
            </h2>
            <div className="flex items-center gap-3">
              {!placedOrder && cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-[13px] font-bold text-[#E53935] hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] flex items-center justify-center text-[#1B1B1B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        {placedOrder ? (
          <div className="p-6 overflow-y-auto text-center">
            <div className="w-40 h-40 mx-auto flex items-center justify-center">
              {cashierAnim ? (
                <Lottie animationData={cashierAnim} loop autoplay className="w-full h-full" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[#EBF5F0] flex items-center justify-center text-[#2E6B4E]">
                  <CheckCircle2 size={44} />
                </div>
              )}
            </div>

            <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold"
              style={{
                backgroundColor: STATUS_LABELS[placedOrder.status].bg,
                color: STATUS_LABELS[placedOrder.status].color,
              }}
            >
              <span>{STATUS_LABELS[placedOrder.status].label}</span>
            </div>

            <h3 className="mt-4 text-[24px] font-bold text-[#1B1B1B]">
              Order #{placedOrder.code}
            </h3>
            <p className="mt-1.5 text-[14px] text-[#8E8E93]">
              {placedOrder.type === 'dine_in' && placedOrder.table
                ? `Dine-in · Table ${placedOrder.table}`
                : 'Takeaway order'}
              {' · '}
              {placedOrder.payment === 'momo' ? 'MoMo at counter' : 'Cash at counter'}
            </p>

            <div className="mt-5 rounded-2xl bg-[#FAFAFA] border border-[#F0F0F0] p-4 text-left space-y-2">
              {placedOrder.items.map((line) => (
                <div key={line.id} className="flex items-center justify-between text-sm">
                  <span className="text-[#1B1B1B] font-medium">
                    {line.qty}× {line.name}
                  </span>
                  <span className="text-[#1B1B1B] font-bold">{formatMoney(line.total)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#EAEAEA] flex items-center justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatMoney(placedOrder.total)}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="flex-1 h-12 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] text-[#1B1B1B] text-[14px] font-bold cursor-pointer"
              >
                Track order
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-12 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[14px] font-bold cursor-pointer"
              >
                Back to menu
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#F6F6F6] border border-[#ECECEC] mx-auto flex items-center justify-center text-[#2E6B4E]">
              <ShoppingCart size={34} strokeWidth={2} />
            </div>
            <h3 className="mt-5 text-[19px] font-bold text-[#1B1B1B]">Your cart is empty</h3>
            <p className="mt-1.5 text-[14px] text-[#8E8E93] max-w-xs mx-auto">
              Add something tasty from the menu and it will show up here.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-8 h-12 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold transition-colors cursor-pointer"
            >
              Browse the menu
            </button>
          </div>
        ) : (
          <>
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Order Type */}
              {(config.dineIn || config.takeaway) && (
                <div>
                  <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                    Order type
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {config.dineIn && (
                      <button
                        type="button"
                        onClick={() => setOrderType('dine_in')}
                        className={`h-11 rounded-full text-[14px] font-bold border transition-colors cursor-pointer ${
                          orderType === 'dine_in'
                            ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white'
                            : 'bg-white border-[#E6E6E6] text-[#1B1B1B] hover:bg-[#F6F6F6]'
                        }`}
                      >
                        Dine-in
                      </button>
                    )}
                    {config.takeaway && (
                      <button
                        type="button"
                        onClick={() => setOrderType('takeaway')}
                        className={`h-11 rounded-full text-[14px] font-bold border transition-colors cursor-pointer ${
                          orderType === 'takeaway'
                            ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white'
                            : 'bg-white border-[#E6E6E6] text-[#1B1B1B] hover:bg-[#F6F6F6]'
                        }`}
                      >
                        Takeaway
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Table & Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {orderType === 'dine_in' && (
                  <div>
                    <label className="block text-[13px] font-medium text-[#8E8E93] mb-1.5">
                      Table number {config.requireTable ? '*' : '(optional)'}
                    </label>
                    {tableOptions.length > 0 ? (
                      <select
                        value={table}
                        onChange={(e) => setTable(e.target.value)}
                        className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium text-[#1B1B1B] bg-white outline-none focus:border-[#2E6B4E]"
                      >
                        <option value="">Select table</option>
                        {tableOptions.map((t) => (
                          <option key={t} value={t}>
                            Table {t}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={table}
                        onChange={(e) => setTable(e.target.value)}
                        placeholder="e.g. 4"
                        className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium text-[#1B1B1B] outline-none focus:border-[#2E6B4E]"
                      />
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-medium text-[#8E8E93] mb-1.5">
                    Your name (optional)
                  </label>
                  <input
                    type="text"
                    value={customer}
                    onChange={(e) => setCustomer(e.target.value)}
                    placeholder="e.g. Kwame"
                    className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium text-[#1B1B1B] outline-none focus:border-[#2E6B4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-1.5">
                  Phone number {config.requirePhone ? '*' : '(optional)'}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 024 123 4567"
                  className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3 text-[14px] font-medium text-[#1B1B1B] outline-none focus:border-[#2E6B4E]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-1.5">
                  Notes for the kitchen (optional)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Allergies, no onions, extra sauce..."
                  className="w-full rounded-xl border border-[#D5D9DC] p-3 text-[14px] font-medium text-[#1B1B1B] outline-none focus:border-[#2E6B4E] resize-none"
                />
              </div>

              {/* Items */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[16px] font-bold text-[#1B1B1B]">Your order</h3>
                  <span className="text-[13px] text-[#8E8E93]">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="space-y-3">
                  {cart.map((line) => (
                    <div
                      key={line.id}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FAFAFA] border border-[#F0F0F0]"
                    >
                      <div className="w-14 h-14 rounded-xl bg-white border border-[#F0F0F0] flex items-center justify-center shrink-0">
                        <DishImage
                          item={{
                            id: line.id,
                            name: line.name,
                            category: line.category,
                            image: line.image,
                          }}
                          size={48}
                          glow="none"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-bold text-[#1B1B1B] truncate">
                          {line.name}
                        </p>
                        <p className="text-[12px] text-[#8E8E93]">
                          {formatMoney(line.price)} each
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease ${line.name}`}
                            onClick={() => setCartQty(line.id, line.qty - 1)}
                            className="w-7 h-7 rounded-full bg-white border border-[#E6E6E6] text-[#1B1B1B] flex items-center justify-center hover:bg-[#ECECEC] cursor-pointer"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-4 text-center text-[13px] font-bold text-[#1B1B1B]">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${line.name}`}
                            onClick={() => setCartQty(line.id, line.qty + 1)}
                            className="w-7 h-7 rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] cursor-pointer"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <span className="text-[13px] font-bold text-[#1B1B1B]">
                          {formatMoney(line.price * line.qty)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment */}
              <div>
                <label className="block text-[13px] font-medium text-[#8E8E93] mb-2">
                  Payment (pay at the counter)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPayment('cash')}
                    className={`h-11 rounded-full text-[14px] font-bold border transition-colors cursor-pointer ${
                      payment === 'cash'
                        ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white'
                        : 'bg-white border-[#E6E6E6] text-[#1B1B1B] hover:bg-[#F6F6F6]'
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayment('momo')}
                    className={`h-11 rounded-full text-[14px] font-bold border transition-colors cursor-pointer ${
                      payment === 'momo'
                        ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white'
                        : 'bg-white border-[#E6E6E6] text-[#1B1B1B] hover:bg-[#F6F6F6]'
                    }`}
                  >
                    Momo
                  </button>
                </div>
              </div>

              {/* Summary */}
              <div className="rounded-2xl border border-[#EAEAEA] p-4 space-y-2">
                <div className="flex items-center justify-between text-[14px] text-[#8E8E93]">
                  <span>Subtotal</span>
                  <span className="text-[#1B1B1B] font-medium">{formatMoney(cartSubtotal)}</span>
                </div>
                {config.serviceFeePercent > 0 && (
                  <div className="flex items-center justify-between text-[14px] text-[#8E8E93]">
                    <span>Service fee ({config.serviceFeePercent}%)</span>
                    <span className="text-[#1B1B1B] font-medium">{formatMoney(serviceFee)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#F2F2F2] flex items-center justify-between text-[17px] font-bold text-[#1B1B1B]">
                  <span>Total</span>
                  <span>{formatMoney(total)}</span>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="px-6 py-4 border-t border-[#F2F2F2] bg-white rounded-b-[28px] flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[12px] text-[#8E8E93]">Total</p>
                <p className="text-[20px] font-bold text-[#1B1B1B]">{formatMoney(total)}</p>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 max-w-[220px] h-12 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold transition-colors cursor-pointer"
              >
                Place order
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
