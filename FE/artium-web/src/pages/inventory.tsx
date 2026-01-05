import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const InventoryPage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Inventory | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Inventory</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Track pieces, editions, and availability at a glance.
        </p>
      </div>
    </>
  );
};

InventoryPage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default InventoryPage;
