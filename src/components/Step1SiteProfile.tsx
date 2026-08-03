import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { SiteProfile, LocationType, UtilityRateClass } from '../types';
import { LOCATION_PRESETS, TARIFF_PRESETS } from '../constants/config';
import {
  MapPin,
  Car,
  Clock,
  Zap,
  ArrowRight,
  ChevronDown,
  Check,
  Building2,
  Route,
  Home,
  Briefcase,
  Fuel,
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface Step1Props {
  siteProfile: SiteProfile;
  electricityCostPerKwh: number;
  onChange: (updated: SiteProfile) => void;
  onElectricityCostChange: (ratePerKwh: number) => void;
  onNext: () => void;
}

const LOCATION_ICONS: Record<LocationType, React.ComponentType<{ className?: string }>> = {
  mall: Building2,
  highway: Route,
  condo: Home,
  office: Briefcase,
  gas_station: Fuel,
};

export const Step1SiteProfile: React.FC<Step1Props> = ({
  siteProfile,
  electricityCostPerKwh,
  onChange,
  onElectricityCostChange,
  onNext,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedPreset = LOCATION_PRESETS[siteProfile.locationType];
  const selectedTariff = TARIFF_PRESETS[siteProfile.utilityRateClass];
  const isCustomTariff = siteProfile.utilityRateClass === 'custom';

  const handleLocationPresetSelect = (locId: LocationType) => {
    const preset = LOCATION_PRESETS[locId];
    onChange({
      ...siteProfile,
      locationType: locId,
      dailyTraffic: preset.defaultTraffic,
      dwellTimeMinutes: preset.defaultDwellTime,
      evAdoptionRatePercent: preset.defaultEvAdoption,
      availableGridKw: preset.defaultGridKw,
    });
  };

  const handleTariffSelect = (rateClass: UtilityRateClass) => {
    onChange({ ...siteProfile, utilityRateClass: rateClass });
    if (rateClass !== 'custom') {
      onElectricityCostChange(TARIFF_PRESETS[rateClass].ratePerKwh);
    }
  };

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const active = rootRef.current?.querySelector('.vs-choice-active');
      if (!active) return;
      gsap.fromTo(
        active,
        { scale: 0.97 },
        { scale: 1, duration: 0.35, ease: 'back.out(1.6)' }
      );
    },
    { dependencies: [siteProfile.locationType], scope: rootRef }
  );

  return (
    <div ref={rootRef} className="space-y-5 pb-2">
      <header className="vs-anim-item flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-sea mb-2 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" /> Site profile
          </p>
          <h2 className="vs-step-title">Where will this charger live?</h2>
          <p className="vs-step-sub">
            Choose an archetype — traffic, dwell, and grid defaults fill in. Fine-tune anything below.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="vs-chip vs-chip-accent">{selectedPreset.name.split('/')[0].trim()}</span>
          <span className="vs-chip font-mono">{siteProfile.dailyTraffic.toLocaleString()} vpd</span>
          <span className="vs-chip font-mono">{siteProfile.availableGridKw} kW</span>
        </div>
      </header>

      <section className="vs-panel vs-anim-item space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="vs-section-kicker">Step A</p>
            <h3 className="vs-section-title">Location archetype</h3>
          </div>
          <p className="text-[11px] text-ink-soft hidden sm:block">Tap to load site defaults</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {Object.values(LOCATION_PRESETS).map((preset) => {
            const isSelected = siteProfile.locationType === preset.id;
            const Icon = LOCATION_ICONS[preset.id];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLocationPresetSelect(preset.id)}
                className={`vs-choice min-h-[132px] ${isSelected ? 'vs-choice-active' : ''}`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span
                    className={`w-9 h-9 rounded-md flex items-center justify-center ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white/5 text-sea'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-md bg-white text-sea-deep flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <span className={`block text-sm font-bold leading-snug ${isSelected ? 'text-white' : 'text-ink'}`}>
                  {preset.name}
                </span>
                <span
                  className={`vs-choice-desc block text-xs mt-2 leading-relaxed line-clamp-2 ${
                    isSelected ? 'text-white/80' : 'text-ink-soft'
                  }`}
                >
                  {preset.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="vs-panel vs-anim-item space-y-5">
        <div>
          <p className="vs-section-kicker">Step B</p>
          <h3 className="vs-section-title">Operations &amp; grid</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="vs-field">
            <label className="vs-label flex items-center justify-between !mb-3">
              <span className="inline-flex items-center gap-1.5 normal-case tracking-normal text-xs">
                <Car className="w-3.5 h-3.5 text-sea" /> Daily vehicle traffic
              </span>
              <span className="font-normal normal-case tracking-normal text-ink-soft/70">vehicles / day</span>
            </label>
            <input
              type="number"
              min="50"
              max="50000"
              step="50"
              value={siteProfile.dailyTraffic}
              onChange={(e) =>
                onChange({ ...siteProfile, dailyTraffic: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input-metric"
            />
            <p className="vs-hint">Vehicles passing through or parking daily.</p>
          </div>

          <div className="vs-field">
            <label className="vs-label flex items-center justify-between !mb-3">
              <span className="inline-flex items-center gap-1.5 normal-case tracking-normal text-xs">
                <Clock className="w-3.5 h-3.5 text-sea" /> Average dwell time
              </span>
              <span className="font-normal normal-case tracking-normal text-ink-soft/70">minutes</span>
            </label>
            <input
              type="number"
              min="10"
              max="720"
              step="5"
              value={siteProfile.dwellTimeMinutes}
              onChange={(e) =>
                onChange({ ...siteProfile, dwellTimeMinutes: Math.max(5, Number(e.target.value)) })
              }
              className="vs-input-metric"
            />
            <p className="vs-hint">Typical parked duration at this location.</p>
          </div>

          <div className="vs-field">
            <label className="vs-label flex items-center justify-between !mb-3">
              <span className="normal-case tracking-normal text-xs">EV share of traffic</span>
              <span className="font-mono text-sea font-bold normal-case tracking-normal text-sm">
                {siteProfile.evAdoptionRatePercent}%
              </span>
            </label>
            <input
              type="range"
              min="0.5"
              max="10.0"
              step="0.5"
              value={siteProfile.evAdoptionRatePercent}
              onChange={(e) =>
                onChange({ ...siteProfile, evAdoptionRatePercent: Number(e.target.value) })
              }
              className="vs-range mt-3"
            />
            <div className="flex justify-between text-[10px] text-ink-soft mt-2">
              <span>0.5% early</span>
              <span>3% PH target</span>
              <span>10% dense</span>
            </div>
          </div>

          <div className="vs-field">
            <label className="vs-label flex items-center justify-between !mb-3">
              <span className="inline-flex items-center gap-1.5 normal-case tracking-normal text-xs">
                <Zap className="w-3.5 h-3.5 text-warn" /> Available grid capacity
              </span>
              <span className="font-normal normal-case tracking-normal text-ink-soft/70">kW</span>
            </label>
            <input
              type="number"
              min="20"
              max="2000"
              step="10"
              value={siteProfile.availableGridKw}
              onChange={(e) =>
                onChange({ ...siteProfile, availableGridKw: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input-metric"
            />
            <p className="vs-hint">Dedicated capacity from the site transformer.</p>
          </div>
        </div>

        <div className="vs-field space-y-3">
          <label className="vs-label !mb-0 normal-case tracking-normal text-xs">
            Utility distribution rate class (Philippine DU)
          </label>
          <div className="relative">
            <select
              value={siteProfile.utilityRateClass}
              onChange={(e) => handleTariffSelect(e.target.value as UtilityRateClass)}
              className="vs-select"
            >
              {Object.values(TARIFF_PRESETS).map((tariff) => (
                <option key={tariff.id} value={tariff.id}>
                  {tariff.name}
                  {tariff.id !== 'custom' ? ` — ₱${tariff.ratePerKwh.toFixed(2)}/kWh` : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
          </div>

          <div
            className={`rounded-md border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
              isCustomTariff
                ? 'border-sea/50 bg-sea/10'
                : 'border-white/10 bg-black/20'
            }`}
          >
            <div>
              <p className="text-sm font-bold text-ink">{selectedTariff.name}</p>
              <p className="text-xs text-ink-soft mt-0.5">{selectedTariff.description}</p>
            </div>

            {isCustomTariff ? (
              <div className="flex flex-col items-stretch sm:items-end gap-1 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-sea">₱</span>
                  <input
                    type="number"
                    min="5"
                    max="50"
                    step="0.10"
                    value={electricityCostPerKwh}
                    onChange={(e) => onElectricityCostChange(Math.max(0, Number(e.target.value)))}
                    className="vs-input !w-28 !py-1.5 font-mono font-bold text-sea"
                  />
                  <span className="text-xs font-mono font-bold text-sea">/kWh</span>
                </div>
                <p className="text-[10px] text-ink-soft sm:text-right max-w-[240px]">
                  Driver retail prices auto-adjust to keep energy margins.
                </p>
              </div>
            ) : (
              <span className="text-lg font-mono font-bold text-sea shrink-0">
                ₱{selectedTariff.ratePerKwh.toFixed(2)}
                <span className="text-xs text-ink-soft font-semibold ml-1">/kWh</span>
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="vs-anim-item vs-sticky-cta no-print">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ink-soft font-bold">Ready for chargers</p>
          <p className="text-sm font-semibold text-ink truncate mt-0.5">
            {selectedPreset.name} · {siteProfile.dwellTimeMinutes} min dwell · {siteProfile.availableGridKw} kW
          </p>
        </div>
        <button type="button" onClick={onNext} className="vs-btn-primary shrink-0">
          Continue to chargers
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
