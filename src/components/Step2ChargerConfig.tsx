import React from 'react';
import type {
  ChargerGroupInput,
  ChargerType,
  ClientEstimatorInputs,
} from '../types/clientEstimator';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Step2Props {
  inputs: ClientEstimatorInputs;
  onChange: (updated: ClientEstimatorInputs) => void;
  onNext: () => void;
  onBack: () => void;
}

const GROUP_FIELDS: Array<{
  key: keyof Omit<ChargerGroupInput, 'name' | 'type'>;
  label: string;
  step?: string;
}> = [
  { key: 'qty', label: 'Qty', step: '1' },
  { key: 'ratedKw', label: 'Rated kW', step: '0.1' },
  { key: 'powerFactor', label: 'Power Factor', step: '0.01' },
  { key: 'avgSessionHrs', label: 'Avg Session Hrs', step: '0.05' },
  { key: 'idleGapHrs', label: 'Idle Gap Hrs', step: '0.05' },
  { key: 'blockingHrs', label: 'Blocking Hrs', step: '0.05' },
  { key: 'activeDemandHrsDay', label: 'Active Demand Hrs/Day', step: '0.1' },
  { key: 'capexPerUnit', label: 'CAPEX / Unit (₱)', step: '1000' },
];

export const Step2ChargerConfig: React.FC<Step2Props> = ({
  inputs,
  onChange,
  onNext,
  onBack,
}) => {
  const updateGroup = (index: number, patch: Partial<ChargerGroupInput>) => {
    const groups = inputs.groups.map((g, i) => (i === index ? { ...g, ...patch } : g)) as ClientEstimatorInputs['groups'];
    onChange({ ...inputs, groups });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <header className="vs-anim-item">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sea mb-2">Step 2 · Chargers</p>
        <h2 className="vs-step-title">Up to 4 charger groups</h2>
        <p className="vs-step-sub">
          Set qty to 0 to disable a group. Mix AC/DC, kW, utilization, and unit CAPEX independently.
        </p>
      </header>

      <div className="space-y-4">
        {inputs.groups.map((group, index) => (
          <section key={group.name} className="vs-panel vs-anim-item space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
              <h3 className="vs-section-title text-base">{group.name}</h3>
              <label className="flex items-center gap-2 text-xs">
                <span className="font-bold text-ink-soft">Type</span>
                <select
                  value={group.type}
                  onChange={(e) => updateGroup(index, { type: e.target.value as ChargerType })}
                  className="vs-input !py-1.5 !w-auto"
                >
                  <option value="AC">AC</option>
                  <option value="DC">DC</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {GROUP_FIELDS.map((field) => (
                <label key={field.key} className="block space-y-1">
                  <span className="text-[11px] font-bold text-ink-soft">{field.label}</span>
                  <input
                    type="number"
                    step={field.step ?? 'any'}
                    value={Number.isFinite(group[field.key]) ? group[field.key] : 0}
                    onChange={(e) =>
                      updateGroup(index, { [field.key]: Number(e.target.value) } as Partial<ChargerGroupInput>)
                    }
                    className="vs-input w-full font-mono text-sm"
                  />
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="flex justify-between vs-anim-item">
        <button type="button" onClick={onBack} className="vs-btn-ghost">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <button type="button" onClick={onNext} className="vs-btn-primary">
          <span>Next: Factors</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
