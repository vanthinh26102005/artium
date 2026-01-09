// next
import Image from "next/image";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - profile
import { ProfileArtwork, ProfileUser } from "@domains/profile/types";

type ProfileArtworkCardProps = {
  artwork: ProfileArtwork;
  artist: ProfileUser;
  showPrice?: boolean;
  mediaClassName?: string;
};

export const ProfileArtworkCard = ({
  artwork,
  artist,
  showPrice = true,
  mediaClassName,
}: ProfileArtworkCardProps) => {
  const isSold = Boolean(artwork.isSold);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
      <div
        className={cn(
          "relative flex h-56 items-center justify-center overflow-hidden rounded-xl bg-slate-100 sm:h-60 lg:h-64",
          mediaClassName,
        )}
      >
        <Image
          src={artwork.coverUrl}
          alt={artwork.title}
          fill
          sizes="(min-width: 1280px) 22rem, (min-width: 1024px) 20rem, (min-width: 640px) 45vw, 90vw"
          className="object-contain p-4"
        />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative h-8 w-8 overflow-hidden rounded-full bg-slate-200">
            <Image src={artist.avatarUrl} alt={artist.displayName} fill className="object-cover" />
          </div>
          <span className="text-sm font-medium text-slate-700">{artist.displayName}</span>
        </div>

        <h4 className="text-base font-semibold text-slate-900 line-clamp-2">{artwork.title}</h4>

        {showPrice ? (
          <div
            className={cn(
              "inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
              isSold
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-slate-200 bg-white text-slate-900",
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", isSold ? "bg-red-500" : "bg-blue-500")} />
            {isSold ? "SOLD" : artwork.priceLabel}
          </div>
        ) : null}
      </div>
    </div>
  );
};
