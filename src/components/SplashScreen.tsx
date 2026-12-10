import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { useMenuly } from '../store/menulyStore';

const SPLASH_LOTTIE_PATH = '/assets/aistudio/food_carousel_splash_lottie_49f952c7.json';

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const { config } = useMenuly();
  const [animData, setAnimData] = useState<object | null>(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    fetch(SPLASH_LOTTIE_PATH, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load splash animation: ${res.status}`);
        return res.json();
      })
      .then((data: object) => {
        if (!cancelled) {
          setAnimData(data);
        }
      })
      .catch(() => {
        // If aborted or unavailable, timer fallback still dismisses splash smoothly
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!animData) {
      const fallbackFade = window.setTimeout(() => setFading(true), 3300);
      const fallbackDone = window.setTimeout(() => onDone(), 3600);
      return () => {
        window.clearTimeout(fallbackFade);
        window.clearTimeout(fallbackDone);
      };
    }

    const t1 = window.setTimeout(() => setFading(true), 3200);
    const t2 = window.setTimeout(() => onDone(), 3500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [animData, onDone]);

  return (
    <div
      data-testid="splash-screen"
      onClick={onDone}
      className={`fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 cursor-pointer select-none transition-opacity duration-300 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        data-testid="splash-lottie"
        className="w-[330px] h-[330px] sm:w-[370px] sm:h-[370px] max-w-full flex items-center justify-center overflow-visible"
      >
        {animData && (
          <Lottie
            animationData={animData}
            loop
            autoplay
            rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
            className="w-full h-full"
          />
        )}
      </div>

      <div className="-mt-8 sm:-mt-10 relative z-10 flex flex-col items-center text-center">
        <h1 className="text-[32px] sm:text-[34px] font-bold tracking-tight text-[#1B1B1B]">
          {config.restaurantName || 'Menuly'}
        </h1>
        <p className="mt-1.5 text-[14px] text-[#8E8E93]">Find a dish, ordered in seconds</p>
      </div>
    </div>
  );
};
