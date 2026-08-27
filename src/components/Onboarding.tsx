import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ChevronLeft, X } from 'lucide-react';
import {
  IllustWelcome,
  IllustSite,
  IllustChargers,
  IllustMoney,
  IllustResults,
} from './onboarding/illustrations';
import StrataSizerMark from './StrataSizerMark';

gsap.registerPlugin(useGSAP);

const STORAGE_KEY = 'stratasizer-onboarding-hide';
const SESSION_KEY = 'stratasizer-onboarding-skipped';

export function shouldShowOnboarding(): boolean {
  try {
    if (localStorage.getItem(STORAGE_KEY) === '1') return false;
    if (sessionStorage.getItem(SESSION_KEY) === '1') return false;
  } catch {
    /* private mode */
  }
  return true;
}

interface OnboardingProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    id: 'welcome',
    kicker: 'Welcome',
    title: 'Model EV site economics accurately.',
    body: 'StrataSizer models multi-charger site economics — session physics, CAPEX, and 60-month Shared recovery — for Philippine sites.',
    Illustration: IllustWelcome,
  },
  {
    id: 'site',
    kicker: 'Step 1 · Site',
    title: 'Pick a use-case preset.',
    body: 'Choose Retail Mall, Workplace, Hotel, Urban Public, Highway, Fleet Hub, LGU Civic, or Multifamily. Presets load sensible defaults you can tune.',
    Illustration: IllustSite,
  },
  {
    id: 'chargers',
    kicker: 'Step 2 · Chargers',
    title: 'Configure up to 4 charger groups.',
    body: 'Mix AC/DC, power, utilization, and unit CAPEX. Set qty to 0 to disable a group.',
    Illustration: IllustChargers,
  },
  {
    id: 'money',
    kicker: 'Step 3 · Factors',
    title: 'Set availability, recovery & shares.',
    body: 'Tune availability, billing realization, ramp-up, recovery multiple, and Phase 1 / Phase 2 operator shares for Shared mode.',
    Illustration: IllustMoney,
  },
  {
    id: 'results',
    kicker: 'Step 4 · Summary',
    title: 'See your business case in charts.',
    body: 'A visual summary shows payback, cash flow, P&L, charger mix, and ₱/kWh economics. Export CSV or PDF when ready.',
    Illustration: IllustResults,
  },
] as const;

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [index, setIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;
  const Illustration = slide.Illustration;

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const tl = gsap.timeline();
      tl.fromTo(
        panelRef.current,
        { autoAlpha: 0, y: 24, scale: 0.98 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' }
      ).fromTo(
        artRef.current,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' },
        '-=0.2'
      );
    },
    { dependencies: [index], revertOnUpdate: true }
  );

  const finish = (persistHide: boolean) => {
    try {
      if (persistHide || dontShowAgain) {
        localStorage.setItem(STORAGE_KEY, '1');
      } else {
        sessionStorage.setItem(SESSION_KEY, '1');
      }
    } catch {
      /* ignore */
    }
    onComplete();
  };

  const goNext = () => {
    if (isLast) finish(false);
    else setIndex((i) => i + 1);
  };

  const goBack = () => {
    if (index > 0) setIndex((i) => i - 1);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={() => finish(false)} />

      <div
        ref={panelRef}
        className="relative w-full max-w-3xl max-h-[min(920px,100dvh)] overflow-y-auto rounded-t-md sm:rounded-md border border-white/15 shadow-2xl"
        style={{
          background: 'linear-gradient(165deg, #1a1612 0%, #121212 45%, #16120e 100%)',
        }}
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sea-deep via-sea to-sea-bright" />

        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-2">
          <div className="flex items-center gap-2">
            <StrataSizerMark className="w-8 h-8" />
            <div>
              <p className="font-display text-sm font-bold leading-none">
                <span className="text-white">Strata</span>
                <span className="text-sea">Sizer</span>
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-stone-400 mt-1">Quick tour</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => finish(false)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
            aria-label="Skip onboarding"
          >
            <X className="w-3.5 h-3.5" />
            Skip
          </button>
        </div>

        <div ref={artRef} className="px-5 sm:px-6 pt-2">
          <Illustration className="w-full h-auto rounded-md border border-white/15" />
        </div>

        <div className="px-5 sm:px-6 pt-5 pb-6 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sea mb-2">{slide.kicker}</p>
            <h2 id="onboarding-title" className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {slide.title}
            </h2>
            <p className="text-sm sm:text-base text-stone-300 mt-2 leading-relaxed max-w-xl">{slide.body}</p>
          </div>

          <div className="flex items-center gap-1.5" aria-label={`Slide ${index + 1} of ${SLIDES.length}`}>
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-md transition-all ${
                  i === index ? 'w-8 bg-sea' : 'w-2.5 bg-white/25 hover:bg-white/40'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm text-stone-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-white/30 accent-[#f07c23]"
            />
            Don&apos;t show this tour again
          </label>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={goBack}
              disabled={index === 0}
              className="inline-flex items-center gap-1 rounded-md border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => finish(true)}
                className="text-sm text-stone-400 hover:text-sea underline-offset-2 hover:underline px-2"
              >
                Never show again
              </button>
              <button type="button" onClick={goNext} className="vs-btn-primary">
                {isLast ? 'Start sizing' : 'Next'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
