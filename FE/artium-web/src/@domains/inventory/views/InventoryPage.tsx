// react
import { useEffect, useMemo, useState } from "react";

// next
import Link from "next/link";

// third-party
import { EyeOff, Folder, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";

// @domains - inventory
import { InventoryBulkActionsBar } from "@domains/inventory/components/InventoryBulkActionsBar";
import { InventoryArtworkGrid } from "@domains/inventory/components/InventoryArtworkGrid";
import { InventoryArtworkList } from "@domains/inventory/components/InventoryArtworkList";
import { InventoryToast } from "@domains/inventory/components/InventoryToast";
import { Pagination } from "@domains/inventory/components/Pagination";
import { InventoryToolbar } from "@domains/inventory/components/InventoryToolbar";
import { CreateFolderModal } from "@domains/inventory/components/modals/CreateFolderModal";
import { ConfirmDeleteModal } from "@domains/inventory/components/modals/ConfirmDeleteModal";
import { DeleteFolderModal } from "@domains/inventory/components/modals/DeleteFolderModal";
import { HideFolderModal } from "@domains/inventory/components/modals/HideFolderModal";
import { InventoryExportModal } from "@domains/inventory/components/modals/InventoryExportModal";
import { MoveArtworkModal } from "@domains/inventory/components/modals/MoveArtworkModal";
import { RenameFolderModal } from "@domains/inventory/components/modals/RenameFolderModal";
import { UploadArtworkMenu } from "@domains/inventory/components/menus/UploadArtworkMenu";
import { useDebounce } from "@domains/inventory/hooks/useDebounce";
import { useInventoryPagination } from "@domains/inventory/hooks/useInventoryPagination";
import { useInventoryDataStore } from "@domains/inventory/stores/useInventoryDataStore";
import { useInventorySelectionStore } from "@domains/inventory/stores/useInventorySelectionStore";
import { useInventoryUiStore } from "@domains/inventory/stores/useInventoryUiStore";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";
import { type InventoryFolder } from "@domains/inventory/types/inventoryFolder";
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

type FolderWithCount = InventoryFolder & { itemCount: number };

export const InventoryPage = () => {
  // -- state --
  const [searchName, setSearchName] = useState("");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InventoryArtwork | null>(
    null,
  );
  const [moveTarget, setMoveTarget] = useState<InventoryArtwork | null>(null);
  const [renameFolderTarget, setRenameFolderTarget] =
    useState<InventoryFolder | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] =
    useState<InventoryFolder | null>(null);
  const [hideFolderTarget, setHideFolderTarget] =
    useState<InventoryFolder | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const viewMode = useInventoryUiStore((state) => state.viewMode);
  const setViewMode = useInventoryUiStore((state) => state.setViewMode);
  const artworks = useInventoryDataStore((state) => state.artworks);
  const folders = useInventoryDataStore((state) => state.folders);
  const addFolder = useInventoryDataStore((state) => state.addFolder);
  const removeArtwork = useInventoryDataStore((state) => state.removeArtwork);
  const moveArtwork = useInventoryDataStore((state) => state.moveArtwork);
  const renameFolder = useInventoryDataStore((state) => state.renameFolder);
  const removeFolder = useInventoryDataStore((state) => state.removeFolder);
  const setFolderHidden = useInventoryDataStore(
    (state) => state.setFolderHidden,
  );
  const selectedIds = useInventorySelectionStore((state) => state.selectedIds);
  const setMany = useInventorySelectionStore((state) => state.setMany);

  // -- derived --
  const folderCounts = useMemo(() => {
    const counts = new Map<string, number>();

    artworks.forEach((artwork) => {
      if (!artwork.folderId) {
        return;
      }

      counts.set(artwork.folderId, (counts.get(artwork.folderId) ?? 0) + 1);
    });

    return counts;
  }, [artworks]);
  const rootArtworks = useMemo(
    () => artworks.filter((artwork) => !artwork.folderId),
    [artworks],
  );
  const foldersWithCounts = useMemo<FolderWithCount[]>(
    () =>
      folders.map((folder) => ({
        ...folder,
        itemCount: folderCounts.get(folder.id) ?? 0,
      })),
    [folders, folderCounts],
  );
  const debouncedSearchName = useDebounce(searchName, 400);
  const normalizedSearchName = debouncedSearchName.trim().toLowerCase();
  const filteredArtworks = useMemo(() => {
    if (!normalizedSearchName) {
      return rootArtworks;
    }

    return rootArtworks.filter(
      (artwork) =>
        artwork.title.toLowerCase().includes(normalizedSearchName) ||
        artwork.creatorName.toLowerCase().includes(normalizedSearchName),
    );
  }, [normalizedSearchName, rootArtworks]);
  const {
    page,
    pageSize,
    total,
    totalPages,
    pageItems,
    isLoading,
    setPage,
    setPageSize,
  } = useInventoryPagination(filteredArtworks, 20, 1);
  const idsOnPage = useMemo(
    () => pageItems.map((artwork) => artwork.id),
    [pageItems],
  );

  // -- handlers --
  const handleSearchChange = (value: string) => {
    setSearchName(value);
  };

  const handleViewModeChange = (nextViewMode: InventoryViewMode) => {
    setViewMode(nextViewMode);
  };

  const handleOpenExportModal = () => {
    setIsExportModalOpen(true);
  };

  const handleCloseExportModal = () => {
    setIsExportModalOpen(false);
  };

  const handleOpenCreateFolder = () => {
    setIsCreateFolderOpen(true);
  };

  const handleCloseCreateFolder = () => {
    setIsCreateFolderOpen(false);
  };

  const handleUploadArtwork = () => {};

  const handleCreateFolder = (name: string, description: string) => {
    const newFolder: InventoryFolder = {
      id: `folder-${Date.now()}`,
      name,
      description: description || undefined,
    };

    addFolder(newFolder);
    setIsCreateFolderOpen(false);
    setToastMessage("Folder created successfully.");
  };

  const handleEditArtwork = (artwork: InventoryArtwork) => {
    if (typeof window !== "undefined") {
      window.alert(`Edit "${artwork.title}" (stub)`);
    }
  };

  const handleMoveArtwork = (artwork: InventoryArtwork) => {
    setMoveTarget(artwork);
  };

  const handleOpenDeleteModal = (artwork: InventoryArtwork) => {
    setDeleteTarget(artwork);
  };

  const handleCloseDeleteModal = () => {
    setDeleteTarget(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) {
      return;
    }

    const deletedId = deleteTarget.id;
    removeArtwork(deletedId);
    setMany(selectedIds.filter((id) => id !== deletedId));
    setDeleteTarget(null);
    setToastMessage("Artwork deleted successfully.");
  };

  const handleCloseMoveModal = () => {
    setMoveTarget(null);
  };

  const handleConfirmMove = (folderId?: string) => {
    if (!moveTarget) {
      return;
    }

    const targetId = moveTarget.id;
    moveArtwork(targetId, folderId);
    setMany(selectedIds.filter((id) => id !== targetId));
    setMoveTarget(null);
    setToastMessage("Artwork moved successfully.");
  };

  const handleOpenRenameFolder = (folder: InventoryFolder) => {
    setRenameFolderTarget(folder);
  };

  const handleCloseRenameFolder = () => {
    setRenameFolderTarget(null);
  };

  const handleSaveRenameFolder = (name: string) => {
    if (!renameFolderTarget) {
      return;
    }

    renameFolder(renameFolderTarget.id, name);
    setRenameFolderTarget(null);
    setToastMessage("Folder renamed successfully.");
  };

  const handleOpenDeleteFolder = (folder: InventoryFolder) => {
    setDeleteFolderTarget(folder);
  };

  const handleCloseDeleteFolder = () => {
    setDeleteFolderTarget(null);
  };

  const handleConfirmDeleteFolder = () => {
    if (!deleteFolderTarget) {
      return;
    }

    removeFolder(deleteFolderTarget.id);
    setDeleteFolderTarget(null);
    setToastMessage("Folder deleted successfully.");
  };

  const handleOpenHideFolder = (folder: InventoryFolder) => {
    setHideFolderTarget(folder);
  };

  const handleCloseHideFolder = () => {
    setHideFolderTarget(null);
  };

  const handleConfirmHideFolder = () => {
    if (!hideFolderTarget) {
      return;
    }

    setFolderHidden(hideFolderTarget.id, true);
    setHideFolderTarget(null);
    setToastMessage("Folder hidden successfully.");
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchName, setPage]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  // -- render --
  return (
    <>
      <Metadata title="Inventory | Artium" />
      <div className="min-h-screen -mx-6 -my-4 sm:-mx-8 lg:-mx-12">
        <div className="flex items-center justify-between gap-4 px-4 pb-4 pt-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold leading-[120%] text-slate-900">
            Inventory
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="border-blue-500 bg-white font-bold! text-blue-600 hover:bg-blue-50"
              onClick={handleOpenCreateFolder}
            >
              <Plus className="h-4 w-4" />
              New folder
            </Button>
            <UploadArtworkMenu onClick={handleUploadArtwork} />
          </div>
        </div>
        <div className="mx-4 rounded-3xl border border-black/10 bg-white shadow-sm sm:mx-6 lg:mx-8">
          <div className="border-b border-black/10 px-6 py-5">
            <InventoryToolbar
              searchName={searchName}
              onSearchChange={handleSearchChange}
              viewMode={viewMode}
              onViewModeChange={handleViewModeChange}
              filteredCount={filteredArtworks.length}
              totalCount={rootArtworks.length}
            />
          </div>
          <InventoryBulkActionsBar
            idsOnPage={idsOnPage}
            onOpenExport={handleOpenExportModal}
          />
          <div className="px-6 pb-6">
            {foldersWithCounts.length > 0 ? (
              viewMode === "grid" ? (
                <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-5">
                  {foldersWithCounts.map((folder) => (
                    <div
                      key={folder.id}
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow hover:shadow-lg"
                    >
                      <div className="absolute right-3 top-3 z-10">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
                              aria-label="Folder actions"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-56 rounded-2xl border-black/10 bg-white p-2 shadow-lg"
                          >
                            <DropdownMenuItem
                              onSelect={() => handleOpenRenameFolder(folder)}
                              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
                            >
                              <Pencil className="h-4 w-4 text-slate-600" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => handleOpenDeleteFolder(folder)}
                              className="gap-2 px-3 py-2 text-sm font-semibold text-rose-600"
                            >
                              <Trash2 className="h-4 w-4 text-rose-500" />
                              Delete folder
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => handleOpenHideFolder(folder)}
                              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
                            >
                              <EyeOff className="h-4 w-4 text-slate-600" />
                              Hide folder on profile
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <Link
                        href={`/inventory/folder/${folder.id}`}
                        className="flex h-full flex-col"
                      >
                      <div className="flex h-[150px] items-center justify-center bg-[#F5F5F5]">
                        <Folder className="h-8 w-8 text-slate-400" />
                      </div>
                      <div className="flex min-h-[100px] flex-1 flex-col gap-1 px-3 pb-3 pt-3">
                        <p className="text-sm font-medium text-slate-900">
                          {folder.name}
                        </p>
                        <p className="text-xs text-[#898788]">
                          {folder.itemCount} items
                        </p>
                      </div>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mb-4 flex flex-col divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10">
                  {foldersWithCounts.map((folder) => (
                    <div
                      key={folder.id}
                      className="flex min-h-[68px] items-center gap-3 px-4 py-3 transition hover:bg-slate-50"
                    >
                      <Link
                        href={`/inventory/folder/${folder.id}`}
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F5F5]">
                          <Folder className="h-5 w-5 text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {folder.name}
                          </p>
                          <p className="text-xs text-[#898788]">
                            {folder.itemCount} items
                          </p>
                        </div>
                      </Link>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
                            aria-label="Folder actions"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-56 rounded-2xl border-black/10 bg-white p-2 shadow-lg"
                        >
                          <DropdownMenuItem
                            onSelect={() => handleOpenRenameFolder(folder)}
                            className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
                          >
                            <Pencil className="h-4 w-4 text-slate-600" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => handleOpenDeleteFolder(folder)}
                            className="gap-2 px-3 py-2 text-sm font-semibold text-rose-600"
                          >
                            <Trash2 className="h-4 w-4 text-rose-500" />
                            Delete folder
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => handleOpenHideFolder(folder)}
                            className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
                          >
                            <EyeOff className="h-4 w-4 text-slate-600" />
                            Hide folder on profile
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              )
            ) : null}
            {isLoading ? (
              <div className="rounded-2xl border border-black/10 bg-white py-10 text-center text-sm text-slate-500">
                Loading...
              </div>
            ) : viewMode === "grid" ? (
              <InventoryArtworkGrid
                artworks={pageItems}
                onEdit={handleEditArtwork}
                onMove={handleMoveArtwork}
                onDelete={handleOpenDeleteModal}
              />
            ) : (
              <InventoryArtworkList
                artworks={pageItems}
                onEdit={handleEditArtwork}
                onMove={handleMoveArtwork}
                onDelete={handleOpenDeleteModal}
              />
            )}
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            </div>
          </div>
        </div>
      </div>
      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={handleCloseCreateFolder}
        onCreate={handleCreateFolder}
      />
      <InventoryExportModal
        isOpen={isExportModalOpen}
        onClose={handleCloseExportModal}
        onExport={() => setToastMessage("Export started.")}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        artworkTitle={deleteTarget?.title ?? ""}
        onCancel={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />
      <RenameFolderModal
        isOpen={Boolean(renameFolderTarget)}
        folder={renameFolderTarget}
        onClose={handleCloseRenameFolder}
        onSave={handleSaveRenameFolder}
      />
      <DeleteFolderModal
        isOpen={Boolean(deleteFolderTarget)}
        folder={deleteFolderTarget}
        onCancel={handleCloseDeleteFolder}
        onConfirm={handleConfirmDeleteFolder}
      />
      <HideFolderModal
        isOpen={Boolean(hideFolderTarget)}
        folder={hideFolderTarget}
        onCancel={handleCloseHideFolder}
        onConfirm={handleConfirmHideFolder}
      />
      <MoveArtworkModal
        isOpen={Boolean(moveTarget)}
        artwork={moveTarget}
        folders={folders}
        onClose={handleCloseMoveModal}
        onMove={handleConfirmMove}
      />
      {toastMessage ? (
        <InventoryToast
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      ) : null}
    </>
  );
};
