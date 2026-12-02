import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, SlidersHorizontal, Trash2, Zap } from 'lucide-react';
import { NumericInput } from './ui/NumericInput';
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

const CHARGER_PRESETS: Array<{
  label: string;
  type: ChargerType;
  ratedKw: number;
  powerFactor: number;
  avgSessionHrs: number;
  capexPerUnit: number;
}> = [
  { label: '7.4 kW AC', type: 'AC', ratedKw: 7.4, powerFactor: 0.9, avgSessionHrs: 3.0, capexPerUnit: 65000 },
  { label: '22 kW AC', type: 'AC', ratedKw: 22, powerFactor: 0.9, avgSessionHrs: 1.8, capexPerUnit: 115000 },
  { label: '30 kW DC', type: 'DC', ratedKw: 30, powerFactor: 0.92, avgSessionHrs: 1.0, capexPerUnit: 450000 },
  { label: '60 kW DC', type: 'DC', ratedKw: 60, powerFactor: 0.93, avgSessionHrs: 0.75, capexPerUnit: 850000 },
  { label: '120 kW DC', type: 'DC', ratedKw: 120, powerFactor: 0.94, avgSessionHrs: 0.5, capexPerUnit: 1450000 },
];

const CORE_FIELDS: Array<{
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
    key: 'capexPerUnit',
    label: 'Hardware cost each (₱)',
    hint: 'Purchase price of one charger unit.',
    step: '1000',
  },
];

const ADVANCED_FIELDS: Array<{
  key: keyof Omit<ChargerGroupInput, 'name' | 'type'>;
  label: string;
  hint: string;
  step?: string;
}> = [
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
];

export const Step2ChargerConfig: React.FC<Step2Props> = ({ inputs, onChange }) => {
  // Expand active groups by default (or at least Group 1), collapse unused (qty === 0)
  const [expanded, setExpanded] = useState<Record<number, boolean>>(() => {
    const init: Record<number, boolean> = {};
    inputs.groups.forEach((g, i) => {
      init[i] = g.qty > 0 || i === 0;
    });
    return init;
  });

  const [showAdvanced, setShowAdvanced] = useState<Record<number, boolean>>({});

  const updateGroup = (index: number, patch: Partial<ChargerGroupInput>) => {
    const groups = inputs.groups.map((g, i) =>
      i === index ? { ...g, ...patch } : g
    ) as ClientEstimatorInputs['groups'];
    onChange({ ...inputs, groups });
  };

  const toggleExpand = (index: number) => {
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const activateGroup = (index: number) => {
    const current = inputs.groups[index];
    updateGroup(index, { qty: Math.max(1, current.qty) });
    setExpanded((prev) => ({ ...prev, [index]: true }));
  };

  const disableGroup = (index: number) => {
    updateGroup(index, { qty: 0 });
    setExpanded((prev) => ({ ...prev, [index]: false }));
  };

  const totalChargers = inputs.groups.reduce((sum, g) => sum + Math.max(0, g.qty), 0);
  const totalKw = inputs.groups.reduce(
    (sum, g) => sum + Math.max(0, g.qty) * Math.max(0, g.ratedKw),
    0
  );

  return (
    <div className="vs-step-body">
      <header className="vs-anim-item space-y-3">
        <p className="vs-section-kicker text-ink-soft">Step 2 of 4 — Chargers</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="vs-step-title">Choose your chargers</h2>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-mist/40 px-3 py-1 text-xs font-mono text-ink-soft">
            <Zap className="w-3.5 h-3.5 text-sea" />
            <span>
              <strong className="text-ink">{totalChargers}</strong> chargers ·{' '}
              <strong className="text-ink">{totalKw.toFixed(1)}</strong> kW total
            </span>
          </div>
        </div>
        <p className="vs-step-sub">
          Pick a quick preset or customize each group. Unused groups stay tucked away until you
          need them.
        </p>
        <HelpTip>
          <strong className="text-ink">AC</strong> = everyday / overnight charging.{' '}
          <strong className="text-ink">DC</strong> = faster top-ups (higher cost).
        </HelpTip>
      </header>

      <PlainExplain title="Quick guide to these fields">
        <p>
          Start with <strong className="text-ink">how many</strong> and{' '}
          <strong className="text-ink">power (kW)</strong>, or tap a preset like{' '}
          <strong className="text-ink">30 kW DC</strong>. Open{' '}
          <strong className="text-ink">Advanced timing</strong> only if you want to fine-tune
          session length and idle gaps.
        </p>
      </PlainExplain>

      <div className="space-y-4">
        {inputs.groups.map((group, index) => {
          const isActive = group.qty > 0;
          const isOpen = !!expanded[index];
          const isAdvOpen = !!showAdvanced[index];

          return (
            <section
              key={group.name}
              className={`vs-step-section vs-anim-item transition-all ${
                !isActive ? 'opacity-75 hover:opacity-100' : ''
              }`}
            >
              {/* Interactive Group Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => (isActive ? toggleExpand(index) : activateGroup(index))}
                  className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      isActive ? 'bg-sea shadow-[0_0_8px_rgba(240,124,35,0.6)]' : 'bg-white/20'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="vs-section-title">{group.name}</h3>
                      {isActive ? (
                        <span className="inline-flex items-center rounded-full bg-sea/15 text-sea px-2.5 py-0.5 text-[11px] font-mono font-semibold">
                          {group.qty} × {group.ratedKw} kW {group.type}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-white/5 text-ink-soft px-2.5 py-0.5 text-[11px]">
                          Not used
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Quick Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {isActive ? (
                    <>
                      <div className="inline-flex items-center rounded-lg border border-line bg-mist/40 p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            group.qty <= 1
                              ? disableGroup(index)
                              : updateGroup(index, { qty: group.qty - 1 })
                          }
                          className="p-1.5 rounded-md text-ink-soft hover:text-ink hover:bg-white/10 transition-colors cursor-pointer"
                          aria-label={`Decrease ${group.name} quantity`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-semibold tabular-nums text-ink">
                          {group.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateGroup(index, { qty: group.qty + 1 })}
                          className="p-1.5 rounded-md text-ink-soft hover:text-ink hover:bg-white/10 transition-colors cursor-pointer"
                          aria-label={`Increase ${group.name} quantity`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => disableGroup(index)}
                        className="p-2 rounded-lg text-ink-soft hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                        title="Turn off this group"
                        aria-label={`Turn off ${group.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(index)}
                        className="p-2 rounded-lg text-ink-soft hover:text-ink hover:bg-white/10 transition-colors cursor-pointer"
                        aria-expanded={isOpen}
                        aria-label={isOpen ? `Collapse ${group.name}` : `Expand ${group.name}`}
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => activateGroup(index)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-mist/40 hover:border-sea/50 hover:text-sea px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add charger
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded Body */}
              {isOpen && (
                <div className="mt-5 pt-5 border-t border-line space-y-5">
                  {/* Type + Quick Presets */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      className="vs-segment shrink-0"
                      role="group"
                      aria-label={`${group.name} type`}
                    >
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

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-ink-soft mr-1">Presets:</span>
                      {CHARGER_PRESETS.map((preset) => {
                        const isMatch =
                          group.type === preset.type &&
                          Math.abs(group.ratedKw - preset.ratedKw) < 0.05;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              updateGroup(index, {
                                type: preset.type,
                                ratedKw: preset.ratedKw,
                                powerFactor: preset.powerFactor,
                                avgSessionHrs: preset.avgSessionHrs,
                                capexPerUnit: preset.capexPerUnit,
                                qty: Math.max(1, group.qty),
                              })
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] font-mono transition-colors cursor-pointer border ${
                              isMatch
                                ? 'border-sea bg-sea/15 text-sea font-semibold'
                                : 'border-line bg-mist/30 text-ink-soft hover:text-ink hover:border-white/25'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Core 3 Fields */}
                  <div className="vs-form-grid-3">
                    {CORE_FIELDS.map((field) => (
                      <label key={field.key} className="vs-field-stack">
                        <FieldLabel label={field.label} hint={field.hint} />
                        <NumericInput
                          min={0}
                          step={field.step ?? 'any'}
                          value={Number.isFinite(group[field.key]) ? group[field.key] : 0}
                          onChange={(val) =>
                            updateGroup(index, {
                              [field.key]: val,
                            } as Partial<ChargerGroupInput>)
                          }
                          className="vs-input w-full font-mono tabular-nums"
                        />
                      </label>
                    ))}
                  </div>

                  {/* Progressive Disclosure: Advanced Timing */}
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setShowAdvanced((prev) => ({ ...prev, [index]: !prev[index] }))
                      }
                      className="inline-flex items-center gap-2 text-xs font-medium text-ink-soft hover:text-ink transition-colors cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-sea" />
                      <span>
                        {isAdvOpen ? 'Hide' : 'Show'} advanced timing & utilization
                      </span>
                      {isAdvOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {isAdvOpen && (
                      <div className="vs-form-grid mt-4 pt-4 border-t border-line/60">
                        {ADVANCED_FIELDS.map((field) => (
                          <label key={field.key} className="vs-field-stack">
                            <FieldLabel label={field.label} hint={field.hint} />
                            <NumericInput
                              min={0}
                              step={field.step ?? 'any'}
                              value={Number.isFinite(group[field.key]) ? group[field.key] : 0}
                              onChange={(val) =>
                                updateGroup(index, {
                                  [field.key]: val,
                                } as Partial<ChargerGroupInput>)
                              }
                              className="vs-input w-full font-mono tabular-nums"
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
