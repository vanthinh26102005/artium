// third-party
import { create } from "zustand";

// @domains - inventory
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

type InventoryUiState = {
  viewMode: InventoryViewMode;
  setViewMode: (viewMode: InventoryViewMode) => void;
};

export const useInventoryUiStore = create<InventoryUiState>((set) => ({
  viewMode: "grid",
  setViewMode: (viewMode) => set({ viewMode }),
}));
