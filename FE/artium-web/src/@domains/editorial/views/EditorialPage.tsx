// next
import { Metadata } from '@/components/SEO/Metadata'

// @domains - editorial
import { EditorialAllList } from '@domains/editorial/components/EditorialAllList'
import { EditorialDiscoverBanner } from '@domains/editorial/components/EditorialDiscoverBanner'
import { EditorialHero } from '@domains/editorial/components/EditorialHero'
import { EditorialLatestRail } from '@domains/editorial/components/EditorialLatestRail'
import { useGetEditorials } from '@domains/editorial/hooks/useGetEditorials'

/**
 * Editorial landing page view.
 *
 * Responsibilities:
 * - Render the main editorial layout.
 * - Consume data from useGetEditorials hook.
 */
export const EditorialPage = () => {
  // -- data --
  const {
    heroItems,
    latestItems,
    popularItems,
    visibleAllItems,
    isLoadingMore,
    canLoadMore,
    loadMoreRef,
  } = useGetEditorials()

  // -- render --
  return (
    <>
      <Metadata
        title="Editorial | Artium"
        description="Artium editorials on market moves, galleries, and studio visits."
      />

      <div className="pb-12 lg:pb-16">
        <div className="relative left-1/2 right-1/2 -mt-20 w-screen -translate-x-1/2">
          <EditorialHero items={heroItems} />
        </div>

        <div className="mt-10 space-y-10">
          <EditorialLatestRail items={latestItems} title="Latest" />
          <EditorialLatestRail items={popularItems} title="Popular" />
          <EditorialAllList items={visibleAllItems} title="All Articles" />

          {/* load more trigger */}
          <div
            ref={loadMoreRef}
            className="px-6 pb-6 text-sm font-semibold text-slate-600 sm:px-10 lg:px-14"
          >
            {isLoadingMore && canLoadMore ? (
              'Loading more...'
            ) : !canLoadMore ? (
              <div className="py-8 text-center text-slate-500">
                You&apos;ve reached the end
              </div>
            ) : null}
          </div>

          {/* discover banner */}
          <EditorialDiscoverBanner />
        </div>
      </div>
    </>
  )
}