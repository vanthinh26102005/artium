import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const CustomWebsitePage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Custom Website | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Custom Website</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Build a branded site for your collection and audience.
        </p>
      </div>
    </>
  );
};

CustomWebsitePage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default CustomWebsitePage;
