import React from 'react';
import { useMenuly } from '../store/menulyStore';
import { VectorXmlIcon } from './VectorXmlIcon';

export type AppRoute = 'home' | 'explore' | 'popular';

interface NavSheetProps {
  open: boolean;
  currentRoute: AppRoute;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenFavourites: () => void;
}

export const NavSheet: React.FC<NavSheetProps> = ({
  open,
  currentRoute,
  onClose,
  onNavigate,
  onOpenCart,
  onOpenFavourites,
}) => {
  const { config, cartCount, favorites } = useMenuly();

  if (!open) return null;

  const navItems: {
    label: string;
    icon: React.ReactNode;
    active?: boolean;
    badge?: number;
    badgeColor?: string;
    onClick: () => void;
  }[] = [
    {
      label: 'Home',
      icon: <VectorXmlIcon name="home" size={22} />,
      active: currentRoute === 'home',
      onClick: () => {
        onNavigate('home');
        onClose();
      },
    },
    {
      label: 'Explore',
      icon: <VectorXmlIcon name="layout-grid" size={22} />,
      active: currentRoute === 'explore',
      onClick: () => {
        onNavigate('explore');
        onClose();
      },
    },
    {
      label: 'Popular',
      icon: <VectorXmlIcon name="star" size={22} />,
      active: currentRoute === 'popular',
      onClick: () => {
        onNavigate('popular');
        onClose();
      },
    },
    {
      label: 'Favourites',
      icon: <VectorXmlIcon name="heart" size={22} />,
      badge: favorites.length,
      badgeColor: '#E53935',
      onClick: () => {
        onClose();
        onOpenFavourites();
      },
    },
    {
      label: 'My order',
      icon: <VectorXmlIcon name="shopping-cart" size={22} />,
      badge: cartCount,
      badgeColor: '#2E6B4E',
      onClick: () => {
        onClose();
        onOpenCart();
      },
    },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] px-5 pt-3 pb-6 shadow-2xl"
      >
        <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="px-1 pt-1 pb-2.5 flex items-center gap-2.5">
          <img
            src="/assets/aistudio/20261204_152352_eed6f56b.png"
            alt="Menuless icon"
            className="w-7 h-7 object-contain shrink-0"
          />
          <h2 className="text-[20px] font-bold text-[#1B1B1B] truncate">
            {config.restaurantName || 'Menu'}
          </h2>
        </div>

        <div className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`w-full h-[56px] px-4 rounded-[18px] flex items-center gap-4 text-left transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#E8F1EC] text-[#2E6B4E]'
                  : 'bg-transparent hover:bg-[#F6F6F6] text-[#1B1B1B]'
              }`}
            >
              <span className={item.active ? 'text-[#2E6B4E]' : 'text-[#1B1B1B]'}>
                {item.icon}
              </span>
              <span
                className={`flex-1 text-[16px] ${
                  item.active ? 'font-bold text-[#2E6B4E]' : 'font-medium text-[#1B1B1B]'
                }`}
              >
                {item.label}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className="px-2 py-0.5 rounded-[11px] text-white text-[12px] font-bold"
                  style={{ backgroundColor: item.badgeColor || '#2E6B4E' }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
