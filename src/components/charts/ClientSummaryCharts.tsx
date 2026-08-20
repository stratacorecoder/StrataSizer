import React from 'react';
import type { ClientEstimatorInputs, ClientEstimatorResults } from '../../types/clientEstimator';
import { formatPHP } from '../../utils/clientEstimator';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  BarChart2,
  PieChart as PieChartIcon,
  DollarSign,
  BatteryCharging,
} from 'lucide-react';
import { ChartPanel, ChartEmpty } from './ChartPanel';
import {
  CHART_AXIS,
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  formatPhpKTick,
  formatPhpTooltip,
  formatKwhTooltip,
} from './chartTheme';

const CASH_GRADIENT_ID = 'summaryCashGradient';

export function buildMonthlyChartData(results: ClientEstimatorResults) {
  return results.timeline.map((m) => ({
    name: `M${m.month}`,
    month: m.month,
    cumulativeOperatorCf: m.cumulativeOperatorCf,
    operatorCashFlow: m.operatorCashFlow,
    recoveryTarget: m.recoveryTarget,
    siteOperatingProfit: m.siteOperatingProfit,
  }));
}

export function buildYearlyBars(results: ClientEstimatorResults) {
  return [1, 2, 3, 4, 5].map((year) => {
    const slice = results.timeline.slice((year - 1) * 12, year * 12);
    return {
      name: `Year ${year}`,
      'Site Operating Profit': slice.reduce((s, m) => s + m.siteOperatingProfit, 0),
      'Operator Cash Flow': slice.reduce((s, m) => s + m.operatorCashFlow, 0),
    };
  });
}

interface CashFlowChartProps {
  results: ClientEstimatorResults;
  gradientId?: string;
  height?: number;
}

export const CashFlowChart: React.FC<CashFlowChartProps> = ({
  results,
  gradientId = CASH_GRADIENT_ID,
  height = 280,
}) => {
  const data = buildMonthlyChartData(results);

  return (
    <ChartPanel
      title="60-Month Operator Cumulative Cash Flow"
      subtitle="Operator share of site operating profit vs recovery target."
      icon={TrendingUp}
      height={height}
      headerRight={
        <>
          <span className="text-ink-soft">Recovery target: </span>
          <span className="font-bold text-warn">{formatPHP(results.site.recoveryTarget)}</span>
          <span className="mx-2 text-line">·</span>
          <span className="text-ink-soft">Mo 60 cum: </span>
          <span className="text-sea font-bold">
            {formatPHP(results.timelineSummary.month60CumulativeOperatorCf)}
          </span>
        </>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={CHART_COLORS.sea} stopOpacity={0.35} />
              <stop offset="95%" stopColor={CHART_COLORS.sea} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} interval={5} />
          <YAxis {...CHART_AXIS} tickFormatter={formatPhpKTick} />
          <Tooltip formatter={formatPhpTooltip} contentStyle={CHART_TOOLTIP_STYLE} />
          <Legend />
          <Area
            type="monotone"
            dataKey="cumulativeOperatorCf"
            name="Cumulative Operator CF"
            stroke={CHART_COLORS.sea}
            fill={`url(#${gradientId})`}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="recoveryTarget"
            name="Recovery Target"
            stroke={CHART_COLORS.warn}
            fill="transparent"
            strokeDasharray="4 4"
            strokeWidth={1.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface AnnualProfitChartProps {
  results: ClientEstimatorResults;
  height?: number;
}

export const AnnualProfitChart: React.FC<AnnualProfitChartProps> = ({
  results,
  height = 260,
}) => {
  const yearlyBars = buildYearlyBars(results);

  return (
    <ChartPanel
      title="Annual Profit Rollup"
      subtitle="Site operating profit vs operator cash flow by year."
      icon={BarChart2}
      height={height}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={yearlyBars} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} />
          <YAxis {...CHART_AXIS} tickFormatter={formatPhpKTick} />
          <Tooltip formatter={formatPhpTooltip} contentStyle={CHART_TOOLTIP_STYLE} />
          <Legend />
          <Bar dataKey="Site Operating Profit" fill={CHART_COLORS.teal} radius={[2, 2, 0, 0]} />
          <Bar dataKey="Operator Cash Flow" fill={CHART_COLORS.sea} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface MonthlyPnlChartProps {
  results: ClientEstimatorResults;
}

export const MonthlyPnlChart: React.FC<MonthlyPnlChartProps> = ({ results }) => {
  const data = [
    {
      name: 'Monthly',
      Revenue: results.site.totalMonthlyRevenue,
      Cost: results.site.totalMonthlyCost,
      Profit: results.site.siteOperatingProfit,
    },
  ];

  return (
    <ChartPanel
      title="Monthly P&L"
      subtitle="Revenue, total cost, and operating profit per month."
      icon={DollarSign}
      height={240}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} />
          <YAxis {...CHART_AXIS} tickFormatter={formatPhpKTick} />
          <Tooltip formatter={formatPhpTooltip} contentStyle={CHART_TOOLTIP_STYLE} />
          <Legend />
          <Bar dataKey="Revenue" fill={CHART_COLORS.sea} radius={[2, 2, 0, 0]} />
          <Bar dataKey="Cost" fill={CHART_COLORS.danger} radius={[2, 2, 0, 0]} />
          <Bar dataKey="Profit" fill={CHART_COLORS.teal} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface ChargerGroupsChartProps {
  results: ClientEstimatorResults;
}

export const ChargerGroupsChart: React.FC<ChargerGroupsChartProps> = ({ results }) => {
  const activeGroups = results.groups.filter((g) => g.monthlyKwh > 0 || g.groupCapex > 0);
  if (activeGroups.length === 0) {
    return (
      <ChartPanel title="Charger Groups" subtitle="kWh, revenue, and contribution per group." icon={BatteryCharging} height={240}>
        <ChartEmpty message="Add chargers with quantity greater than 0 to see group breakdown." />
      </ChartPanel>
    );
  }

  const data = activeGroups.map((g) => ({
    name: g.name.length > 14 ? `${g.name.slice(0, 12)}…` : g.name,
    fullName: g.name,
    'Monthly kWh': g.monthlyKwh,
    Revenue: g.revenuePerMo,
    Contribution: g.grossContribPerMo,
  }));

  return (
    <ChartPanel
      title="Charger Groups"
      subtitle="kWh, revenue, and gross contribution per group."
      icon={BatteryCharging}
      height={260}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} interval={0} angle={-12} textAnchor="end" height={48} />
          <YAxis yAxisId="left" {...CHART_AXIS} tickFormatter={formatPhpKTick} />
          <YAxis yAxisId="right" orientation="right" {...CHART_AXIS} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            formatter={(value, name) =>
              name === 'Monthly kWh' ? formatKwhTooltip(value) : formatPhpTooltip(value)
            }
            labelFormatter={(_, payload) =>
              (payload?.[0]?.payload as { fullName?: string })?.fullName ?? ''
            }
            contentStyle={CHART_TOOLTIP_STYLE}
          />
          <Legend />
          <Bar yAxisId="right" dataKey="Monthly kWh" fill={CHART_COLORS.warnBright} radius={[2, 2, 0, 0]} />
          <Bar yAxisId="left" dataKey="Revenue" fill={CHART_COLORS.sea} radius={[2, 2, 0, 0]} />
          <Bar yAxisId="left" dataKey="Contribution" fill={CHART_COLORS.teal} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface CapexSplitChartProps {
  results: ClientEstimatorResults;
  siteSetupCapex: number;
}

export const CapexSplitChart: React.FC<CapexSplitChartProps> = ({ results, siteSetupCapex }) => {
  const data = [
    { name: 'Chargers', value: results.totals.chargerCapex, color: CHART_COLORS.sea },
    { name: 'Site setup', value: siteSetupCapex, color: CHART_COLORS.teal },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <ChartPanel title="CAPEX Split" subtitle="Chargers vs site setup investment." icon={PieChartIcon} height={220}>
        <ChartEmpty message="No CAPEX entered yet." />
      </ChartPanel>
    );
  }

  return (
    <ChartPanel title="CAPEX Split" subtitle="Chargers vs site setup investment." icon={PieChartIcon} height={220}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={2}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={formatPhpTooltip} contentStyle={CHART_TOOLTIP_STYLE} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface TariffEconomicsChartProps {
  inputs: ClientEstimatorInputs;
}

export const TariffEconomicsChart: React.FC<TariffEconomicsChartProps> = ({ inputs }) => {
  const { site } = inputs;
  const contrib = site.sellingTariffPerKwh - site.electricityCostPerKwh - site.variableOpexPerKwh;
  const data = [
    { name: 'Drivers pay', value: site.sellingTariffPerKwh, color: 'rgba(255,255,255,0.25)' },
    { name: 'Power cost', value: site.electricityCostPerKwh, color: CHART_COLORS.danger },
    { name: 'Other fees', value: site.variableOpexPerKwh, color: CHART_COLORS.sea },
    { name: 'You keep', value: Math.max(0, contrib), color: CHART_COLORS.success },
  ];

  return (
    <ChartPanel
      title="₱/kWh Economics"
      subtitle="Tariff minus electricity and variable OPEX equals contribution per kWh."
      icon={DollarSign}
      height={240}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} />
          <YAxis {...CHART_AXIS} tickFormatter={(v) => `₱${Number(v).toFixed(2)}`} />
          <Tooltip
            formatter={(value) => `₱${Number(value ?? 0).toFixed(2)}/kWh`}
            contentStyle={CHART_TOOLTIP_STYLE}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface AcDcMixChartProps {
  results: ClientEstimatorResults;
}

export const AcDcMixChart: React.FC<AcDcMixChartProps> = ({ results }) => {
  const { acChargers, dcChargers } = results.site;
  const data = [
    { name: 'AC', value: acChargers, color: CHART_COLORS.ac },
    { name: 'DC', value: dcChargers, color: CHART_COLORS.dc },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <ChartPanel title="AC / DC Mix" subtitle="Charger count by type." icon={BatteryCharging} height={200}>
        <ChartEmpty message="No chargers configured." />
      </ChartPanel>
    );
  }

  return (
    <ChartPanel title="AC / DC Mix" subtitle="Charger count by type." icon={BatteryCharging} height={200}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={64} paddingAngle={3}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => `${v} charger${Number(v) === 1 ? '' : 's'}`} contentStyle={CHART_TOOLTIP_STYLE} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface ClientSummaryChartsProps {
  inputs: ClientEstimatorInputs;
  results: ClientEstimatorResults;
}

/** Full graph-first layout for Business Case summary */
export const ClientSummaryCharts: React.FC<ClientSummaryChartsProps> = ({ inputs, results }) => (
  <div className="space-y-8">
    <div id="summary-payback" className="scroll-mt-28">
      <CashFlowChart results={results} />
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
      <AnnualProfitChart results={results} />
      <div id="summary-monthly-pnl" className="scroll-mt-28">
        <MonthlyPnlChart results={results} />
      </div>
      <ChargerGroupsChart results={results} />
      <TariffEconomicsChart inputs={inputs} />
      <div id="summary-capex" className="scroll-mt-28">
        <CapexSplitChart results={results} siteSetupCapex={inputs.site.sharedSiteCapex} />
      </div>
      <AcDcMixChart results={results} />
    </div>
  </div>
);
