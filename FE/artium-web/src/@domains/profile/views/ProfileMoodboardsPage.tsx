// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { MoodboardsSection } from "@domains/profile/components/MoodboardsSection";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";

type ProfileMoodboardsPageViewProps = {
  username?: string | string[];
};

export const ProfileMoodboardsPageView = ({ username: _username }: ProfileMoodboardsPageViewProps) => {
  const profileData = useProfileDraftData(profileOverviewData);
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
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.2] text-kokushoku-black lg:text-[28px]">
                Moodboards
              </h2>
              <p className="text-sm text-slate-500">All moodboards by this artist</p>
            </div>
            <button className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-slate-400">
              Create Moodboard
            </button>
          </div>
          <MoodboardsSection
            moodboards={profileData.moodboards}
            showSeeAll={false}
            title=""
            subtitle=""
            size="large"
            detailBaseHref={`${baseHref}/moodboards`}
          />
        </div>
      </div>
    </>
  );
};
