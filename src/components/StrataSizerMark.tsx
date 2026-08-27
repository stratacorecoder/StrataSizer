import React from 'react';
import { useTheme, type ColorMode } from '../theme/ThemeProvider';
import logoLight from '@/assets/orangeforwhite bg_logo 3.png';
import logoDark from '@/assets/mainstartacore_logo 4.png';

interface StrataSizerMarkProps {
  className?: string;
  style?: React.CSSProperties;
  /** Accessible label when mark is meaningful alone */
  alt?: string;
  /** Override theme (landing/nav is always dark). */
  forceMode?: ColorMode;
}

/** Official StrataSizer geometric S mark. */
export const StrataSizerMark: React.FC<StrataSizerMarkProps> = ({
  className = '',
  style,
  alt = '',
  forceMode,
}) => {
  const { mode } = useTheme();
  const src = (forceMode ?? mode) === 'light' ? logoLight : logoDark;

  return (
    <img
      src={src}
      alt={alt}
      className={`inline-block object-contain shrink-0 select-none ${className}`}
      style={style}
      draggable={false}
    />
  );
};

export default StrataSizerMark;
