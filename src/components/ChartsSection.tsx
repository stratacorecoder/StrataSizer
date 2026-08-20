import React from 'react';
import type { ClientEstimatorResults } from '../types/clientEstimator';
import { AnnualProfitChart, CashFlowChart } from './charts/ClientSummaryCharts';

interface ChartsSectionProps {
  results: ClientEstimatorResults;
}

/** Legacy wrapper — cash flow + annual profit only */
export const ChartsSection: React.FC<ChartsSectionProps> = ({ results }) => (
  <div className="space-y-6">
    <CashFlowChart results={results} />
    <AnnualProfitChart results={results} />
  </div>
);

export { CashFlowChart, AnnualProfitChart } from './charts/ClientSummaryCharts';
