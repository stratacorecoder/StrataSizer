import React, { useState } from 'react';
import type { SiteProfile, ChargerSelection, FinancialAssumptions, LocationType } from './types';
import {
  INITIAL_SITE_PROFILE,
  INITIAL_CHARGER_SELECTION,
  INITIAL_FINANCIAL_ASSUMPTIONS,
  LOCATION_PRESETS,
  applyUtilityCostChange,
} from './constants/config';
import { Header } from './components/Header';
import { StepIndicator } from './components/StepIndicator';
import { Step1SiteProfile } from './components/Step1SiteProfile';
import { Step2ChargerConfig } from './components/Step2ChargerConfig';
import { Step3Financials } from './components/Step3Financials';
import { ResultsDashboard } from './components/ResultsDashboard';
import { StepMotion } from './components/StepMotion';
import { Onboarding, shouldShowOnboarding } from './components/Onboarding';

export const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [showOnboarding, setShowOnboarding] = useState(() => shouldShowOnboarding());

  const [siteProfile, setSiteProfile] = useState<SiteProfile>(INITIAL_SITE_PROFILE);
  const [chargers, setChargers] = useState<ChargerSelection>(INITIAL_CHARGER_SELECTION);
  const [financials, setFinancials] = useState<FinancialAssumptions>(INITIAL_FINANCIAL_ASSUMPTIONS);

  const goToStep = (step: number) => {
    setCurrentStep(step);
    if (step > maxStepReached) {
      setMaxStepReached(step);
    }
  };

  const handleSelectPreset = (presetId: LocationType) => {
    const preset = LOCATION_PRESETS[presetId];
    setSiteProfile({
      ...siteProfile,
      locationType: presetId,
      dailyTraffic: preset.defaultTraffic,
      dwellTimeMinutes: preset.defaultDwellTime,
      evAdoptionRatePercent: preset.defaultEvAdoption,
      availableGridKw: preset.defaultGridKw,
    });

    setChargers({
      ...chargers,
      acLevel2Ports: preset.recommendedMix.acPorts,
      dcFastPorts: preset.recommendedMix.dcPorts,
      dcUltraFastPorts: preset.recommendedMix.dcUltraPorts,
    });

    goToStep(1);
  };

  const handleReset = () => {
    setSiteProfile(INITIAL_SITE_PROFILE);
    setChargers(INITIAL_CHARGER_SELECTION);
    setFinancials(INITIAL_FINANCIAL_ASSUMPTIONS);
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
              siteProfile={siteProfile}
              electricityCostPerKwh={financials.electricityCostPerKwh}
              onChange={setSiteProfile}
              onElectricityCostChange={(ratePerKwh) =>
                setFinancials((prev) => applyUtilityCostChange(prev, ratePerKwh))
              }
              onNext={() => goToStep(2)}
            />
          )}

          {currentStep === 2 && (
            <Step2ChargerConfig
              chargers={chargers}
              siteProfile={siteProfile}
              onChange={setChargers}
              onNext={() => goToStep(3)}
              onBack={() => goToStep(1)}
            />
          )}

          {currentStep === 3 && (
            <Step3Financials
              financials={financials}
              onChange={setFinancials}
              onCalculate={() => goToStep(4)}
              onBack={() => goToStep(2)}
            />
          )}

          {currentStep === 4 && (
            <ResultsDashboard
              siteProfile={siteProfile}
              chargers={chargers}
              financials={financials}
              onEditInputs={(step) => goToStep(step)}
            />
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
          <span>Powered by STRATACORE · Philippine DU tariffs · 60-month cash flow</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
