import React, { useState } from 'react';
import { PricingBillingToggle } from './PricingBillingToggle';
import { PricingPlanCard } from './PricingPlanCard';
import { PricingSupportServices } from './PricingSupportServices';
import { PricingComparisonTable } from './PricingComparisonTable';
import { BILLING_CYCLES, BillingCycle, PRICING_PLANS } from '../constants/pricingData';

export const PricingMain: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(BILLING_CYCLES.MONTHLY);

  return (
    <div className="container mx-auto px-4 py-16 md:py-24">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
          Simple, transparent pricing
        </h1>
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
