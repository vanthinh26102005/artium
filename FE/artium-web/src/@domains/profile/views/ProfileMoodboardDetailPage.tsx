// next
import Image from "next/image";

// third-party
import { MoreHorizontal } from "lucide-react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { ProfileArtworkCard } from "@domains/profile/components/ProfileArtworkCard";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";

type ProfileMoodboardDetailPageViewProps = {
  username?: string | string[];
  moodboardId?: string | string[];
};

export const ProfileMoodboardDetailPageView = ({
  username: _username,
  moodboardId: _moodboardId,
}: ProfileMoodboardDetailPageViewProps) => {
  const profileData = useProfileDraftData(profileOverviewData);
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const moodboardIdFromRoute = Array.isArray(_moodboardId) ? _moodboardId[0] : _moodboardId;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const moodboard =
    profileData.moodboards.find((board) => board.id === moodboardIdFromRoute) ||
    profileData.moodboards[0];
  const artworks = profileData.artworks.slice(0, 8);
  const featuringArtist = artworks[0]?.artistName;
  const featuringSuffix = artworks.length > 1 ? " and 1 other" : "";
  const pageTitle = `${moodboard?.title || "Moodboard"} | ${profileData.user.displayName}`;

  return (
    <>
      <Metadata title={pageTitle} />
      <div className="min-h-screen bg-white">
        <div className="container py-10">
          <div className="relative">
            <button
              type="button"
              className="absolute right-0 top-0 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
              aria-label="More options"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                Moodboard
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">
                {moodboard?.title || "Moodboard"}
              </h1>
              <div className="mt-4 flex items-center justify-center gap-3 text-sm text-slate-600">
                <div className="relative h-8 w-8 overflow-hidden rounded-full bg-slate-200">
                  <Image
                    src={moodboard?.authorAvatarUrl || profileData.user.avatarUrl}
                    alt={moodboard?.author || profileData.user.displayName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
                <span className="font-semibold text-slate-800">
                  {moodboard?.author || profileData.user.displayName}
                </span>
              </div>
              {featuringArtist ? (
                <p className="mt-2 text-xs text-slate-500">
                  Featuring {featuringArtist}
                  {featuringSuffix}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-slate-400">@{resolvedUsername}</p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {artworks.map((artwork) => (
              <ProfileArtworkCard
                key={artwork.id}
                artwork={artwork}
                artist={profileData.user}
                showPrice={false}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
