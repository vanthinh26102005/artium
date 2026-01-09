// third-party
import { create } from "zustand";

// @domains - inventory
import { mockInventoryArtworks } from "@domains/inventory/mock/mockInventoryArtworks";
import { mockInventoryFolders } from "@domains/inventory/mock/mockInventoryFolders";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";
import { type InventoryFolder } from "@domains/inventory/types/inventoryFolder";

type InventoryDataState = {
  artworks: InventoryArtwork[];
  folders: InventoryFolder[];
  setArtworks: (artworks: InventoryArtwork[]) => void;
  setFolders: (folders: InventoryFolder[]) => void;
  addFolder: (folder: InventoryFolder) => void;
  removeArtwork: (id: string) => void;
  moveArtwork: (id: string, folderId?: string) => void;
};

export const useInventoryDataStore = create<InventoryDataState>((set) => ({
  artworks: mockInventoryArtworks,
  folders: mockInventoryFolders,
  setArtworks: (artworks) => set({ artworks }),
  setFolders: (folders) => set({ folders }),
  addFolder: (folder) =>
    set((state) => ({ folders: [...state.folders, folder] })),
  removeArtwork: (id) =>
    set((state) => ({
      artworks: state.artworks.filter((artwork) => artwork.id !== id),
    })),
  moveArtwork: (id, folderId) =>
    set((state) => ({
      artworks: state.artworks.map((artwork) =>
        artwork.id === id ? { ...artwork, folderId } : artwork,
      ),
    })),
}));
