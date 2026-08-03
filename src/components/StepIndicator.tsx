import React from 'react';
import { MapPin, BatteryCharging, DollarSign, BarChart3, Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  setStep: (step: number) => void;
  maxStepReached: number;
}

const STEPS = [
  { id: 1, name: 'Site Profile', icon: MapPin, desc: 'Traffic & Grid Power' },
  { id: 2, name: 'Chargers', icon: BatteryCharging, desc: 'AC / DC Mix & CAPEX' },
  { id: 3, name: 'Financials', icon: DollarSign, desc: 'Tariffs, OPEX & Loan' },
  { id: 4, name: 'Results Dashboard', icon: BarChart3, desc: 'ROI & Cash Flow' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  setStep,
  maxStepReached,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-2">
      <nav aria-label="Progress" className="bg-white border border-slate-200 rounded-2xl p-2.5 sm:p-3 shadow-xs">
        <ol role="list" className="grid grid-cols-2 md:grid-cols-4 gap-2">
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
                  className={`w-full text-left flex items-center p-2.5 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20 shadow-xs'
                      : isCompleted
                      ? 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                      : isAccessible
                      ? 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      : 'bg-slate-50 border-slate-200/60 text-slate-400 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mr-3 text-xs font-bold ${
                      isCurrent
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : isCompleted
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>

                  <div className="truncate">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isCurrent ? 'text-emerald-900' : isCompleted ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      Step {step.id}: {step.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                      {step.desc}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};
