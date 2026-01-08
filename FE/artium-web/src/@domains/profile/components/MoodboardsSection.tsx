// next
import Image from "next/image";
import Link from "next/link";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - profile
import { type ProfileMoodboard } from "@domains/profile/types";

type MoodboardsSectionProps = {
  moodboards: ProfileMoodboard[];
  title?: string;
  subtitle?: string;
  className?: string;
  showSeeAll?: boolean;
  seeAllHref?: string;
  size?: "compact" | "large";
};

export const MoodboardsSection = ({
  moodboards,
  title = "Moodboards",
  subtitle = "Curated inspirations and themes",
  className,
  showSeeAll = true,
  seeAllHref,
  size = "compact",
}: MoodboardsSectionProps) => {
  return (
    <section
      className={cn(
        "p-4 sm:p-6",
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
        {moodboards.map((board) => (
          <MoodboardCard key={board.id} board={board} size={size} />
        ))}
      </div>
    </section>
  );
};

type MoodboardCardProps = {
  board: ProfileMoodboard;
  size: "compact" | "large";
};

const MoodboardCard = ({ board, size }: MoodboardCardProps) => {
  const isLarge = size === "large";

  return (
    <div className={cn(
      "bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex-shrink-0",
      isLarge ? "w-[280px]" : "w-[240px]"
    )}>
      <div className={cn("relative bg-slate-50 overflow-hidden", isLarge ? "h-48" : "h-40")}>
        <div className="absolute right-20 top-4 h-28 w-20 -rotate-12 rounded-xl bg-white shadow-lg overflow-hidden">
          <Image
            src={board.secondaryCoverUrl || board.coverUrl}
            alt={`${board.title} secondary`}
            fill
            sizes="100px"
            className="object-cover"
          />
        </div>
        <div className="absolute right-8 top-2 h-32 w-24 rotate-12 rounded-xl bg-white shadow-xl overflow-hidden">
          <Image
            src={board.coverUrl}
            alt={board.title}
            fill
            sizes="120px"
            className="object-cover"
          />
        </div>
        {board.isPrivate ? (
          <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white z-10">
            PRIVATE
          </span>
        ) : null}
      </div>
      <div className={cn("space-y-1.5", isLarge ? "p-4" : "p-3")}>
        <div className="flex items-center gap-2">
          <div className="relative h-7 w-7 overflow-hidden rounded-full bg-slate-200 flex-shrink-0">
            <Image
              src="https://placehold.co/64x64.png?text=HP"
              alt={board.author}
              fill
              sizes="28px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn("text-sm font-semibold text-slate-900 truncate", isLarge && "text-base")}>{board.title}</p>
            <p className="text-xs text-slate-500 truncate">by {board.author}</p>
          </div>
        </div>
        {board.featuredArtist ? (
          <p className="text-xs text-slate-500 truncate">Featuring {board.featuredArtist}</p>
        ) : null}
      </div>
    </div>
  );
};
