import React, { useEffect, useState } from 'react';
import Navbar from '../Navbar';
import PricingSection from './PricingSection';
import FooterSection from './FooterSection';

interface PricingPageProps {
  onOpenEstimator: () => void;
  onGoHome: (section?: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  onOpenEstimator,
  onGoHome,
}) => {
  const [entranceComplete, setEntranceComplete] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => setEntranceComplete(true), 40);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="landing-shell min-h-[100dvh] w-full flex flex-col overflow-x-hidden selection:bg-sea selection:text-sand bg-black text-white">
      <Navbar
        entranceComplete={entranceComplete}
        activePage="pricing"
        onGoHome={onGoHome}
        onOpenEstimator={onOpenEstimator}
      />

      <main className="flex-1 flex flex-col pt-[4.25rem] sm:pt-[4.75rem]">
        <PricingSection onOpenEstimator={onOpenEstimator} standalone />
      </main>

      <FooterSection variant="simple" compact />
    </div>
  );
};

export default PricingPage;
