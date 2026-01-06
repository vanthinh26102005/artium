import Image from "next/image";
import { ProfileArtwork } from "@domains/profile/types";
import { cn } from "@shared/lib/utils";

interface ArtworksSectionProps {
  artworks: ProfileArtwork[];
  title?: string;
  subtitle?: string;
  limit?: number;
  className?: string;
  showActions?: boolean;
  showSeeAll?: boolean;
}

export const ArtworksSection = ({
  artworks,
  title = "Artworks",
  subtitle = "Recent releases",
  limit,
  className,
  showActions = true,
  showSeeAll = true,
}: ArtworksSectionProps) => {
  const visibleArtworks = limit ? artworks.slice(0, limit) : artworks;

  return (
    <section
      className={cn(
        "bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        {showSeeAll ? (
          <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            SEE ALL &gt;
          </button>
        ) : null}
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {visibleArtworks.map((artwork) => (
          <div
            key={artwork.id}
            className="min-w-[240px] max-w-[260px] flex-shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-xl bg-slate-100">
              <Image
                src={artwork.coverUrl}
                alt={artwork.title}
                fill
                sizes="(min-width: 1280px) 260px, (min-width: 1024px) 240px, (min-width: 640px) 60vw, 90vw"
                className="object-cover"
              />
              <span className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow">
                {artwork.priceLabel}
              </span>
            </div>
            <div className="p-4 space-y-2">
              <div>
                <h4 className="font-semibold text-slate-900">{artwork.title}</h4>
                <p className="text-sm text-slate-600 truncate">{artwork.medium}</p>
                <p className="text-xs text-slate-500">{artwork.dimensions}</p>
              </div>
              {showActions ? (
                <div className="flex gap-2 pt-2">
                  <button className="flex-1 rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:border-slate-400">
                    Send offer
                  </button>
                  <button className="flex-1 rounded-full bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700">
                    {artwork.actionLabel || "Buy now"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
