// next
import Image from "next/image";
import Link from "next/link";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - profile
import { ProfileArtwork } from "@domains/profile/types";

type ArtworksSectionProps = {
  artworks: ProfileArtwork[];
  title?: string;
  subtitle?: string;
  limit?: number;
  className?: string;
  showSeeAll?: boolean;
  seeAllHref?: string;
};

export const ArtworksSection = ({
  artworks,
  title = "Artworks",
  subtitle = "Recent releases",
  limit,
  className,
  showSeeAll = true,
  seeAllHref,
}: ArtworksSectionProps) => {
  const visibleArtworks = limit ? artworks.slice(0, limit) : artworks;

  return (
    <section
      className={cn(
        "p-4 sm:p-6 font-['Inter']",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[20px] font-semibold leading-[1.2] text-kokushoku-black lg:text-[28px]">{title}</h3>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        {showSeeAll ? (
          seeAllHref ? (
            <Link href={seeAllHref} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
              SEE ALL &gt;
            </Link>
          ) : (
            <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">
              SEE ALL &gt;
            </button>
          )
        ) : null}
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {visibleArtworks.map((artwork) => (
          <div
            key={artwork.id}
            className="w-[260px] flex-shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="relative w-full h-[320px] overflow-hidden rounded-t-xl bg-slate-100">
              <Image
                src={artwork.coverUrl}
                alt={artwork.title}
                fill
                sizes="(min-width: 1280px) 260px, (min-width: 1024px) 240px, (min-width: 640px) 60vw, 90vw"
                className="object-cover"
                priority={false}
              />
              <span
                className={cn(
                  "absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow",
                  artwork.isSold ? "bg-red-50 text-red-600" : "bg-white/90 text-slate-900",
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    artwork.isSold ? "bg-red-500" : "bg-blue-500",
                  )}
                />
                <span className="leading-none">{artwork.isSold ? "SOLD" : artwork.priceLabel}</span>
              </span>
            </div>
            <div className="p-4 space-y-2 flex-1 flex flex-col">
              <div className="space-y-1">
                <h4 className="font-semibold text-slate-900 truncate">{artwork.title}</h4>
                <p className="flex items-center gap-1 text-xs text-slate-600">
                  <span className="truncate flex-shrink">{artwork.medium}</span>
                  <span className="text-slate-400 flex-shrink-0">&middot;</span>
                  <span className="truncate flex-shrink-0 text-right">
                    {artwork.dimensions}
                  </span>
                </p>
              </div>
              <div className="pt-2 mt-auto">
                <button
                  className={cn(
                    "w-full rounded-full border px-3 py-2 text-sm font-semibold transition-colors",
                    artwork.isSold
                      ? "border-slate-300 text-slate-800 hover:border-slate-400 bg-white"
                      : "border-blue-600 bg-blue-600 text-white hover:bg-blue-700",
                  )}
                >
                  {artwork.isSold ? "See details" : "Buy now"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

