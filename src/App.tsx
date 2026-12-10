import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowseView } from './components/BrowseView';
import { CartSheet } from './components/CartSheet';
import { DishDetailSheet } from './components/DishDetailSheet';
import { FavouritesSheet } from './components/FavouritesSheet';
import { HomeView } from './components/HomeView';
import { NameModal } from './components/NameModal';
import { AppRoute, NavSheet } from './components/NavSheet';
import { SplashScreen } from './components/SplashScreen';
import { TastyToast } from './components/TastyToast';
import { MenulyProvider, useMenuly } from './store/menulyStore';
import { MenuItem } from './types';

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const view = new URLSearchParams(window.location.search).get('view');
  if (view === 'explore') return 'explore';
  if (view === 'popular') return 'popular';
  return 'home';
}

const MenulyAppContent: React.FC = () => {
  const { cartCount, cartSubtotal, formatMoney, toast, showToast } = useMenuly();
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === 'undefined') return true;
    return new URLSearchParams(window.location.search).get('autostart') !== '1';
  });
  const [autoFocusSearch, setAutoFocusSearch] = useState(false);

  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [favsOpen, setFavsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [nameOpen, setNameOpen] = useState(false);

  // Fab expand-on-add pill + pulse + empty-shake animation (matches Fab in menuless_user.swb)
  const [fabExpanded, setFabExpanded] = useState(false);
  const [fabPulse, setFabPulse] = useState(false);
  const [fabShake, setFabShake] = useState(false);
  const foldTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
  }, []);

  const triggerFabBump = useCallback(() => {
    setFabExpanded(true);
    setFabPulse(true);
    if (foldTimerRef.current) window.clearTimeout(foldTimerRef.current);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    foldTimerRef.current = window.setTimeout(() => {
      setFabExpanded(false);
    }, 2200);
    pulseTimerRef.current = window.setTimeout(() => {
      setFabPulse(false);
    }, 280);
  }, []);

  useEffect(() => {
    if (cartCount === 0) {
      if (foldTimerRef.current) window.clearTimeout(foldTimerRef.current);
      setFabExpanded(false);
    }
  }, [cartCount]);

  useEffect(() => {
    const iconAbs = `${window.location.origin}/assets/aistudio/20261204_152352_eed6f56b.png`;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;

    const ogImg = document.querySelector('meta[property="og:image"]') as HTMLMetaElement | null;
    if (ogImg) ogImg.content = iconAbs;
    const ogImgSecure = document.querySelector('meta[property="og:image:secure_url"]') as HTMLMetaElement | null;
    if (ogImgSecure) ogImgSecure.content = iconAbs;
    const twImg = document.querySelector('meta[name="twitter:image"]') as HTMLMetaElement | null;
    if (twImg) twImg.content = iconAbs;
  }, []);

  useEffect(() => {
    return () => {
      if (foldTimerRef.current) window.clearTimeout(foldTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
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
          onOpenNav={() => setNavOpen(true)}
          onOpenNameModal={() => setNameOpen(true)}
          onItemAdded={triggerFabBump}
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

      {/* Floating Cart FAB (matches fab_cart / paper_bag / bg_fab_pill in menuless_user.swb) */}
      <div className="fixed bottom-7 left-1/2 -translate-x-1/2 z-40">
        <button
          type="button"
          aria-label={
            cartCount === 0
              ? 'Cart, empty'
              : `Open cart, ${cartCount} items, ${formatMoney(cartSubtotal)}`
          }
          onClick={() => {
            if (cartCount === 0) {
              setFabShake(true);
              if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
              shakeTimerRef.current = window.setTimeout(() => setFabShake(false), 360);
              showToast('Your cart is empty — pick a dish first');
              return;
            }
            if (foldTimerRef.current) window.clearTimeout(foldTimerRef.current);
            setFabExpanded(false);
            setCartOpen(true);
          }}
          className={`h-[56px] min-w-[56px] rounded-[28px] bg-[#2E6B4E] hover:bg-[#245A40] text-white flex items-center justify-center transition-all duration-200 cursor-pointer ${
            fabPulse ? 'scale-110' : 'scale-100 active:scale-95'
          } ${fabShake ? 'animate-shake' : ''}`}
        >
          <span className="relative flex items-center justify-center w-[56px] h-[56px] shrink-0">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 3h8a2 2 0 0 1 2 2v1.82a5 5 0 0 0 .528 2.236l.944 1.888a5 5 0 0 1 .528 2.236v5.82a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-5.82a5 5 0 0 1 .528 -2.236l1.472 -2.944v-3a2 2 0 0 1 2 -2" />
              <path d="M12 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M6 21a2 2 0 0 0 2 -2v-5.82a5 5 0 0 0 -.528 -2.236l-1.472 -2.944" />
              <path d="M11 7h2" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute top-[2px] right-[2px] min-w-[18px] h-[18px] px-[5px] rounded-[10px] bg-[#E53935] text-white text-[10px] font-bold leading-none flex items-center justify-center border-[1.5px] border-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </span>
          {fabExpanded && cartCount > 0 && (
            <span className="text-[15px] font-bold whitespace-nowrap pr-[22px] leading-none">
              {formatMoney(cartSubtotal)}
            </span>
          )}
        </button>
      </div>

      {/* Bottom Sheets & Dialogs */}
      <DishDetailSheet
        item={selectedDish}
        onClose={() => setSelectedDish(null)}
        onItemAdded={triggerFabBump}
      />
      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
      <FavouritesSheet
        open={favsOpen}
        onClose={() => setFavsOpen(false)}
        onOpenDish={setSelectedDish}
        onItemAdded={triggerFabBump}
      />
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
      />
      <NameModal open={nameOpen} onClose={() => setNameOpen(false)} />

      {/* Toast Notification */}
      <TastyToast toast={toast} />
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
