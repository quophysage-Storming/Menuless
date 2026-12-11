import React, { useState } from 'react';
import { ChevronRight, Flame, Plus } from 'lucide-react';
import { FOOD_PHOTO_ASSETS } from '../data/demoMenu';
import { useMenuly } from '../store/menulyStore';
import { MenuItem, Promo } from '../types';
import { DishImage } from './DishImage';
import { VectorXmlIcon } from './VectorXmlIcon';

export const HeartButton: React.FC<{
  itemId: string;
  size?: number;
  onChanged?: () => void;
}> = ({ itemId, size = 18, onChanged }) => {
  const { isFavorite, toggleFavorite } = useMenuly();
  const fav = isFavorite(itemId);
  const [popping, setPopping] = useState(false);

  return (
    <button
      type="button"
      aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorite(itemId);
        setPopping(true);
        window.setTimeout(() => setPopping(false), 220);
        if (onChanged) onChanged();
      }}
      className={`p-1.5 rounded-full transition-transform duration-150 cursor-pointer ${
        popping ? 'scale-125' : 'hover:scale-110 active:scale-95 scale-100'
      }`}
    >
      <VectorXmlIcon
        name="heart"
        size={size}
        filled
        className={fav ? 'text-[#E53935]' : 'text-[#D0D0D0]'}
      />
    </button>
  );
};

export const PriceStack: React.FC<{
  price: number;
  oldPrice?: number;
  centered?: boolean;
  curSizeClass?: string;
  amtSizeClass?: string;
}> = ({
  price,
  oldPrice,
  centered = false,
  curSizeClass = 'text-[13px]',
  amtSizeClass = 'text-[19px]',
}) => {
  const { config, formatAmount, formatMoney } = useMenuly();

  return (
    <div className={`flex flex-col ${centered ? 'items-center' : 'items-start'}`}>
      {oldPrice && oldPrice > price ? (
        <span className={`${curSizeClass} text-[#9A9A9A] line-through leading-tight mb-0.5`}>
          {formatMoney(oldPrice)}
        </span>
      ) : null}
      <div className="flex items-baseline gap-0.5">
        <span className={`${curSizeClass} font-medium text-[#1B1B1B]`}>
          {config.currency}
        </span>
        <span className={`${amtSizeClass} font-bold text-[#1B1B1B] leading-tight`}>
          {formatAmount(price)}
        </span>
      </div>
    </div>
  );
};

// ----- Home: horizontal carousel card (lists.homeCard) -----
export const FeaturedDishCard: React.FC<{
  item: MenuItem;
  onOpen: (item: MenuItem) => void;
  onAdded?: () => void;
}> = ({ item, onOpen, onAdded }) => {
  const { addToCart } = useMenuly();

  return (
    <div
      onClick={() => onOpen(item)}
      className={`w-[176px] shrink-0 bg-white rounded-[24px] p-3.5 shadow-[0_6px_20px_rgba(0,0,0,0.06)] border border-[#F0F0F0] flex flex-col cursor-pointer hover:-translate-y-0.5 transition-transform ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <div className="relative h-[140px] flex items-center justify-center">
        <DishImage item={item} size={124} glow="cream" />
        <div className="absolute top-0 right-0 z-20">
          <HeartButton itemId={item.id} size={18} />
        </div>
        {!item.available && (
          <span className="absolute top-0 left-0 z-20 bg-[#FFE9E7] text-[#E53935] text-[10px] font-bold px-2 py-1 rounded-[10px]">
            Sold out
          </span>
        )}
      </div>

      <h3 className="mt-2.5 text-[15px] font-bold text-[#1B1B1B] line-clamp-2 leading-snug min-h-[2.6em]">
        {item.name}
      </h3>

      <div className="mt-2 flex items-center justify-between gap-2 pt-1 flex-1">
        <PriceStack
          price={item.price}
          oldPrice={item.oldPrice}
          curSizeClass="text-[13px]"
          amtSizeClass="text-[19px]"
        />
        <button
          type="button"
          aria-label={`Add ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item, 1);
            if (item.available && onAdded) onAdded();
          }}
          className={`w-[38px] h-[38px] rounded-full bg-[#121212] text-white flex items-center justify-center shrink-0 hover:bg-[#2E6B4E] active:scale-95 transition-colors cursor-pointer ${
            item.available ? 'opacity-100' : 'opacity-35'
          }`}
        >
          <Plus size={20} strokeWidth={2.3} />
        </button>
      </div>
    </div>
  );
};

// ----- Explore / Grid cell (lists.cell) -----
export const GridDishCard: React.FC<{
  item: MenuItem;
  categoryName: string;
  onOpen: (item: MenuItem) => void;
}> = ({ item, categoryName, onOpen }) => {
  return (
    <div
      onClick={() => onOpen(item)}
      className={`bg-white rounded-[20px] px-3 pt-3 pb-3.5 border border-[#E6E6E6] flex flex-col items-center cursor-pointer hover:-translate-y-0.5 transition-transform ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <div className="relative w-full h-[112px] flex items-center justify-center">
        <DishImage item={item} size={102} glow="cream" />
        <div className="absolute top-0 right-0 z-20">
          <HeartButton itemId={item.id} size={17} />
        </div>
        {!item.available && (
          <span className="absolute top-0 left-0 z-20 bg-[#FFE9E7] text-[#E53935] text-[10px] font-bold px-2 py-1 rounded-[10px]">
            Sold out
          </span>
        )}
      </div>

      <h3 className="mt-2 w-full text-[14px] font-bold text-[#1B1B1B] text-center line-clamp-2 leading-snug">
        {item.name}
      </h3>
      {(categoryName || item.calories > 0) && (
        <p className="mt-0.5 w-full text-[11px] text-[#8E8E93] text-center truncate">
          {categoryName || `${item.calories} kcal`}
        </p>
      )}

      <div className="mt-1 pt-1 flex-1 flex items-end justify-center">
        <PriceStack
          price={item.price}
          oldPrice={item.oldPrice}
          centered
          curSizeClass="text-[12px]"
          amtSizeClass="text-[15px]"
        />
      </div>
    </div>
  );
};

// ----- Compact row (optional admin compact layout) -----
export const CompactDishRow: React.FC<{
  item: MenuItem;
  categoryName?: string;
  onOpen: (item: MenuItem) => void;
  onAdded?: () => void;
}> = ({ item, categoryName, onOpen, onAdded }) => {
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
          <PriceStack
            price={item.price}
            oldPrice={item.oldPrice}
            curSizeClass="text-[12px]"
            amtSizeClass="text-[15px]"
          />
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <HeartButton itemId={item.id} size={16} />
        <button
          type="button"
          aria-label={`Add ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item, 1);
            if (item.available && onAdded) onAdded();
          }}
          className="w-8 h-8 rounded-full bg-[#121212] text-white flex items-center justify-center hover:bg-[#2E6B4E] active:scale-95 transition-colors cursor-pointer"
        >
          <Plus size={15} strokeWidth={2.3} />
        </button>
      </div>
    </div>
  );
};

// ----- Popular / List wide row (lists.row) -----
export const WideDishRow: React.FC<{
  item: MenuItem;
  onOpen: (item: MenuItem) => void;
}> = ({ item, onOpen }) => {
  const hasMeta = !item.available || item.calories > 0 || item.rating > 0;

  return (
    <div
      onClick={() => onOpen(item)}
      className={`bg-white rounded-[24px] pl-4 pr-1 py-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-[#F2F2F2] flex items-center gap-2 cursor-pointer hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-shadow ${
        item.available ? 'opacity-100' : 'opacity-65'
      }`}
    >
      <div className="flex-1 min-w-0 py-2">
        <h3 className="text-[16px] font-bold text-[#1B1B1B] line-clamp-2">{item.name}</h3>
        {item.description && (
          <p className="mt-1.5 text-[13px] text-[#8E8E93] line-clamp-2">{item.description}</p>
        )}
        {hasMeta && (
          <p
            className={`mt-2 text-[12px] font-medium flex items-center gap-1 ${
              item.available ? 'text-[#8E8E93]' : 'text-[#E53935]'
            }`}
          >
            {!item.available ? (
              'Sold out'
            ) : item.calories > 0 ? (
              <>
                <Flame size={13} className="text-[#F97316] shrink-0" aria-hidden="true" />
                <span>{item.calories} Calories</span>
              </>
            ) : (
              <>
                <VectorXmlIcon name="star" size={13} filled className="text-[#F59E0B] shrink-0" />
                <span>{item.rating.toFixed(1)}</span>
              </>
            )}
          </p>
        )}
        <div className="mt-2.5">
          <PriceStack
            price={item.price}
            oldPrice={item.oldPrice}
            curSizeClass="text-[15px]"
            amtSizeClass="text-[21px]"
          />
        </div>
      </div>

      <div className="relative w-[140px] h-[140px] sm:w-[148px] sm:h-[148px] shrink-0 flex items-center justify-center">
        <DishImage item={item} size={124} glow="orange" />
        <div className="absolute top-1.5 right-1.5 z-20">
          <HeartButton itemId={item.id} size={18} />
        </div>
      </div>
    </div>
  );
};

// ----- Special for you promo card (lists.promoCard) -----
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
          src={FOOD_PHOTO_ASSETS.bowl}
          alt={title}
          referrerPolicy="no-referrer"
          className="w-[84px] h-[84px] rounded-[18px] object-cover shrink-0"
        />
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[13px] font-normal text-[#1B1B1B]">{title}</span>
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
