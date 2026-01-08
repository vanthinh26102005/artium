// @domains - inventory
import {
  type InventoryArtwork,
  type InventoryArtworkStatus,
} from "@domains/inventory/types/inventoryArtwork";

type InventoryArtworkListViewItemProps = {
  artwork: InventoryArtwork;
};

const STATUS_BADGE_STYLES: Record<InventoryArtworkStatus, string> = {
  Draft: "border-amber-200 bg-amber-50 text-amber-700",
  Hidden: "border-slate-200 bg-slate-100 text-slate-600",
};

export const InventoryArtworkListViewItem = ({
  artwork,
}: InventoryArtworkListViewItemProps) => {
  // -- state --

  // -- derived --
  const badgeClassName =
    STATUS_BADGE_STYLES[artwork.status] ?? STATUS_BADGE_STYLES.Hidden;
  const priceLabel =
    typeof artwork.price === "number"
      ? `$${artwork.price.toLocaleString("en-US")}`
      : null;

  // -- handlers --

  // -- render --
  return (
    <div className="flex min-h-[68px] items-center justify-between gap-4 px-4 py-3 transition hover:bg-slate-50">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-[#F5F5F5]">
          <img
            src={artwork.thumbnailUrl}
            alt={artwork.title}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">
            {artwork.title}
          </p>
          <p className="truncate text-xs text-[#898788]">
            {artwork.creatorName}
          </p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 text-right">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClassName}`}
        >
          {artwork.status}
        </span>
        {priceLabel ? (
          <span className="text-xs font-medium text-slate-900">
            {priceLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
};
