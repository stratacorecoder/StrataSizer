import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Navbar from '../Navbar';
import HeroSection from './HeroSection';
import CinematicTextSection from './CinematicTextSection';
import MetricsSection from './MetricsSection';
import TechnologySection from './TechnologySection';
import ArchitectureSection from './ArchitectureSection';
import FooterSection from './FooterSection';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface LandingPageProps {
  onOpenEstimator: () => void;
  onOpenPricing?: () => void;
  initialSection?: string;
  onInitialSectionConsumed?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenEstimator,
  onOpenPricing,
  initialSection,
  onInitialSectionConsumed,
}) => {
  const [entranceComplete, setEntranceComplete] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const ticker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(ticker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (!entranceComplete) return;
      const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
      return () => window.clearTimeout(id);
    },
    { dependencies: [entranceComplete], scope: rootRef }
  );

  // When returning from Pricing with a section target, scroll after layout settles
  useEffect(() => {
    if (!initialSection || !entranceComplete) return;

    const id = window.setTimeout(() => {
      const el = document.getElementById(initialSection);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -24 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      onInitialSectionConsumed?.();
    }, 180);

    return () => window.clearTimeout(id);
  }, [initialSection, entranceComplete, onInitialSectionConsumed]);

  const handleNavigate = (target: number | string) => {
    if (typeof target === 'string') {
      const el = document.getElementById(target);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -24 });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target);
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={rootRef}
      className="landing-shell min-h-screen w-full overflow-x-hidden selection:bg-sea selection:text-sand"
    >
      <Navbar
        entranceComplete={entranceComplete}
        activePage="landing"
        onNavigate={handleNavigate}
        onOpenPricing={onOpenPricing}
        onOpenEstimator={onOpenEstimator}
      />

      <main>
        <HeroSection onEntranceComplete={() => setEntranceComplete(true)} />
        <CinematicTextSection />
        <MetricsSection />
        <TechnologySection />
        <ArchitectureSection />
      </main>

      <FooterSection />
    </div>
  );
};

export default LandingPage;
