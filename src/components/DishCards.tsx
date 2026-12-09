import React from 'react';
import { ChevronRight, Heart, Plus } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { MenuItem, Promo } from '../types';
import { DishImage } from './DishImage';

export const HeartButton: React.FC<{ itemId: string; size?: number }> = ({
  itemId,
  size = 18,
}) => {
  const { isFavorite, toggleFavorite } = useMenuly();
  const fav = isFavorite(itemId);

  return (
    <button
      type="button"
      aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorite(itemId);
      }}
      className="p-1.5 rounded-full hover:scale-110 active:scale-95 transition-transform cursor-pointer"
    >
      <Heart
        size={size}
        className={fav ? 'text-[#E53935] fill-[#E53935]' : 'text-[#D0D0D0] fill-[#D0D0D0]'}
      />
    </button>
  );
};

export const PriceStack: React.FC<{
  price: number;
  oldPrice?: number;
  centered?: boolean;
  large?: boolean;
}> = ({ price, oldPrice, centered = false, large = false }) => {
  const { config, formatAmount, formatMoney } = useMenuly();

  return (
    <div className={`flex flex-col ${centered ? 'items-center' : 'items-start'}`}>
      {oldPrice && oldPrice > price ? (
        <span className="text-xs text-[#9A9A9A] line-through leading-tight">
          {formatMoney(oldPrice)}
        </span>
      ) : null}
      <div className="flex items-baseline gap-0.5">
        <span className={`${large ? 'text-[15px]' : 'text-xs'} font-medium text-[#1B1B1B]`}>
          {config.currency}
        </span>
        <span className={`${large ? 'text-[21px]' : 'text-[15px]'} font-bold text-[#1B1B1B] leading-tight`}>
          {formatAmount(price)}
        </span>
      </div>
    </div>
  );
};

export const FeaturedDishCard: React.FC<{
  item: MenuItem;
  onOpen: (item: MenuItem) => void;
}> = ({ item, onOpen }) => {
  const { addToCart } = useMenuly();

  return (
    <div
      onClick={() => onOpen(item)}
      className={`w-[176px] shrink-0 bg-white rounded-[24px] p-3.5 shadow-[0_6px_20px_rgba(0,0,0,0.06)] border border-[#F0F0F0] flex flex-col cursor-pointer hover:-translate-y-0.5 transition-transform ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <div className="relative h-[136px] flex items-center justify-center">
        <DishImage item={item} size={120} glow="cream" />
        <div className="absolute top-0 right-0 z-20">
          <HeartButton itemId={item.id} size={18} />
        </div>
        {!item.available && (
          <span className="absolute top-0 left-0 z-20 bg-[#FFE9E7] text-[#E53935] text-[10px] font-bold px-2 py-1 rounded-[10px]">
            Sold out
          </span>
        )}
      </div>

      <h3 className="mt-2.5 text-[15px] font-bold text-[#1B1B1B] truncate">{item.name}</h3>

      <div className="mt-2 flex items-end justify-between gap-2 pt-1 flex-1">
        <PriceStack price={item.price} oldPrice={item.oldPrice} />
        <button
          type="button"
          aria-label={`Quick add ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item, 1);
          }}
          className="w-8 h-8 rounded-full bg-[#121212] text-white flex items-center justify-center shrink-0 hover:bg-[#2E6B4E] active:scale-95 transition-colors cursor-pointer"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

export const GridDishCard: React.FC<{
  item: MenuItem;
  categoryName: string;
  onOpen: (item: MenuItem) => void;
}> = ({ item, categoryName, onOpen }) => {
  const { addToCart } = useMenuly();

  return (
    <div
      onClick={() => onOpen(item)}
      className={`bg-white rounded-[22px] p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-[#F2F2F2] flex flex-col cursor-pointer hover:-translate-y-0.5 transition-transform ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <div className="relative h-[112px] flex items-center justify-center">
        <DishImage item={item} size={104} glow="orange" />
        <div className="absolute top-0 right-0 z-20">
          <HeartButton itemId={item.id} size={17} />
        </div>
        {!item.available && (
          <span className="absolute top-0 left-0 z-20 bg-[#FFE9E7] text-[#E53935] text-[10px] font-bold px-2 py-1 rounded-[10px]">
            Sold out
          </span>
        )}
      </div>

      <h3 className="mt-2 text-[14px] font-bold text-[#1B1B1B] text-center truncate">
        {item.name}
      </h3>
      <p className="mt-0.5 text-[11px] text-[#8E8E93] text-center truncate">
        {categoryName || (item.calories > 0 ? `${item.calories} kcal` : '')}
      </p>

      <div className="mt-2.5 pt-1 flex-1 flex items-end justify-between gap-2">
        <PriceStack price={item.price} oldPrice={item.oldPrice} />
        <button
          type="button"
          aria-label={`Quick add ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item, 1);
          }}
          className="w-8 h-8 rounded-full bg-[#121212] text-white flex items-center justify-center shrink-0 hover:bg-[#2E6B4E] active:scale-95 transition-colors cursor-pointer"
        >
          <Plus size={15} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

export const CompactDishRow: React.FC<{
  item: MenuItem;
  categoryName?: string;
  onOpen: (item: MenuItem) => void;
}> = ({ item, categoryName, onOpen }) => {
  const { addToCart } = useMenuly();

  return (
    <div
      onClick={() => onOpen(item)}
      className={`bg-white rounded-2xl p-3 shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#F0F0F0] flex items-center gap-3 cursor-pointer hover:border-[#D5D9DC] transition-colors ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <DishImage item={item} size={60} glow="cream" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[14px] font-bold text-[#1B1B1B] truncate">{item.name}</h3>
          {!item.available && (
            <span className="bg-[#FFE9E7] text-[#E53935] text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0">
              Sold out
            </span>
          )}
        </div>
        <p className="text-[12px] text-[#8E8E93] truncate">
          {categoryName ? `${categoryName} · ` : ''}
          {item.description}
        </p>
        <div className="mt-1">
          <PriceStack price={item.price} oldPrice={item.oldPrice} />
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <HeartButton itemId={item.id} size={16} />
        <button
          type="button"
          aria-label={`Quick add ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item, 1);
          }}
          className="w-8 h-8 rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] active:scale-95 transition-colors cursor-pointer"
        >
          <Plus size={15} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

export const WideDishRow: React.FC<{
  item: MenuItem;
  onOpen: (item: MenuItem) => void;
}> = ({ item, onOpen }) => {
  const { addToCart } = useMenuly();
  const meta = !item.available
    ? 'Sold out'
    : item.calories > 0
      ? `${item.calories} Calories`
      : item.rating > 0
        ? `${item.rating.toFixed(1)} rating`
        : '';

  return (
    <div
      onClick={() => onOpen(item)}
      className={`bg-white rounded-[24px] pl-4 pr-2.5 py-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-[#F2F2F2] flex items-center gap-3 cursor-pointer hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-shadow ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <div className="flex-1 min-w-0 py-1">
        <h3 className="text-[16px] font-bold text-[#1B1B1B] line-clamp-2">{item.name}</h3>
        {item.description && (
          <p className="mt-1.5 text-[13px] text-[#8E8E93] line-clamp-2">{item.description}</p>
        )}
        {meta && (
          <p
            className={`mt-2 text-[12px] font-medium ${
              item.available ? 'text-[#8E8E93]' : 'text-[#E53935]'
            }`}
          >
            {item.available && item.calories > 0 ? '🔥 ' : item.available && item.rating > 0 ? '⭐ ' : ''}
            {meta}
          </p>
        )}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <PriceStack price={item.price} oldPrice={item.oldPrice} large />
          <button
            type="button"
            aria-label={`Quick add ${item.name}`}
            onClick={(e) => {
              e.stopPropagation();
              addToCart(item, 1);
            }}
            className="w-8 h-8 rounded-full bg-[#121212] text-white flex items-center justify-center shrink-0 hover:bg-[#2E6B4E] active:scale-95 transition-colors cursor-pointer"
          >
            <Plus size={15} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className="relative w-[124px] h-[124px] sm:w-[136px] sm:h-[136px] shrink-0 flex items-center justify-center">
        <DishImage item={item} size={118} glow="orange" />
        <div className="absolute top-1 right-1 z-20">
          <HeartButton itemId={item.id} size={18} />
        </div>
      </div>
    </div>
  );
};

export const PromoBannerCard: React.FC<{
  promo: Promo;
  linkedItem?: MenuItem;
  onOpen?: (item: MenuItem) => void;
}> = ({ promo, linkedItem, onOpen }) => {
  const { formatMoney } = useMenuly();
  const title = promo.title || linkedItem?.name || '';
  const badge =
    promo.badge ||
    (linkedItem?.oldPrice && linkedItem.oldPrice > linkedItem.price
      ? `${Math.round((1 - linkedItem.price / linkedItem.oldPrice) * 100)}% OFF!`
      : '');

  return (
    <div
      onClick={() => {
        if (linkedItem && onOpen) onOpen(linkedItem);
      }}
      className={`bg-white rounded-[24px] p-3 shadow-[0_6px_18px_rgba(0,0,0,0.06)] border border-[#F0F0F0] flex items-center gap-3.5 ${
        linkedItem ? 'cursor-pointer hover:shadow-[0_8px_22px_rgba(0,0,0,0.09)] transition-shadow' : ''
      }`}
    >
      {linkedItem ? (
        <DishImage item={linkedItem} size={84} glow="none" />
      ) : (
        <img
          src="/assets/ph_bowl_curry.svg"
          alt={title}
          className="w-[84px] h-[84px] object-contain shrink-0"
        />
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[13px] font-medium text-[#1B1B1B]">{title}</span>
          {badge && <span className="text-[13px] font-bold text-[#2E6B4E]">{badge}</span>}
        </div>

        {linkedItem ? (
          <div className="mt-1">
            {linkedItem.oldPrice && linkedItem.oldPrice > linkedItem.price && (
              <div className="text-[13px] text-[#9A9A9A] line-through">
                {formatMoney(linkedItem.oldPrice)}
              </div>
            )}
            <div className="text-[20px] font-bold text-[#1B1B1B]">
              {formatMoney(linkedItem.price)}
            </div>
          </div>
        ) : promo.sub ? (
          <p className="mt-1 text-[13px] text-[#8E8E93] line-clamp-3">{promo.sub}</p>
        ) : null}
      </div>

      {linkedItem && <ChevronRight size={22} className="text-[#1B1B1B] shrink-0 mr-1" />}
    </div>
  );
};
