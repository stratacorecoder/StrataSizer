import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

interface StepMotionProps {
  stepKey: number | string;
  children: React.ReactNode;
  className?: string;
}

/** Entrance choreography for each wizard step / dashboard view. */
export const StepMotion: React.FC<StepMotionProps> = ({ stepKey, children, className = '' }) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion || !rootRef.current) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          rootRef.current,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }
        );

        gsap.from('.vs-anim-item', {
          autoAlpha: 0,
          y: 16,
          duration: 0.4,
          stagger: 0.06,
          ease: 'power2.out',
          delay: 0.08,
        });
      }, rootRef);

      return () => ctx.revert();
    },
    { dependencies: [stepKey], scope: rootRef, revertOnUpdate: true }
  );

  return (
    <div ref={rootRef} className={className} key={stepKey}>
      {children}
    </div>
  );
};
