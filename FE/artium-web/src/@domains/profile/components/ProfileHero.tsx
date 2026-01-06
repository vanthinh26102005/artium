import Image from "next/image";
import { ProfileStats, ProfileUser } from "@domains/profile/types";
import { cn } from "@shared/lib/utils";

interface ProfileHeroProps {
  user: ProfileUser;
  stats: ProfileStats;
}

const formatStat = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`;
  if (value >= 1000) return `${Math.floor(value / 1000)}k+`;
  return value.toString();
};

export const ProfileHero = ({ user, stats }: ProfileHeroProps) => {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400" />

      <div className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-slate-100 overflow-hidden ring-2 ring-white shadow">
              <Image
                src={user.avatarUrl}
                alt={user.displayName}
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                  {user.displayName}
                </h1>
                {user.verified ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-100">
                    Verified
                  </span>
                ) : null}
              </div>
              <p className="text-slate-600 text-sm sm:text-base">@{user.username}</p>
              <p className="text-sm font-medium text-slate-700">{user.role}</p>
              <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                {user.location ? (
                  <span className="inline-flex items-center gap-1">
                    <span className="font-semibold text-slate-700">Location:</span> {user.location}
                  </span>
                ) : null}
                {user.secondaryLocation ? (
                  <span className="inline-flex items-center gap-1">
                    <span className="font-semibold text-slate-700">Also in:</span> {user.secondaryLocation}
                  </span>
                ) : null}
              </div>
              {user.headline ? (
                <p className="text-sm text-slate-600 leading-relaxed">{user.headline}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-end">
            <div className="flex items-center justify-between sm:hidden">
              <ProfileStatsBar stats={stats} className="w-full" />
            </div>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 rounded-full border border-slate-300 text-slate-800 font-semibold text-sm hover:border-slate-400 transition-colors">
                Edit Profile
              </button>
              <button className="px-4 py-2 rounded-full border border-slate-300 text-slate-800 font-semibold text-sm hover:border-slate-400 transition-colors">
                Share profile
              </button>
            </div>
          </div>
        </div>

        <div className="hidden sm:block">
          <ProfileStatsBar stats={stats} />
        </div>
      </div>
    </section>
  );
};

const ProfileStatsBar = ({
  stats,
  className,
}: {
  stats: ProfileStats;
  className?: string;
}) => {
  const entries = [
    { label: "artworks", value: stats.artworks },
    { label: "followers", value: stats.followers },
    { label: "following", value: stats.following },
    { label: "collectors", value: stats.collectors },
    { label: "works sold", value: stats.worksSold },
    { label: "testimonials", value: stats.testimonials },
  ];

  return (
    <div
      className={cn(
        "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm text-slate-700",
        className,
      )}
    >
      {entries.map((item) => (
        <div
          key={item.label}
          className="flex sm:flex-col items-center sm:items-start gap-1 sm:gap-0 text-sm"
        >
          <span className="font-semibold text-slate-900">{formatStat(item.value)}</span>
          <span className="text-slate-500">{item.label}</span>
        </div>
      ))}
    </div>
  );
};
