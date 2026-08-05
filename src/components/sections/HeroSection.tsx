import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ScrambleIn from '../ScrambleIn';
import { HERO_VISUAL_MODE } from '../../constants/landingMedia';
import HeroVideoScrub from './HeroVideoScrub';
import HeroAbstractMotion from './HeroAbstractMotion';

interface HeroSectionProps {
  onEntranceComplete?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onEntranceComplete }) => {
  const [entranceComplete, setEntranceComplete] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEntranceComplete(true);
      onEntranceComplete?.();
    }, 800);
    return () => clearTimeout(timer);
  }, [onEntranceComplete]);

  return (
    <section className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black flex flex-col select-none">
      {HERO_VISUAL_MODE === 'abstract' ? <HeroAbstractMotion /> : <HeroVideoScrub />}

      {/* Soft vignette — keeps edges dark without crushing the smaller centered charger */}
      <div
        className="absolute inset-0 pointer-events-none z-[5]"
        style={{
          background:
            'radial-gradient(ellipse 55% 50% at 50% 42%, transparent 35%, rgba(0,0,0,0.55) 100%), radial-gradient(ellipse 45% 35% at 78% 18%, rgba(240,124,35,0.1), transparent 60%)',
        }}
      />

      <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.05] pointer-events-none z-10" />

      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 translate-y-[50px] pointer-events-none z-10 whitespace-nowrap opacity-15 select-none text-center"
        style={{
          fontFamily: '"Anton SC", sans-serif',
          fontSize: 'clamp(80px, 22vw, 420px)',
          letterSpacing: '-4px',
          backgroundImage:
            'radial-gradient(circle, rgba(240,124,35,0) 0%, #f07c23 70%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
        }}
      >
        STRATASIZER
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: entranceComplete ? 1 : 0 }}
        transition={{ duration: 1.0 }}
        className="relative z-20 w-full h-full flex flex-col justify-between px-4 sm:px-6 md:px-8 pt-20 sm:pt-24 pb-8 sm:pb-12"
      >
        <div className="flex-1" />

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between w-full">
          <div className="flex flex-col gap-4">
            <h1 className="text-white font-light leading-[0.95] tracking-[-0.03em] text-[clamp(40px,10vw,100px)]">
              <ScrambleIn text="Site" delay={200} triggered={entranceComplete} />
              <br />
              <ScrambleIn text="And Scale" delay={500} triggered={entranceComplete} />
            </h1>

            <motion.p
              initial={{ y: 25, opacity: 0 }}
              animate={entranceComplete ? { y: 0, opacity: 1 } : { y: 25, opacity: 0 }}
              transition={{
                duration: 0.9,
                delay: 0.2,
                ease: [0.215, 0.61, 0.355, 1.0],
              }}
              className="max-w-sm text-[13px] sm:text-[15px] text-white/60 leading-relaxed"
            >
              Built for Philippine EV charging sites. StrataSizer models site economics and
              engineering fit — CAPEX, payback, power capacity, and quotation — in one Stratacore
              workspace.
            </motion.p>
          </div>

          <h1 className="text-white font-light leading-[0.95] tracking-[-0.03em] text-[clamp(40px,10vw,100px)] text-left md:text-right">
            <ScrambleIn text="One" delay={700} triggered={entranceComplete} />
            <br />
            <ScrambleIn text="Model" delay={1000} triggered={entranceComplete} />
          </h1>
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
