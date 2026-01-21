import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@shared/components/ui/table";
import { Check, Minus } from "lucide-react";
import { PRICING_PLANS, COMPARISON_FEATURES } from "../constants/pricingData";

type PlanId = "basic" | "pro" | "growth" | "premier" | string;
type PricingPlan = (typeof PRICING_PLANS)[number];
type ComparisonSection = (typeof COMPARISON_FEATURES)[number];
type ComparisonItem = ComparisonSection["items"][number];

type PlanMeta = {
  id: PlanId;
  name: string;
  priceAmountText: string;
  pricePeriodText: string;
  showCta: boolean;
};

export const PricingComparisonTable: React.FC = () => {
  const plans: PlanMeta[] = PRICING_PLANS.map((p: PricingPlan) => {
    const id = (p?.id ?? "") as PlanId;
    const name = (p?.name ?? "") as string;

    const monthlyPrice = p?.price?.monthly;

    const priceAmountText =
      typeof monthlyPrice === "number" ? `$${monthlyPrice}` : "";

    const pricePeriodText = priceAmountText ? "/ month" : "";

    const showCta = id !== "basic";

    return { id, name, priceAmountText, pricePeriodText, showCta };
  });

  const renderValue = (val: string | boolean | undefined) => {
    if (val === true)
      return <Check className="mx-auto h-5 w-5 text-emerald-600" />;
    if (val === false || val === undefined)
      return <Minus className="mx-auto h-5 w-5 text-slate-300" />;
    return <span className="font-medium text-slate-700">{val}</span>;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-10">
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[340px_1fr] lg:grid-cols-[360px_1fr]">
        {/* Left */}
        <div className="md:max-w-[340px]">
          <h2 className="text-4xl font-semibold text-slate-900">
            Compare plans
          </h2>
          <p className="mt-3 text-slate-600">
            Choose the plan that&apos;s right for you.
            <br />
            Whether you&apos;re just starting out or scaling up.
          </p>

          <div className="mt-24">
            {COMPARISON_FEATURES.map((section: ComparisonSection, idx) => (
              <div key={section?.category ?? idx}>
                <div className="h-12 flex items-end">
                  <h3
                    className={`text-2xl font-semibold text-slate-900 ${
                      idx === 0 ? "translate-y-10" : ""
                    }`}
                  >
                    {section.category}
                  </h3>
                </div>

                <div
                  className={
                    idx === 0
                      ? "mt-14 divide-y divide-slate-300"
                      : "divide-y divide-slate-300"
                  }
                >
                  {section.items.map((item: ComparisonItem, itemIdx) => (
                    <div
                      key={`${section.category}-${item?.name ?? itemIdx}`}
                      className="h-14 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-slate-800 whitespace-nowrap">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-slate-300">›</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex h-12 items-center justify-center bg-blue-400 font-medium text-white text-base">
            Artitum
          </div>
          <div className="overflow-x-auto">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  {plans.map((plan) => (
                    <TableHead
                      key={plan.id}
                      className="px-6 py-6 text-center align-top"
                    >
                      <div className="flex flex-col items-center">
                        <div className="text-xl font-semibold text-slate-900">
                          {plan.name}
                        </div>

                        {plan.priceAmountText ? (
                          <div className="mt-3 inline-flex items-baseline justify-center rounded-xl bg-slate-100 px-4 py-3 text-blue-600">
                            <span className="text-lg font-semibold">
                              {plan.priceAmountText}
                            </span>
                            <span className="ml-1 text-xs font-medium">
                              {plan.pricePeriodText}
                            </span>
                          </div>
                        ) : null}

                        {/* Keep CTA/Free-Forever aligned across all plans */}
                        <div className="mt-6 flex min-h-[88px] flex-col items-center justify-start gap-2">
                          {plan.showCta ? (
                            <>
                              <button className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                                Subscribe Now
                              </button>
                              <div className="text-sm font-semibold text-blue-600 text-center">
                                Start Free Trial
                              </div>
                            </>
                          ) : (
                            <div className="text-sm font-medium text-slate-700 text-center">
                              Free Forever
                            </div>
                          )}
                        </div>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {COMPARISON_FEATURES.map((section: ComparisonSection, idx) => (
                  <React.Fragment key={section?.category ?? idx}>
                    {section.items.map((item: ComparisonItem, itemIdx) => (
                      <TableRow
                        key={`${section.category}-${item?.name ?? itemIdx}`}
                        className="h-14"
                      >
                        <TableCell className="px-6 py-0 text-center align-middle whitespace-nowrap border-b border-slate-300">
                          {renderValue(item.basic)}
                        </TableCell>
                        <TableCell className="px-6 py-0 text-center align-middle whitespace-nowrap border-b border-slate-300">
                          {renderValue(item.pro)}
                        </TableCell>
                        <TableCell className="px-6 py-0 text-center align-middle whitespace-nowrap border-b border-slate-300">
                          {renderValue(item.growth)}
                        </TableCell>
                        <TableCell className="px-6 py-0 text-center align-middle whitespace-nowrap border-b border-slate-300">
                          {renderValue(item.premier)}
                        </TableCell>
                      </TableRow>
                    ))}
                    {idx !== COMPARISON_FEATURES.length - 1 ? (
                      <TableRow className="h-12">
                        <TableCell colSpan={plans.length} className="p-0" />
                      </TableRow>
                    ) : null}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </section>
  );
};
