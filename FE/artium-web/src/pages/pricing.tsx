import { Metadata } from "@/components/SEO/Metadata";
import { MarketingLayout } from "@shared/components/layout/MarketingLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { PricingMain } from "@domains/pricing/components/PricingMain";

const PricingPage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Pricing | Artium" />
      <PricingMain />
    </>
  );
};

PricingPage.getLayout = (page) => <MarketingLayout>{page}</MarketingLayout>;

export default PricingPage;
