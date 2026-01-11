// next
import dynamic from "next/dynamic";

// @shared - layout
import { SidebarLayout } from "@shared/components/layout/SidebarLayout";

// @shared - types
import type { NextPageWithLayout } from "@shared/types/next";

// @domains - inventory
const InventoryFolderPage = dynamic(
  () =>
    import("@domains/inventory/views/InventoryFolderPage").then(
      (module) => module.InventoryFolderPage,
    ),
  { ssr: false },
);

const InventoryFolderRoute: NextPageWithLayout = () => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return <InventoryFolderPage />;
};

InventoryFolderRoute.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default InventoryFolderRoute;
