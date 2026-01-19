import React from 'react';
import { cn } from '@shared/lib/utils';
import { BillingCycle, BILLING_CYCLES } from '../constants/pricingData';

interface PricingBillingToggleProps {
  billingCycle: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
}

export const PricingBillingToggle: React.FC<PricingBillingToggleProps> = ({
  billingCycle,
  onChange,
}) => {
  return (
    <div className="flex justify-center mb-8">
      <div className="bg-slate-100 p-1 rounded-full inline-flex">
        <button
          onClick={() => onChange(BILLING_CYCLES.MONTHLY)}
          className={cn(
            'px-6 py-2 rounded-full text-sm font-medium transition-all',
            billingCycle === BILLING_CYCLES.MONTHLY
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-900'
          )}
        >
          Monthly
        </button>
        <button
          onClick={() => onChange(BILLING_CYCLES.YEARLY)}
          className={cn(
            'px-6 py-2 rounded-full text-sm font-medium transition-all',
            billingCycle === BILLING_CYCLES.YEARLY
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-900'
          )}
        >
          Yearly
        </button>
      </div>
    </div>
  );
};
