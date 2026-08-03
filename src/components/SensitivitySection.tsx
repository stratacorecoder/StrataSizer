import React, { useState } from 'react';
import type { SiteProfile, ChargerSelection, FinancialAssumptions } from '../types';
import { generateSensitivityMatrix } from '../utils/calculations';
import { SlidersHorizontal } from 'lucide-react';

interface SensitivitySectionProps {
  siteProfile: SiteProfile;
  chargers: ChargerSelection;
  financials: FinancialAssumptions;
}

function cellTone(payback: number | null): string {
  if (payback === null) {
    return 'bg-danger/15 border-danger/30 text-danger';
  }
  if (payback <= 24) {
    return 'bg-sea/25 border-sea/45 text-ink font-bold';
  }
  if (payback <= 36) {
    return 'bg-sea/12 border-sea/25 text-ink font-semibold';
  }
  if (payback <= 48) {
    return 'bg-warn/15 border-warn/30 text-warn';
  }
  return 'bg-white/5 border-white/10 text-ink-soft';
}

function npvTone(npv: number): string {
  if (npv <= 0) {
    return 'bg-danger/15 border-danger/30 text-danger';
  }
  if (npv >= 2_000_000) {
    return 'bg-sea/25 border-sea/45 text-ink font-bold';
  }
  if (npv >= 1_000_000) {
    return 'bg-sea/12 border-sea/25 text-ink font-semibold';
  }
  if (npv >= 500_000) {
    return 'bg-warn/15 border-warn/30 text-warn';
  }
  return 'bg-white/5 border-white/10 text-ink-soft';
}

function shortPHP(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}₱${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}₱${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}₱${abs.toFixed(0)}`;
}

export const SensitivitySection: React.FC<SensitivitySectionProps> = ({
  siteProfile,
  chargers,
  financials,
}) => {
  const [var1Type, setVar1Type] = useState<'utilization' | 'traffic'>('utilization');
  const [var2Type, setVar2Type] = useState<'driver_price' | 'utility_cost'>('driver_price');
  const isNoCapex = financials.financingType === 'no_capex';

  const matrixData = generateSensitivityMatrix(
    siteProfile,
    chargers,
    financials,
    var1Type,
    var2Type
  );

  return (
    <div className="vs-panel space-y-5">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-sea/15 text-sea border border-sea/25">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <h3 className="vs-section-title">Live 2-Variable Sensitivity Matrix</h3>
          </div>
          <p className="text-xs text-ink-soft mt-1.5 max-w-xl">
            {isNoCapex
              ? 'Simulate how operator NPV and 5-year operator profit shift across operational conditions.'
              : 'Simulate how payback (months) and 5-year ROI shift across operational conditions.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-2 text-xs w-full lg:w-auto">
          <div className="flex items-center gap-1 p-1 rounded-md border border-line bg-black/30">
            <span className="text-ink-soft px-2 font-semibold uppercase tracking-[0.1em] text-[10px]">
              Row
            </span>
            <button
              type="button"
              onClick={() => setVar1Type('utilization')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                var1Type === 'utilization' ? 'vs-nav-pill-active' : 'text-ink-soft hover:text-ink'
              }`}
            >
              Utilization Ramp
            </button>
            <button
              type="button"
              onClick={() => setVar1Type('traffic')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                var1Type === 'traffic' ? 'vs-nav-pill-active' : 'text-ink-soft hover:text-ink'
              }`}
            >
              EV Traffic Share
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-md border border-line bg-black/30">
            <span className="text-ink-soft px-2 font-semibold uppercase tracking-[0.1em] text-[10px]">
              Col
            </span>
            <button
              type="button"
              onClick={() => setVar2Type('driver_price')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                var2Type === 'driver_price' ? 'vs-nav-pill-active' : 'text-ink-soft hover:text-ink'
              }`}
            >
              Driver Retail Price
            </button>
            <button
              type="button"
              onClick={() => setVar2Type('utility_cost')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                var2Type === 'utility_cost' ? 'vs-nav-pill-active' : 'text-ink-soft hover:text-ink'
              }`}
            >
              Utility Tariff
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full text-center border-collapse min-w-[580px]">
          <thead>
            <tr>
              <th className="p-3 text-[10px] uppercase tracking-[0.12em] font-bold text-ink-soft bg-mist border-b border-r border-line text-left">
                {matrixData.var1Label} \ {matrixData.var2Label}
              </th>
              {matrixData.var2Values.map((val, idx) => (
                <th
                  key={idx}
                  className="p-2.5 text-xs font-bold text-sea bg-mist/80 border-b border-line"
                >
                  <span className="font-mono">
                    {val}
                    <span className="text-ink-soft font-semibold ml-1">{matrixData.var2Unit}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {matrixData.matrix.map((row, rIdx) => (
              <tr key={rIdx}>
                <th className="p-2.5 text-xs font-bold text-ink bg-mist/50 border-r border-b border-line text-left px-3">
                  <span className="font-mono text-sea">
                    {matrixData.var1Values[rIdx]}
                    <span className="text-ink-soft font-semibold ml-1">{matrixData.var1Unit}</span>
                  </span>
                </th>

                {row.map((cell, cIdx) => {
                  const payback = cell.paybackMonths;
                  const roi = cell.fiveYearRoi;

                  if (isNoCapex) {
                    return (
                      <td
                        key={cIdx}
                        className={`p-3 text-xs border-b border-r border-line/60 transition-colors hover:brightness-110 ${npvTone(cell.npv)}`}
                      >
                        <div className="font-mono font-bold text-sm">{shortPHP(cell.npv)}</div>
                        <div className="text-[10px] opacity-80 font-mono mt-0.5">
                          Op: {shortPHP(cell.fiveYearOperatorProfit)}
                        </div>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={cIdx}
                      className={`p-3 text-xs border-b border-r border-line/60 transition-colors hover:brightness-110 ${cellTone(payback)}`}
                    >
                      <div className="font-mono font-bold text-sm">
                        {payback !== null ? `${payback} mos` : '> 60 mos'}
                      </div>
                      <div className="text-[10px] opacity-80 font-mono mt-0.5">
                        ROI: {roi.toFixed(1)}%
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-ink-soft pt-1">
        <span className="uppercase tracking-[0.12em] font-bold text-[10px]">
          Heatmap · {isNoCapex ? 'operator NPV' : 'payback'}
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {isNoCapex ? (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sea inline-block" /> Strong (≥ ₱2M)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sea/50 inline-block" /> Good (≥ ₱1M)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-warn inline-block" /> Modest (≥ ₱0.5M)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-danger inline-block" /> ≤ ₱0
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sea inline-block" /> Fast (≤ 24 mos)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sea/50 inline-block" /> Target (25–36)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-warn inline-block" /> Moderate (37–48)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-danger inline-block" /> Over 5 yrs
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
