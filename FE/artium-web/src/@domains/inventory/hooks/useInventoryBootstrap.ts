import { useEffect, useState } from "react";

import artworkApis from "@shared/apis/artworkApis";
import artworkFolderApis from "@shared/apis/artworkFolderApis";
import { useAuthStore } from "@domains/auth/stores/useAuthStore";
import { useInventoryDataStore } from "@domains/inventory/stores/useInventoryDataStore";
import {
  mapArtworkToInventory,
  mapFolderToInventory,
} from "@domains/inventory/utils/inventoryApiMapper";

type InventoryBootstrapState = {
  isLoading: boolean;
  error: string | null;
};

export const useInventoryBootstrap = (): InventoryBootstrapState => {
  const user = useAuthStore((state) => state.user);
  const setArtworks = useInventoryDataStore((state) => state.setArtworks);
  const setFolders = useInventoryDataStore((state) => state.setFolders);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setError(null);

    const loadInventory = async () => {
      try {
        const [artworks, folders] = await Promise.all([
          artworkApis.listArtworks({ sellerId: user.id, folderId: "null", take: 200 }),
          artworkFolderApis.listFolders({ sellerId: user.id, includeCounts: true }),
        ]);

        if (!isActive) {
          return;
        }

        setArtworks(artworks.map(mapArtworkToInventory));
        setFolders(folders.map(mapFolderToInventory));
      } catch (err) {
        if (!isActive) {
          return;
        }

        const message = err instanceof Error ? err.message : "Failed to load inventory.";
        setError(message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadInventory();

    return () => {
      isActive = false;
    };
  }, [setArtworks, setFolders, user?.id]);

  return { isLoading, error };
};
