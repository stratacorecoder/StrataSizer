import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { LANDING_MEDIA } from '../../constants/landingMedia';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const CinematicTextSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const text = textRef.current;
      const videoWrap = videoWrapRef.current;
      if (!section || !text) return;

      gsap.set(text, {
        opacity: 0,
        y: 90,
        rotateX: 22,
        transformOrigin: '50% 50%',
        force3D: true,
      });

      // One scrubbed timeline — enter → hold → soft exit (no conflicting tweens)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          end: 'bottom 35%',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      });

      tl.to(text, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 1.1,
      })
        .to(text, {
          opacity: 1,
          y: -12,
          duration: 0.55,
        })
        .to(text, {
          opacity: 0,
          y: -70,
          rotateX: -8,
          duration: 0.9,
        });

      if (videoWrap) {
        gsap.fromTo(
          videoWrap,
          { yPercent: -8, scale: 1.08 },
          {
            yPercent: 8,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      ScrollTrigger.refresh();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black flex items-center justify-center select-none"
    >
      <div
        ref={videoWrapRef}
        className="absolute inset-[-8%] z-0 will-change-transform"
      >
        <video
          src={LANDING_MEDIA.cinematic}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-70"
        />
      </div>

      <div className="absolute inset-0 bg-black/40 pointer-events-none z-[5]" />
      <div
        className="absolute inset-0 pointer-events-none z-[5]"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(240,124,35,0.1), transparent 60%)',
        }}
      />

      <div
        className="absolute top-0 left-0 right-0 h-[160px] pointer-events-none z-10"
        style={{
          background: 'linear-gradient(to bottom, #0a0a0a 0%, transparent 100%)',
        }}
      />

      <div
        className="relative z-20 max-w-5xl px-6 sm:px-12 flex items-center justify-center"
        style={{ perspective: '900px' }}
      >
        <p
          ref={textRef}
          className="font-sans font-normal text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px] text-white leading-[1.35] tracking-[-0.02em] select-none text-center will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          Model charger economics and electrical fit before you build. StrataSizer runs site
          economics for Philippine charging projects — then sizes supply, loads, and charger mix
          so payback and power capacity stay on the same page.
        </p>
      </div>
    </section>
  );
};

export default CinematicTextSection;
