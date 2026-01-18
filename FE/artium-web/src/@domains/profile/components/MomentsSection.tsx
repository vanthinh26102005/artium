// next
import Image from "next/image";
import Link from "next/link";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - profile
import { ProfileMoment } from "@domains/profile/types";

type MomentsSectionProps = {
  moments: ProfileMoment[];
  title?: string;
  subtitle?: string;
  limit?: number;
  className?: string;
  showSeeAll?: boolean;
  seeAllHref?: string;
};

export const MomentsSection = ({
  moments,
  title = "Moments",
  subtitle = "Studio updates and WIP shots",
  limit,
  className,
  showSeeAll = true,
  seeAllHref,
}: MomentsSectionProps) => {
  const visibleMoments = limit ? moments.slice(0, limit) : moments;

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
        {visibleMoments.map((moment) => (
          <div
            key={moment.id}
            className="min-w-[220px] max-w-[240px] flex-shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-xl bg-slate-100">
              <Image
                src={moment.imageUrl}
                alt={moment.title}
                fill
                sizes="(min-width: 1280px) 240px, (min-width: 1024px) 220px, (min-width: 640px) 60vw, 90vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <StatPill label="Likes" value={moment.likes} />
                <StatPill label="Comments" value={moment.comments} />
                <StatPill label="Shares" value={moment.shares} />
              </div>
              <p className="text-sm text-slate-800 leading-snug">{moment.title}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

type StatPillProps = {
  label: string;
  value: number;
};

const StatPill = ({ label, value }: StatPillProps) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 font-semibold">
    <span className="text-slate-900">{value}</span>
    <span className="text-slate-500">{label.toLowerCase()}</span>
  </span>
);
