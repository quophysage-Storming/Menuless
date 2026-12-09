import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { useMenuly } from '../store/menulyStore';

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const { config } = useMenuly();
  const [animData, setAnimData] = useState<object | null>(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/lottie/food_carousel_splash_lottie.json')
      .then((r) => r.json())
      .then((data) => {
        if (active) setAnimData(data);
      })
      .catch(() => undefined);

    const t1 = window.setTimeout(() => setFading(true), 1700);
    const t2 = window.setTimeout(() => onDone(), 2000);
    return () => {
      active = false;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      className={`fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="w-56 h-56 flex items-center justify-center">
        {animData ? (
          <Lottie animationData={animData} loop autoplay className="w-full h-full" />
        ) : (
          <div className="w-24 h-24 rounded-full bg-[#FFF1D2] flex items-center justify-center text-4xl">
            🍽️
          </div>
        )}
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#1B1B1B]">
        {config.restaurantName || 'Menuly'}
      </h1>
      <p className="mt-2 text-sm text-[#8E8E93]">Find a dish, ordered in seconds</p>
      <span className="mt-6 text-xs text-[#9A9A9A]">Tap anywhere to continue</span>
    </div>
  );
};
