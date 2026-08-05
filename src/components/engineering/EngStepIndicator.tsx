import React from 'react';
import { Zap, Activity, BatteryCharging, Cable, FileText } from 'lucide-react';

const STEPS = [
  { id: 1, name: 'Power', icon: Zap },
  { id: 2, name: 'Loads', icon: Activity },
  { id: 3, name: 'Chargers', icon: BatteryCharging },
  { id: 4, name: 'Scope', icon: Cable },
  { id: 5, name: 'Quote', icon: FileText },
];

interface Props {
  currentStep: number;
  maxStepReached: number;
  setStep: (s: number) => void;
}

export const EngStepIndicator: React.FC<Props> = ({
  currentStep,
  maxStepReached,
  setStep,
}) => (
  <nav aria-label="Site sizing workflow" className="w-full">
    <ol className="flex items-center justify-center gap-0.5">
      {STEPS.map((step, index) => {
        const isCurrent = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        const isAccessible = step.id <= maxStepReached;
        const Icon = step.icon;
        return (
          <React.Fragment key={step.id}>
            <li>
              <button
                type="button"
                onClick={() => isAccessible && setStep(step.id)}
                disabled={!isAccessible}
                aria-current={isCurrent ? 'step' : undefined}
                className={`inline-flex items-center gap-1 rounded-full px-1.5 sm:px-2 py-1 transition-opacity ${
                  isAccessible ? 'cursor-pointer opacity-100' : 'opacity-40 cursor-not-allowed'
                } ${isCurrent ? 'bg-sea/15 text-sea' : 'text-ink-soft hover:text-ink'}`}
              >
                <span
                  className={`flex items-center justify-center w-4 h-4 rounded-full shrink-0 ${
                    isCurrent
                      ? 'bg-sea text-white'
                      : isCompleted
                        ? 'bg-sea/20 text-sea'
                        : 'bg-white/10 text-ink-soft'
                  }`}
                >
                  {isCurrent ? (
                    <span className="w-1 h-1 rounded-full bg-white" />
                  ) : (
                    <Icon className="w-2.5 h-2.5" />
                  )}
                </span>
                <span className="text-[10px] font-semibold whitespace-nowrap">{step.name}</span>
              </button>
            </li>
            {index < STEPS.length - 1 && (
              <li
                className={`w-2 sm:w-3 h-px shrink-0 ${
                  currentStep > step.id ? 'bg-sea/45' : 'bg-white/15'
                }`}
                aria-hidden
              />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  </nav>
);
