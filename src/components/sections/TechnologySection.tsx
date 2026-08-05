import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { LANDING_MEDIA } from '../../constants/landingMedia';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TECH_ITEMS = [
  {
    title: 'Business Case',
    description: 'Profit, payback, and 60-month shared recovery for your charging site.',
  },
  {
    title: 'Site Sizing',
    description: 'Engineering workspace for supply, loads, chargers, and BOQ quotes.',
  },
  {
    title: 'PH Tariffs',
    description: 'Built around Philippine utility context and PHP site economics.',
  },
  {
    title: 'Export Ready',
    description: 'CSV and PDF outputs for stakeholders, lenders, and technical review.',
  },
];

export const TechnologySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      gsap.from('.tech-title', {
        opacity: 0,
        y: 60,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.tech-copy', {
        opacity: 0,
        y: 30,
        duration: 1,
        delay: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.tech-item', {
        opacity: 0,
        y: 48,
        stagger: 0.1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.tech-grid',
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.to('.tech-item', {
        y: -18,
        ease: 'none',
        stagger: 0.05,
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current,
          { scale: 1.1 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black flex flex-col justify-between select-none"
    >
      <video
        ref={videoRef}
        src={LANDING_MEDIA.technology}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-45 will-change-transform"
      />
      <div className="absolute inset-0 bg-black/50 pointer-events-none z-10" />
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(240,124,35,0.1), transparent 60%)',
        }}
      />

      <div className="relative z-20 w-full h-full flex flex-col justify-between px-8 sm:px-12 md:px-16 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
          <h2 className="tech-title text-white font-light text-[clamp(36px,8vw,72px)] leading-[0.95] tracking-[-0.03em] will-change-transform">
            Dual
            <br />
            Workspace
          </h2>

          <p className="tech-copy text-white/50 text-[13px] sm:text-[15px] leading-relaxed max-w-xs md:text-right md:pt-2 will-change-transform">
            One platform for decision-makers and engineers. Switch between commercial forecasting
            and electrical sizing without leaving StrataSizer.
          </p>
        </div>

        <div className="flex-1" />

        <div className="tech-grid grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 w-full">
          {TECH_ITEMS.map((item) => (
            <div key={item.title} className="tech-item flex flex-col will-change-transform">
              <h3 className="text-white text-[14px] sm:text-[16px] font-normal mb-2">{item.title}</h3>
              <p className="text-white/40 text-[12px] sm:text-[14px] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechnologySection;
