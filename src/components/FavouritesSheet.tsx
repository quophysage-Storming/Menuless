import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { MenuItem } from '../types';
import { HeartButton } from './DishCards';
import { DishImage } from './DishImage';
import { VectorXmlIcon } from './VectorXmlIcon';

interface FavouritesSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenDish: (item: MenuItem) => void;
  onItemAdded?: () => void;
}

export const FavouritesSheet: React.FC<FavouritesSheetProps> = ({
  open,
  onClose,
  onOpenDish,
  onItemAdded,
}) => {
  const { items, categories, config, favorites, addToCart, clearFavorites, formatMoney, showToast } =
    useMenuly();
  // Snapshot favourites when opened so an accidental un-heart can be undone before closing (matches Favs in menuless_user.swb)
  const [visibleIds, setVisibleIds] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      setVisibleIds(favorites);
    }
  }, [open]);

  if (!open) return null;

  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const favItems = items.filter((i) => visibleIds.includes(i.id));

  const handleAddOne = (item: MenuItem) => {
    if (!item.available) {
      showToast(`${item.name} is sold out`);
      return;
    }
    if (!config.orderingOpen) {
      showToast(config.closedMessage || 'Ordering is closed right now');
      return;
    }
    addToCart(item, 1);
    if (onItemAdded) onItemAdded();
    showToast(`${item.name} added to your order`);
  };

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
        <div className="px-6 pt-3 pb-2.5 shrink-0">
          <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-[20px] font-bold text-[#1B1B1B]">Favourites</h2>
              {favItems.length > 0 && (
                <span className="text-[13px] font-medium text-[#8E8E93]">
                  {favItems.length} {favItems.length === 1 ? 'dish' : 'dishes'}
                </span>
              )}
            </div>
            {favItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearFavorites();
                  setVisibleIds([]);
                }}
                className="text-[13px] font-medium text-[#E53935] hover:underline py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {favItems.length === 0 ? (
          /* Real vector Heart icon instead of heart image/emoji */
          <div className="py-12 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#FFF5F5] border border-[#FFE0E0] mx-auto flex items-center justify-center text-[#E53935]">
              <VectorXmlIcon name="heart" size={34} filled />
            </div>
            <h3 className="mt-5 text-[18px] font-bold text-[#1B1B1B]">No favourites yet</h3>
            <p className="mt-1.5 text-[14px] text-[#8E8E93] max-w-xs mx-auto">
              Tap the heart on any dish and it will be saved here.
            </p>
          </div>
        ) : (
          <div className="px-5 pb-5 overflow-y-auto divide-y divide-[#E6E6E6]">
            {favItems.map((item) => {
              const catName = catMap.get(item.category) || '';
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onClose();
                    onOpenDish(item);
                  }}
                  className="py-3 flex items-center gap-3 cursor-pointer"
                >
                  <div
                    className={`w-[64px] h-[64px] rounded-[18px] bg-[#F6F6F6] flex items-center justify-center shrink-0 ${
                      item.available ? 'opacity-100' : 'opacity-55'
                    }`}
                  >
                    <DishImage item={item} size={54} glow="none" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-[15px] font-bold text-[#1B1B1B] line-clamp-2 leading-snug">
                      {item.name}
                    </h4>
                    {catName && (
                      <p className="mt-0.5 text-[12px] text-[#8E8E93] truncate">{catName}</p>
                    )}
                    <p
                      className={`mt-1 text-[14px] font-bold ${
                        item.available ? 'text-[#1B1B1B]' : 'text-[#E53935]'
                      }`}
                    >
                      {item.available ? formatMoney(item.price) : 'Sold out'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <HeartButton itemId={item.id} size={18} />
                    <button
                      type="button"
                      aria-label={`Add ${item.name} to cart`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddOne(item);
                      }}
                      className={`w-[38px] h-[38px] rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] cursor-pointer ${
                        item.available ? 'opacity-100' : 'opacity-35'
                      }`}
                    >
                      <Plus size={18} strokeWidth={2.2} />
                    </button>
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
