import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LAYERS = [
  { layer: 'Layer 1', name: 'Profile' },
  { layer: 'Layer 2', name: 'Size' },
  { layer: 'Layer 3', name: 'Decide' },
];

export const ArchitectureSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=140%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      tl.from('.arch-kicker', { opacity: 0, y: 20, duration: 0.4, ease: 'none' })
        .from('.arch-title', { opacity: 0, y: 40, duration: 0.5, ease: 'none' }, 0.1)
        .from('.arch-copy', { opacity: 0, y: 28, duration: 0.45, ease: 'none' }, 0.2)
        .from(
          '.arch-layer',
          {
            opacity: 0,
            y: 56,
            scale: 0.96,
            stagger: 0.18,
            duration: 0.55,
            ease: 'none',
          },
          0.35
        )
        .to('.arch-layer', {
          borderColor: 'rgba(240,124,35,0.35)',
          stagger: 0.12,
          duration: 0.35,
          ease: 'none',
        });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen bg-black flex items-center justify-center select-none"
    >
      <div className="w-full max-w-3xl px-6 py-32 text-center flex flex-col items-center">
        <div className="flex flex-col items-center">
          <div className="arch-kicker text-white/40 text-[13px] sm:text-[14px] tracking-[0.2em] uppercase mb-8">
            Workflow
          </div>
          <h2 className="arch-title text-white font-light text-[clamp(28px,6vw,56px)] leading-[1.15] tracking-[-0.02em] mb-10 will-change-transform">
            Three layers. Zero friction.
          </h2>
          <p className="arch-copy text-white/45 text-[15px] sm:text-[17px] leading-relaxed max-w-xl mx-auto will-change-transform">
            Profile the site and use case. Size chargers against power and loads. Decide with ROI,
            payback, and BOQ outputs your stakeholders can act on.
          </p>
        </div>

        <div className="mt-20 flex flex-col items-center gap-4 w-full">
          {LAYERS.map((item) => (
            <div
              key={item.layer}
              className="arch-layer max-w-md w-full h-[72px] border border-white/10 rounded-lg flex items-center justify-between px-6 bg-white/[0.02] will-change-transform"
            >
              <span className="text-white/30 text-[12px] tracking-[0.15em] uppercase">
                {item.layer}
              </span>
              <span className="text-white text-[16px] sm:text-[18px] font-light">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArchitectureSection;
