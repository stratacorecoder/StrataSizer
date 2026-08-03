import React, { useState } from 'react';
import type { SiteProfile, ChargerSelection, FinancialAssumptions, LocationType } from './types';
import {
  INITIAL_SITE_PROFILE,
  INITIAL_CHARGER_SELECTION,
  INITIAL_FINANCIAL_ASSUMPTIONS,
  LOCATION_PRESETS,
} from './constants/config';
import { Header } from './components/Header';
import { StepIndicator } from './components/StepIndicator';
import { Step1SiteProfile } from './components/Step1SiteProfile';
import { Step2ChargerConfig } from './components/Step2ChargerConfig';
import { Step3Financials } from './components/Step3Financials';
import { ResultsDashboard } from './components/ResultsDashboard';

export const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);

  // Form State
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Header */}
      <Header
        currentStep={currentStep}
        onSelectPreset={handleSelectPreset}
        onReset={handleReset}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Step Indicator Navigation */}
        <StepIndicator
          currentStep={currentStep}
          setStep={(s) => goToStep(s)}
          maxStepReached={maxStepReached}
        />

        {/* Step Views */}
        {currentStep === 1 && (
          <Step1SiteProfile
            siteProfile={siteProfile}
            electricityCostPerKwh={financials.electricityCostPerKwh}
            onChange={setSiteProfile}
            onElectricityCostChange={(ratePerKwh) =>
              setFinancials((prev) => ({ ...prev, electricityCostPerKwh: ratePerKwh }))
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
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>VoltSizer PH &copy; {new Date().getFullYear()} — Philippine EVCS Sizing & Financial Model</span>
          <span className="text-[11px] text-slate-500 font-mono">
            Configurable Philippine DU Tariffs & Standard CAPEX Assumptions
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
