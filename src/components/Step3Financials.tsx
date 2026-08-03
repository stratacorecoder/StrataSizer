import React from 'react';
import type { FinancialAssumptions } from '../types';
import { applyUtilityCostChange } from '../constants/config';
import { DollarSign, Percent, ArrowLeft, BarChart3, TrendingUp, Building2, Handshake } from 'lucide-react';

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
      <header className="vs-anim-item">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sea mb-2 flex items-center gap-2">
          <DollarSign className="w-3.5 h-3.5" /> Financial assumptions
        </p>
        <h2 className="vs-step-title">What will it cost to run?</h2>
        <p className="vs-step-sub">
          Configure Philippine electricity tariffs, driver retail pricing, OPEX overheads, and financing parameters.
        </p>
      </header>

      <section className="vs-panel vs-anim-item space-y-5">
        <h3 className="vs-section-title flex items-center gap-2 border-b border-line pb-3">
          <DollarSign className="w-4 h-4 text-sea" /> Tariff Rates & Driver Retail Pricing (₱ / kWh)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="vs-label flex justify-between">
              <span>Utility Electricity Cost (CoGS)</span>
              <span className="font-mono font-bold text-sea">₱{financials.electricityCostPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="5"
              max="50"
              step="0.10"
              value={financials.electricityCostPerKwh}
              onChange={(e) =>
                onChange(applyUtilityCostChange(financials, Number(e.target.value)))
              }
              className="vs-input font-mono text-sm"
            />
            <p className="vs-hint">
              Rate paid to DU. Changing this also adjusts driver retail prices to keep energy margins.
            </p>
          </div>

          <div>
            <label className="vs-label flex justify-between">
              <span>Driver Retail Price — AC Level 2</span>
              <span className="font-mono font-bold text-sea">₱{financials.driverPriceAcPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="10"
              max="80"
              step="0.50"
              value={financials.driverPriceAcPerKwh}
              onChange={(e) =>
                onChange({ ...financials, driverPriceAcPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input font-mono text-sm"
            />
            <p
              className={`vs-hint ${
                financials.driverPriceAcPerKwh - financials.electricityCostPerKwh <= 0
                  ? 'text-danger font-semibold'
                  : ''
              }`}
            >
              Margin: ₱{(financials.driverPriceAcPerKwh - financials.electricityCostPerKwh).toFixed(2)}/kWh
              {financials.driverPriceAcPerKwh - financials.electricityCostPerKwh <= 0
                ? ' — below utility cost (negative contribution)'
                : ''}
            </p>
          </div>

          <div>
            <label className="vs-label flex justify-between">
              <span>Driver Retail Price — DC Fast</span>
              <span className="font-mono font-bold text-sea">₱{financials.driverPriceDcPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="15"
              max="90"
              step="0.50"
              value={financials.driverPriceDcPerKwh}
              onChange={(e) =>
                onChange({ ...financials, driverPriceDcPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input font-mono text-sm"
            />
            <p
              className={`vs-hint ${
                financials.driverPriceDcPerKwh - financials.electricityCostPerKwh <= 0
                  ? 'text-danger font-semibold'
                  : ''
              }`}
            >
              Margin: ₱{(financials.driverPriceDcPerKwh - financials.electricityCostPerKwh).toFixed(2)}/kWh
              {financials.driverPriceDcPerKwh - financials.electricityCostPerKwh <= 0
                ? ' — below utility cost (negative contribution)'
                : ''}
            </p>
          </div>

          <div>
            <label className="vs-label flex justify-between">
              <span>Driver Retail Price — DC Ultra-Fast</span>
              <span className="font-mono font-bold text-warn">₱{financials.driverPriceDcUltraPerKwh}/kWh</span>
            </label>
            <input
              type="number"
              min="20"
              max="100"
              step="0.50"
              value={financials.driverPriceDcUltraPerKwh}
              onChange={(e) =>
                onChange({ ...financials, driverPriceDcUltraPerKwh: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input font-mono text-sm"
            />
            <p
              className={`vs-hint ${
                financials.driverPriceDcUltraPerKwh - financials.electricityCostPerKwh <= 0
                  ? 'text-danger font-semibold'
                  : ''
              }`}
            >
              Margin: ₱{(financials.driverPriceDcUltraPerKwh - financials.electricityCostPerKwh).toFixed(2)}/kWh
              {financials.driverPriceDcUltraPerKwh - financials.electricityCostPerKwh <= 0
                ? ' — below utility cost (negative contribution)'
                : ''}
            </p>
          </div>
        </div>
      </section>

      <section className="vs-panel vs-anim-item space-y-4">
        <div className="border-b border-line pb-3">
          <h3 className="vs-section-title flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-sea" /> Utilization Ramp-Up Curve (% of Active Load)
          </h3>
          <p className="vs-hint">
            Projected daily capacity utilization as EV adoption matures over Years 1 through 5.
          </p>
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
              <div key={item.key} className="vs-panel-quiet !p-3">
                <label className="vs-label text-[11px]">{item.label}</label>
                <div className="flex items-center gap-1">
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
                    className="vs-input text-xs font-mono font-bold text-center px-2 py-1.5"
                  />
                  <span className="text-xs text-sea font-bold">%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="vs-panel vs-anim-item space-y-4">
        <h3 className="vs-section-title flex items-center gap-2 border-b border-line pb-3">
          <Building2 className="w-4 h-4 text-sea" /> Operating Expenses (OPEX)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="vs-label">Annual Maintenance (% of Hardware CAPEX)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0.5"
                max="10"
                step="0.5"
                value={financials.maintenancePercentAnnual}
                onChange={(e) =>
                  onChange({ ...financials, maintenancePercentAnnual: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
              <span className="text-xs font-bold text-ink-soft shrink-0">% / yr</span>
            </div>
          </div>

          <div>
            <label className="vs-label">Network & CPMS Software Fee (PHP / month / port)</label>
            <input
              type="number"
              min="0"
              step="100"
              value={financials.networkSoftwareFeeMonthlyPerPort}
              onChange={(e) =>
                onChange({ ...financials, networkSoftwareFeeMonthlyPerPort: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input font-mono text-sm"
            />
          </div>

          <div>
            <label className="vs-label">Asset Insurance (% of Hardware CAPEX / yr)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="5"
                step="0.25"
                value={financials.insuranceAnnualPercent}
                onChange={(e) =>
                  onChange({ ...financials, insuranceAnnualPercent: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
              <span className="text-xs font-bold text-ink-soft shrink-0">% / yr</span>
            </div>
          </div>

          <div>
            <label className="vs-label">Monthly Site Land Lease / Rent (PHP / month)</label>
            <input
              type="number"
              min="0"
              step="2000"
              value={financials.landRentMonthly}
              onChange={(e) =>
                onChange({ ...financials, landRentMonthly: Math.max(0, Number(e.target.value)) })
              }
              className="vs-input font-mono text-sm"
            />
          </div>
        </div>
      </section>

      <section className="vs-panel vs-anim-item space-y-4">
        <div className="flex flex-col gap-3 border-b border-line pb-3">
          <h3 className="vs-section-title flex items-center gap-2">
            <Percent className="w-4 h-4 text-sea" /> Capital Financing Structure
          </h3>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onChange({ ...financials, financingType: 'cash' })}
              className={`vs-choice px-3 py-1.5 text-xs font-semibold ${
                financials.financingType === 'cash' ? 'vs-choice-active' : ''
              }`}
            >
              100% Cash Purchase
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...financials, financingType: 'loan' })}
              className={`vs-choice px-3 py-1.5 text-xs font-semibold ${
                financials.financingType === 'loan' ? 'vs-choice-active' : ''
              }`}
            >
              Bank Debt / Loan
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...financials, financingType: 'no_capex' })}
              className={`vs-choice px-3 py-1.5 text-xs font-semibold ${
                financials.financingType === 'no_capex' ? 'vs-choice-active' : ''
              }`}
            >
              No CAPEX (Profit Share)
            </button>
          </div>
        </div>

        {financials.financingType === 'loan' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="vs-label">Downpayment Equity (%)</label>
              <input
                type="number"
                min="10"
                max="90"
                step="5"
                value={financials.downPaymentPercent}
                onChange={(e) =>
                  onChange({ ...financials, downPaymentPercent: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
            </div>
            <div>
              <label className="vs-label">Bank Loan Interest Rate (% / yr)</label>
              <input
                type="number"
                min="3"
                max="25"
                step="0.25"
                value={financials.loanInterestRateAnnual}
                onChange={(e) =>
                  onChange({ ...financials, loanInterestRateAnnual: Math.max(0, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
            </div>
            <div>
              <label className="vs-label">Loan Term (Years)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={financials.loanTermYears}
                onChange={(e) =>
                  onChange({ ...financials, loanTermYears: Math.max(1, Number(e.target.value)) })
                }
                className="vs-input font-mono text-sm"
              />
            </div>
          </div>
        )}

        {financials.financingType === 'no_capex' && (
          <div className="space-y-4 pt-1">
            <div className="vs-panel-quiet space-y-3">
              <div className="flex items-start gap-2">
                <Handshake className="w-4 h-4 text-sea shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-ink">How No CAPEX profit sharing works</h4>
                  <p className="vs-hint mt-1">
                    A capital partner funds hardware and installation. You (the site host / operator) put up
                    ₱0 equity. Each month, operating profit is shared after electricity and OPEX are paid.
                  </p>
                </div>
              </div>

              <ol className="space-y-2 text-xs text-ink-soft list-decimal list-inside leading-relaxed">
                <li>
                  <span className="text-ink">Operating profit</span> = Gross revenue − utility electricity −
                  fixed OPEX (maintenance, software, insurance, rent). No bank debt.
                </li>
                <li>
                  When profit is <span className="text-sea font-semibold">positive</span>, it is split by the
                  negotiated %: operator keeps their share; the capital partner receives the remainder.
                </li>
                <li>
                  When the month is a <span className="text-danger font-semibold">loss</span>, the operator
                  bears it in full. The investor is not billed a negative share (their floor is ₱0 that month).
                </li>
                <li>
                  Dashboard cash flows, NPV, and cumulative charts reflect the{' '}
                  <span className="text-ink font-semibold">operator’s share</span> only. Payback and ROI % are
                  N/A with zero equity outlay.
                </li>
              </ol>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="vs-label flex justify-between">
                  <span>Operator profit share</span>
                  <span className="font-mono font-bold text-sea">
                    {financials.operatorProfitSharePercent}%
                  </span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={financials.operatorProfitSharePercent}
                  onChange={(e) =>
                    onChange({
                      ...financials,
                      operatorProfitSharePercent: Math.min(90, Math.max(10, Number(e.target.value))),
                    })
                  }
                  className="w-full accent-[var(--sea)]"
                />
                <div className="flex justify-between text-[10px] font-mono text-ink-soft mt-1">
                  <span>10% operator</span>
                  <span>90% operator</span>
                </div>
              </div>

              <div className="vs-panel-quiet !p-4 flex flex-col justify-center gap-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-ink-soft">You (operator)</span>
                  <span className="font-bold text-sea">{financials.operatorProfitSharePercent}%</span>
                </div>
                <div className="h-2 rounded-full bg-mist overflow-hidden flex">
                  <div
                    className="h-full bg-sea"
                    style={{ width: `${financials.operatorProfitSharePercent}%` }}
                  />
                  <div
                    className="h-full bg-warn"
                    style={{ width: `${100 - financials.operatorProfitSharePercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-ink-soft">Capital partner</span>
                  <span className="font-bold text-warn">
                    {100 - financials.operatorProfitSharePercent}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="flex justify-between pt-2 vs-anim-item">
        <button type="button" onClick={onBack} className="vs-btn-ghost">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Chargers</span>
        </button>

        <button type="button" onClick={onCalculate} className="vs-btn-primary">
          <BarChart3 className="w-5 h-5" />
          <span>Generate ROI Results Dashboard</span>
        </button>
      </div>
    </div>
  );
};
