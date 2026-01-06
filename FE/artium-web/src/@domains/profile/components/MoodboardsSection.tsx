import Image from "next/image";
import Link from "next/link";
import { ProfileMoodboard } from "@domains/profile/types";
import { cn } from "@shared/lib/utils";

interface MoodboardsSectionProps {
  moodboards: ProfileMoodboard[];
  title?: string;
  subtitle?: string;
  className?: string;
  showSeeAll?: boolean;
  seeAllHref?: string;
}

export const MoodboardsSection = ({
  moodboards,
  title = "Moodboards",
  subtitle = "Curated inspirations and themes",
  className,
  showSeeAll = true,
  seeAllHref,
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {moodboards.map((board) => (
          <MoodboardCard key={board.id} board={board} />
        ))}
      </div>
    </section>
  );
};

const MoodboardCard = ({ board }: { board: ProfileMoodboard }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-40 overflow-hidden rounded-t-xl bg-slate-100">
        <Image
          src={board.coverUrl}
          alt={board.title}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 320px, 100vw"
          className="object-cover"
        />
        {board.isPrivate ? (
          <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">
            PRIVATE
          </span>
        ) : null}
      </div>
      <div className="p-4 space-y-2">
        <h4 className="text-lg font-semibold text-slate-900">{board.title}</h4>
        <div className="text-sm text-slate-600">
          <p>by {board.author}</p>
          {board.featuredArtist ? (
            <p className="text-slate-500">Featuring {board.featuredArtist}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
};
