import React, { useState } from 'react';
import type { ClientEstimatorInputs } from '../types/clientEstimator';
import type { WorkspaceId } from '../types/engineeringSizer';
import {
  INITIAL_CLIENT_ESTIMATOR,
  USE_CASE_PRESETS,
} from '../constants/clientEstimatorPresets';
import { Header } from './Header';
import { Step1SiteProfile } from './Step1SiteProfile';
import { Step2ChargerConfig } from './Step2ChargerConfig';
import { Step3Financials } from './Step3Financials';
import { ResultsDashboard } from './ResultsDashboard';
import { ScenarioSidebar } from './ScenarioSidebar';
import { StepMotion } from './StepMotion';
import { Onboarding, shouldShowOnboarding } from './Onboarding';
import { EngineeringSizer } from './engineering/EngineeringSizer';
import { clearAuthSession } from './LoginPage';

interface EstimatorAppProps {
  onLogout: () => void;
}

export const EstimatorApp: React.FC<EstimatorAppProps> = ({ onLogout }) => {
  const [workspace, setWorkspace] = useState<WorkspaceId>('client');

  const [clientStep, setClientStep] = useState(1);
  const [clientMaxStep, setClientMaxStep] = useState(1);
  const [inputs, setInputs] = useState<ClientEstimatorInputs>(INITIAL_CLIENT_ESTIMATOR);
  const [showOnboarding, setShowOnboarding] = useState(() => shouldShowOnboarding());

  const [engStep, setEngStep] = useState(1);
  const [engMaxStep, setEngMaxStep] = useState(1);
  const [engResetToken, setEngResetToken] = useState(0);
  const [engStarterToken, setEngStarterToken] = useState(0);

  const goClientStep = (step: number) => {
    setClientStep(step);
    if (step > clientMaxStep) setClientMaxStep(step);
  };

  const goEngStep = (step: number) => {
    setEngStep(step);
    if (step > engMaxStep) setEngMaxStep(step);
  };

  const handleWorkspaceChange = (next: WorkspaceId) => {
    if (workspace === 'client' && next === 'engineering') {
      setEngStarterToken((t) => t + 1);
    }
    setWorkspace(next);
  };

  const handleReset = () => {
    if (workspace === 'client') {
      setInputs(structuredClone(INITIAL_CLIENT_ESTIMATOR));
      setClientStep(1);
      setClientMaxStep(1);
    } else {
      setEngResetToken((t) => t + 1);
      setEngStep(1);
      setEngMaxStep(1);
    }
  };

  const handleReplayTour = () => {
    try {
      localStorage.removeItem('stratasizer-onboarding-hide');
      sessionStorage.removeItem('stratasizer-onboarding-skipped');
    } catch {
      /* ignore */
    }
    setShowOnboarding(true);
  };

  const handleLogout = () => {
    clearAuthSession();
    onLogout();
  };

  const handleSidebarPrimary = () => {
    if (clientStep === 1) goClientStep(2);
    else if (clientStep === 2) goClientStep(3);
    else if (clientStep === 3) goClientStep(4);
    else goClientStep(1);
  };

  const handleSidebarBack = () => {
    if (clientStep > 1) goClientStep(clientStep - 1);
  };

  const currentStep = workspace === 'client' ? clientStep : engStep;
  const maxStepReached = workspace === 'client' ? clientMaxStep : engMaxStep;

  return (
    <div className="vs-shell">
      {showOnboarding && workspace === 'client' && (
        <Onboarding onComplete={() => setShowOnboarding(false)} />
      )}

      <Header
        workspace={workspace}
        onWorkspaceChange={handleWorkspaceChange}
        currentStep={currentStep}
        maxStepReached={maxStepReached}
        setStep={workspace === 'client' ? goClientStep : goEngStep}
        onReset={handleReset}
        onLogout={handleLogout}
        onReplayTour={workspace === 'client' ? handleReplayTour : undefined}
      />

      <main className="flex-1 w-full max-w-[88rem] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {workspace === 'client' ? (
          <StepMotion stepKey={clientStep}>
            <div
              className={
                clientStep === 4
                  ? 'min-w-0'
                  : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-10 items-start'
              }
            >
              <div className="min-w-0">
                {clientStep === 1 && (
                  <Step1SiteProfile inputs={inputs} onChange={setInputs} />
                )}
                {clientStep === 2 && (
                  <Step2ChargerConfig inputs={inputs} onChange={setInputs} />
                )}
                {clientStep === 3 && (
                  <Step3Financials inputs={inputs} onChange={setInputs} />
                )}
                {clientStep === 4 && (
                  <ResultsDashboard
                    inputs={inputs}
                    onEditInputs={(step) => goClientStep(step)}
                  />
                )}
              </div>

              {clientStep < 4 && (
                <ScenarioSidebar
                  step={clientStep}
                  inputs={inputs}
                  onPrimary={handleSidebarPrimary}
                  onBack={clientStep > 1 ? handleSidebarBack : undefined}
                />
              )}
            </div>
          </StepMotion>
        ) : (
          <EngineeringSizer
            step={engStep}
            maxStepReached={engMaxStep}
            onStepChange={goEngStep}
            resetToken={engResetToken}
            starterToken={engStarterToken}
          />
        )}
      </main>

      <footer className="border-t border-line py-5 px-4 no-print">
        <div className="max-w-[88rem] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px] text-ink-soft">
          <span className="font-display font-semibold text-ink">
            <span className="text-ink">Strata</span>
            <span className="text-sea">Sizer</span>{' '}
            <span className="font-sans font-normal text-ink-soft">
              © {new Date().getFullYear()}
            </span>
          </span>
          <span>
            {workspace === 'client'
              ? `${USE_CASE_PRESETS[inputs.useCase].name} · Business Case · 60-month timeline`
              : 'Engineering Sizer · Site capacity, allocation, quote & summary'}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default EstimatorApp;
