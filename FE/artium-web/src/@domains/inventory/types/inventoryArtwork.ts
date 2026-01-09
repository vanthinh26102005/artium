export type InventoryArtworkStatus = "Draft" | "Hidden";

export type InventoryArtwork = {
  id: string;
  title: string;
  creatorName: string;
  status: InventoryArtworkStatus;
  price?: number;
  thumbnailUrl: string;
  folderId?: string;
};
