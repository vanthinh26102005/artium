import { Metadata } from "@/components/SEO/Metadata";
import { MarketingLayout } from "@shared/components/layout/MarketingLayout";
import type { NextPageWithLayout } from "@shared/types/next";

const EditorialPage: NextPageWithLayout = () => {
  return (
    <div className="py-12">
      <Metadata title="Editorial | Artium" />
      <h1 className="text-3xl font-semibold text-slate-900">Editorial</h1>
      <p className="mt-4 max-w-2xl text-base text-slate-600">
        A curated stream of artist interviews, studio visits, and collection
        notes is coming soon.
      </p>
    </div>
  );
};

EditorialPage.getLayout = (page) => <MarketingLayout>{page}</MarketingLayout>;

export default EditorialPage;
