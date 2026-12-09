import React, { useCallback, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { AdminView } from './components/AdminView';
import { BrowseView } from './components/BrowseView';
import { CartSheet } from './components/CartSheet';
import { DishDetailSheet } from './components/DishDetailSheet';
import { FavouritesSheet } from './components/FavouritesSheet';
import { HomeView } from './components/HomeView';
import { NameModal } from './components/NameModal';
import { AppRoute, NavSheet } from './components/NavSheet';
import { OrdersSheet } from './components/OrdersSheet';
import { SplashScreen } from './components/SplashScreen';
import { MenulyProvider, useMenuly } from './store/menulyStore';
import { MenuItem } from './types';

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const view = new URLSearchParams(window.location.search).get('view');
  if (view === 'admin') return 'admin';
  if (view === 'explore') return 'explore';
  if (view === 'popular') return 'popular';
  return 'home';
}

const MenulyAppContent: React.FC = () => {
  const { cartCount, toastMessage } = useMenuly();
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [showSplash, setShowSplash] = useState(() => getInitialRoute() !== 'admin');
  const [autoFocusSearch, setAutoFocusSearch] = useState(false);

  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [favsOpen, setFavsOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [nameOpen, setNameOpen] = useState(false);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
  }, []);

  const openSearch = () => {
    setAutoFocusSearch(true);
    setRoute('explore');
  };

  return (
    <div className="min-h-screen bg-white text-[#1B1B1B]">
      {showSplash && <SplashScreen onDone={handleSplashDone} />}

      {route === 'home' && (
        <HomeView
          onOpenDish={setSelectedDish}
          onOpenSearch={openSearch}
          onOpenPopular={() => setRoute('popular')}
          onOpenFavourites={() => setFavsOpen(true)}
          onOpenOrders={() => setOrdersOpen(true)}
          onOpenNav={() => setNavOpen(true)}
          onOpenNameModal={() => setNameOpen(true)}
          onSwitchAdmin={() => setRoute('admin')}
        />
      )}

      {(route === 'explore' || route === 'popular') && (
        <BrowseView
          mode={route}
          autoFocusSearch={route === 'explore' && autoFocusSearch}
          onBack={() => {
            setAutoFocusSearch(false);
            setRoute('home');
          }}
          onOpenDish={setSelectedDish}
          onOpenFavourites={() => setFavsOpen(true)}
          onOpenNav={() => setNavOpen(true)}
          onOpenNameModal={() => setNameOpen(true)}
          onSwitchToExplore={() => {
            setAutoFocusSearch(false);
            setRoute('explore');
          }}
        />
      )}

      {route === 'admin' && (
        <AdminView onBackToUser={() => setRoute('home')} />
      )}

      {/* Floating Cart FAB on User Screens */}
      {route !== 'admin' && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            aria-label="Open cart"
            onClick={() => setCartOpen(true)}
            className="relative w-16 h-16 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white shadow-[0_10px_28px_rgba(46,107,78,0.38)] ring-4 ring-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
          >
            <ShoppingBag size={24} strokeWidth={2.2} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#121212] text-white text-[11px] font-bold flex items-center justify-center border-2 border-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Sheets & Modals */}
      <DishDetailSheet item={selectedDish} onClose={() => setSelectedDish(null)} />
      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOpenOrders={() => setOrdersOpen(true)}
      />
      <FavouritesSheet
        open={favsOpen}
        onClose={() => setFavsOpen(false)}
        onOpenDish={setSelectedDish}
      />
      <OrdersSheet open={ordersOpen} onClose={() => setOrdersOpen(false)} />
      <NavSheet
        open={navOpen}
        currentRoute={route}
        onClose={() => setNavOpen(false)}
        onNavigate={(r) => {
          setAutoFocusSearch(false);
          setRoute(r);
        }}
        onOpenCart={() => setCartOpen(true)}
        onOpenFavourites={() => setFavsOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
      />
      <NameModal open={nameOpen} onClose={() => setNameOpen(false)} />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 rounded-full bg-[#1B1B1B] text-white text-[13px] font-medium shadow-xl pointer-events-none">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <MenulyProvider>
      <MenulyAppContent />
    </MenulyProvider>
  );
}

export default App;
