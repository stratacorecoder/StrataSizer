import { useState, type FC } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { FadeUp } from '../landing/FadeUp';
import { MIcon } from '../landing/MIcon';
import { SpotlightBorder } from '../landing/SpotlightBorder';
import { PrimaryButton } from '../landing/PrimaryButton';
import { SecondaryButton } from '../landing/SecondaryButton';

type Feature = { text: string; included: boolean };

type Plan = {
  name: string;
  price: string;
  originalPrice?: string;
  description: string;
  features: Feature[];
  featured?: boolean;
  badge?: string;
  bg: string;
};

type Billing = 'monthly' | 'annual';

const EASE = [0.22, 1, 0.36, 1] as const;

const MONTHLY_PLANS: Plan[] = [
  {
    name: 'Free',
    price: '0',
    description: 'Monthly. Explore the model before you commit capital.',
    bg: '#161616',
    features: [
      { text: '1 site workspace', included: true },
      { text: 'Business Case basics', included: true },
      { text: '2 use-case presets', included: true },
      { text: 'CSV & PDF exports', included: false },
      { text: 'Full Site Sizing workspace', included: false },
    ],
  },
  {
    name: 'Plus',
    price: '2,490',
    originalPrice: '3,490',
    description: 'Monthly. For consultants and single-site operators closing deals.',
    bg: '#1f1f1f',
    featured: true,
    badge: 'Most Chosen',
    features: [
      { text: 'Up to 5 active sites', included: true },
      { text: 'Business Case + Site Sizing', included: true },
      { text: 'All 8 PH use-case presets', included: true },
      { text: 'CSV & PDF exports', included: true },
      { text: 'Team seats & branded PDFs', included: false },
    ],
  },
  {
    name: 'Pro',
    price: '9,990',
    originalPrice: '12,990',
    description: 'Monthly. For developers, fleets, and firms running a portfolio.',
    bg: '#252525',
    features: [
      { text: 'Unlimited sites & revisions', included: true },
      { text: 'Team seats (up to 10)', included: true },
      { text: 'Engineering BOQ & quotation pack', included: true },
      { text: 'Multi-charger scenarios', included: true },
      { text: 'Branded investor / LGU PDFs', included: true },
    ],
  },
];

const ANNUAL_PLANS: Plan[] = [
  {
    ...MONTHLY_PLANS[0],
  },
  {
    ...MONTHLY_PLANS[1],
    price: '1,990',
    originalPrice: '2,490',
    description: 'Billed annually. For consultants and single-site operators closing deals.',
  },
  {
    ...MONTHLY_PLANS[2],
    price: '7,990',
    originalPrice: '9,990',
    description: 'Billed annually. For developers, fleets, and firms running a portfolio.',
  },
];

interface PricingCardProps {
  plan: Plan;
  billing: Billing;
  onGetStarted?: () => void;
}

function PriceSwap({
  value,
  billing,
  className,
}: {
  value: string;
  billing: Billing;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={`${billing}-${value}`}
        initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
        transition={{ duration: 0.32, ease: EASE }}
        className={cn('inline-block tabular-nums whitespace-nowrap', className)}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
}

function PricingCard({ plan, billing, onGetStarted }: PricingCardProps) {
  return (
    <SpotlightBorder radius="2xl" size={460} intensity={0.5} className="relative h-full p-2 sm:p-3">
      <div
        className="relative flex h-full flex-col rounded-2xl border border-white/10 p-7 sm:p-8"
        style={{ backgroundColor: plan.bg }}
      >
        {plan.badge && (
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-white px-3.5 py-1.5 text-[0.8125rem] font-medium text-black">
            {plan.badge}
          </div>
        )}

        <FadeUp delay={0}>
          <div className="lp-label">{plan.name}</div>
        </FadeUp>
        <div className="mt-3 border-t border-white/10" />

        <FadeUp delay={0.1}>
          <div className="mt-9 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-[2.85rem] sm:text-[3.15rem] leading-none font-normal tracking-tight text-white whitespace-nowrap">
              ₱<PriceSwap value={plan.price} billing={billing} />
            </span>
            {plan.originalPrice ? (
              <span className="text-xl text-white/40 line-through decoration-white/40 whitespace-nowrap">
                ₱<PriceSwap value={plan.originalPrice} billing={billing} />
              </span>
            ) : null}
            {plan.price !== '0' && (
              <span className="lp-sub text-white/55">/ mo</span>
            )}
          </div>
          {plan.price !== '0' && (
            <div className="relative mt-2.5 h-5 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={billing}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="absolute inset-0 text-[0.8125rem] sm:text-[0.875rem] text-white/55"
                >
                  {billing === 'annual'
                    ? 'Effective monthly · billed yearly'
                    : 'Billed monthly · VAT exclusive'}
                </motion.p>
              </AnimatePresence>
            </div>
          )}
        </FadeUp>

        <FadeUp delay={0.2}>
          <div className="relative mt-5 min-h-[3.5rem] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={plan.description}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: EASE }}
                className="lp-body text-white/80"
              >
                {plan.description}
              </motion.p>
            </AnimatePresence>
          </div>
        </FadeUp>

        <FadeUp delay={0.3}>
          <div className="mt-7">
            {plan.featured ? (
              <PrimaryButton size="md" onClick={onGetStarted}>
                Get Started
              </PrimaryButton>
            ) : (
              <SecondaryButton
                size="md"
                onClick={onGetStarted}
                className="bg-white/10 hover:bg-white/16 border-white/15 text-white"
              >
                Get Started
              </SecondaryButton>
            )}
          </div>
        </FadeUp>

        <FadeUp delay={0.4}>
          <ul className="mt-7 flex flex-1 flex-col gap-0">
            {plan.features.map((f, i) => (
              <li
                key={f.text}
                className={cn(
                  'flex items-center gap-3 py-3.5 text-[1.0625rem] leading-snug',
                  i !== 0 && 'border-t border-white/10',
                  f.included ? 'text-white' : 'text-white/45'
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border',
                    f.included
                      ? 'border-white/25 bg-white/[0.08]'
                      : 'border-white/10 bg-transparent'
                  )}
                >
                  {f.included ? (
                    <MIcon name="check" size={13} className="text-white" />
                  ) : (
                    <MIcon name="close" size={13} className="text-white/40" />
                  )}
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </FadeUp>
      </div>
    </SpotlightBorder>
  );
}

interface PricingSectionProps {
  onOpenEstimator?: () => void;
  /** Kept for PricingPage compatibility — layout is always the full section */
  standalone?: boolean;
}

const BILLING_OPTS = [
  { id: 'monthly' as const, label: 'Monthly' },
  { id: 'annual' as const, label: 'Annual · save ~20%' },
];

export const PricingSection: FC<PricingSectionProps> = ({
  onOpenEstimator,
}) => {
  const [billing, setBilling] = useState<Billing>('monthly');
  const plans = billing === 'annual' ? ANNUAL_PLANS : MONTHLY_PLANS;

  return (
    <section
      id="pricing"
      className="relative w-full bg-black py-16 sm:py-20 font-inter text-white"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
        <div className="mb-14 sm:mb-16 flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <FadeUp>
              <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3.5 py-1.5 text-[0.875rem] text-white/85 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                Pricing
              </span>
            </FadeUp>
            <FadeUp delay={0.1}>
              <h2 className="lp-title font-normal">
                Clear pricing plans
                <br className="hidden sm:block" /> that scale with you.
              </h2>
            </FadeUp>
          </div>
          <FadeUp delay={0.2} className="flex flex-col items-start gap-4 lg:items-end lg:max-w-sm lg:shrink-0">
            <p className="lp-body text-white/75 lg:text-right">
              Monthly billing in PHP. Pick the plan that fits how far you want to
              go — cancel anytime.
            </p>
            <div
              className="relative inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1"
              role="tablist"
              aria-label="Billing period"
            >
              {BILLING_OPTS.map((opt) => {
                const active = billing === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setBilling(opt.id)}
                    className={cn(
                      'relative z-10 rounded-full px-4 py-2 text-[0.875rem] font-medium cursor-pointer transition-colors duration-300',
                      active ? 'text-black' : 'text-white/55 hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="billing-pill"
                        className="absolute inset-0 rounded-full bg-white/90 shadow-[0_4px_16px_rgba(240,124,35,0.22)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </FadeUp>
        </div>

        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 md:grid-cols-3 md:items-stretch">
          {plans.map((p) => (
            <PricingCard
              key={p.name}
              plan={p}
              billing={billing}
              onGetStarted={onOpenEstimator}
            />
          ))}
        </div>

        <FadeUp delay={0.15}>
          <p className="mt-12 text-center lp-sub text-white/45 max-w-2xl mx-auto">
            Enterprise portfolios, LGU rollouts, and custom tariff packs on request · VAT exclusive.
          </p>
        </FadeUp>
      </div>
    </section>
  );
};

export default PricingSection;
