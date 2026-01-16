// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { ProfileArtworkCard } from "@domains/profile/components/ProfileArtworkCard";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";

type ProfileArtworksPageViewProps = {
  username?: string | string[];
};

export const ProfileArtworksPageView = ({ username: _username }: ProfileArtworksPageViewProps) => {
  // -- derived --
  const profileData = useProfileDraftData(profileOverviewData);
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Artworks`;
  const baseHref = `/profile/${resolvedUsername}`;

  // -- render --
  return (
    <>
      <Metadata title={pageTitle} />
      <div className="space-y-4">
        <div className="container">
          <ProfileHero user={profileData.user} stats={profileData.stats} />
        </div>
        <div className="container">
          <ProfileTabs
            tabs={PROFILE_TABS}
            activeTab="artworks"
            tabHrefs={{
              overview: baseHref,
              artworks: `${baseHref}/artworks`,
              moments: `${baseHref}/moments`,
              moodboards: `${baseHref}/moodboards`,
            }}
          />
        </div>
        <div className="container py-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.2] text-kokushoku-black lg:text-[28px]">
                Artworks
              </h2>
              <p className="text-sm text-slate-500">All artworks by this artist</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {profileData.artworks.map((artwork) => (
              <ProfileArtworkCard
                key={artwork.id}
                artwork={artwork}
                artist={profileData.user}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
