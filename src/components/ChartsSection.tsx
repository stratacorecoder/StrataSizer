import React from 'react';
import type { CalculationResults } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatPHP } from '../utils/calculations';
import { TrendingUp, BarChart2, Activity } from 'lucide-react';

interface ChartsSectionProps {
  results: CalculationResults;
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ results }) => {
  // Format monthly data for charts
  const monthlyChartData = results.monthlyBreakdown.map((m) => ({
    name: `M${m.month}`,
    month: m.month,
    cumulativeCashFlow: m.cumulativeCashFlow,
    netCashFlow: m.netCashFlow,
    utilizationPercent: m.utilizationPercent,
    revenue: m.revenue,
    electricityCost: m.electricityCost,
    opex: m.opex,
    debtService: m.debtService,
  }));

  // Yearly data for bar chart
  const yearlyChartData = results.yearlyBreakdown.map((y) => ({
    name: `Year ${y.year}`,
    Revenue: y.grossRevenue,
    'Utility Electricity Cost': y.electricityCost,
    'Operating Expenses': y.opexTotal,
    'Debt Service': y.debtService,
    'Free Cash Flow': y.freeCashFlow,
  }));

  return (
    <div className="space-y-6">
      {/* 1. Cumulative Cash Flow over 60 Months */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3 gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">5-Year Cumulative Cash Flow & Break-Even</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Tracks initial outlay recovery and net cumulative profits across 60 months.
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            <div>
              <span className="text-slate-500">Equity Outlay: </span>
              <span className="text-rose-600 font-bold">-{formatPHP(results.equityInvestment)}</span>
            </div>
            <div>
              <span className="text-slate-500">Yr 5 Net: </span>
              <span className="text-emerald-700 font-bold">
                {formatPHP(results.monthlyBreakdown[59]?.cumulativeCashFlow || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyChartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} interval={5} />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => `₱${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                formatter={(val: any) => [formatPHP(Number(val)), 'Cumulative Cash Flow']}
              />
              <Area
                type="monotone"
                dataKey="cumulativeCashFlow"
                stroke="#059669"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorCash)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2. Revenue vs Cost Breakdown (Annual Bar Chart) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Annual Financial Breakdown (Years 1-5)</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Gross charging revenues vs utility electricity costs, OPEX, and debt service.
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => `₱${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(val: any) => [formatPHP(Number(val)), '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Revenue" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Utility Electricity Cost" fill="#d97706" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Operating Expenses" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Debt Service" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Utilization Ramp-up Curve over 60 Months */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Utilization Ramp Curve (% Capacity)</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Monthly charger active capacity ramp from launch through Year 5.
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} interval={5} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  formatter={(val: any) => [`${val}%`, 'Capacity Utilization']}
                />
                <Line
                  type="stepAfter"
                  dataKey="utilizationPercent"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
