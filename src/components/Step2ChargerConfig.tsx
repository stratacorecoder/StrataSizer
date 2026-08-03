import React from 'react';
import type { ChargerSelection, SiteProfile } from '../types';
import { formatPHP, calculateRecommendedPorts } from '../utils/calculations';
import { BatteryCharging, ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';

interface Step2Props {
  chargers: ChargerSelection;
  siteProfile: SiteProfile;
  onChange: (updated: ChargerSelection) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step2ChargerConfig: React.FC<Step2Props> = ({
  chargers,
  siteProfile,
  onChange,
  onNext,
  onBack,
}) => {
  const totalKwDemand =
    chargers.acLevel2Ports * chargers.acPowerKw +
    chargers.dcFastPorts * chargers.dcPowerKw +
    chargers.dcUltraFastPorts * chargers.dcUltraPowerKw;

  const totalHardwareCapex =
    chargers.acLevel2Ports * chargers.acCapexPerPort +
    chargers.dcFastPorts * chargers.dcCapexPerPort +
    chargers.dcUltraFastPorts * chargers.dcUltraCapexPerPort;

  const totalPorts = chargers.acLevel2Ports + chargers.dcFastPorts + chargers.dcUltraFastPorts;
  const totalInstallCapex = totalPorts * chargers.installationCostPerPort;
  const totalCapex = totalHardwareCapex + totalInstallCapex;

  const isGridOverloaded = totalKwDemand > siteProfile.availableGridKw;
  const gridUtilizationPercent =
    siteProfile.availableGridKw > 0
      ? Math.round((totalKwDemand / siteProfile.availableGridKw) * 100)
      : 0;

  const recommended = calculateRecommendedPorts(siteProfile, chargers);

  const applyRecommendedMix = () => {
    onChange({
      ...chargers,
      acLevel2Ports: recommended.ac,
      dcFastPorts: recommended.dc,
      dcUltraFastPorts: recommended.dcUltra,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center space-x-3 mb-1">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
            <BatteryCharging className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Step 2: Charger Selection & Hardware CAPEX</h2>
            <p className="text-sm text-slate-500">
              Configure charger port counts, power ratings (kW), and hardware/installation unit costs.
            </p>
          </div>
        </div>
      </div>

      {/* Grid Demand Gauge & Overload Alert */}
      <div
        className={`border rounded-2xl p-5 shadow-xs transition-all ${
          isGridOverloaded
            ? 'bg-rose-50 border-rose-300 text-rose-900'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              {isGridOverloaded ? (
                <ShieldAlert className="w-5 h-5 text-rose-600 animate-pulse" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              )}
              <h3 className="text-base font-bold">
                Site Grid Capacity Status:{' '}
                <span className={isGridOverloaded ? 'text-rose-700' : 'text-emerald-700'}>
                  {totalKwDemand} kW / {siteProfile.availableGridKw} kW ({gridUtilizationPercent}%)
                </span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isGridOverloaded
                ? 'WARNING: Planned charger total power demand exceeds site transformer grid rating!'
                : 'Power demand is safely within available site grid capacity.'}
            </p>
          </div>

          <button
            type="button"
            onClick={applyRecommendedMix}
            className="px-3.5 py-2 text-xs font-bold bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl transition-all flex items-center gap-1.5 shrink-0"
          >
            <span>Auto-Apply Traffic Sizing ({recommended.ac} AC / {recommended.dc} DC)</span>
          </button>
        </div>

        {/* Meter Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3 mt-4 overflow-hidden p-0.5 border border-slate-200">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isGridOverloaded
                ? 'bg-gradient-to-r from-amber-500 to-rose-600'
                : 'bg-gradient-to-r from-teal-500 to-emerald-600'
            }`}
            style={{ width: `${Math.min(100, gridUtilizationPercent)}%` }}
          />
        </div>
      </div>

      {/* Charger Configurations */}
      <div className="space-y-4">
        {/* 1. AC Level 2 Charger */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3 gap-2">
            <div>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Medium Dwell (2-8 hrs)
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">AC Level 2 Charger (7 - 22 kW)</h3>
              <p className="text-xs text-slate-500">Suitable for malls, workplaces, condominiums.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Subtotal: </span>
              <span className="text-sm font-mono font-bold text-slate-900">
                {formatPHP(chargers.acLevel2Ports * (chargers.acCapexPerPort + chargers.installationCostPerPort))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Number of Ports
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={chargers.acLevel2Ports}
                onChange={(e) =>
                  onChange({ ...chargers, acLevel2Ports: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Power Output per Port (kW)
              </label>
              <input
                type="number"
                min="7"
                max="22"
                value={chargers.acPowerKw}
                onChange={(e) =>
                  onChange({ ...chargers, acPowerKw: Math.max(1, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hardware CAPEX per Port (₱)
              </label>
              <input
                type="number"
                min="10000"
                step="5000"
                value={chargers.acCapexPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, acCapexPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 font-medium font-mono text-sm"
              />
            </div>
          </div>
        </div>

        {/* 2. DC Fast Charger */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3 gap-2">
            <div>
              <span className="text-xs font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                Fast Charging (30-45 mins)
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">DC Fast Charger (30 - 60 kW)</h3>
              <p className="text-xs text-slate-500">Ideal for highway stops, gas stations, commercial hubs.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Subtotal: </span>
              <span className="text-sm font-mono font-bold text-slate-900">
                {formatPHP(chargers.dcFastPorts * (chargers.dcCapexPerPort + chargers.installationCostPerPort))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Number of Ports
              </label>
              <input
                type="number"
                min="0"
                max="20"
                value={chargers.dcFastPorts}
                onChange={(e) =>
                  onChange({ ...chargers, dcFastPorts: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-teal-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Power Output per Port (kW)
              </label>
              <input
                type="number"
                min="30"
                max="90"
                value={chargers.dcPowerKw}
                onChange={(e) =>
                  onChange({ ...chargers, dcPowerKw: Math.max(1, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-teal-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hardware CAPEX per Port (₱)
              </label>
              <input
                type="number"
                min="100000"
                step="20000"
                value={chargers.dcCapexPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, dcCapexPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-teal-600 font-medium font-mono text-sm"
              />
            </div>
          </div>
        </div>

        {/* 3. DC Ultra-Fast Charger */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3 gap-2">
            <div>
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Ultra-Fast Turnaround (15-20 mins)
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">DC Ultra-Fast Charger (100 kW+)</h3>
              <p className="text-xs text-slate-500">For highway corridors and high-throughput EV transit centers.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Subtotal: </span>
              <span className="text-sm font-mono font-bold text-slate-900">
                {formatPHP(chargers.dcUltraFastPorts * (chargers.dcUltraCapexPerPort + chargers.installationCostPerPort))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Number of Ports
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={chargers.dcUltraFastPorts}
                onChange={(e) =>
                  onChange({ ...chargers, dcUltraFastPorts: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-amber-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Power Output per Port (kW)
              </label>
              <input
                type="number"
                min="100"
                max="360"
                value={chargers.dcUltraPowerKw}
                onChange={(e) =>
                  onChange({ ...chargers, dcUltraPowerKw: Math.max(1, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-amber-600 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hardware CAPEX per Port (₱)
              </label>
              <input
                type="number"
                min="500000"
                step="50000"
                value={chargers.dcUltraCapexPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, dcUltraCapexPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-amber-600 font-medium font-mono text-sm"
              />
            </div>
          </div>
        </div>

        {/* Installation & Infrastructure Expenses */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Civil Works, Transformer & Installation Cost per Port (₱)
              </label>
              <input
                type="number"
                min="10000"
                step="5000"
                value={chargers.installationCostPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, installationCostPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 font-medium font-mono text-sm"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Covers cabling, transformer upgrades, civil pad construction, and permitting.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Hardware CAPEX:</span>
                <span className="font-mono text-slate-900">{formatPHP(totalHardwareCapex)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Installation ({totalPorts} Ports):</span>
                <span className="font-mono text-slate-900">{formatPHP(totalInstallCapex)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-emerald-700 border-t border-slate-200 pt-2.5">
                <span>Total Initial CAPEX:</span>
                <span className="font-mono">{formatPHP(totalCapex)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Buttons */}
      <div className="flex justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center space-x-2 px-5 py-3 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl border border-slate-300 shadow-xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Site Profile</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <span>Proceed to Financial Assumptions</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
