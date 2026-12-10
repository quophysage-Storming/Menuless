import React, { useEffect, useState } from 'react';
import {
  getCachedVectorIcon,
  loadVectorIcon,
  ParsedVectorIcon,
  VectorIconName,
} from '../utils/parseVectorXml';

interface VectorXmlIconProps {
  name: VectorIconName;
  size?: number;
  strokeWidth?: number;
  filled?: boolean;
  className?: string;
}

export const VectorXmlIcon: React.FC<VectorXmlIconProps> = ({
  name,
  size = 24,
  strokeWidth,
  filled = false,
  className = '',
}) => {
  const [icon, setIcon] = useState<ParsedVectorIcon>(() => getCachedVectorIcon(name));

  useEffect(() => {
    let active = true;
    loadVectorIcon(name).then((loaded) => {
      if (active) setIcon(loaded);
    });
    return () => {
      active = false;
    };
  }, [name]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${icon.viewportWidth} ${icon.viewportHeight}`}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {icon.paths.map((p, idx) => (
        <path
          key={idx}
          d={p.d}
          fill={filled || p.hasFill ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={strokeWidth ?? p.strokeWidth}
          strokeLinecap={p.strokeLinecap}
          strokeLinejoin={p.strokeLinejoin}
        />
      ))}
    </svg>
  );
};
