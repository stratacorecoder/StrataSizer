import React, { useState } from 'react';
import { LandingPage } from './components/sections/LandingPage';
import { PricingPage } from './components/sections/PricingPage';
import { LoginPage, isAuthenticated } from './components/LoginPage';
import { EstimatorApp } from './components/EstimatorApp';

type AppView = 'landing' | 'pricing' | 'app';

export const App: React.FC = () => {
  const [view, setView] = useState<AppView>('landing');
  const [authed, setAuthed] = useState(() => isAuthenticated());
  const [landingSection, setLandingSection] = useState<string | undefined>();

  const openEstimator = () => {
    setView('app');
    window.scrollTo(0, 0);
  };

  if (view === 'landing') {
    return (
      <LandingPage
        onOpenEstimator={openEstimator}
        onOpenPricing={() => {
          setLandingSection(undefined);
          setView('pricing');
          window.scrollTo(0, 0);
        }}
        initialSection={landingSection}
        onInitialSectionConsumed={() => setLandingSection(undefined)}
      />
    );
  }

  if (view === 'pricing') {
    return (
      <PricingPage
        onOpenEstimator={openEstimator}
        onGoHome={(section) => {
          setLandingSection(section);
          setView('landing');
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  if (!authed) {
    return (
      <LoginPage
        onSuccess={() => {
          setAuthed(true);
        }}
      />
    );
  }

  return (
    <EstimatorApp
      onLogout={() => {
        setAuthed(false);
        setView('landing');
      }}
    />
  );
};

export default App;
