import React from 'react';
import { Heart, Plus, X } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { MenuItem } from '../types';
import { HeartButton } from './DishCards';
import { DishImage } from './DishImage';

interface FavouritesSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenDish: (item: MenuItem) => void;
}

export const FavouritesSheet: React.FC<FavouritesSheetProps> = ({
  open,
  onClose,
  onOpenDish,
}) => {
  const { items, favorites, addToCart, formatMoney } = useMenuly();

  if (!open) return null;

  const favItems = items.filter((i) => favorites.includes(i.id));

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="px-6 pt-3 pb-3 border-b border-[#F2F2F2] shrink-0">
          <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[20px] font-bold text-[#1B1B1B]">Favourites</h2>
              {favItems.length > 0 && (
                <span className="text-[13px] font-medium text-[#8E8E93]">
                  {favItems.length} {favItems.length === 1 ? 'dish' : 'dishes'}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close favourites"
              className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] flex items-center justify-center text-[#1B1B1B] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        {favItems.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#FFF5F5] border border-[#FFE0E0] mx-auto flex items-center justify-center text-[#E53935]">
              <Heart size={34} strokeWidth={2} />
            </div>
            <h3 className="mt-5 text-[19px] font-bold text-[#1B1B1B]">No favourites yet</h3>
            <p className="mt-1.5 text-[14px] text-[#8E8E93] max-w-xs mx-auto">
              Tap the heart on any dish and it will be saved here.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-8 h-12 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold transition-colors cursor-pointer"
            >
              Explore menu
            </button>
          </div>
        ) : (
          <div className="p-5 overflow-y-auto space-y-3">
            {favItems.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onClose();
                  onOpenDish(item);
                }}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAFAFA] border border-[#F0F0F0] hover:border-[#D5D9DC] transition-colors cursor-pointer"
              >
                <div className="w-16 h-16 rounded-xl bg-white border border-[#F0F0F0] flex items-center justify-center shrink-0">
                  <DishImage item={item} size={56} glow="none" />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-[15px] font-bold text-[#1B1B1B] truncate">{item.name}</h4>
                  <p className="text-[12px] text-[#8E8E93] truncate">{item.description}</p>
                  <p className="mt-1 text-[14px] font-bold text-[#1B1B1B]">
                    {formatMoney(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <HeartButton itemId={item.id} size={18} />
                  <button
                    type="button"
                    aria-label={`Add ${item.name} to cart`}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(item, 1);
                    }}
                    className="w-9 h-9 rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
