import React from 'react';
import { ClipboardList, X } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { Order } from '../types';

interface OrdersSheetProps {
  open: boolean;
  onClose: () => void;
}

const STATUS_BADGE: Record<Order['status'], { label: string; color: string; bg: string }> = {
  new: { label: 'New', color: '#2E6B4E', bg: '#EBF5F0' },
  confirmed: { label: 'Confirmed', color: '#1D4ED8', bg: '#EFF6FF' },
  preparing: { label: 'Preparing', color: '#C2410C', bg: '#FFF7ED' },
  ready: { label: 'Ready', color: '#15803D', bg: '#F0FDF4' },
  served: { label: 'Served', color: '#4B5563', bg: '#F3F4F6' },
  cancelled: { label: 'Cancelled', color: '#B91C1C', bg: '#FEF2F2' },
};

export const OrdersSheet: React.FC<OrdersSheetProps> = ({ open, onClose }) => {
  const { orders, formatMoney } = useMenuly();

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col max-h-[85vh]"
      >
        <div className="px-6 pt-3 pb-3 border-b border-[#F2F2F2] shrink-0">
          <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-bold text-[#1B1B1B]">My orders</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close orders"
              className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] flex items-center justify-center text-[#1B1B1B] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#F6F6F6] border border-[#ECECEC] mx-auto flex items-center justify-center text-[#2E6B4E]">
              <ClipboardList size={32} />
            </div>
            <h3 className="mt-5 text-[18px] font-bold text-[#1B1B1B]">No orders yet</h3>
            <p className="mt-1.5 text-[14px] text-[#8E8E93]">
              Place an order from the menu to track its kitchen status here.
            </p>
          </div>
        ) : (
          <div className="p-5 overflow-y-auto space-y-3.5">
            {orders.map((order) => {
              const badge = STATUS_BADGE[order.status];
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#ECECEC] p-4 bg-[#FAFAFA]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[16px] font-bold text-[#1B1B1B]">Order #{order.code}</p>
                      <p className="text-[12px] text-[#8E8E93]">
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {' · '}
                        {order.type === 'dine_in' && order.table
                          ? `Table ${order.table}`
                          : 'Takeaway'}
                      </p>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ backgroundColor: badge.bg, color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#ECECEC] space-y-1">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-[13px]">
                        <span className="text-[#1B1B1B]">
                          {item.qty}× {item.name}
                        </span>
                        <span className="font-medium text-[#1B1B1B]">
                          {formatMoney(item.total)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#ECECEC] flex items-center justify-between text-[14px] font-bold text-[#1B1B1B]">
                    <span>Total ({order.payment.toUpperCase()})</span>
                    <span>{formatMoney(order.total)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
