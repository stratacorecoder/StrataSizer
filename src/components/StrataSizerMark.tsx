import React from 'react';

interface StrataSizerMarkProps {
  className?: string;
  style?: React.CSSProperties;
  /** Accessible label when mark is meaningful alone */
  alt?: string;
}

/** Official StrataSizer geometric S mark. */
export const StrataSizerMark: React.FC<StrataSizerMarkProps> = ({
  className = '',
  style,
  alt = '',
}) => {
  return (
    <img
      src="/stratasizer-mark.png"
      alt={alt}
      className={`inline-block object-contain shrink-0 select-none ${className}`}
      style={style}
      draggable={false}
    />
  );
};

export default StrataSizerMark;
