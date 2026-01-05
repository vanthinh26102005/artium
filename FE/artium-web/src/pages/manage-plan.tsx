import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const ManagePlanPage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Manage Plan | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Manage Plan</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Review plan details, billing, and upgrades in one place.
        </p>
      </div>
    </>
  );
};

ManagePlanPage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default ManagePlanPage;
