import { Metadata } from "@/components/SEO/Metadata";
import { MoodboardsSection } from "@domains/profile/components/MoodboardsSection";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";

interface ProfileMoodboardsPageViewProps {
  username?: string | string[];
}

export const ProfileMoodboardsPageView = ({ username: _username }: ProfileMoodboardsPageViewProps) => {
  const profileData = profileOverviewData;
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Moodboards`;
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
            activeTab="moodboards"
            tabHrefs={{
              overview: baseHref,
              artworks: `${baseHref}/artworks`,
              moments: `${baseHref}/moments`,
              moodboards: `${baseHref}/moodboards`,
            }}
          />
        </div>
        <div className="container py-6">
          <MoodboardsSection
            moodboards={profileData.moodboards}
            showSeeAll={false}
            title="Moodboards"
            subtitle="All moodboards by this artist"
          />
        </div>
      </div>
    </>
  );
};
