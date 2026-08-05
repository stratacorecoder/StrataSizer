import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { LucideIcon } from 'lucide-react';

gsap.registerPlugin(useGSAP);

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

  const syncPill = (animate: boolean) => {
    const track = trackRef.current;
    const pill = pillRef.current;
    const btn = btnRefs.current[currentStep - 1];
    if (!track || !pill || !btn) return;

    const trackBox = track.getBoundingClientRect();
    const btnBox = btn.getBoundingClientRect();
    const vars = {
      x: btnBox.left - trackBox.left,
      y: btnBox.top - trackBox.top,
      width: btnBox.width,
      height: btnBox.height,
      duration: animate && readyRef.current && !prefersReducedMotion() ? 0.45 : 0,
      ease: 'power3.out',
      overwrite: 'auto' as const,
    };

    if (vars.duration === 0) gsap.set(pill, vars);
    else gsap.to(pill, vars);

    readyRef.current = true;
  };

  useGSAP(
    () => {
      syncPill(true);
    },
    { dependencies: [currentStep, steps.length], scope: rootRef }
  );

  useEffect(() => {
    const onResize = () => syncPill(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, steps.length]);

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
                className={`vs-float-step relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 transition-colors ${
                  isAccessible ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
                } ${isCurrent ? 'text-sea' : isCompleted ? 'text-ink' : 'text-ink-soft'}`}
              >
                <span
                  className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-colors ${
                    isCurrent
                      ? 'bg-sea text-white shadow-[0_0_12px_rgba(240,124,35,0.45)]'
                      : isCompleted
                        ? 'bg-sea/20 text-sea'
                        : 'bg-white/10 text-ink-soft'
                  }`}
                >
                  {isCurrent ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden />
                  ) : (
                    <Icon className="w-3 h-3" />
                  )}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                  {step.name}
                </span>
              </button>

              {index < steps.length - 1 && (
                <span
                  className={`w-2.5 sm:w-3.5 h-px shrink-0 relative z-10 ${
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
