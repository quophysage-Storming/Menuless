import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import foodCarouselAnim from '../assets/lottie/food_carousel_splash_lottie.json';
import { useMenuly } from '../store/menulyStore';

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const { config } = useMenuly();
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFading(true), 2700);
    const t2 = window.setTimeout(() => onDone(), 3000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      data-testid="splash-screen"
      onClick={onDone}
      className={`fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 cursor-pointer transition-opacity duration-300 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        data-testid="splash-lottie"
        className="w-[280px] h-[280px] sm:w-[300px] sm:h-[300px] flex items-center justify-center"
      >
        <Lottie
          animationData={foodCarouselAnim}
          loop
          autoplay
          className="w-full h-full"
        />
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
