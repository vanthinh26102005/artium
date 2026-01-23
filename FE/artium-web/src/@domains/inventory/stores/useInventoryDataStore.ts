// third-party
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// @domains - inventory
import { type InventoryArtwork } from '@domains/inventory/types/inventoryArtwork'
import { type InventoryFolder } from '@domains/inventory/types/inventoryFolder'

type InventoryDataState = {
  artworks: InventoryArtwork[]
  folders: InventoryFolder[]
  setArtworks: (artworks: InventoryArtwork[]) => void
  setFolders: (folders: InventoryFolder[]) => void
  addFolder: (folder: InventoryFolder) => void
  removeArtwork: (id: string) => void
  moveArtwork: (id: string, folderId?: string) => void
  renameFolder: (id: string, name: string) => void
  removeFolder: (id: string) => void
  setFolderHidden: (id: string, isHidden: boolean) => void
  reorderFolders: (fromIndex: number, toIndex: number) => void
  optimisticReorderFolders: (folderIds: string[]) => void
  optimisticMoveArtwork: (artworkId: string, folderId?: string) => void
  bulkMoveArtworks: (artworkIds: string[], folderId?: string) => void
  moveFolderToFolder: (folderId: string, newParentId: string | null) => void
  bulkMoveFoldersToFolder: (folderIds: string[], newParentId: string | null) => void
}

export const useInventoryDataStore = create<InventoryDataState>()(
  persist(
    (set) => ({
      artworks: [],
      folders: [],
      setArtworks: (artworks) => set({ artworks }),
      setFolders: (folders) => set({ folders }),
      addFolder: (folder) => set((state) => ({ folders: [...state.folders, folder] })),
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
      renameFolder: (id, name) =>
        set((state) => ({
          folders: state.folders.map((folder) => (folder.id === id ? { ...folder, name } : folder)),
        })),
      removeFolder: (id) =>
        set((state) => ({
          folders: state.folders.filter((folder) => folder.id !== id),
          artworks: state.artworks.map((artwork) =>
            artwork.folderId === id ? { ...artwork, folderId: undefined } : artwork,
          ),
        })),
      setFolderHidden: (id, isHidden) =>
        set((state) => ({
          folders: state.folders.map((folder) =>
            folder.id === id ? { ...folder, isHidden } : folder,
          ),
        })),
      reorderFolders: (fromIndex, toIndex) =>
        set((state) => {
          const newFolders = [...state.folders]
          const [movedFolder] = newFolders.splice(fromIndex, 1)
          newFolders.splice(toIndex, 0, movedFolder)
          return { folders: newFolders }
        }),
      optimisticReorderFolders: (folderIds) =>
        set((state) => {
          const folderMap = new Map(state.folders.map((f) => [f.id, f]))
          const newFolders = folderIds
            .map((id) => folderMap.get(id))
            .filter((f): f is InventoryFolder => f !== undefined)
          return { folders: newFolders }
        }),
      optimisticMoveArtwork: (artworkId, folderId) =>
        set((state) => ({
          artworks: state.artworks.map((artwork) =>
            artwork.id === artworkId ? { ...artwork, folderId } : artwork,
          ),
        })),
      bulkMoveArtworks: (artworkIds, folderId) =>
        set((state) => ({
          artworks: state.artworks.map((artwork) =>
            artworkIds.includes(artwork.id) ? { ...artwork, folderId } : artwork,
          ),
        })),
      moveFolderToFolder: (folderId, newParentId) =>
        set((state) => ({
          folders: state.folders.map((folder) =>
            folder.id === folderId ? { ...folder, parentId: newParentId } : folder,
          ),
        })),
      bulkMoveFoldersToFolder: (folderIds, newParentId) =>
        set((state) => ({
          folders: state.folders.map((folder) =>
            folderIds.includes(folder.id) ? { ...folder, parentId: newParentId } : folder,
          ),
        })),
    }),
    {
      name: 'inventory-data-storage',
      version: 2,
      migrate: (state, version) => {
        if (version < 2) {
          return { ...(state as any), artworks: [], folders: [] }
        }
        return state
      },
    },
  ),
)
