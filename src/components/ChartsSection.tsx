import React from 'react';
import type { ClientEstimatorResults } from '../types/clientEstimator';
import { formatPHP } from '../utils/clientEstimator';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp, BarChart2 } from 'lucide-react';

interface ChartsSectionProps {
  results: ClientEstimatorResults;
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ results }) => {
  const monthlyChartData = results.timeline.map((m) => ({
    name: `M${m.month}`,
    month: m.month,
    cumulativeOperatorCf: m.cumulativeOperatorCf,
    operatorCashFlow: m.operatorCashFlow,
    recoveryTarget: m.recoveryTarget,
    siteOperatingProfit: m.siteOperatingProfit,
  }));

  const yearlyBars = [1, 2, 3, 4, 5].map((year) => {
    const slice = results.timeline.slice((year - 1) * 12, year * 12);
    return {
      name: `Year ${year}`,
      'Site Operating Profit': slice.reduce((s, m) => s + m.siteOperatingProfit, 0),
      'Operator Cash Flow': slice.reduce((s, m) => s + m.operatorCashFlow, 0),
    };
  });

  return (
    <div className="space-y-6">
      <div className="vs-panel space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-line pb-3 gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-md bg-mist text-sea border border-line">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="vs-section-title text-base">60-Month Operator Cumulative Cash Flow</h3>
            </div>
            <p className="text-xs text-ink-soft mt-0.5">
              Operator share of site operating profit vs recovery target (Client Estimator V3).
            </p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-mono">
            <div>
              <span className="text-ink-soft">Recovery target: </span>
              <span className="font-bold text-warn">{formatPHP(results.site.recoveryTarget)}</span>
            </div>
            <div>
              <span className="text-ink-soft">Mo 60 cum: </span>
              <span className="text-sea font-bold">
                {formatPHP(results.timelineSummary.month60CumulativeOperatorCf)}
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
                formatter={(value) => formatPHP(Number(value ?? 0))}
                contentStyle={{ background: '#141414', border: '1px solid #2a2a2a' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="cumulativeOperatorCf"
                name="Cumulative Operator CF"
                stroke="#f07c23"
                fill="url(#colorCash)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="recoveryTarget"
                name="Recovery Target"
                stroke="#c4a574"
                fill="transparent"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="vs-panel space-y-4">
        <div className="flex items-center space-x-2 border-b border-line pb-3">
          <div className="p-2 rounded-md bg-mist text-sea border border-line">
            <BarChart2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="vs-section-title text-base">Annual Profit Rollup</h3>
            <p className="text-xs text-ink-soft">Site operating profit vs operator cash flow by year.</p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={yearlyBars} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="name" stroke="#a8a29e" tick={{ fontSize: 11 }} />
              <YAxis
                stroke="#a8a29e"
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => `₱${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value) => formatPHP(Number(value ?? 0))}
                contentStyle={{ background: '#141414', border: '1px solid #2a2a2a' }}
              />
              <Legend />
              <Bar dataKey="Site Operating Profit" fill="#3c5a5a" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Operator Cash Flow" fill="#f07c23" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
