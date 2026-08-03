import React from 'react';
import type { FinancialAssumptions } from '../types';
import { DollarSign, Percent, ArrowLeft, BarChart3, TrendingUp, Building2 } from 'lucide-react';

interface Step3Props {
  financials: FinancialAssumptions;
  onChange: (updated: FinancialAssumptions) => void;
  onCalculate: () => void;
  onBack: () => void;
}

export const Step3Financials: React.FC<Step3Props> = ({
  financials,
  onChange,
  onCalculate,
  onBack,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Step Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center space-x-3 mb-1">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Step 3: Financial & Operational Assumptions</h2>
            <p className="text-sm text-slate-500">
              Configure Philippine electricity tariffs, driver retail pricing, OPEX overheads, and financing parameters.
            </p>
          </div>
        </div>
      </div>

      {/* Electricity Tariffs & Driver Retail Pricing */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
        <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-600" /> Tariff Rates & Driver Retail Pricing (₱ / kWh)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Utility Purchase Tariff */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex justify-between">
              <span>Utility Electricity Cost (CoGS)</span>
              <span className="text-emerald-700 font-mono font-bold">₱{financials.electricityCostPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="5"
              max="35"
              step="0.10"
              value={financials.electricityCostPerKwh}
              onChange={(e) =>
                onChange({ ...financials, electricityCostPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 font-mono text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Rate paid to DU (e.g., Meralco commercial rate ~₱11.50/kWh).
            </p>
          </div>

          {/* AC Driver Price */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex justify-between">
              <span>Driver Retail Price — AC Level 2</span>
              <span className="text-emerald-700 font-mono font-bold">₱{financials.driverPriceAcPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="10"
              max="50"
              step="0.50"
              value={financials.driverPriceAcPerKwh}
              onChange={(e) =>
                onChange({ ...financials, driverPriceAcPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 font-mono text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Margin: ₱{(financials.driverPriceAcPerKwh - financials.electricityCostPerKwh).toFixed(2)}/kWh
            </p>
          </div>

          {/* DC Fast Driver Price */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex justify-between">
              <span>Driver Retail Price — DC Fast</span>
              <span className="text-teal-700 font-mono font-bold">₱{financials.driverPriceDcPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="15"
              max="70"
              step="0.50"
              value={financials.driverPriceDcPerKwh}
              onChange={(e) =>
                onChange({ ...financials, driverPriceDcPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-teal-600 font-mono text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Margin: ₱{(financials.driverPriceDcPerKwh - financials.electricityCostPerKwh).toFixed(2)}/kWh
            </p>
          </div>

          {/* DC Ultra-Fast Driver Price */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex justify-between">
              <span>Driver Retail Price — DC Ultra-Fast</span>
              <span className="text-amber-700 font-mono font-bold">₱{financials.driverPriceDcUltraPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="20"
              max="90"
              step="0.50"
              value={financials.driverPriceDcUltraPerKwh}
              onChange={(e) =>
                onChange({ ...financials, driverPriceDcUltraPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-slate-900 focus:bg-white focus:outline-none focus:border-amber-600 font-mono text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Margin: ₱{(financials.driverPriceDcUltraPerKwh - financials.electricityCostPerKwh).toFixed(2)}/kWh
            </p>
          </div>
        </div>
      </div>

      {/* Utilization Ramp Curve */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" /> Utilization Ramp-Up Curve (% of Active Load)
            </h3>
            <p className="text-xs text-slate-500">
              Projected daily capacity utilization as EV adoption matures over Years 1 through 5.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { key: 'month1to6', label: 'Months 1 - 6' },
            { key: 'month7to12', label: 'Months 7 - 12' },
            { key: 'year2', label: 'Year 2' },
            { key: 'year3', label: 'Year 3' },
            { key: 'year4to5', label: 'Years 4 - 5' },
          ].map((item) => {
            const val = financials.utilizationRamp[item.key as keyof FinancialAssumptions['utilizationRamp']];
            return (
              <div key={item.key} className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {item.label}
                </label>
                <div className="flex items-center space-x-1">
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={val}
                    onChange={(e) =>
                      onChange({
                        ...financials,
                        utilizationRamp: {
                          ...financials.utilizationRamp,
                          [item.key]: Math.min(100, Math.max(1, Number(e.target.value))),
                        },
                      })
                    }
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-900 text-xs font-mono font-bold text-center"
                  />
                  <span className="text-xs text-emerald-700 font-bold">%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Operating Expenses (OPEX) & Land Rent */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-emerald-600" /> Operating Expenses (OPEX)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Annual Maintenance (% of Hardware CAPEX)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="0.5"
                max="10"
                step="0.5"
                value={financials.maintenancePercentAnnual}
                onChange={(e) =>
                  onChange({ ...financials, maintenancePercentAnnual: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
              />
              <span className="text-xs font-bold text-slate-500">% / yr</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Network & CPMS Software Fee (PHP / month / port)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              value={financials.networkSoftwareFeeMonthlyPerPort}
              onChange={(e) =>
                onChange({ ...financials, networkSoftwareFeeMonthlyPerPort: Math.max(0, Number(e.target.value)) })
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Asset Insurance (% of Hardware CAPEX / yr)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="0"
                max="5"
                step="0.25"
                value={financials.insuranceAnnualPercent}
                onChange={(e) =>
                  onChange({ ...financials, insuranceAnnualPercent: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
              />
              <span className="text-xs font-bold text-slate-500">% / yr</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly Site Land Lease / Rent (PHP / month)
            </label>
            <input
              type="number"
              min="0"
              step="2000"
              value={financials.landRentMonthly}
              onChange={(e) =>
                onChange({ ...financials, landRentMonthly: Math.max(0, Number(e.target.value)) })
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
            />
          </div>
        </div>
      </div>

      {/* Financing Structure (Cash Purchase vs Bank Loan) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Percent className="w-4 h-4 text-teal-600" /> Capital Financing Structure
          </h3>

          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => onChange({ ...financials, financingType: 'cash' })}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                financials.financingType === 'cash'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              100% Cash Purchase
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...financials, financingType: 'loan' })}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                financials.financingType === 'loan'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bank Debt / Loan
            </button>
          </div>
        </div>

        {financials.financingType === 'loan' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Downpayment Equity (%)
              </label>
              <input
                type="number"
                min="10"
                max="90"
                step="5"
                value={financials.downPaymentPercent}
                onChange={(e) =>
                  onChange({ ...financials, downPaymentPercent: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bank Loan Interest Rate (% / yr)
              </label>
              <input
                type="number"
                min="3"
                max="25"
                step="0.25"
                value={financials.loanInterestRateAnnual}
                onChange={(e) =>
                  onChange({ ...financials, loanInterestRateAnnual: Math.max(0, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Loan Term (Years)
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={financials.loanTermYears}
                onChange={(e) =>
                  onChange({ ...financials, loanTermYears: Math.max(1, Number(e.target.value)) })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-sm font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Nav Buttons */}
      <div className="flex justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center space-x-2 px-5 py-3 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl border border-slate-300 shadow-xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Chargers</span>
        </button>

        <button
          type="button"
          onClick={onCalculate}
          className="flex items-center space-x-2 px-7 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <BarChart3 className="w-5 h-5" />
          <span>Generate ROI Results Dashboard</span>
        </button>
      </div>
    </div>
  );
};
