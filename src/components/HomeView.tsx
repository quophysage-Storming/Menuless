import React, { useState } from 'react';
import { ClipboardList, Heart, LayoutGrid, Search, ShieldCheck } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';
import { MenuItem } from '../types';
import {
  CompactDishRow,
  FeaturedDishCard,
  GridDishCard,
  PromoBannerCard,
  WideDishRow,
} from './DishCards';

interface HomeViewProps {
  onOpenDish: (item: MenuItem) => void;
  onOpenSearch: () => void;
  onOpenPopular: () => void;
  onOpenFavourites: () => void;
  onOpenOrders: () => void;
  onOpenNav: () => void;
  onOpenNameModal: () => void;
  onSwitchAdmin: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenDish,
  onOpenSearch,
  onOpenPopular,
  onOpenFavourites,
  onOpenOrders,
  onOpenNav,
  onOpenNameModal,
  onSwitchAdmin,
}) => {
  const { config, categories, items, promos, favorites, orders, prefs, filterItems } = useMenuly();
  const [selectedCat, setSelectedCat] = useState<string>('');

  const greetingText = prefs.name
    ? `Hi, ${prefs.name}!`
    : config.greeting || 'Hi, Dear!';

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const featuredItems =
    selectedCat === ''
      ? (() => {
          if (config.homeLayoutStyle === 'showcase') {
            const f = items.filter((i) => i.featured);
            return f.length > 0 ? f : items.slice(0, 10);
          }
          return items;
        })()
      : filterItems({ catId: selectedCat });

  const popularItems = filterItems({ popularOnly: true }).slice(0, 4);
  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'served' && o.status !== 'cancelled'
  ).length;

  const renderSection = (sectionId: string) => {
    if (sectionId === 'categories' && categories.length > 0) {
      return (
        <div key="categories" className="mt-5 px-4 sm:px-6 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-5 sm:gap-6 min-w-max border-b border-[#F2F2F2]">
            <button
              type="button"
              onClick={() => setSelectedCat('')}
              className="pb-2.5 flex flex-col items-center whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className={`text-[15px] whitespace-nowrap ${
                  selectedCat === ''
                    ? 'font-bold text-[#1B1B1B]'
                    : 'font-medium text-[#8E8E93] hover:text-[#1B1B1B]'
                }`}
              >
                All
              </span>
              <span
                className={`mt-1.5 h-[3px] w-7 rounded-full transition-colors ${
                  selectedCat === '' ? 'bg-[#2E6B4E]' : 'bg-transparent'
                }`}
              />
            </button>
            {categories.map((cat) => {
              const active = selectedCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className="pb-2.5 flex flex-col items-center whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span
                    className={`text-[15px] whitespace-nowrap flex items-center gap-1.5 ${
                      active
                        ? 'font-bold text-[#1B1B1B]'
                        : 'font-medium text-[#8E8E93] hover:text-[#1B1B1B]'
                    }`}
                  >
                    {cat.emoji && <span>{cat.emoji}</span>}
                    <span>{cat.name}</span>
                  </span>
                  <span
                    className={`mt-1.5 h-[3px] w-full min-w-[28px] rounded-full transition-colors ${
                      active ? 'bg-[#2E6B4E]' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (sectionId === 'featured' && items.length > 0) {
      const style = config.homeLayoutStyle || 'showcase';

      if (featuredItems.length === 0) {
        return (
          <div key="featured" className="mt-4 px-4 sm:px-6">
            <div className="py-10 px-6 text-center text-sm text-[#8E8E93] bg-[#F8F8F8] rounded-3xl">
              This category has no items right now.
            </div>
          </div>
        );
      }

      if (style === 'grid') {
        return (
          <section key="featured" className="mt-4 px-4 sm:px-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {featuredItems.map((item) => (
                <GridDishCard
                  key={item.id}
                  item={item}
                  categoryName={catMap.get(item.category) || ''}
                  onOpen={onOpenDish}
                />
              ))}
            </div>
          </section>
        );
      }

      if (style === 'list') {
        return (
          <section key="featured" className="mt-4 px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {featuredItems.map((item) => (
                <WideDishRow key={item.id} item={item} onOpen={onOpenDish} />
              ))}
            </div>
          </section>
        );
      }

      if (style === 'compact') {
        return (
          <section key="featured" className="mt-4 px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {featuredItems.map((item) => (
                <CompactDishRow
                  key={item.id}
                  item={item}
                  categoryName={catMap.get(item.category) || ''}
                  onOpen={onOpenDish}
                />
              ))}
            </div>
          </section>
        );
      }

      return (
        <div key="featured" className="mt-3 px-4 sm:px-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-3.5 pb-3 pt-1 min-w-max">
            {featuredItems.map((item) => (
              <FeaturedDishCard key={item.id} item={item} onOpen={onOpenDish} />
            ))}
          </div>
        </div>
      );
    }

    if (sectionId === 'promo' && promos.length > 0) {
      return (
        <section key="promo" className="mt-5 px-4 sm:px-6">
          <h2 className="text-[19px] font-bold text-[#1B1B1B]">Special for you</h2>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            {promos.slice(0, 3).map((promo) => {
              const linked = items.find((i) => i.id === promo.itemId);
              return (
                <PromoBannerCard
                  key={promo.id}
                  promo={promo}
                  linkedItem={linked}
                  onOpen={onOpenDish}
                />
              );
            })}
          </div>
        </section>
      );
    }

    if (sectionId === 'popular' && popularItems.length > 0) {
      return (
        <section key="popular" className="mt-7 px-4 sm:px-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[19px] font-bold text-[#1B1B1B]">Popular now</h2>
            <button
              type="button"
              onClick={onOpenPopular}
              className="text-[14px] font-bold text-[#2E6B4E] hover:underline cursor-pointer"
            >
              See all
            </button>
          </div>
          <div
            className={`mt-3.5 ${
              config.popularStyle === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5'
                : 'grid grid-cols-1 md:grid-cols-2 gap-3.5'
            }`}
          >
            {popularItems.map((item) =>
              config.popularStyle === 'grid' ? (
                <GridDishCard
                  key={item.id}
                  item={item}
                  categoryName={catMap.get(item.category) || ''}
                  onOpen={onOpenDish}
                />
              ) : (
                <WideDishRow key={item.id} item={item} onOpen={onOpenDish} />
              )
            )}
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="max-w-6xl mx-auto pb-28">
      {/* Top Bar */}
      <header className="px-4 sm:px-6 pt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenNameModal}
          className="flex items-center gap-3 text-left group cursor-pointer min-w-0"
        >
          <div className="w-11 h-11 rounded-full bg-[#FFD18A] flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform shrink-0">
            {config.avatar || '🧔'}
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-[#1B1B1B] leading-tight truncate">
              {greetingText}
            </p>
            <p className="text-[11px] text-[#8E8E93] truncate">
              {prefs.lastTable ? `Table ${prefs.lastTable} · ${config.restaurantName}` : config.restaurantName}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwitchAdmin}
            title="Admin Portal"
            className="h-10 px-3 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] text-[#1B1B1B] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShieldCheck size={15} className="text-[#2E6B4E]" />
            <span>Admin</span>
          </button>
          {orders.length > 0 && (
            <button
              type="button"
              aria-label="My orders"
              onClick={onOpenOrders}
              className="relative w-10 h-10 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1B1B1B] hover:bg-[#F6F6F6] transition-colors cursor-pointer"
            >
              <ClipboardList size={18} />
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2E6B4E] text-white text-[10px] font-bold flex items-center justify-center">
                  {activeOrdersCount}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            aria-label="Search dishes"
            onClick={onOpenSearch}
            className="w-10 h-10 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1B1B1B] hover:bg-[#F6F6F6] transition-colors cursor-pointer"
          >
            <Search size={18} />
          </button>
          <button
            type="button"
            aria-label="Favourites"
            onClick={onOpenFavourites}
            className="relative w-10 h-10 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1B1B1B] hover:bg-[#F6F6F6] transition-colors cursor-pointer"
          >
            <Heart size={18} />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E53935] text-white text-[10px] font-bold flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label="Menu navigation"
            onClick={onOpenNav}
            className="w-10 h-10 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1B1B1B] hover:bg-[#F6F6F6] transition-colors cursor-pointer"
          >
            <LayoutGrid size={18} />
          </button>
        </div>
      </header>

      {/* Hero Heading */}
      <div className="px-4 sm:px-6 mt-5">
        <h1 className="text-[28px] sm:text-[32px] font-bold text-[#1B1B1B] leading-tight tracking-tight">
          {config.title || 'Find your best food'}
        </h1>
        <p className="mt-1 text-[16px] text-[#8E8E93]">
          {config.subtitle || 'Order & Eat. 😎'}
        </p>
      </div>

      {!config.orderingOpen && (
        <div className="mx-4 sm:mx-6 mt-4 rounded-2xl bg-[#FFF3EE] border border-[#FFD7CC] px-4 py-3 text-sm text-[#C1163D] font-medium">
          {config.closedMessage || 'Ordering is closed right now.'}
        </div>
      )}

      {/* Dynamic Sections */}
      {config.homeLayout.map((sec) => renderSection(sec))}
    </div>
  );
};
