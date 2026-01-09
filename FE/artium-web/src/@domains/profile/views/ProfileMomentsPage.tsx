// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { MomentsSection } from "@domains/profile/components/MomentsSection";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";

type ProfileMomentsPageViewProps = {
  username?: string | string[];
};

export const ProfileMomentsPageView = ({ username: _username }: ProfileMomentsPageViewProps) => {
  const profileData = useProfileDraftData(profileOverviewData);
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Moments`;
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
            activeTab="moments"
            tabHrefs={{
              overview: baseHref,
              artworks: `${baseHref}/artworks`,
              moments: `${baseHref}/moments`,
              moodboards: `${baseHref}/moodboards`,
            }}
          />
        </div>
        <div className="container py-6">
          <MomentsSection
            moments={profileData.moments}
            showSeeAll={false}
            title="Moments"
            subtitle="All moments by this artist"
          />
        </div>
      </div>
    </>
  );
};
