import { Metadata } from "@/components/SEO/Metadata";
import { MarketingLayout } from "@shared/components/layout/MarketingLayout";
import type { NextPageWithLayout } from "@shared/types/next";

const PricingPage: NextPageWithLayout = () => {
  return (
    <div className="py-12">
      <Metadata title="Pricing | Artium" />
      <h1 className="text-3xl font-semibold text-slate-900">Pricing</h1>
      <p className="mt-4 max-w-2xl text-base text-slate-600">
        Flexible plans for collectors and creators will land here shortly.
      </p>
    </div>
  );
};

PricingPage.getLayout = (page) => <MarketingLayout>{page}</MarketingLayout>;

export default PricingPage;
