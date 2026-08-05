import React from 'react';
import { motion } from 'framer-motion';

interface SquashHamburgerProps {
  isOpen: boolean;
}

export const SquashHamburger: React.FC<SquashHamburgerProps> = ({ isOpen }) => {
  const transition = { type: 'spring' as const, stiffness: 300, damping: 20 };

  return (
    <div className="relative w-[15px] h-[10px] sm:w-[18px] sm:h-[12px] flex flex-col justify-between items-center pointer-events-none">
      {/* Top Bar */}
      <motion.span
        className="absolute top-0 left-0 w-full h-[1.2px] sm:h-[1.5px] bg-white rounded-full origin-center"
        animate={
          isOpen
            ? { top: '50%', y: '-50%', rotate: 45 }
            : { top: 0, y: '0%', rotate: 0 }
        }
        transition={transition}
      />
      {/* Middle Bar */}
      <motion.span
        className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-[1.2px] sm:h-[1.5px] bg-white rounded-full origin-center"
        animate={
          isOpen
            ? { opacity: 0, scale: 0 }
            : { opacity: 1, scale: 1 }
        }
        transition={transition}
      />
      {/* Bottom Bar */}
      <motion.span
        className="absolute bottom-0 left-0 w-full h-[1.2px] sm:h-[1.5px] bg-white rounded-full origin-center"
        animate={
          isOpen
            ? { bottom: '50%', y: '50%', rotate: -45 }
            : { bottom: 0, y: '0%', rotate: 0 }
        }
        transition={transition}
      />
    </div>
  );
};

export default SquashHamburger;
