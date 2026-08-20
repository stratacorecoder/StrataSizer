import React from 'react';
import type { EngineeringProject } from '../../types/engineeringSizer';
import type { EngineeringResults } from '../../types/engineeringSizer';
import { formatPHP } from '../../utils/clientEstimator';
import { EngineeringSummaryCharts } from '../charts/EngineeringSummaryCharts';
import { KpiStatCard } from '../KpiStatCard';
import { Clock, TrendingUp, DollarSign, FileText, ArrowLeft } from 'lucide-react';

interface Props {
  project: EngineeringProject;
  results: EngineeringResults;
  onBackToStart?: () => void;
}

export const EngStep6Summary: React.FC<Props> = ({ project, results, onBackToStart }) => {
  const pb = results.payback;
  const q = results.quotation;

  return (
    <div className="vs-step-body pb-4">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
        <div>
          <p className="vs-section-kicker">Step 6 of 6 — Visual summary</p>
          <h2 className="vs-step-title">Your site at a glance</h2>
          <p className="vs-step-sub">
            {project.meta.projectName || 'Untitled project'}
            {project.meta.clientName ? ` · ${project.meta.clientName}` : ''} — capacity, quote, and
            payback in charts
          </p>
        </div>
        {onBackToStart && (
          <button type="button" onClick={onBackToStart} className="vs-btn-ghost text-xs shrink-0">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to site power</span>
          </button>
        )}
      </header>

      {results.incomplete && (
        <div className="rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">
          Some charts may be incomplete until required fields are filled:{' '}
          {results.incompleteReasons.join('; ')}
        </div>
      )}

      <section className="vs-step-section">
        <div className="vs-kpi-row">
          <KpiStatCard
            label="Time to recover"
            value={
              !pb.hasChargers || pb.paybackMonths <= 0 ? 'N/A' : `${pb.paybackMonths.toFixed(1)} mo`
            }
            footnote={`${pb.paybackYears > 0 ? `~${pb.paybackYears.toFixed(1)} yrs` : '—'} · ${pb.mode === 'Shared' ? 'shared' : 'standalone'}`}
            tone="accent"
            icon={Clock}
            scrollToId="eng-summary-payback"
            actionLabel="View payback chart"
          />
          <KpiStatCard
            label="Monthly profit"
            value={formatPHP(pb.siteOperatingProfit)}
            footnote={`Your share: ${formatPHP(pb.selectedModeOperatorProfit)}`}
            icon={TrendingUp}
            scrollToId="eng-summary-profit"
            actionLabel="View profit chart"
          />
          <KpiStatCard
            label="Model investment"
            value={formatPHP(pb.totalSiteCapex)}
            footnote={`Chargers ${formatPHP(pb.chargerCapex)}`}
            icon={DollarSign}
            scrollToId="eng-summary-quote"
            actionLabel="View quote mix"
          />
          <KpiStatCard
            label="Project quote"
            value={results.incomplete ? '—' : formatPHP(q.grandTotal)}
            footnote={`${results.selected?.chargerCount ?? 0} chargers · ${results.selected?.ports ?? 0} ports`}
            tone="warn"
            icon={FileText}
            iconClassName="text-warn"
            scrollToId="eng-summary-quote"
            actionLabel="View quote mix"
          />
        </div>
      </section>

      <EngineeringSummaryCharts results={results} viewRole={project.commercial.viewRole} />
    </div>
  );
};
