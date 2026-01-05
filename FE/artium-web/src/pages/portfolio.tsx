import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const PortfolioPage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Portfolio | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Portfolio</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Showcase your collections and featured works in one place.
        </p>
      </div>
    </>
  );
};

PortfolioPage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default PortfolioPage;
