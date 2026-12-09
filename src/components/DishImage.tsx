import React from 'react';
import { getDishPlaceholder } from '../data/demoMenu';
import { useMenuly } from '../store/menulyStore';

interface DishImageProps {
  item: {
    id: string;
    name: string;
    category: string;
    image?: string;
  };
  size?: number;
  glow?: 'cream' | 'orange' | 'none';
  className?: string;
}

export const DishImage: React.FC<DishImageProps> = ({
  item,
  size = 120,
  glow = 'orange',
  className = '',
}) => {
  const { config } = useMenuly();
  const src = item.image && item.image.trim().length > 0 ? item.image : getDishPlaceholder(item);
  const isRound = config.imageStyle === 'round';

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {glow === 'cream' && (
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
          style={{
            width: Math.round(size * 0.82),
            height: Math.round(size * 0.62),
            background: 'radial-gradient(circle, #FFF1D2 0%, rgba(255,241,210,0) 75%)',
          }}
        />
      )}
      {glow === 'orange' && (
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255,184,77,0.22) 0%, rgba(255,184,77,0) 72%)',
          }}
        />
      )}
      <img
        src={src}
        alt={item.name}
        className={`relative z-10 object-contain select-none transition-transform duration-200 ${
          isRound ? 'rounded-full object-cover' : ''
        }`}
        style={{ width: Math.round(size * 0.88), height: Math.round(size * 0.88) }}
        onError={(e) => {
          const fallback = getDishPlaceholder(item);
          if (e.currentTarget.src !== window.location.origin + fallback) {
            e.currentTarget.src = fallback;
          }
        }}
      />
    </div>
  );
};
