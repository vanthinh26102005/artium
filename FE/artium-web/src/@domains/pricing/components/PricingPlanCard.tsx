import React from 'react';
import { Button } from '@shared/components/ui/button';
import { Check } from 'lucide-react';
import { BillingCycle, BILLING_CYCLES } from '../constants/pricingData';

interface PricingPlanCardProps {
  plan: {
    id: string;
    name: string;
    description: string;
    price: {
      monthly: number;
      yearly: number;
    };
    actionLabel: string;
    features: string[];
    isPopular: boolean;
  };
  billingCycle: BillingCycle;
}

export const PricingPlanCard: React.FC<PricingPlanCardProps> = ({ plan, billingCycle }) => {
  const price = billingCycle === BILLING_CYCLES.MONTHLY ? plan.price.monthly : plan.price.yearly;
  const isFree = price === 0;

  return (
    <div
      className={`relative flex flex-col p-6 bg-white rounded-2xl border ${
        plan.isPopular ? 'border-blue-600 shadow-lg ring-1 ring-blue-600' : 'border-slate-200'
      }`}
    >
      {plan.isPopular && (
        <div className="absolute top-0 right-0 -mt-3 mr-6 px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full uppercase tracking-wide">
          Most Popular
        </div>
      )}

      <div className="mb-5">
        <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
        <p className="text-sm text-slate-500 mt-2 min-h-[40px]">{plan.description}</p>
      </div>

      <div className="mb-6">
        <span className="text-4xl font-bold text-slate-900">
            {isFree ? 'Free' : `$${price}`}
        </span>
        {!isFree && (
            <span className="text-slate-500 ml-2">/month</span>
        )}
        {billingCycle === BILLING_CYCLES.YEARLY && !isFree && (
            <div className="text-xs text-green-600 mt-1 font-medium">
                Billed yearly
            </div>
        )}
      </div>

      <Button
        className={`w-full mb-8 ${
          plan.isPopular ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-900 hover:bg-slate-800'
        }`}
      >
        {plan.actionLabel}
      </Button>

      <div className="flex-1">
        <p className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-4">
          What's included
        </p>
        <ul className="space-y-3">
          {plan.features.map((feature, idx) => (
            <li key={idx} className="flex items-start">
              <Check className="h-5 w-5 text-blue-600 shrink-0 mr-3" />
              <span className="text-sm text-slate-600">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
