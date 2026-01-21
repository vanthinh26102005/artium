import React, { useState } from "react";
import { PricingBillingToggle } from "./PricingBillingToggle";
import { PricingPlanCard } from "./PricingPlanCard";
import { PricingSupportServices } from "./PricingSupportServices";
import { PricingComparisonTable } from "./PricingComparisonTable";
import {
  BILLING_CYCLES,
  BillingCycle,
  PRICING_PLANS,
} from "../constants/pricingData";

export const PricingMain: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    BILLING_CYCLES.MONTHLY
  );

  return (
    <div className="container mx-auto px-2 pb-16 md:px-4 md:pb-24">
      {/* Banner */}
      <section
        className="relative left-1/2 right-1/2 mb-16 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-br from-sky-200 via-sky-100 to-blue-200 px-6 text-center shadow-lg md:px-12 lg:px-16"
        style={{ minHeight: "630px" }}
      >
        <div className="relative z-10 flex h-full flex-col items-center justify-center space-y-6 py-16  mt-6 md:py-24 lg:py-28">
          <h1 className="text-6xl font-black leading-16 text-[#191414]">
            <span className="block">Everything you need to run</span>
            <span className="block">your art business</span>
          </h1>
          <p className="text-xl text-slate-800 font-medium sm:text-xl">
            With no commissions, full control, and keep 100% of your earnings
          </p>
          <div className="mt-4 flex flex-col items-center gap-3 sm:mt-6">
            <button className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700">
              Start free trial
            </button>
            <p className="text-sm text-slate-800 font-style: italic">
              Try 14 days, cancel anytime
            </p>
          </div>
        </div>
        <div className="absolute inset-0 opacity-70">
          <div className="absolute -left-10 -top-10 h-64 w-64 rounded-full bg-blue-300 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-sky-400 blur-3xl" />
        </div>
      </section>

      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-5xl font-black text-[#191414] whitespace-nowrap md:text-6xl">
          Choose Your Perfect Plan
        </h2>
        <div className="mt-6 mb-8 inline-flex items-center gap-2 rounded-2xl border border-green-900 !bg-[#A8FF8F] px-4 py-2 text-base font-semibold text-green-800">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="m5 12 5 5L20 7" />
          </svg>
          Save 21% with annual billing
        </div>

        <PricingBillingToggle
          billingCycle={billingCycle}
          onChange={setBillingCycle}
        />
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {PRICING_PLANS.map((plan) => (
          <PricingPlanCard
            key={plan.id}
            plan={plan}
            billingCycle={billingCycle}
          />
        ))}
      </div>

      {/* Support Services */}
      <PricingSupportServices />

      {/* Comparison Table */}
      <PricingComparisonTable />
    </div>
  );
};
