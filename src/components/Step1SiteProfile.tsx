import React from 'react';
import type { SiteProfile, LocationType, UtilityRateClass } from '../types';
import { LOCATION_PRESETS, TARIFF_PRESETS } from '../constants/config';
import { MapPin, Car, Clock, Zap, ArrowRight, Info } from 'lucide-react';

interface Step1Props {
  siteProfile: SiteProfile;
  onChange: (updated: SiteProfile) => void;
  onNext: () => void;
}

export const Step1SiteProfile: React.FC<Step1Props> = ({ siteProfile, onChange, onNext }) => {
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Step Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center space-x-3 mb-1">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Step 1: Site Profile & Power Grid</h2>
            <p className="text-sm text-slate-500">
              Define location characteristics, traffic volume, dwell time, and electrical service capacity.
            </p>
          </div>
        </div>
      </div>

      {/* Location Type Selector Cards */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <label className="block text-sm font-bold text-slate-900">
          Select Location Archetype
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.values(LOCATION_PRESETS).map((preset) => {
            const isSelected = siteProfile.locationType === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLocationPresetSelect(preset.id)}
                className={`p-4 rounded-xl border text-left transition-all relative ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-sm font-bold ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                    {preset.name}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Numerical Inputs Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
        <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-600" /> Operational & Grid Inputs
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Daily Traffic */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Car className="w-4 h-4 text-emerald-600" /> Daily Vehicle Traffic
              </span>
              <span className="text-slate-400 font-normal">Vehicles / Day</span>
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
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 font-medium"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Estimated total vehicles passing through or parking at the venue daily.
            </p>
          </div>

          {/* Dwell Time */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-teal-600" /> Average Dwell Time
              </span>
              <span className="text-slate-400 font-normal">Minutes</span>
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
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 font-medium"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Average duration a vehicle spends parked at this location.
            </p>
          </div>

          {/* EV Adoption Rate */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span>EV Adoption Share in Traffic</span>
              <span className="text-emerald-700 font-bold">{siteProfile.evAdoptionRatePercent}%</span>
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
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>0.5% (Early Market)</span>
              <span>3.0% (PH Target 2026+)</span>
              <span>10.0% (High Density)</span>
            </div>
          </div>

          {/* Available Grid Capacity (kW) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-600" /> Available Grid Capacity
              </span>
              <span className="text-amber-700 font-semibold">kW</span>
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
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 font-medium"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Dedicated electrical service capacity allocated from site transformer panel.
            </p>
          </div>

          {/* Utility Rate Class */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Utility Distribution Rate Class (Philippine DU)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.values(TARIFF_PRESETS).map((tariff) => {
                const isSelected = siteProfile.utilityRateClass === tariff.id;
                return (
                  <button
                    key={tariff.id}
                    type="button"
                    onClick={() => onChange({ ...siteProfile, utilityRateClass: tariff.id as UtilityRateClass })}
                    className={`p-3.5 rounded-xl border text-left transition-all flex justify-between items-center ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/10'
                        : 'bg-slate-50/50 border-slate-200 text-slate-800 hover:bg-slate-100/60'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{tariff.name}</p>
                      <p className="text-[11px] text-slate-500">{tariff.description}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-700 ml-2">
                      ₱{tariff.ratePerKwh}/kWh
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Button */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onNext}
          className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <span>Proceed to Charger Config</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
