import React, { useEffect, useState } from 'react';
import { Clock, Flame, Minus, Plus, Star, X } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { MenuItem } from '../types';
import { HeartButton } from './DishCards';
import { DishImage } from './DishImage';

interface DishDetailSheetProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const DishDetailSheet: React.FC<DishDetailSheetProps> = ({ item, onClose }) => {
  const { categories, config, addToCart, formatMoney } = useMenuly();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [item?.id]);

  if (!item) return null;

  const categoryName = categories.find((c) => c.id === item.category)?.name || item.category;
  const totalPrice = item.price * qty;

  const handleAdd = () => {
    addToCart(item, qty);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] px-6 pb-6 pt-3 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="relative flex items-center justify-center pt-2 pb-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="hidden sm:flex absolute top-0 left-0 w-9 h-9 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] items-center justify-center text-[#1B1B1B] cursor-pointer"
          >
            <X size={18} />
          </button>

          <DishImage item={item} size={176} glow="orange" />

          <div className="absolute top-0 right-0">
            <HeartButton itemId={item.id} size={22} />
          </div>
        </div>

        <div className="mt-3 flex items-start justify-between gap-4">
          <h2 className="text-[22px] font-bold text-[#1B1B1B] leading-tight">{item.name}</h2>
          <div className="text-right shrink-0">
            {item.oldPrice && item.oldPrice > item.price && (
              <div className="text-xs text-[#9A9A9A] line-through">
                {formatMoney(item.oldPrice)}
              </div>
            )}
            <div className="flex items-baseline gap-0.5">
              <span className="text-[14px] font-medium text-[#1B1B1B]">{config.currency}</span>
              <span className="text-[22px] font-bold text-[#1B1B1B]">
                {item.price.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Info Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {categoryName && (
            <span className="px-3 py-1 rounded-full bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium">
              {categoryName}
            </span>
          )}
          {item.rating > 0 && (
            <span className="px-3 py-1 rounded-full bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium flex items-center gap-1">
              <Star size={13} className="text-[#F59E0B] fill-[#F59E0B]" />
              <span>{item.rating.toFixed(1)}</span>
            </span>
          )}
          {item.calories > 0 && (
            <span className="px-3 py-1 rounded-full bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium flex items-center gap-1">
              <Flame size={13} className="text-[#F97316]" />
              <span>{item.calories} kcal</span>
            </span>
          )}
          {item.prepTime > 0 && (
            <span className="px-3 py-1 rounded-full bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium flex items-center gap-1">
              <Clock size={13} className="text-[#8E8E93]" />
              <span>{item.prepTime} min</span>
            </span>
          )}
        </div>

        {/* Description */}
        {item.description && (
          <p className="mt-4 text-[14px] leading-relaxed text-[#707075]">{item.description}</p>
        )}

        {/* Action Bar */}
        <div className="mt-6 pt-2 flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={!item.available || qty <= 1}
              className="w-11 h-11 rounded-full bg-[#F5F5F5] text-[#1B1B1B] flex items-center justify-center disabled:opacity-40 hover:bg-[#EAEAEA] cursor-pointer"
            >
              <Minus size={17} />
            </button>
            <span className="w-6 text-center text-[16px] font-bold text-[#1B1B1B]">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              disabled={!item.available}
              className="w-11 h-11 rounded-full bg-[#121212] text-white flex items-center justify-center disabled:opacity-40 hover:bg-[#2E6B4E] cursor-pointer"
            >
              <Plus size={17} />
            </button>
          </div>

          <button
            type="button"
            disabled={!item.available || !config.orderingOpen}
            onClick={handleAdd}
            className="flex-1 h-12 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] disabled:bg-[#B8C4BE] text-white text-[15px] font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer px-4"
          >
            {!item.available ? (
              <span>Sold out</span>
            ) : !config.orderingOpen ? (
              <span>Ordering closed</span>
            ) : (
              <>
                <span>Add to cart</span>
                <span>{formatMoney(totalPrice)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
