import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { LANDING_MEDIA } from '../../constants/landingMedia';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const METRICS_DATA = [
  { value: '60 mo', label: 'Recovery Horizon' },
  { value: '1', label: 'Unified Money Model' },
  { value: '8', label: 'Site Use-Case Presets' },
];

export const MetricsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      gsap.from('.metrics-kicker', {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.metrics-item', {
        opacity: 0,
        y: 70,
        stagger: 0.14,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 60%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.metrics-value', {
        yPercent: 40,
        opacity: 0.2,
        stagger: 0.12,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
          end: 'center center',
          scrub: 0.8,
        },
      });

      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current,
          { scale: 1.15, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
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
      id="metrics"
      ref={sectionRef}
      className="relative w-full min-h-screen overflow-hidden bg-black flex items-center justify-center select-none"
    >
      <video
        ref={videoRef}
        src={LANDING_MEDIA.metrics}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-45 will-change-transform"
      />
      <div className="absolute inset-0 bg-black/55 pointer-events-none z-10" />
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(240,124,35,0.1), transparent 60%)',
        }}
      />

      <div className="relative z-20 w-full max-w-6xl mx-auto pt-32 pb-32 px-6 flex flex-col items-center">
        <div className="metrics-kicker text-white/40 text-[13px] sm:text-[14px] tracking-[0.2em] uppercase mb-20 text-center">
          Model Metrics
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8 w-full text-center">
          {METRICS_DATA.map((metric) => (
            <div key={metric.label} className="metrics-item flex flex-col items-center">
              <div className="metrics-value text-white text-[clamp(48px,10vw,96px)] font-light tracking-[-0.04em] leading-none will-change-transform">
                {metric.value}
              </div>
              <div className="text-white/40 text-[13px] sm:text-[15px] mt-4 tracking-wide">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MetricsSection;
