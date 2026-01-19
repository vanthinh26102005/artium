import React, { useState } from 'react';
import { PricingBillingToggle } from './PricingBillingToggle';
import { PricingPlanCard } from './PricingPlanCard';
import { PricingSupportServices } from './PricingSupportServices';
import { PricingComparisonTable } from './PricingComparisonTable';
import { BILLING_CYCLES, BillingCycle, PRICING_PLANS } from '../constants/pricingData';

export const PricingMain: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(BILLING_CYCLES.MONTHLY);

  return (
    <div className="container mx-auto px-4 pb-16 md:pb-24">
      {/* Banner */}
      <section className="relative left-1/2 right-1/2 mb-16 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-br from-sky-200 via-sky-100 to-blue-200 px-6 text-center shadow-lg md:px-12 lg:px-16"
        style={{ minHeight: "630px" }}>
        <div className="relative z-10 flex h-full flex-col items-center justify-center space-y-6 py-16 md:py-24 lg:py-28">
          <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Everything you need to run your art business
          </h1>
          <p className="text-lg text-slate-800 sm:text-xl">
            With no commissions, full control, and keep 100% of your earnings
          </p>
          <div className="flex flex-col items-center gap-3">
            <button className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700">
              Start free trial
            </button>
            <p className="text-sm text-slate-700">Try 14 days, cancel anytime</p>
          </div>
        </div>
        <div className="absolute inset-0 opacity-70">
          <div className="absolute -left-10 -top-10 h-64 w-64 rounded-full bg-blue-300 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-sky-400 blur-3xl" />
        </div>
      </section>

      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
          Simple, transparent pricing
        </h2>
        <p className="text-xl text-slate-600 mb-8">
          Choose the plan that's right for you. Change or cancel at any time.
        </p>

        <PricingBillingToggle billingCycle={billingCycle} onChange={setBillingCycle} />
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {PRICING_PLANS.map((plan) => (
          <PricingPlanCard key={plan.id} plan={plan} billingCycle={billingCycle} />
        ))}
      </div>

      {/* Support Services */}
      <PricingSupportServices />

      {/* Comparison Table */}
      <PricingComparisonTable />
    </div>
  );
};
