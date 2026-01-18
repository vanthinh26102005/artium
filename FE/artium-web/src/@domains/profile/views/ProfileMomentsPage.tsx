// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @domains - profile
import { ProfileMomentsMasonry } from "@domains/profile/components/ProfileMomentsMasonry";
import { ProfileHero } from "@domains/profile/components/ProfileHero";
import { ProfileTabs } from "@domains/profile/components/ProfileTabs";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { PROFILE_TABS } from "@domains/profile/constants/profileTabs";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";
import { MOMENTS } from "@domains/profile/constants/moments";

type ProfileMomentsPageViewProps = {
  username?: string | string[];
};

export const ProfileMomentsPageView = ({ username: _username }: ProfileMomentsPageViewProps) => {
  const profileData = useProfileDraftData(profileOverviewData);
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = usernameFromRoute || profileData.user.username;
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Moments`;
  const baseHref = `/profile/${resolvedUsername}`;
  const momentsByUser = MOMENTS.filter((moment) => moment.author.username === resolvedUsername);
  const useProfileBaseHref = momentsByUser.length > 0;
  const moments = useProfileBaseHref ? momentsByUser : MOMENTS;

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
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.2] text-kokushoku-black lg:text-[28px]">
                Moments
              </h2>
              <p className="text-sm text-slate-500">All moments by this artist</p>
            </div>
          </div>
          <ProfileMomentsMasonry
            moments={moments}
            hrefBase={useProfileBaseHref ? `${baseHref}/moments` : undefined}
          />
        </div>
      </div>
    </>
  );
};
