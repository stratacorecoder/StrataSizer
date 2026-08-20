import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { LucideIcon } from 'lucide-react';

export type FloatStep = {
  id: number;
  name: string;
  icon: LucideIcon;
};

interface Props {
  steps: FloatStep[];
  currentStep: number;
  maxStepReached: number;
  setStep: (step: number) => void;
  label: string;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Floating glass step bar with GSAP sliding active pill. */
export const FloatingStepNav: React.FC<Props> = ({
  steps,
  currentStep,
  maxStepReached,
  setStep,
  label,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const readyRef = useRef(false);
  const animatingRef = useRef(false);

  const measurePill = useCallback(() => {
    const track = trackRef.current;
    const pill = pillRef.current;
    const btn = btnRefs.current[currentStep - 1];
    if (!track || !pill || !btn) return null;

    const trackBox = track.getBoundingClientRect();
    const btnBox = btn.getBoundingClientRect();

    return {
      x: Math.round(btnBox.left - trackBox.left),
      y: Math.round(btnBox.top - trackBox.top),
      width: Math.round(btnBox.width),
      height: Math.round(btnBox.height),
    };
  }, [currentStep]);

  const syncPill = useCallback(
    (animate: boolean) => {
      const pill = pillRef.current;
      const metrics = measurePill();
      if (!pill || !metrics) return;

      const shouldAnimate = animate && readyRef.current && !prefersReducedMotion();

      gsap.killTweensOf(pill);
      animatingRef.current = false;

      if (!shouldAnimate) {
        gsap.set(pill, { ...metrics, force3D: true });
        readyRef.current = true;
        return;
      }

      animatingRef.current = true;
      gsap.to(pill, {
        ...metrics,
        duration: 0.38,
        ease: 'power2.inOut',
        overwrite: 'auto',
        force3D: true,
        onComplete: () => {
          animatingRef.current = false;
          const snap = measurePill();
          if (snap) gsap.set(pill, { ...snap, force3D: true });
        },
      });
      readyRef.current = true;
    },
    [measurePill]
  );

  // Measure after React commits layout, then again after the browser paints.
  useLayoutEffect(() => {
    let raf1 = 0;
    let raf2 = 0;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => syncPill(true));
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [currentStep, steps.length, syncPill]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ro = new ResizeObserver(() => {
      if (!animatingRef.current) syncPill(false);
    });
    ro.observe(track);

    const onResize = () => syncPill(false);
    window.addEventListener('resize', onResize);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [syncPill]);

  return (
    <nav ref={rootRef} className="vs-float-steps no-print" aria-label={label}>
      <div ref={trackRef} className="vs-float-track relative flex items-center justify-center gap-1">
        <div
          ref={pillRef}
          className="vs-float-pill pointer-events-none absolute top-0 left-0 z-0 rounded-full"
          aria-hidden
        />

        {steps.map((step, index) => {
          const isCurrent = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          const isAccessible = step.id <= maxStepReached;
          const Icon = step.icon;

          return (
            <React.Fragment key={step.id}>
              <button
                ref={(el) => {
                  btnRefs.current[index] = el;
                }}
                type="button"
                onClick={() => isAccessible && setStep(step.id)}
                disabled={!isAccessible}
                aria-current={isCurrent ? 'step' : undefined}
                className={`vs-float-step relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 ${
                  isAccessible ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
                } ${isCurrent ? 'text-sea' : isCompleted ? 'text-ink' : 'text-ink-soft'}`}
              >
                <span
                  className={`vs-float-step-icon flex items-center justify-center w-5 h-5 rounded-full shrink-0 ${
                    isCurrent
                      ? 'bg-sea text-white'
                      : isCompleted
                        ? 'bg-sea/20 text-sea'
                        : 'bg-white/10 text-ink-soft'
                  }`}
                >
                  <Icon className="w-3 h-3" aria-hidden />
                </span>
                <span className="vs-float-step-label text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                  {step.name}
                </span>
              </button>

              {index < steps.length - 1 && (
                <span
                  className={`vs-float-connector w-2.5 sm:w-3.5 h-px shrink-0 relative z-10 ${
                    currentStep > step.id ? 'bg-sea/50' : 'bg-white/15'
                  }`}
                  aria-hidden
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
};
