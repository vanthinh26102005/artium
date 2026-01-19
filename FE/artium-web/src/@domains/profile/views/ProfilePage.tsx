// react
import { useState } from "react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { ArtworksSection } from "@domains/profile/components/ArtworksSection";
import { MomentsSection } from "@domains/profile/components/MomentsSection";
import { MoodboardsSection } from "@domains/profile/components/MoodboardsSection";
import { ProfileAboutSection } from "@domains/profile/components/ProfileAboutSection";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileSalesStatsSection } from "@domains/profile/components/ProfileSalesStatsSection";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";
import { ProfileTabKey } from "@domains/profile/types";

type ProfilePageViewProps = {
  username?: string | string[];
};

export const ProfilePageView = ({ username: _username }: ProfilePageViewProps) => {
  const [activeTab, setActiveTab] = useState<ProfileTabKey>("overview");

  // Placeholder for future data fetching by username.
  const profileData = useProfileDraftData(profileOverviewData);

  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Artium`;
  const baseHref = `/profile/${resolvedUsername}`;

  const renderTabContent = () => {
    switch (activeTab) {
      case "artworks":
        return <ArtworksSection artworks={profileData.artworks} showSeeAll={false} />;
      case "moments":
        return <MomentsSection moments={profileData.moments} showSeeAll={false} />;
      case "moodboards":
        return (
          <MoodboardsSection
            moodboards={profileData.moodboards}
            detailBaseHref={`${baseHref}/moodboards`}
          />
        );
      case "overview":
      default:
        return (
          <div className="space-y-8">
            <ArtworksSection
              artworks={profileData.artworks}
              limit={5}
              seeAllHref={`${baseHref}/artworks`}
            />
            <MomentsSection
              moments={profileData.moments}
              limit={6}
              seeAllHref={`${baseHref}/moments`}
              detailBaseHref={`${baseHref}/moments`}
            />
            <MoodboardsSection
              moodboards={profileData.moodboards}
              seeAllHref={`${baseHref}/moodboards`}
              detailBaseHref={`${baseHref}/moodboards`}
            />
            <ProfileAboutSection
              about={profileData.about}
              editHref={`/profile/${resolvedUsername}/edit`}
            />
            <ProfileSalesStatsSection
              displayName={profileData.user.displayName}
              stats={profileData.salesStats}
            />
          </div>
        );
    }
  };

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
            activeTab={activeTab}
            onTabChange={setActiveTab}
            tabHrefs={{
              overview: baseHref,
              artworks: `${baseHref}/artworks`,
              moments: `${baseHref}/moments`,
              moodboards: `${baseHref}/moodboards`,
            }}
          />
        </div>
        <div className="container py-6 px-4 sm:px-6">
          {renderTabContent()}
        </div>
      </div>
    </>
  );
};
