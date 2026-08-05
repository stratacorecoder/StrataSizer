import React from 'react';
import type {
  ChargerGroupInput,
  ChargerType,
  ClientEstimatorInputs,
} from '../types/clientEstimator';
import { FieldLabel, HelpTip, PlainExplain } from './ui/HelpTip';

interface Step2Props {
  inputs: ClientEstimatorInputs;
  onChange: (updated: ClientEstimatorInputs) => void;
}

const GROUP_FIELDS: Array<{
  key: keyof Omit<ChargerGroupInput, 'name' | 'type'>;
  label: string;
  hint: string;
  step?: string;
}> = [
  { key: 'qty', label: 'How many chargers?', hint: 'Use 0 to turn this group off.', step: '1' },
  {
    key: 'ratedKw',
    label: 'Power per charger (kW)',
    hint: 'Higher kW = faster charging.',
    step: '0.1',
  },
  {
    key: 'powerFactor',
    label: 'Effective power factor',
    hint: 'Usually 0.7–0.95. Leave the default if unsure.',
    step: '0.01',
  },
  {
    key: 'avgSessionHrs',
    label: 'Average charge time (hours)',
    hint: 'How long a typical session lasts.',
    step: '0.05',
  },
  {
    key: 'idleGapHrs',
    label: 'Gap between sessions (hours)',
    hint: 'Empty time before the next car plugs in.',
    step: '0.05',
  },
  {
    key: 'blockingHrs',
    label: 'Extra idle after charge (hours)',
    hint: 'Car stays plugged in after it’s full.',
    step: '0.05',
  },
  {
    key: 'activeDemandHrsDay',
    label: 'Busy hours per day',
    hint: 'How many hours per day chargers are in demand.',
    step: '0.1',
  },
  {
    key: 'capexPerUnit',
    label: 'Hardware cost each (₱)',
    hint: 'Purchase price of one charger unit.',
    step: '1000',
  },
];

export const Step2ChargerConfig: React.FC<Step2Props> = ({ inputs, onChange }) => {
  const updateGroup = (index: number, patch: Partial<ChargerGroupInput>) => {
    const groups = inputs.groups.map((g, i) =>
      i === index ? { ...g, ...patch } : g
    ) as ClientEstimatorInputs['groups'];
    onChange({ ...inputs, groups });
  };

  return (
    <div className="space-y-6">
      <header className="vs-anim-item space-y-2">
        <p className="vs-section-kicker text-ink-soft">Step 2 of 4 — Chargers</p>
        <h2 className="vs-step-title">Choose your chargers</h2>
        <p className="vs-step-sub">
          You can mix slow AC chargers and fast DC chargers. Set quantity to 0 if you don’t need a
          group.
        </p>
        <HelpTip>
          <strong className="text-ink">AC</strong> = everyday / overnight charging.{' '}
          <strong className="text-ink">DC</strong> = faster top-ups (higher cost).
        </HelpTip>
      </header>

      <PlainExplain title="Quick guide to these fields">
        <p>
          Start with <strong className="text-ink">how many</strong> and{' '}
          <strong className="text-ink">power (kW)</strong>. The timing fields estimate how often
          chargers are used — they affect monthly energy sold and payback.
        </p>
        <p>If you’re not sure, keep the defaults from your site type and only change quantity.</p>
      </PlainExplain>

      <div className="space-y-4">
        {inputs.groups.map((group, index) => (
          <section key={group.name} className="vs-panel vs-anim-item space-y-3 !p-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
              <div className="min-w-0 space-y-1">
                <h3 className="vs-section-title">{group.name}</h3>
                <p className="text-[12px] text-ink-soft leading-snug">
                  {group.qty > 0
                    ? `${group.qty} × ${group.ratedKw} kW ${group.type}`
                    : 'Not used — set quantity above 0 to include'}
                </p>
              </div>
              <div className="vs-segment shrink-0" role="group" aria-label={`${group.name} type`}>
                {(['AC', 'DC'] as ChargerType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updateGroup(index, { type: t })}
                    className={`vs-segment-btn ${
                      group.type === t ? 'vs-segment-btn-active' : ''
                    }`}
                    aria-pressed={group.type === t}
                  >
                    {t === 'AC' ? 'AC (slower)' : 'DC (faster)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 items-start">
              {GROUP_FIELDS.map((field) => (
                <label key={field.key} className="vs-field-stack">
                  <FieldLabel label={field.label} hint={field.hint} />
                  <input
                    type="number"
                    step={field.step ?? 'any'}
                    value={Number.isFinite(group[field.key]) ? group[field.key] : 0}
                    onChange={(e) =>
                      updateGroup(index, {
                        [field.key]: Number(e.target.value),
                      } as Partial<ChargerGroupInput>)
                    }
                    className="vs-input w-full font-mono tabular-nums"
                  />
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
