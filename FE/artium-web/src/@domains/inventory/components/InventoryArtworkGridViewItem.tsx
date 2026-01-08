// @domains - inventory
import {
  type InventoryArtwork,
  type InventoryArtworkStatus,
} from "@domains/inventory/types/inventoryArtwork";

type InventoryArtworkGridViewItemProps = {
  artwork: InventoryArtwork;
};

const STATUS_BADGE_STYLES: Record<InventoryArtworkStatus, string> = {
  Draft: "border-amber-200 bg-amber-50 text-amber-700",
  Hidden: "border-slate-200 bg-slate-100 text-slate-600",
};

export const InventoryArtworkGridViewItem = ({
  artwork,
}: InventoryArtworkGridViewItemProps) => {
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
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow hover:shadow-lg">
      <div className="flex h-[150px] items-center justify-center bg-[#F5F5F5]">
        <img
          src={artwork.thumbnailUrl}
          alt={artwork.title}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="flex min-h-[100px] flex-1 flex-col gap-1 px-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-slate-900">
            {artwork.title}
          </h3>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClassName}`}
          >
            {artwork.status}
          </span>
        </div>
        <p className="text-xs text-[#898788]">{artwork.creatorName}</p>
        {priceLabel ? (
          <p className="text-xs font-medium text-slate-900">{priceLabel}</p>
        ) : null}
      </div>
    </article>
  );
};
