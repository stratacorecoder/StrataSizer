import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MapPin, BatteryCharging, DollarSign, BarChart3, Check } from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface StepIndicatorProps {
  currentStep: number;
  setStep: (step: number) => void;
  maxStepReached: number;
}

const STEPS = [
  { id: 1, name: 'Site', icon: MapPin, desc: 'Use case & inputs' },
  { id: 2, name: 'Chargers', icon: BatteryCharging, desc: 'Up to 4 groups' },
  { id: 3, name: 'Factors', icon: DollarSign, desc: 'Share & recovery' },
  { id: 4, name: 'Results', icon: BarChart3, desc: 'Payback & timeline' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  setStep,
  maxStepReached,
}) => {
  const navRef = useRef<HTMLElement>(null);
  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  useGSAP(
    () => {
      gsap.to('.vs-progress-fill', {
        width: `${progress}%`,
        duration: 0.45,
        ease: 'power2.out',
      });
    },
    { dependencies: [progress], scope: navRef }
  );

  return (
    <nav ref={navRef} aria-label="Wizard progress" className="w-full max-w-6xl mx-auto">
      <div className="vs-panel !py-3.5 !px-3.5 sm:!px-4">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <p className="font-display text-sm font-bold text-ink">
            Step {currentStep} <span className="text-ink-soft font-medium">of {STEPS.length}</span>
          </p>
          <p className="text-[10px] text-sea hidden sm:block uppercase tracking-[0.14em] font-bold">
            {STEPS[currentStep - 1]?.desc}
          </p>
        </div>

        <div className="vs-meter mb-3">
          <div className="vs-progress-fill vs-meter-fill" style={{ width: `${progress}%` }} />
        </div>

        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((step) => {
            const isCurrent = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isAccessible = step.id <= maxStepReached;
            const Icon = step.icon;

            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => isAccessible && setStep(step.id)}
                  disabled={!isAccessible}
                  className={`w-full text-left rounded-md px-2 py-2 sm:px-3 transition-all ${
                    isCurrent
                      ? 'vs-nav-pill-active'
                      : isAccessible
                        ? 'hover:bg-white/5 text-ink'
                        : 'opacity-40 cursor-not-allowed text-ink-soft'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 text-[11px] font-bold ${
                        isCurrent
                          ? 'bg-white/15 text-white'
                          : isCompleted
                            ? 'bg-sea/25 text-sea'
                            : 'bg-white/5 text-ink-soft'
                      }`}
                    >
                      {isCompleted && !isCurrent ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                    </span>
                    <span className="min-w-0 hidden sm:block">
                      <span className={`block text-xs font-bold truncate ${isCurrent ? 'text-white' : 'text-ink'}`}>
                        {step.name}
                      </span>
                      <span className={`block text-[10px] truncate ${isCurrent ? 'text-white/75' : 'text-ink-soft'}`}>
                        {step.desc}
                      </span>
                    </span>
                    <span className={`sm:hidden text-[10px] font-bold ${isCurrent ? 'text-white' : 'text-ink'}`}>
                      {step.id}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
};
