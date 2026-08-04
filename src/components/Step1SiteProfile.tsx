import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { ClientEstimatorInputs, OperatorMode, SiteUseCase } from '../types/clientEstimator';
import { USE_CASE_PRESETS, cloneUseCasePreset } from '../constants/clientEstimatorPresets';
import {
  ArrowRight,
  Building2,
  Briefcase,
  Hotel,
  MapPinned,
  Route,
  Truck,
  Landmark,
  Home,
  Check,
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface Step1Props {
  inputs: ClientEstimatorInputs;
  onChange: (updated: ClientEstimatorInputs) => void;
  onNext: () => void;
}

const USE_CASE_ICONS: Record<SiteUseCase, React.ComponentType<{ className?: string }>> = {
  retail_mall: Building2,
  workplace: Briefcase,
  hotel_destination: Hotel,
  urban_public: MapPinned,
  highway_corridor: Route,
  fleet_hub: Truck,
  lgu_civic: Landmark,
  multifamily: Home,
};

function NumField({
  label,
  value,
  onChange,
  step = 'any',
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: string;
  hint?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-bold text-ink">{label}</span>
      {hint && <span className="block text-[10px] text-ink-soft">{hint}</span>}
      <input
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="vs-input w-full font-mono"
      />
    </label>
  );
}

export const Step1SiteProfile: React.FC<Step1Props> = ({ inputs, onChange, onNext }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const { site } = inputs;

  const patchSite = (patch: Partial<typeof site>) => {
    onChange({ ...inputs, site: { ...site, ...patch } });
  };

  const handleUseCaseSelect = (useCase: SiteUseCase) => {
    onChange(cloneUseCasePreset(useCase));
  };

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const active = rootRef.current?.querySelector('.vs-choice-active');
      if (!active) return;
      gsap.fromTo(active, { scale: 0.97 }, { scale: 1, duration: 0.35, ease: 'back.out(1.6)' });
    },
    { dependencies: [inputs.useCase], scope: rootRef }
  );

  return (
    <div ref={rootRef} className="space-y-6 max-w-6xl mx-auto">
      <header className="vs-anim-item">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sea mb-2">Step 1 · Use case</p>
        <h2 className="vs-step-title">Site type &amp; economics</h2>
        <p className="vs-step-sub">
          Client Estimator V3 · choose a use-case preset, then tune yellow-cell site inputs.
        </p>
      </header>

      <section className="vs-panel vs-anim-item space-y-3">
        <h3 className="vs-section-title text-base">Use-case presets</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {(Object.keys(USE_CASE_PRESETS) as SiteUseCase[]).map((id) => {
            const preset = USE_CASE_PRESETS[id];
            const Icon = USE_CASE_ICONS[id];
            const active = inputs.useCase === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleUseCaseSelect(id)}
                className={`text-left rounded-md border px-3 py-3 transition-all ${
                  active
                    ? 'vs-choice-active border-sea bg-sea/10'
                    : 'border-line hover:border-sea/40 hover:bg-white/5'
                }`}
              >
                <div className="flex items-start gap-2">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-sea' : 'text-ink-soft'}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold ${active ? 'text-ink' : 'text-ink'}`}>
                        {preset.name}
                      </span>
                      {active && <Check className="w-3 h-3 text-sea" />}
                    </div>
                    <p className="text-[10px] text-ink-soft leading-snug mt-1 line-clamp-2">
                      {preset.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="vs-panel vs-anim-item space-y-4">
        <h3 className="vs-section-title text-base">General site inputs</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-ink">Operating Mode</span>
            <select
              value={site.mode}
              onChange={(e) => patchSite({ mode: e.target.value as OperatorMode })}
              className="vs-input w-full"
            >
              <option value="Standalone">Standalone</option>
              <option value="Shared">Shared</option>
            </select>
          </label>
          <NumField
            label="Days / Month"
            value={site.daysPerMonth}
            onChange={(v) => patchSite({ daysPerMonth: v })}
          />
          <NumField
            label="Electricity Cost (₱/kWh)"
            value={site.electricityCostPerKwh}
            onChange={(v) => patchSite({ electricityCostPerKwh: v })}
            step="0.01"
          />
          <NumField
            label="Selling Tariff (₱/kWh)"
            value={site.sellingTariffPerKwh}
            onChange={(v) => patchSite({ sellingTariffPerKwh: v })}
            step="0.01"
          />
          <NumField
            label="Variable OPEX (₱/kWh)"
            value={site.variableOpexPerKwh}
            onChange={(v) => patchSite({ variableOpexPerKwh: v })}
            step="0.01"
          />
          <NumField
            label="Fixed Site OPEX / Month (₱)"
            value={site.fixedSiteOpex}
            onChange={(v) => patchSite({ fixedSiteOpex: v })}
          />
          <NumField
            label="Shared Site CAPEX (₱)"
            value={site.sharedSiteCapex}
            onChange={(v) => patchSite({ sharedSiteCapex: v })}
          />
          <NumField
            label="Idle Fee Revenue / Month (₱)"
            value={site.idleFeeRevenue}
            onChange={(v) => patchSite({ idleFeeRevenue: v })}
          />
          <NumField
            label="Other Revenue / Month (₱)"
            value={site.otherRevenue}
            onChange={(v) => patchSite({ otherRevenue: v })}
          />
        </div>
      </section>

      <div className="flex justify-end vs-anim-item">
        <button type="button" onClick={onNext} className="vs-btn-primary">
          <span>Next: Charger Groups</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
