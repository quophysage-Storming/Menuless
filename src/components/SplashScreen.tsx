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
      <div className="w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
        {animData ? (
          <Lottie animationData={animData} loop autoplay className="w-full h-full" />
        ) : (
          <img
            src="/assets/aistudio/20261204_152352_eed6f56b.png"
            alt={config.restaurantName || 'Menuless'}
            className="w-28 h-28 object-contain"
          />
        )}
      </div>
      <div className="mt-1 flex items-center gap-2.5">
        <img
          src="/assets/aistudio/20261204_152352_eed6f56b.png"
          alt="Menuless icon"
          className="w-8 h-8 object-contain"
        />
        <h1 className="text-[34px] font-bold tracking-tight text-[#1B1B1B]">
          {config.restaurantName || 'Menuly'}
        </h1>
      </div>
      <p className="mt-2 text-[14px] text-[#8E8E93]">Find a dish, ordered in seconds</p>
    </div>
  );
};
