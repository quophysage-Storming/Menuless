import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, SlidersHorizontal, User, Utensils, X } from 'lucide-react';
import { getDishPlaceholder } from '../data/demoMenu';
import { useMenuly } from '../store/menulyStore';
import { MenuItem, SortOption } from '../types';
import { stripEmoji } from '../utils/stripEmoji';
import { GridDishCard, WideDishRow } from './DishCards';
import { VectorXmlIcon } from './VectorXmlIcon';

interface BrowseViewProps {
  mode: 'explore' | 'popular';
  autoFocusSearch?: boolean;
  onBack: () => void;
  onOpenDish: (item: MenuItem) => void;
  onOpenFavourites: () => void;
  onOpenNav: () => void;
  onOpenNameModal: () => void;
  onSwitchToExplore: () => void;
}

export const BrowseView: React.FC<BrowseViewProps> = ({
  mode,
  autoFocusSearch = false,
  onBack,
  onOpenDish,
  onOpenFavourites,
  onOpenNav,
  onOpenNameModal,
  onSwitchToExplore,
}) => {
  const { config, categories, favorites, prefs, filterItems } = useMenuly();
  const [query, setQuery] = useState('');
  const [catId, setCatId] = useState('');
  const [sort, setSort] = useState<SortOption>(0);
  const [favOnly, setFavOnly] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (autoFocusSearch && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocusSearch]);

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const results = filterItems({
    catId,
    query,
    sort,
    favOnly,
    popularOnly: mode === 'popular',
  });

  const style = mode === 'explore' ? config.exploreStyle : config.popularStyle;
  const asGrid = style === 'grid';

  const countLabel = (() => {
    const suffix = results.length === 1 ? ' dish' : ' dishes';
    if (query.trim()) return `${results.length}${suffix} for “${query.trim()}”`;
    return `${results.length}${suffix}`;
  })();

  const hasActiveFilters = query.trim().length > 0 || catId !== '' || favOnly || sort !== 0;

  // Measure vertical label height so every rotated pill fits its full category name (lists.pill)
  const pillLabelHeight = useMemo(() => {
    const longest = categories.reduce(
      (max, c) => Math.max(max, c.name.length),
      3
    );
    return Math.max(54, longest * 8 + 16);
  }, [categories]);

  const greetingText =
    mode === 'popular'
      ? prefs.name
        ? `Hello ${prefs.name}!`
        : 'Hello there!'
      : prefs.name
        ? `Hi, ${prefs.name}!`
        : config.greeting || 'Hi, Dear!';

  const cleanSub = stripEmoji(config.subtitle);
  const subGreetingText =
    mode === 'popular'
      ? cleanSub || 'Let’s find quality food'
      : cleanSub || 'Order & Eat.';

  return (
    <div className="max-w-6xl mx-auto pb-32">
      {/* Header */}
      <header className="px-5 sm:px-6 pt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Back to home"
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1B1B1B] hover:bg-[#F6F6F6] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            onClick={onOpenNameModal}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-full bg-[#FFD18A] flex items-center justify-center text-[#1B1B1B] shrink-0">
              <User size={18} strokeWidth={2.1} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#1B1B1B] leading-tight truncate">
                {greetingText}
              </p>
              <p className="text-[11px] text-[#8E8E93] truncate">{subGreetingText}</p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Favourites"
            onClick={onOpenFavourites}
            className="relative w-10 h-10 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1B1B1B] hover:bg-[#F6F6F6] transition-colors cursor-pointer"
          >
            <VectorXmlIcon name="heart" size={18} filled />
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
            <VectorXmlIcon name="layout-grid" size={18} />
          </button>
        </div>
      </header>

      {/* Title */}
      <div className="px-5 sm:px-6 mt-5">
        <h1 className="text-[26px] sm:text-[30px] font-bold text-[#1B1B1B] leading-tight">
          {mode === 'popular' ? 'Popular dishes' : config.title || 'Find your best food'}
        </h1>
      </div>

      {/* Search & Filter Row */}
      <div className="px-5 sm:px-6 mt-4 flex items-center gap-2.5">
        <div className="flex-1 h-12 rounded-[14px] bg-white border border-[#D5D9DC] px-3.5 flex items-center gap-2.5 focus-within:border-[#2E6B4E] transition-colors">
          <VectorXmlIcon name="search" size={18} className="text-[#9A9A9A] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'popular' ? 'Search popular dishes' : 'Search dishes'}
            className="w-full bg-transparent text-[14px] font-medium text-[#1B1B1B] placeholder:text-[#9A9A9A] outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[#9A9A9A] hover:text-[#1B1B1B] cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          aria-label="Sort and filter"
          className={`relative w-12 h-12 rounded-[14px] border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            sort !== 0 || favOnly
              ? 'bg-[#2E6B4E] border-[#2E6B4E] text-white'
              : 'bg-white border-[#D5D9DC] text-[#1B1B1B] hover:bg-[#F6F6F6]'
          }`}
        >
          <SlidersHorizontal size={18} />
          {(sort !== 0 || favOnly) && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#E53935] border-2 border-white" />
          )}
        </button>
      </div>

      {/* Vertical Capsule Category Pills (matches lists.pill in menuless_user.swb) */}
      {categories.length > 0 && (
        <div className="mt-4 px-5 sm:px-6 overflow-x-auto no-scrollbar">
          <div className="flex items-start gap-3 min-w-max py-1">
            <button
              type="button"
              onClick={() => setCatId('')}
              style={{ height: 54 + pillLabelHeight }}
              className={`w-[54px] rounded-[27px] pt-2 pb-2 flex flex-col items-center shrink-0 transition-all cursor-pointer ${
                catId === ''
                  ? 'bg-[#2E6B4E] text-white shadow-[0_4px_12px_rgba(46,107,78,0.28)]'
                  : 'bg-white border border-[#E6E6E6] text-[#1B1B1B] hover:bg-[#F8F8F8]'
              }`}
            >
              <span className="w-[38px] h-[38px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.08)] flex items-center justify-center text-[#1B1B1B] shrink-0">
                <Utensils size={16} strokeWidth={2} aria-hidden="true" />
              </span>
              <span
                style={{ height: pillLabelHeight }}
                className="mt-1.5 w-[22px] flex items-center justify-center overflow-visible"
              >
                <span className="-rotate-90 whitespace-nowrap text-[12px] font-medium leading-none">
                  All
                </span>
              </span>
            </button>

            {categories.map((c) => {
              const active = catId === c.id;
              const thumb = c.image || getDishPlaceholder({ id: c.id, name: c.name, category: c.id });
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCatId(c.id)}
                  style={{ height: 54 + pillLabelHeight }}
                  className={`w-[54px] rounded-[27px] pt-2 pb-2 flex flex-col items-center shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2E6B4E] text-white shadow-[0_4px_12px_rgba(46,107,78,0.28)]'
                      : 'bg-white border border-[#E6E6E6] text-[#1B1B1B] hover:bg-[#F8F8F8]'
                  }`}
                >
                  <span className="w-[38px] h-[38px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.08)] flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={thumb}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-[30px] h-[30px] object-cover rounded-full"
                    />
                  </span>
                  <span
                    style={{ height: pillLabelHeight }}
                    className="mt-1.5 w-[22px] flex items-center justify-center overflow-visible"
                  >
                    <span className="-rotate-90 whitespace-nowrap text-[12px] font-medium leading-none">
                      {c.name}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Section Header + Count */}
      <div className="px-5 sm:px-6 mt-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-[17px] font-bold text-[#1B1B1B]">
            {mode === 'popular' ? 'Popular' : 'Menu'}
          </h2>
          <span className="text-[13px] text-[#8E8E93]">{countLabel}</span>
        </div>
        {mode === 'popular' && (
          <button
            type="button"
            onClick={onSwitchToExplore}
            className="text-[13px] font-medium text-[#2E6B4E] hover:underline cursor-pointer"
          >
            See all
          </button>
        )}
      </div>

      {/* Results */}
      <div className="px-5 sm:px-6 mt-3.5">
        {results.length === 0 ? (
          <div className="py-12 px-6 text-center bg-[#FAFAFA] rounded-3xl border border-[#F0F0F0]">
            <div className="w-16 h-16 rounded-full bg-white border border-[#ECECEC] shadow-xs mx-auto flex items-center justify-center">
              {favOnly ? (
                <VectorXmlIcon name="heart" size={28} className="text-[#E53935]" />
              ) : (
                <VectorXmlIcon name="search" size={28} className="text-[#2E6B4E]" />
              )}
            </div>
            <h3 className="mt-4 text-[17px] font-bold text-[#1B1B1B]">
              {favOnly ? 'No favourites here yet' : 'No dishes found'}
            </h3>
            <p className="mt-1.5 text-[13px] text-[#8E8E93]">
              {hasActiveFilters
                ? 'Try another search, category or filter.'
                : 'The menu is empty right now. Please check back soon.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCatId('');
                  setSort(0);
                  setFavOnly(false);
                }}
                className="mt-4 px-6 py-2.5 rounded-full bg-[#2E6B4E] text-white text-[13px] font-bold hover:bg-[#245A40] cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : asGrid ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {results.map((item) => (
              <GridDishCard
                key={item.id}
                item={item}
                categoryName={catMap.get(item.category) || ''}
                onOpen={onOpenDish}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {results.map((item) => (
              <WideDishRow key={item.id} item={item} onOpen={onOpenDish} />
            ))}
          </div>
        )}
      </div>

      {/* Sort & Filter Bottom Sheet (matches sheets.filter) */}
      {filterOpen && (
        <div
          onClick={() => setFilterOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] px-6 pb-6 pt-3 shadow-2xl"
          >
            <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-4 sm:hidden" />
            <h3 className="text-[20px] font-bold text-[#1B1B1B]">Sort &amp; filter</h3>
            <p className="mt-4 text-[13px] font-medium text-[#8E8E93]">Sort by</p>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {(
                [
                  [0, 'Recommended'],
                  [1, 'Price: low to high'],
                  [2, 'Price: high to low'],
                  [3, 'Top rated'],
                  [4, 'Name A-Z'],
                ] as [SortOption, string][]
              ).map(([val, label]) => {
                const active = sort === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSort(val)}
                    className={`px-4 py-2 rounded-full text-[13px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2E6B4E] text-white font-bold'
                        : 'bg-white border border-[#E6E6E6] text-[#1B1B1B] font-medium hover:bg-[#F6F6F6]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFavOnly((v) => !v)}
              className="mt-5 w-full flex items-center justify-between py-2 cursor-pointer"
            >
              <span className="text-[15px] font-medium text-[#1B1B1B]">
                Only my favourites
              </span>
              <span
                className={`w-[50px] h-[28px] rounded-full p-[3px] transition-colors flex items-center ${
                  favOnly ? 'bg-[#2E6B4E]' : 'bg-[#E6E6E6]'
                }`}
              >
                <span
                  className={`w-[22px] h-[22px] rounded-full bg-white shadow transition-transform ${
                    favOnly ? 'translate-x-[22px]' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSort(0);
                  setFavOnly(false);
                }}
                className="flex-1 h-[52px] rounded-full bg-[#F6F6F6] text-[#1B1B1B] text-[15px] font-bold hover:bg-[#ECECEC] cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="flex-[2] h-[52px] rounded-full bg-[#2E6B4E] text-white text-[15px] font-bold hover:bg-[#245A40] cursor-pointer"
              >
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
