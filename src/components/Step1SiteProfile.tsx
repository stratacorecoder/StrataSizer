import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { ClientEstimatorInputs, OperatorMode, SiteUseCase } from '../types/clientEstimator';
import { USE_CASE_PRESETS, cloneUseCasePreset } from '../constants/clientEstimatorPresets';
import {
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
import { FieldLabel, HelpTip, PlainExplain } from './ui/HelpTip';

gsap.registerPlugin(useGSAP);

interface Step1Props {
  inputs: ClientEstimatorInputs;
  onChange: (updated: ClientEstimatorInputs) => void;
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

const FRIENDLY_USE_CASE: Record<SiteUseCase, string> = {
  retail_mall: 'Shoppers park and charge while they browse.',
  workplace: 'Employees charge during office hours.',
  hotel_destination: 'Guests charge overnight or during stays.',
  urban_public: 'Public parking or street-side charging.',
  highway_corridor: 'Quick stops on major roads.',
  fleet_hub: 'Company vehicles charge at a depot.',
  lgu_civic: 'City hall, plaza, or government site.',
  multifamily: 'Condo or apartment residents charge at home.',
};

const MODES: { value: OperatorMode; label: string; hint: string }[] = [
  { value: 'Shared', label: 'Shared', hint: 'You share earnings with the site host' },
  { value: 'Standalone', label: 'You keep all profit', hint: 'You operate the site yourself' },
];

function NumField({
  label,
  hint,
  value,
  onChange,
  step = 'any',
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (v: number) => void;
  step?: string;
}) {
  return (
    <label className="vs-field-stack">
      <FieldLabel label={label} hint={hint} />
      <input
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="vs-input w-full font-mono tabular-nums"
      />
    </label>
  );
}

export const Step1SiteProfile: React.FC<Step1Props> = ({ inputs, onChange }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const { site } = inputs;

  const patchSite = (patch: Partial<typeof site>) => {
    onChange({ ...inputs, site: { ...site, ...patch } });
  };

  const handleUseCaseSelect = (useCase: SiteUseCase) => {
    onChange(cloneUseCasePreset(useCase));
  };

  const contrib =
    site.sellingTariffPerKwh - site.electricityCostPerKwh - site.variableOpexPerKwh;

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const active = rootRef.current?.querySelector('.vs-choice-active');
      if (!active) return;
      gsap.fromTo(active, { scale: 0.98 }, { scale: 1, duration: 0.3, ease: 'back.out(1.4)' });
    },
    { dependencies: [inputs.useCase], scope: rootRef }
  );

  return (
    <div ref={rootRef} className="space-y-6">
      <header className="vs-anim-item space-y-2">
        <p className="vs-section-kicker text-ink-soft">Step 1 of 4 — Your site</p>
        <h2 className="vs-step-title">Tell us about your charging site</h2>
        <p className="vs-step-sub">
          Pick a site type to start with sensible defaults. You can change any number later —
          nothing is locked in.
        </p>
      </header>

      <section className="vs-anim-item space-y-3">
        <h3 className="vs-section-title">What kind of site is this?</h3>
        <HelpTip>Choose the closest match. We pre-fill typical prices and charger setups for you.</HelpTip>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {(Object.keys(USE_CASE_PRESETS) as SiteUseCase[]).map((id) => {
            const preset = USE_CASE_PRESETS[id];
            const Icon = USE_CASE_ICONS[id];
            const active = inputs.useCase === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleUseCaseSelect(id)}
                className={`vs-choice ${active ? 'vs-choice-active' : ''}`}
              >
                <div className="flex items-start gap-2.5">
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-sea' : 'text-ink-soft'}`}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-ink">{preset.name}</span>
                      {active && <Check className="w-3 h-3 text-sea shrink-0" />}
                    </div>
                    <p className="vs-choice-desc text-[10px] text-ink-soft leading-snug mt-1 line-clamp-2">
                      {FRIENDLY_USE_CASE[id]}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="vs-anim-item space-y-5">
        <div className="space-y-2">
          <h3 className="vs-section-title">Money basics</h3>
          <HelpTip>
            These numbers drive your profit per kilowatt-hour and how fast you recover your
            investment.
          </HelpTip>
        </div>

        <div className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Who keeps the profit?
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div className="vs-field-stack">
              <FieldLabel
                label="Business arrangement"
                hint="Shared = split with host · Keep all = you run alone"
              />
              <div
                className="vs-segment vs-segment-field"
                role="group"
                aria-label="Business arrangement"
              >
                {MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => patchSite({ mode: m.value })}
                    className={`vs-segment-btn ${
                      site.mode === m.value ? 'vs-segment-btn-active' : ''
                    }`}
                    aria-pressed={site.mode === m.value}
                    title={m.hint}
                  >
                    {m.label === 'You keep all profit' ? 'Keep all profit' : m.label}
                  </button>
                ))}
              </div>
            </div>
            <NumField
              label="Operating days / month"
              hint="Usually 30 — lower if often closed"
              value={site.daysPerMonth}
              onChange={(v) => patchSite({ daysPerMonth: v })}
            />
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Price of electricity vs what drivers pay
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-end">
            <NumField
              label="You pay (₱/kWh)"
              hint="Utility / electricity cost"
              value={site.electricityCostPerKwh}
              onChange={(v) => patchSite({ electricityCostPerKwh: v })}
              step="0.01"
            />
            <NumField
              label="Drivers pay (₱/kWh)"
              hint="Charging price to customers"
              value={site.sellingTariffPerKwh}
              onChange={(v) => patchSite({ sellingTariffPerKwh: v })}
              step="0.01"
            />
            <NumField
              label="Other cost (₱/kWh)"
              hint="Fees & wear — 0 if unsure"
              value={site.variableOpexPerKwh}
              onChange={(v) => patchSite({ variableOpexPerKwh: v })}
              step="0.01"
            />
            <div className="vs-field-stack">
              <FieldLabel
                label="Profit per kWh"
                hint="Drivers − power − fees"
              />
              <div className="vs-contrib !min-h-0 h-[2.375rem] !py-0 !px-3 items-center">
                <Check className="w-3.5 h-3.5 text-success shrink-0" aria-hidden />
                <p className="min-w-0 font-mono text-[13px] font-bold text-success tabular-nums leading-none truncate">
                  {contrib.toFixed(2)}{' '}
                  <span className="text-[11px] font-semibold text-ink-soft">₱/kWh</span>
                </p>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-ink-soft font-mono tabular-nums leading-snug">
            {site.sellingTariffPerKwh.toFixed(2)} − {site.electricityCostPerKwh.toFixed(2)} −{' '}
            {site.variableOpexPerKwh.toFixed(2)} = {contrib.toFixed(2)} ₱/kWh
          </p>
          <PlainExplain>
            <p>
              <strong className="text-ink">Simple idea:</strong> Drivers pay you a price. You pay
              for electricity (and small per-kWh costs). What’s left is your margin on each unit of
              energy sold.
            </p>
          </PlainExplain>
        </div>

        <div className="space-y-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Monthly costs &amp; extras
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-end">
            <NumField
              label="Fixed costs (₱/mo)"
              hint="Rent, staff, internet"
              value={site.fixedSiteOpex}
              onChange={(v) => patchSite({ fixedSiteOpex: v })}
            />
            <NumField
              label="Site setup (₱)"
              hint="Wiring & civil — not chargers"
              value={site.sharedSiteCapex}
              onChange={(v) => patchSite({ sharedSiteCapex: v })}
            />
            <NumField
              label="Idle fee income (₱/mo)"
              hint="Optional parking-after-charge fees"
              value={site.idleFeeRevenue}
              onChange={(v) => patchSite({ idleFeeRevenue: v })}
            />
            <NumField
              label="Other income (₱/mo)"
              hint="Ads, memberships, extras"
              value={site.otherRevenue}
              onChange={(v) => patchSite({ otherRevenue: v })}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
