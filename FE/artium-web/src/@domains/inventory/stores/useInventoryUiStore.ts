// third-party
import { create } from "zustand";
import { persist } from "zustand/middleware";

// @domains - inventory
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

type InventoryUiState = {
  viewMode: InventoryViewMode;
  setViewMode: (viewMode: InventoryViewMode) => void;
};

export const useInventoryUiStore = create<InventoryUiState>()(
  persist(
    (set) => ({
      viewMode: "grid",
      setViewMode: (viewMode) => set({ viewMode }),
    }),
    {
      name: "inventory-ui-storage",
    }
  )
);
