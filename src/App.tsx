import React, { useState } from 'react';
import type { ClientEstimatorInputs, SiteUseCase } from './types/clientEstimator';
import {
  INITIAL_CLIENT_ESTIMATOR,
  cloneUseCasePreset,
  USE_CASE_PRESETS,
} from './constants/clientEstimatorPresets';
import { Header } from './components/Header';
import { StepIndicator } from './components/StepIndicator';
import { Step1SiteProfile } from './components/Step1SiteProfile';
import { Step2ChargerConfig } from './components/Step2ChargerConfig';
import { Step3Financials } from './components/Step3Financials';
import { ResultsDashboard } from './components/ResultsDashboard';
import { StepMotion } from './components/StepMotion';
import { Onboarding, shouldShowOnboarding } from './components/Onboarding';
import { LoginPage, isAuthenticated } from './components/LoginPage';

export const App: React.FC = () => {
  const [authed, setAuthed] = useState(() => isAuthenticated());
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [showOnboarding, setShowOnboarding] = useState(() => shouldShowOnboarding());
  const [inputs, setInputs] = useState<ClientEstimatorInputs>(INITIAL_CLIENT_ESTIMATOR);

  const goToStep = (step: number) => {
    setCurrentStep(step);
    if (step > maxStepReached) {
      setMaxStepReached(step);
    }
  };

  const handleSelectPreset = (useCase: SiteUseCase) => {
    setInputs(cloneUseCasePreset(useCase));
    goToStep(1);
  };

  const handleReset = () => {
    setInputs(structuredClone(INITIAL_CLIENT_ESTIMATOR));
    setCurrentStep(1);
    setMaxStepReached(1);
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

  if (!authed) {
    return <LoginPage onSuccess={() => setAuthed(true)} />;
  }

  return (
    <div className="vs-shell">
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}

      <Header
        currentStep={currentStep}
        onSelectPreset={handleSelectPreset}
        onReset={handleReset}
        onReplayTour={handleReplayTour}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-6 py-6 sm:py-8 space-y-6">
        <StepIndicator
          currentStep={currentStep}
          setStep={(s) => goToStep(s)}
          maxStepReached={maxStepReached}
        />

        <StepMotion stepKey={currentStep}>
          {currentStep === 1 && (
            <Step1SiteProfile
              inputs={inputs}
              onChange={setInputs}
              onNext={() => goToStep(2)}
            />
          )}

          {currentStep === 2 && (
            <Step2ChargerConfig
              inputs={inputs}
              onChange={setInputs}
              onNext={() => goToStep(3)}
              onBack={() => goToStep(1)}
            />
          )}

          {currentStep === 3 && (
            <Step3Financials
              inputs={inputs}
              onChange={setInputs}
              onCalculate={() => goToStep(4)}
              onBack={() => goToStep(2)}
            />
          )}

          {currentStep === 4 && (
            <ResultsDashboard inputs={inputs} onEditInputs={(step) => goToStep(step)} />
          )}
        </StepMotion>
      </main>

      <footer className="border-t border-line py-5 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-soft">
          <span className="font-display font-semibold text-ink">
            <span className="text-ink">Strata</span>
            <span className="text-sea">Sizer</span>{' '}
            <span className="font-sans font-normal text-ink-soft">© {new Date().getFullYear()}</span>
          </span>
          <span>
            {USE_CASE_PRESETS[inputs.useCase].name} · Client Estimator V3 · 60-month timeline
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
