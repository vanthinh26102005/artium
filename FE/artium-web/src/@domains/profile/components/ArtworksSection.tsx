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
            className="group w-[260px] flex-shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md flex flex-col"
          >
            <Link
              href={`/artworks/${artwork.id}`}
              aria-label={`View artwork ${artwork.title}`}
              className="relative block h-[320px] w-full overflow-hidden rounded-t-xl bg-slate-100 transition-colors group-hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2"
            >
              <div className="absolute inset-0 p-6">
                <div className="relative h-full w-full">
                  <Image
                    src={artwork.coverUrl}
                    alt={artwork.title}
                    fill
                    sizes="(min-width: 1280px) 260px, (min-width: 1024px) 240px, (min-width: 640px) 60vw, 90vw"
                    className="object-contain transition-transform duration-200 ease-out group-hover:scale-[1.01]"
                    priority={false}
                  />
                </div>
              </div>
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
            </Link>
            <div className="p-4 space-y-2 flex-1 flex flex-col">
              <div className="space-y-1">
                <h4 className="font-semibold text-slate-900">
                  <Link
                    href={`/artworks/${artwork.id}`}
                    className="block cursor-pointer truncate transition-colors hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2"
                  >
                    {artwork.title}
                  </Link>
                </h4>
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
                    "w-full cursor-pointer rounded-full border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                    artwork.isSold
                      ? "border-slate-300 text-slate-800 hover:border-slate-400 hover:bg-slate-50 focus-visible:ring-slate-300/70 bg-white"
                      : "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500/40",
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

