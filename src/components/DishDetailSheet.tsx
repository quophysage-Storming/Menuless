import React, { useEffect, useState } from 'react';
import { Clock, Flame, X } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { MenuItem } from '../types';
import { HeartButton, PriceStack } from './DishCards';
import { DishImage } from './DishImage';
import { VectorXmlIcon } from './VectorXmlIcon';

interface DishDetailSheetProps {
  item: MenuItem | null;
  onClose: () => void;
  onItemAdded?: () => void;
}

export const DishDetailSheet: React.FC<DishDetailSheetProps> = ({
  item,
  onClose,
  onItemAdded,
}) => {
  const { categories, config, getCartQty, addToCart, setCartQty, formatMoney, showToast } =
    useMenuly();

  const existingQty = item ? getCartQty(item.id) : 0;
  const inCart = existingQty > 0;
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (item) {
      const current = getCartQty(item.id);
      setQty(Math.max(1, current));
    }
  }, [item?.id]);

  if (!item) return null;

  const categoryName = categories.find((c) => c.id === item.category)?.name || item.category;
  const totalPrice = item.price * qty;

  const handleAction = () => {
    if (!item.available) return;
    if (!config.orderingOpen) {
      showToast(config.closedMessage || 'Ordering is closed right now');
      return;
    }
    if (inCart) {
      setCartQty(item.id, qty);
      showToast(`Updated ${item.name} in cart`);
    } else {
      addToCart(item, qty);
    }
    if (onItemAdded) onItemAdded();
    onClose();
  };

  const handleRemove = () => {
    setCartQty(item.id, 0);
    showToast(`${item.name} removed from cart`);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] pb-5 pt-3 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-2 sm:hidden" />

        {/* Hero Box (matches sheets.item in menuless_user.swb) */}
        <div className="relative h-[200px] flex items-center justify-center mt-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="hidden sm:flex absolute top-2 left-5 w-9 h-9 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] items-center justify-center text-[#1B1B1B] cursor-pointer z-20"
          >
            <X size={18} />
          </button>

          <div
            className="w-[176px] h-[176px] rounded-full pointer-events-none absolute"
            style={{
              background: 'radial-gradient(circle, #FFD9A8 0%, rgba(255,217,168,0) 72%)',
            }}
          />

          <DishImage item={item} size={170} glow="none" />

          <div className="absolute top-1.5 right-4 z-20">
            <HeartButton itemId={item.id} size={22} />
          </div>
        </div>

        {/* Info Section */}
        <div className="px-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[22px] font-bold text-[#1B1B1B] leading-tight flex-1">
              {item.name}
            </h2>
            <div className="shrink-0">
              <PriceStack
                price={item.price}
                oldPrice={item.oldPrice}
                curSizeClass="text-[15px]"
                amtSizeClass="text-[22px]"
              />
            </div>
          </div>

          {/* Chips Row */}
          {(categoryName || item.rating > 0 || item.calories > 0 || item.prepTime > 0) && (
            <div className="mt-3 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-2 min-w-max">
                {categoryName && (
                  <span className="px-3 py-1.5 rounded-[14px] bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium whitespace-nowrap">
                    {categoryName}
                  </span>
                )}
                {item.rating > 0 && (
                  <span className="px-3 py-1.5 rounded-[14px] bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium whitespace-nowrap flex items-center gap-1">
                    <VectorXmlIcon name="star" size={12} filled className="text-[#F59E0B]" />
                    <span>{item.rating.toFixed(1)}</span>
                  </span>
                )}
                {item.calories > 0 && (
                  <span className="px-3 py-1.5 rounded-[14px] bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium whitespace-nowrap flex items-center gap-1">
                    <Flame size={12} className="text-[#F97316]" />
                    <span>{item.calories} kcal</span>
                  </span>
                )}
                {item.prepTime > 0 && (
                  <span className="px-3 py-1.5 rounded-[14px] bg-[#F6F6F6] text-[#1B1B1B] text-[12px] font-medium whitespace-nowrap flex items-center gap-1">
                    <Clock size={12} className="text-[#8E8E93]" />
                    <span>{item.prepTime} min</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          {item.description && (
            <p className="mt-3 text-[14px] leading-[1.35] text-[#8E8E93]">{item.description}</p>
          )}
        </div>

        {/* Action Row */}
        <div className={`px-6 pt-5 flex items-center gap-4 ${inCart ? 'pb-2' : 'pb-1'}`}>
          {item.available && (
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                className="w-[38px] h-[38px] rounded-full bg-[#F6F6F6] text-[#1B1B1B] flex items-center justify-center disabled:opacity-40 hover:bg-[#EAEAEA] cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5 11h14v2H5z" />
                </svg>
              </button>
              <span className="w-[36px] text-center text-[17px] font-bold text-[#1B1B1B]">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="w-[38px] h-[38px] rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                </svg>
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={!item.available}
            onClick={handleAction}
            className={`flex-1 h-[54px] rounded-[28px] bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer px-4 ${
              !item.available ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {!item.available ? (
              <span>Sold out</span>
            ) : (
              <>
                <span>{inCart ? 'Update cart' : 'Add to cart'}</span>
                <span>{formatMoney(totalPrice)}</span>
              </>
            )}
          </button>
        </div>

        {inCart && (
          <div className="px-6 pt-2 text-center">
            <button
              type="button"
              onClick={handleRemove}
              className="py-2 text-[13px] font-medium text-[#E53935] hover:underline cursor-pointer"
            >
              Remove from cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
