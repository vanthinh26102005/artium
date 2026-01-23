// react
import { useState } from 'react'

// internal - components
import { Metadata } from '@/components/SEO/Metadata'

// @domains - profile
import { ArtworksSection } from '@domains/profile/components/ArtworksSection'
import { MomentsSection } from '@domains/profile/components/MomentsSection'
import { MoodboardsSection } from '@domains/profile/components/MoodboardsSection'
import { ProfileAboutSection } from '@domains/profile/components/ProfileAboutSection'
import { ProfileHero } from '@domains/profile/components/ProfileHero'
import { ProfileSalesStatsSection } from '@domains/profile/components/ProfileSalesStatsSection'
import { ProfileTabs } from '@domains/profile/components/ProfileTabs'
import { PROFILE_TABS } from '@domains/profile/constants/profileTabs'
import { useProfileDraftData } from '@domains/profile/hooks/useProfileDraftData'
import { useProfileOverview } from '@domains/profile/hooks/useProfileOverview'
import { ProfileTabKey } from '@domains/profile/types'

type ProfilePageViewProps = {
  username?: string | string[]
}

export const ProfilePageView = ({ username: _username }: ProfilePageViewProps) => {
  const [activeTab, setActiveTab] = useState<ProfileTabKey>('overview')

  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username
  const { data: baseData, isLoading, error, resolvedUsername } = useProfileOverview({
    username: usernameFromRoute,
  })
  const profileData = useProfileDraftData(baseData)
  const pageTitle = `${profileData.user.displayName} (@${resolvedUsername}) | Artium`
  const baseHref = `/profile/${resolvedUsername}`

  const renderTabContent = () => {
    switch (activeTab) {
      case 'artworks':
        return <ArtworksSection artworks={profileData.artworks} showSeeAll={false} />
      case 'moments':
        return <MomentsSection moments={profileData.moments} showSeeAll={false} />
      case 'moodboards':
        return (
          <MoodboardsSection
            moodboards={profileData.moodboards}
            detailBaseHref={`${baseHref}/moodboards`}
          />
        )
      case 'overview':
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
        )
    }
  }

  return (
    <>
      <Metadata title={pageTitle} />
      <div className="space-y-4">
        <div className="container">
          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Loading profile...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-600">
              {error}
            </div>
          ) : (
            <ProfileHero user={profileData.user} stats={profileData.stats} />
          )}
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
        <div className="container px-4 py-6 sm:px-6">{renderTabContent()}</div>
      </div>
    </>
  )
}
