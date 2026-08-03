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
      <div className="vs-panel space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-md bg-mist text-sea border border-line">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="vs-section-title text-base">5-Year Cumulative Cash Flow & Break-Even</h3>
            </div>
            <p className="text-xs text-ink-soft mt-0.5">
              {results.isNoCapexModel
                ? 'Operator cumulative share of operating profits across 60 months (₱0 equity outlay).'
                : 'Tracks initial outlay recovery and net cumulative profits across 60 months.'}
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            <div>
              <span className="text-ink-soft">
                {results.isNoCapexModel ? 'Your equity: ' : 'Equity Outlay: '}
              </span>
              <span className={`font-bold ${results.isNoCapexModel ? 'text-sea' : 'text-danger'}`}>
                {results.isNoCapexModel ? '₱0' : `-${formatPHP(results.equityInvestment)}`}
              </span>
            </div>
            <div>
              <span className="text-ink-soft">Yr 5 Net: </span>
              <span className="text-sea font-bold">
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
                  <stop offset="5%" stopColor="#f07c23" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f07c23" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="name" stroke="#a8a29e" tick={{ fontSize: 11 }} interval={5} />
              <YAxis
                stroke="#a8a29e"
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => `₱${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.12)', borderRadius: '12px', color: '#f5f5f4' }}
                formatter={(val: any) => [formatPHP(Number(val)), 'Cumulative Cash Flow']}
              />
              <Area
                type="monotone"
                dataKey="cumulativeCashFlow"
                stroke="#f07c23"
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
        <div className="vs-panel space-y-4">
          <div className="border-b border-line pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-md bg-mist text-sea border border-line">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h3 className="vs-section-title text-base">Annual Financial Breakdown (Years 1-5)</h3>
            </div>
            <p className="text-xs text-ink-soft mt-0.5">
              Gross charging revenues vs utility electricity costs, OPEX, and debt service.
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="name" stroke="#a8a29e" tick={{ fontSize: 11 }} />
                <YAxis
                  stroke="#a8a29e"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => `₱${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.12)', borderRadius: '12px', color: '#f5f5f4' }}
                  formatter={(val: any) => [formatPHP(Number(val)), '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Revenue" fill="#f07c23" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Utility Electricity Cost" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Operating Expenses" fill="#a8a29e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Debt Service" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Utilization Ramp-up Curve over 60 Months */}
        <div className="vs-panel space-y-4">
          <div className="border-b border-line pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-md bg-mist text-sea border border-line">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="vs-section-title text-base">Utilization Ramp Curve (% Capacity)</h3>
            </div>
            <p className="text-xs text-ink-soft mt-0.5">
              Monthly charger active capacity ramp from launch through Year 5.
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="name" stroke="#a8a29e" tick={{ fontSize: 11 }} interval={5} />
                <YAxis stroke="#a8a29e" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1a1a', borderColor: 'rgba(255,255,255,0.12)', borderRadius: '12px', color: '#f5f5f4' }}
                  formatter={(val: any) => [`${val}%`, 'Capacity Utilization']}
                />
                <Line
                  type="stepAfter"
                  dataKey="utilizationPercent"
                  stroke="#ff8f3d"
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
