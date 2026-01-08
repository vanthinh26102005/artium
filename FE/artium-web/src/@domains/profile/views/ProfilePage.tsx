// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { ArtworksSection } from "@domains/profile/components/ArtworksSection";
import { MomentsSection } from "@domains/profile/components/MomentsSection";
import { MoodboardsSection } from "@domains/profile/components/MoodboardsSection";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";

type ProfilePageViewProps = {
  username?: string | string[];
};

export const ProfilePageView = ({ username: _username }: ProfilePageViewProps) => {
  const profileData = profileOverviewData;

  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Artium`;
  const baseHref = `/profile/${resolvedUsername}`;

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
            activeTab="overview"
            tabHrefs={{
              overview: baseHref,
              artworks: `${baseHref}/artworks`,
              moments: `${baseHref}/moments`,
              moodboards: `${baseHref}/moodboards`,
            }}
          />
        </div>
        <div className="container py-6">
          <div className="space-y-8 lg:space-y-10">
            <ArtworksSection
              artworks={profileData.artworks}
              limit={5}
              seeAllHref={`${baseHref}/artworks`}
              className="px-4 sm:px-0"
            />
            <MomentsSection
              moments={profileData.moments}
              limit={6}
              seeAllHref={`${baseHref}/moments`}
              detailBaseHref={`${baseHref}/moments`}
              className="px-4 sm:px-0"
            />
            <MoodboardsSection
              moodboards={profileData.moodboards}
              seeAllHref={`${baseHref}/moodboards`}
              className="px-4 sm:px-0"
            />
          </div>
        </div>
      </div>
    </>
  );
};
