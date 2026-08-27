import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import StrataSizerMark from '../StrataSizerMark';
import { LANDING_MEDIA } from '../../constants/landingMedia';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FooterSectionProps {
  /** Slim bar without media — used on Pricing and other product tabs */
  variant?: 'cinematic' | 'simple';
  /** Extra-tight padding for single-viewport pages */
  compact?: boolean;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  variant = 'cinematic',
  compact = false,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer || variant === 'simple') return;

      gsap.from('.footer-media', {
        opacity: 0,
        x: -40,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.footer-copy > *', {
        opacity: 0,
        y: 28,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
    },
    { scope: footerRef, dependencies: [variant] }
  );

  if (variant === 'simple') {
    return (
      <footer
        ref={footerRef}
        className="relative w-full bg-black select-none border-t border-white/10 shrink-0"
      >
        <div
          className={`max-w-6xl mx-auto px-6 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-5 ${
            compact ? 'py-3.5 sm:py-4' : 'py-8 sm:py-10'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <StrataSizerMark forceMode="dark" className={compact ? 'w-5 h-5 shrink-0' : 'w-6 h-6 shrink-0'} />
            <div className="min-w-0">
              <p
                className={`font-medium tracking-tight leading-none ${
                  compact ? 'text-[0.9375rem] mb-1' : 'text-[1rem] mb-1.5'
                }`}
              >
                <span className="text-white/70">Strata</span>
                <span className="text-sea">Sizer</span>
              </p>
              <p className="text-white/45 text-[0.8125rem] sm:text-[0.875rem] leading-snug truncate sm:whitespace-normal">
                Part of the Stratacore EV Platform
              </p>
            </div>
          </div>

          <p className="text-white/35 text-[0.8125rem] sm:text-[0.875rem] sm:text-right shrink-0">
            © 2026 Stratacore EV Platform · StrataSizer
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer
      ref={footerRef}
      className="relative w-full bg-black overflow-hidden select-none border-t border-white/10"
    >
      <div className="flex flex-col md:flex-row min-h-[400px]">
        <div className="footer-media relative w-full md:w-1/2 h-[300px] md:h-auto overflow-hidden will-change-transform">
          <video
            src={LANDING_MEDIA.footer}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-black/35" />
        </div>

        <div className="footer-copy w-full md:w-1/2 flex flex-col justify-between p-10 sm:p-16">
          <div>
            <div className="flex items-center gap-2.5 mb-8">
              <StrataSizerMark forceMode="dark" className="w-7 h-7" />
              <span className="text-[15px] font-medium tracking-tight">
                <span className="text-white/70">Strata</span>
                <span className="text-sea">Sizer</span>
              </span>
            </div>
            <p className="text-white/40 text-[14px] sm:text-[15px] leading-relaxed max-w-sm">
              Part of the Stratacore EV Platform — site economics and engineering sizing for
              Philippine charging projects.
            </p>
          </div>

          <div className="text-white/25 text-[12px] mt-12">
            © 2026 Stratacore EV Platform · StrataSizer. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
