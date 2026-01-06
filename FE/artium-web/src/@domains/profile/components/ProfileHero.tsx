import Image from "next/image";
import { BadgeCheck, MapPin, Pencil, Share } from "lucide-react";
import { ProfileStats, ProfileUser } from "@domains/profile/types";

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
    <section className="w-full py-10 lg:py-12">
      <div className="flex w-full flex-row items-start justify-between gap-4 lg:items-center">
        <div className="flex w-full flex-col items-start gap-2 lg:flex-row lg:items-center lg:gap-4">
          <div className="flex w-auto items-center justify-center p-2 lg:p-6">
            <div className="relative h-32 w-32 lg:h-36 lg:w-36 rounded-full bg-slate-100 overflow-hidden border border-black/10 shadow">
              <Image
                src={user.avatarUrl}
                alt={user.displayName}
                fill
                sizes="144px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex-auto lg:flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-slate-900 text-[32px] leading-[1.05]">
                {user.displayName}
              </h1>
              {user.verified ? <BadgeCheck className="h-5 w-5 text-blue-600" /> : null}
            </div>
            <p className="text-slate-600 text-base font-medium">@{user.username}</p>
            {user.headline ? (
              <p className="text-lg font-semibold text-slate-800">{user.headline}</p>
            ) : null}
            {user.location ? (
              <div className="inline-flex items-center gap-2 text-base text-slate-600">
                <MapPin className="h-4 w-4 text-slate-500" />
                <span>{user.location}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="hidden w-1/2 pt-0 lg:block">
          <div className="inline-flex h-[51px] w-full justify-center">
            <div className="inline-flex h-full items-center justify-end lg:w-[500px] lg:justify-center">
              <StatBlock label="artworks" value={stats.artworks} />
              <Divider />
              <StatBlock label="followers" value={stats.followers} />
              <Divider />
              <StatBlock label="following" value={stats.following} />
            </div>
          </div>
          <div className="mt-8 w-full lg:hidden"></div>
          <div className="inline-flex h-[32px] w-full items-stretch gap-2 lg:h-[50px] lg:justify-center lg:gap-2 lg:mt-8">
            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-slate-900 hover:shadow-md lg:px-6">
              <Pencil className="h-4 w-4" />
              <span className="ml-1 text-[12px] font-medium lg:ml-2 lg:text-[16px]">Edit Profile</span>
            </button>
            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-slate-900 hover:shadow-md lg:px-6">
              <Share className="h-4 w-4" />
              <span className="sr-only">Share</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const StatBlock = ({ label, value}: { label: string; value: number }) => (
  <div className={`flex flex-col items-center px-4`}>
    <span className="text-xl font-semibold text-slate-900">{formatStat(value)}</span>
    <span className="text-sm text-slate-500">{label}</span>
  </div>
);

const Divider = () => <span className="mx-1 h-10 w-px bg-slate-300" />;
