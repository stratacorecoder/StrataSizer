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
      <header className="vs-anim-item">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sea mb-2 flex items-center gap-2">
          <BatteryCharging className="w-3.5 h-3.5" /> Charger hardware
        </p>
        <h2 className="vs-step-title">What chargers will you install?</h2>
        <p className="vs-step-sub">
          Configure port counts, power ratings (kW), and hardware/installation unit costs against your site grid.
        </p>
      </header>

      <section
        className={`vs-panel vs-anim-item transition-colors ${
          isGridOverloaded ? 'border-danger/40 bg-danger/5' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              {isGridOverloaded ? (
                <ShieldAlert className="w-5 h-5 text-danger" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-sea" />
              )}
              <h3 className="vs-section-title text-base">
                Site grid capacity:{' '}
                <span className={`font-mono ${isGridOverloaded ? 'text-danger' : 'text-sea'}`}>
                  {totalKwDemand} kW / {siteProfile.availableGridKw} kW ({gridUtilizationPercent}%)
                </span>
              </h3>
            </div>
            <p className={`vs-hint mt-1 ${isGridOverloaded ? 'text-danger font-semibold' : ''}`}>
              {isGridOverloaded
                ? 'WARNING: Planned charger total power demand exceeds site transformer grid rating!'
                : 'Power demand is safely within available site grid capacity.'}
            </p>
          </div>

          <button
            type="button"
            onClick={applyRecommendedMix}
            className="vs-btn-soft shrink-0"
          >
            Auto-Apply Traffic Sizing ({recommended.ac} AC / {recommended.dc} DC)
          </button>
        </div>

        <div className="vs-meter mt-4">
          <div
            className={`vs-meter-fill ${isGridOverloaded ? 'vs-meter-fill-danger' : ''}`}
            style={{ width: `${Math.min(100, gridUtilizationPercent)}%` }}
          />
        </div>
      </section>

      <div className="space-y-4">
        <section className="vs-panel vs-anim-item space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-2">
            <div>
              <span className="text-xs font-semibold text-sea-deep bg-mist px-2 py-0.5 rounded-md border border-sea/20">
                Medium Dwell (2-8 hrs)
              </span>
              <h3 className="vs-section-title mt-1.5">AC Level 2 Charger (7 - 22 kW)</h3>
              <p className="vs-hint mt-0">Suitable for malls, workplaces, condominiums.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-ink-soft">Subtotal: </span>
              <span className="text-sm font-mono font-bold text-ink">
                {formatPHP(chargers.acLevel2Ports * (chargers.acCapexPerPort + chargers.installationCostPerPort))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="vs-label">Number of Ports</label>
              <input
                type="number"
                min="0"
                max="50"
                value={chargers.acLevel2Ports}
                onChange={(e) =>
                  onChange({ ...chargers, acLevel2Ports: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input"
              />
            </div>
            <div>
              <label className="vs-label">Power Output per Port (kW)</label>
              <input
                type="number"
                min="7"
                max="22"
                value={chargers.acPowerKw}
                onChange={(e) =>
                  onChange({ ...chargers, acPowerKw: Math.max(1, Number(e.target.value)) })
                }
                className="vs-input"
              />
            </div>
            <div>
              <label className="vs-label">Hardware CAPEX per Port (₱)</label>
              <input
                type="number"
                min="10000"
                step="5000"
                value={chargers.acCapexPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, acCapexPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
            </div>
          </div>
        </section>

        <section className="vs-panel vs-anim-item space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-2">
            <div>
              <span className="text-xs font-semibold text-sea-deep bg-mist px-2 py-0.5 rounded-md border border-sea/20">
                Fast Charging (30-45 mins)
              </span>
              <h3 className="vs-section-title mt-1.5">DC Fast Charger (30 - 60 kW)</h3>
              <p className="vs-hint mt-0">Ideal for highway stops, gas stations, commercial hubs.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-ink-soft">Subtotal: </span>
              <span className="text-sm font-mono font-bold text-ink">
                {formatPHP(chargers.dcFastPorts * (chargers.dcCapexPerPort + chargers.installationCostPerPort))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="vs-label">Number of Ports</label>
              <input
                type="number"
                min="0"
                max="20"
                value={chargers.dcFastPorts}
                onChange={(e) =>
                  onChange({ ...chargers, dcFastPorts: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input"
              />
            </div>
            <div>
              <label className="vs-label">Power Output per Port (kW)</label>
              <input
                type="number"
                min="30"
                max="90"
                value={chargers.dcPowerKw}
                onChange={(e) =>
                  onChange({ ...chargers, dcPowerKw: Math.max(1, Number(e.target.value)) })
                }
                className="vs-input"
              />
            </div>
            <div>
              <label className="vs-label">Hardware CAPEX per Port (₱)</label>
              <input
                type="number"
                min="100000"
                step="20000"
                value={chargers.dcCapexPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, dcCapexPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
            </div>
          </div>
        </section>

        <section className="vs-panel vs-anim-item space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-2">
            <div>
              <span className="text-xs font-semibold text-warn bg-sea/15 px-2 py-0.5 rounded-md border border-sea/25">
                Ultra-Fast Turnaround (15-20 mins)
              </span>
              <h3 className="vs-section-title mt-1.5">DC Ultra-Fast Charger (100 kW+)</h3>
              <p className="vs-hint mt-0">For highway corridors and high-throughput EV transit centers.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-ink-soft">Subtotal: </span>
              <span className="text-sm font-mono font-bold text-ink">
                {formatPHP(chargers.dcUltraFastPorts * (chargers.dcUltraCapexPerPort + chargers.installationCostPerPort))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="vs-label">Number of Ports</label>
              <input
                type="number"
                min="0"
                max="10"
                value={chargers.dcUltraFastPorts}
                onChange={(e) =>
                  onChange({ ...chargers, dcUltraFastPorts: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input"
              />
            </div>
            <div>
              <label className="vs-label">Power Output per Port (kW)</label>
              <input
                type="number"
                min="100"
                max="360"
                value={chargers.dcUltraPowerKw}
                onChange={(e) =>
                  onChange({ ...chargers, dcUltraPowerKw: Math.max(1, Number(e.target.value)) })
                }
                className="vs-input"
              />
            </div>
            <div>
              <label className="vs-label">Hardware CAPEX per Port (₱)</label>
              <input
                type="number"
                min="500000"
                step="50000"
                value={chargers.dcUltraCapexPerPort}
                onChange={(e) =>
                  onChange({ ...chargers, dcUltraCapexPerPort: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
            </div>
          </div>
        </section>

        <section className="vs-panel vs-anim-item">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="vs-label">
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
                className="vs-input font-mono text-sm"
              />
              <p className="vs-hint">
                Covers cabling, transformer upgrades, civil pad construction, and permitting.
              </p>
            </div>

            <div className="vs-panel-quiet space-y-1.5">
              <div className="flex justify-between text-xs text-ink-soft">
                <span>Hardware CAPEX:</span>
                <span className="font-mono text-ink">{formatPHP(totalHardwareCapex)}</span>
              </div>
              <div className="flex justify-between text-xs text-ink-soft">
                <span>Installation ({totalPorts} Ports):</span>
                <span className="font-mono text-ink">{formatPHP(totalInstallCapex)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-sea border-t border-line pt-2.5">
                <span>Total Initial CAPEX:</span>
                <span className="font-mono">{formatPHP(totalCapex)}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="flex justify-between pt-2 vs-anim-item">
        <button type="button" onClick={onBack} className="vs-btn-ghost">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Site Profile</span>
        </button>

        <button type="button" onClick={onNext} className="vs-btn-primary">
          <span>Proceed to Financial Assumptions</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
