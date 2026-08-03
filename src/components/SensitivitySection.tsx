import React, { useState } from 'react';
import type { SiteProfile, ChargerSelection, FinancialAssumptions } from '../types';
import { generateSensitivityMatrix } from '../utils/calculations';
import { SlidersHorizontal, ArrowUpDown } from 'lucide-react';

interface SensitivitySectionProps {
  siteProfile: SiteProfile;
  chargers: ChargerSelection;
  financials: FinancialAssumptions;
}

export const SensitivitySection: React.FC<SensitivitySectionProps> = ({
  siteProfile,
  chargers,
  financials,
}) => {
  const [var1Type, setVar1Type] = useState<'utilization' | 'traffic'>('utilization');
  const [var2Type, setVar2Type] = useState<'driver_price' | 'utility_cost'>('driver_price');

  const matrixData = generateSensitivityMatrix(
    siteProfile,
    chargers,
    financials,
    var1Type,
    var2Type
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
      {/* Header & Control Selectors */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Live 2-Variable Sensitivity Matrix</h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate how financial payback (months) and 5-year ROI shift dynamically across different operational conditions.
          </p>
        </div>

        {/* Dynamic Variable Selection Toggles */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <span className="text-slate-500 px-2 font-medium">Axis 1 (Row):</span>
            <button
              onClick={() => setVar1Type('utilization')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                var1Type === 'utilization'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Utilization Ramp
            </button>
            <button
              onClick={() => setVar1Type('traffic')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                var1Type === 'traffic'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EV Traffic Share
            </button>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <span className="text-slate-500 px-2 font-medium">Axis 2 (Col):</span>
            <button
              onClick={() => setVar2Type('driver_price')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                var2Type === 'driver_price'
                  ? 'bg-teal-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Driver Retail Price
            </button>
            <button
              onClick={() => setVar2Type('utility_cost')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                var2Type === 'utility_cost'
                  ? 'bg-teal-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Utility Electricity Tariff
            </button>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-center border-collapse min-w-[550px]">
          <thead>
            <tr>
              <th className="p-3 text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 rounded-tl-xl">
                <div className="flex items-center justify-center gap-1">
                  <span>{matrixData.var1Label}</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  <span>{matrixData.var2Label}</span>
                </div>
              </th>
              {matrixData.var2Values.map((val, idx) => (
                <th
                  key={idx}
                  className="p-2.5 text-xs font-bold text-teal-800 bg-slate-50 border border-slate-200"
                >
                  {val} {matrixData.var2Unit}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {matrixData.matrix.map((row, rIdx) => (
              <tr key={rIdx}>
                <th className="p-2.5 text-xs font-bold text-emerald-800 bg-slate-50 border border-slate-200 text-left px-3">
                  {matrixData.var1Values[rIdx]} {matrixData.var1Unit}
                </th>

                {row.map((cell, cIdx) => {
                  const payback = cell.paybackMonths;
                  const roi = cell.fiveYearRoi;

                  // Light Heatmap color logic
                  let bgClass = 'bg-white border-slate-200 text-slate-700';
                  if (payback !== null && payback <= 24) {
                    bgClass = 'bg-emerald-100 border-emerald-300 text-emerald-950 font-bold';
                  } else if (payback !== null && payback <= 36) {
                    bgClass = 'bg-teal-50 border-teal-200 text-teal-900 font-semibold';
                  } else if (payback !== null && payback <= 48) {
                    bgClass = 'bg-amber-50 border-amber-200 text-amber-900';
                  } else if (payback !== null) {
                    bgClass = 'bg-slate-50 border-slate-200 text-slate-700';
                  } else {
                    bgClass = 'bg-rose-50 border-rose-200 text-rose-800';
                  }

                  return (
                    <td
                      key={cIdx}
                      className={`p-3 text-xs border transition-colors hover:brightness-95 ${bgClass}`}
                    >
                      <div className="font-mono font-bold text-sm">
                        {payback !== null ? `${payback} mos` : '> 60 mos'}
                      </div>
                      <div className="text-[10px] opacity-80 font-mono mt-0.5">
                        ROI: {roi}%
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend & Guide */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
        <span>Heatmap Legend (Payback Period):</span>
        <div className="flex items-center space-x-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Fast (&le; 24 mos)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block" /> Target (25-36 mos)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Moderate (37-48 mos)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Over 5 Yrs (&gt; 60 mos)
          </span>
        </div>
      </div>
    </div>
  );
};
