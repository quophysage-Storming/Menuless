import React from 'react';
import {
  ClipboardList,
  Flame,
  Heart,
  Home,
  Search,
  ShieldCheck,
  ShoppingCart,
  X,
} from 'lucide-react';
import { useMenuly } from '../store/menulyStore';

export type AppRoute = 'home' | 'explore' | 'popular' | 'admin';

interface NavSheetProps {
  open: boolean;
  currentRoute: AppRoute;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenFavourites: () => void;
  onOpenOrders: () => void;
}

export const NavSheet: React.FC<NavSheetProps> = ({
  open,
  currentRoute,
  onClose,
  onNavigate,
  onOpenCart,
  onOpenFavourites,
  onOpenOrders,
}) => {
  const { config, cartCount, favorites, orders } = useMenuly();

  if (!open) return null;

  const navItems: {
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    active?: boolean;
    badge?: number;
    onClick: () => void;
  }[] = [
    {
      label: 'Home Menu',
      subtitle: 'Featured dishes & categories',
      icon: <Home size={18} />,
      active: currentRoute === 'home',
      onClick: () => {
        onNavigate('home');
        onClose();
      },
    },
    {
      label: 'Explore All',
      subtitle: 'Search, filter & browse full catalog',
      icon: <Search size={18} />,
      active: currentRoute === 'explore',
      onClick: () => {
        onNavigate('explore');
        onClose();
      },
    },
    {
      label: 'Popular Dishes',
      subtitle: 'Customer favourites right now',
      icon: <Flame size={18} />,
      active: currentRoute === 'popular',
      onClick: () => {
        onNavigate('popular');
        onClose();
      },
    },
    {
      label: 'My Cart',
      subtitle: 'Review items & checkout',
      icon: <ShoppingCart size={18} />,
      badge: cartCount,
      onClick: () => {
        onClose();
        onOpenCart();
      },
    },
    {
      label: 'Favourites',
      subtitle: 'Saved dishes you love',
      icon: <Heart size={18} />,
      badge: favorites.length,
      onClick: () => {
        onClose();
        onOpenFavourites();
      },
    },
    {
      label: 'My Orders',
      subtitle: 'Live kitchen order tracker',
      icon: <ClipboardList size={18} />,
      badge: orders.length,
      onClick: () => {
        onClose();
        onOpenOrders();
      },
    },
    {
      label: 'Admin & Layout Portal',
      subtitle: 'Manage items, prices, menu layouts & QR',
      icon: <ShieldCheck size={18} />,
      active: currentRoute === 'admin',
      onClick: () => {
        onNavigate('admin');
        onClose();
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
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[20px] font-bold text-[#1B1B1B]">{config.restaurantName}</h2>
            <p className="text-[12px] text-[#8E8E93]">Navigate menu &amp; tools</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] flex items-center justify-center text-[#1B1B1B] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`w-full p-3.5 rounded-2xl flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#EBF5F0] text-[#2E6B4E]'
                  : 'bg-[#FAFAFA] hover:bg-[#F2F2F2] text-[#1B1B1B]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  item.active ? 'bg-[#2E6B4E] text-white' : 'bg-white text-[#1B1B1B] border border-[#ECECEC]'
                }`}
              >
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-bold leading-tight">{item.label}</p>
                <p className="text-[12px] text-[#8E8E93] truncate">{item.subtitle}</p>
              </div>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="min-w-[24px] h-6 px-2 rounded-full bg-[#2E6B4E] text-white text-xs font-bold flex items-center justify-center">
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
