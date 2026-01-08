// @shared - layout
import { SidebarLayout } from "@shared/components/layout/SidebarLayout";

// @shared - types
import type { NextPageWithLayout } from "@shared/types/next";

// @domains - inventory
import { InventoryPage } from "@domains/inventory/views/InventoryPage";

const InventoryRoute: NextPageWithLayout = () => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return <InventoryPage />;
};

InventoryRoute.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default InventoryRoute;
