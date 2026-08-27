import React from 'react';
import type { EngineeringResults, ProfileCapacityResult } from '../../types/engineeringSizer';
import type { QuoteViewRole } from '../../types/engineeringSizer';
import {
  ResponsiveContainer,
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
import { ChartPanel, ChartEmpty } from './ChartPanel';
import {
  CHART_AXIS,
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  CHART_LEGEND_STYLE,
  formatPhpKTick,
  formatPhpTooltip,
} from './chartTheme';
import { CashFlowChart, AnnualProfitChart } from './ClientSummaryCharts';

function capacityStackRows(cap: ProfileCapacityResult | null, label: string) {
  if (!cap) return null;
  const existing = cap.adjustedExistingKva;
  const reserved = cap.reservedKva;
  const free = cap.availableEvKva;
  const ev = Math.max(0, cap.maxPermittedDemandKva - existing - reserved - free);
  return {
    name: label,
    Existing: existing,
    Reserved: reserved,
    EV: ev,
    Free: free,
  };
}

interface CapacityStackChartProps {
  results: EngineeringResults;
}

export const CapacityStackChart: React.FC<CapacityStackChartProps> = ({ results }) => {
  const day = capacityStackRows(results.dayCapacity, 'Day');
  const night = capacityStackRows(results.nightCapacity, 'Night');
  const data = [day, night].filter(Boolean) as Array<{
    name: string;
    Existing: number;
    Reserved: number;
    EV: number;
    Free: number;
  }>;

  if (data.length === 0) {
    return (
      <ChartPanel
        title="Day vs Night Capacity"
        subtitle="Existing load, reserved, EV demand, and free kVA."
        height={280}
      >
        <ChartEmpty message="Complete site supply and load inputs to see capacity breakdown." />
      </ChartPanel>
    );
  }

  return (
    <ChartPanel
      title="Day vs Night Capacity"
      subtitle="How service kVA is allocated across existing load, reserved, EV, and spare."
      height={280}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} />
          <YAxis {...CHART_AXIS} tickFormatter={(v) => `${v} kVA`} />
          <Tooltip
            formatter={(value) => `${Number(value ?? 0).toFixed(1)} kVA`}
            contentStyle={CHART_TOOLTIP_STYLE}
          />
          <Legend wrapperStyle={CHART_LEGEND_STYLE} />
          <Bar dataKey="Existing" stackId="a" fill={CHART_COLORS.existing} />
          <Bar dataKey="Reserved" stackId="a" fill={CHART_COLORS.reserved} />
          <Bar dataKey="EV" stackId="a" fill={CHART_COLORS.ev} />
          <Bar dataKey="Free" stackId="a" fill={CHART_COLORS.free} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface QuoteMixChartProps {
  results: EngineeringResults;
  viewRole: QuoteViewRole;
}

export const QuoteMixChart: React.FC<QuoteMixChartProps> = ({ results, viewRole }) => {
  const q = results.quotation;
  const showInternal = viewRole === 'admin' || viewRole === 'estimator';

  const rows: Array<{ name: string; value: number; color: string }> = [
    { name: 'Chargers', value: q.chargerEquipment, color: CHART_COLORS.sea },
    { name: 'Electrical', value: q.electricalMaterials, color: CHART_COLORS.teal },
    { name: 'Civil & mech', value: q.civilMechanical, color: CHART_COLORS.warn },
    { name: 'Labor', value: q.installationLabor, color: CHART_COLORS.warnBright },
    { name: 'Engineering', value: q.engineering, color: '#6b7280' },
    { name: 'Software', value: q.softwareIntegration, color: '#8b5cf6' },
    { name: 'Testing', value: q.testingCommissioning, color: '#06b6d4' },
    { name: 'Freight', value: q.freightLogistics, color: '#84cc16' },
    ...(showInternal
      ? [
          { name: 'Contingency', value: q.contingency, color: CHART_COLORS.danger },
          { name: 'Markup', value: q.contractorMarkup, color: CHART_COLORS.seaDeep },
        ]
      : []),
    { name: 'VAT', value: q.vat, color: CHART_COLORS.inkSoft },
  ].filter((r) => r.value > 0);

  if (results.incomplete || rows.length === 0) {
    return (
      <ChartPanel title="Quote Mix" subtitle="Project cost composition by category." height={320}>
        <ChartEmpty message="Complete required inputs to see quotation breakdown." />
      </ChartPanel>
    );
  }

  return (
    <ChartPanel title="Quote Mix" subtitle="Project cost composition by category." height={320}>
      <div className="flex h-full flex-col items-center justify-center gap-5">
        <div className="w-full max-w-[220px] h-[180px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rows}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={78}
                paddingAngle={1}
              >
                {rows.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={formatPhpTooltip} contentStyle={CHART_TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="w-full max-w-lg grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-2.5 justify-items-start">
          {rows.map((entry) => (
            <li key={entry.name} className="flex items-center gap-2 min-w-0 w-full">
              <span
                className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                style={{ backgroundColor: entry.color }}
                aria-hidden
              />
              <span className="text-[13px] sm:text-sm text-ink-soft leading-snug truncate">
                {entry.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartPanel>
  );
};

interface OptionComparisonChartProps {
  results: EngineeringResults;
}

export const OptionComparisonChart: React.FC<OptionComparisonChartProps> = ({ results }) => {
  const data = results.options.map((opt) => ({
    name: opt.name.replace(' Option', ''),
    Ports: opt.ports,
    'Connected kVA': Math.round(opt.controlledMaxDemandKva),
    'Charger CAPEX': opt.totalCapexChargers,
  }));

  if (data.every((d) => d.Ports === 0)) {
    return (
      <ChartPanel
        title="Option Comparison"
        subtitle="Recommended vs Maximum vs Expansion."
        height={260}
      >
        <ChartEmpty message="Add chargers to compare sizing options." />
      </ChartPanel>
    );
  }

  return (
    <ChartPanel
      title="Option Comparison"
      subtitle="Ports, connected kVA, and charger CAPEX across sizing options."
      height={260}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} />
          <YAxis yAxisId="left" {...CHART_AXIS} />
          <YAxis yAxisId="right" orientation="right" {...CHART_AXIS} tickFormatter={formatPhpKTick} />
          <Tooltip
            formatter={(value, name) =>
              name === 'Charger CAPEX' ? formatPhpTooltip(value) : String(value ?? 0)
            }
            contentStyle={CHART_TOOLTIP_STYLE}
          />
          <Legend wrapperStyle={CHART_LEGEND_STYLE} />
          <Bar yAxisId="left" dataKey="Ports" fill={CHART_COLORS.teal} radius={[2, 2, 0, 0]} />
          <Bar yAxisId="left" dataKey="Connected kVA" fill={CHART_COLORS.warnBright} radius={[2, 2, 0, 0]} />
          <Bar yAxisId="right" dataKey="Charger CAPEX" fill={CHART_COLORS.sea} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface PhaseBalanceChartProps {
  results: EngineeringResults;
}

export const PhaseBalanceChart: React.FC<PhaseBalanceChartProps> = ({ results }) => {
  const phase = results.selected?.phaseAllocation;
  if (!phase) {
    return (
      <ChartPanel title="Phase Balance" subtitle="L1 / L2 / L3 current draw from selected mix." height={240}>
        <ChartEmpty message="Phase allocation available after chargers are selected on a 3-phase supply." />
      </ChartPanel>
    );
  }

  const data = [
    { name: 'L1', Current: phase.l1CurrentA },
    { name: 'L2', Current: phase.l2CurrentA },
    { name: 'L3', Current: phase.l3CurrentA },
  ];

  return (
    <ChartPanel
      title="Phase Balance"
      subtitle={`Highest phase: ${phase.highestPhase} · Imbalance ${phase.imbalancePct.toFixed(1)}%`}
      height={240}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
          <XAxis dataKey="name" {...CHART_AXIS} />
          <YAxis {...CHART_AXIS} tickFormatter={(v) => `${v} A`} />
          <Tooltip formatter={(v) => `${Number(v ?? 0).toFixed(1)} A`} contentStyle={CHART_TOOLTIP_STYLE} />
          <Bar dataKey="Current" fill={CHART_COLORS.sea} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
};

interface EngineeringSummaryChartsProps {
  results: EngineeringResults;
  viewRole: QuoteViewRole;
}

export const EngineeringSummaryCharts: React.FC<EngineeringSummaryChartsProps> = ({
  results,
  viewRole,
}) => {
  const clientResults = results.payback.clientResults;

  return (
    <div className="space-y-8">
      <CapacityStackChart results={results} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
        <div id="eng-summary-quote" className="scroll-mt-28">
          <QuoteMixChart results={results} viewRole={viewRole} />
        </div>
        <OptionComparisonChart results={results} />
        <PhaseBalanceChart results={results} />
      </div>
      {clientResults && results.payback.hasChargers ? (
        <div className="space-y-8">
          <div id="eng-summary-payback" className="scroll-mt-28">
            <CashFlowChart results={clientResults} gradientId="engCashGradient" />
          </div>
          <div id="eng-summary-profit" className="scroll-mt-28">
            <AnnualProfitChart results={clientResults} />
          </div>
        </div>
      ) : (
        <ChartPanel
          title="Payback Timeline"
          subtitle="Cash flow charts require a valid charger mix and financial assumptions."
          height={120}
        >
          <ChartEmpty message="Add chargers and complete payback inputs on the Quote step to see cash flow charts." />
        </ChartPanel>
      )}
    </div>
  );
};
