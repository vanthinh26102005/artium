// next
import { useRouter } from 'next/router'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'

// third-party
import { Bookmark, Heart, Share2 } from 'lucide-react'

// internal - components
import { Metadata } from '@/components/SEO/Metadata'

// @shared - components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@shared/components/ui/Accordion'

// @domains - profile
import { MediaViewer } from '@domains/profile/components/MediaViewer'
import profileApis from '@shared/apis/profileApis'
import { useProfileOverview } from '@domains/profile/hooks/useProfileOverview'
import { mapMomentToProfileDetail } from '@domains/profile/utils/profileApiMapper'
import type { Moment } from '@domains/profile/constants/moments'

type ProfileMomentDetailPageViewProps = {
  username?: string | string[]
  momentId?: string | string[]
}

export const ProfileMomentDetailPageView = ({
  username: _username,
  momentId: _momentId,
}: ProfileMomentDetailPageViewProps) => {
  const router = useRouter()
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username
  const { data: baseData, isLoading, error, resolvedUsername } = useProfileOverview({
    username: usernameFromRoute,
  })
  const profileData = baseData
  const momentId = Array.isArray(_momentId) ? _momentId[0] : _momentId
  const [moment, setMoment] = useState<Moment | null>(null)
  const [momentLoading, setMomentLoading] = useState(false)
  const baseHref = `/profile/${resolvedUsername}/moments`

  const hasArtwork = moment?.artworkPreview !== undefined

  useEffect(() => {
    let isActive = true

    const loadMoment = async () => {
      if (!momentId) {
        setMoment(null)
        return
      }

      setMomentLoading(true)

      try {
        const response = await profileApis.getMoment(momentId)
        if (!isActive) return
        if (!response) {
          setMoment(null)
          return
        }
        setMoment(mapMomentToProfileDetail(response, profileData.user))
      } catch {
        if (!isActive) return
        setMoment(null)
      } finally {
        if (isActive) {
          setMomentLoading(false)
        }
      }
    }

    void loadMoment()

    return () => {
      isActive = false
    }
  }, [momentId, profileData.user])

  if (!momentId) {
    return null
  }

  if (isLoading || momentLoading) {
    return (
      <div className="min-h-screen bg-slate-100">
        <div className="container space-y-6 py-10">
          <h1 className="text-2xl font-semibold text-slate-900">Loading moment...</h1>
        </div>
      </div>
    )
  }

  if (error || !moment) {
    return (
      <div className="min-h-screen bg-slate-100">
        <div className="container space-y-6 py-10">
          <h1 className="text-2xl font-semibold text-slate-900">
            {error ? 'Failed to load moment' : 'Moment not found'}
          </h1>
          <p className="text-slate-600">
            The moment you are looking for does not exist or has been removed.
          </p>
          <Link href={baseHref} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            Back to Moments
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <Metadata title={`${moment.author.name} | Moment`} />
      <div className="min-h-screen bg-slate-100">
        <div className="container space-y-6 py-6 lg:py-10">
          <header className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Back
            </button>
          </header>

          <div className="mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <div className="grid lg:grid-cols-2">
              <div className="border-slate-200 bg-slate-900 p-4 sm:p-6 lg:border-r">
                <div className="overflow-hidden rounded-2xl bg-black shadow-sm">
                  <div className="relative h-[40vh] min-h-[280px] sm:h-[45vh] lg:h-[500px]">
                    <MediaViewer moment={moment} />
                  </div>
                </div>
              </div>

              <div className="relative flex h-full flex-col overflow-hidden">
                <div className="space-y-6 p-6 pb-24 sm:p-8">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 overflow-hidden rounded-full bg-slate-200">
                      <Image
                        src={moment.author.avatarUrl}
                        alt={moment.author.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-slate-900">{moment.author.name}</p>
                      <p className="text-sm text-slate-500">@{moment.author.username}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-lg leading-snug font-medium text-slate-900">
                      {moment.caption}
                    </p>
                    <div className="inline-flex items-center divide-x divide-slate-200 rounded-full border border-slate-200 bg-white">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 transition-colors first:rounded-l-full hover:bg-slate-50"
                      >
                        <Heart className="h-4 w-4" />
                        <span>{moment.likes ?? 0}</span>
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Bookmark className="h-4 w-4" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors last:rounded-r-full hover:bg-slate-50"
                      >
                        <Share2 className="h-4 w-4" />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 max-h-full overflow-y-auto">
                  <Accordion
                    type="single"
                    collapsible
                    defaultValue={hasArtwork ? 'artwork' : undefined}
                    className="space-y-3 rounded-t-[28px] border-t border-slate-200 bg-slate-50 px-4 pt-3 pb-5 sm:px-6"
                  >
                    <AccordionItem
                      value="artwork"
                      className="flex flex-col-reverse rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <AccordionTrigger className="bg-white px-4 py-4 text-base font-semibold text-slate-900 hover:bg-slate-50 data-[state=open]:border-t data-[state=open]:border-slate-200 sm:px-6">
                        Artwork
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pt-4 pb-4 sm:px-6">
                        {moment.artworkPreview ? (
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <div className="relative h-40 w-40 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                              <Image
                                src={moment.artworkPreview.imageUrl}
                                alt={moment.artworkPreview.title}
                                fill
                                sizes="160px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="text-lg font-semibold text-slate-900">
                                {moment.artworkPreview.title}
                              </p>
                              <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                                <span className="relative h-6 w-6 overflow-hidden rounded-full bg-slate-200">
                                  <Image
                                    src={moment.author.avatarUrl}
                                    alt={moment.author.name}
                                    fill
                                    sizes="24px"
                                    className="object-cover"
                                  />
                                </span>
                                <span>{moment.author.name}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-slate-500">
                            No artwork linked to this moment yet.
                          </p>
                        )}
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem
                      value="comments"
                      className="flex flex-col-reverse rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <AccordionTrigger className="bg-white px-4 py-4 text-base font-semibold text-slate-900 hover:bg-slate-50 data-[state=open]:border-t data-[state=open]:border-slate-200 sm:px-6">
                        Comments
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pt-4 pb-4 sm:px-6">
                        <div className="mb-4 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
                          Comments are coming soon.
                        </div>
                        <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3">
                          <div className="relative h-8 w-8 overflow-hidden rounded-full bg-slate-200">
                            <Image
                              src={profileData.user.avatarUrl}
                              alt={profileData.user.displayName}
                              fill
                              sizes="32px"
                              className="object-cover"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Respond with your thoughts..."
                            className="flex-1 bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400"
                          />
                          <button
                            type="button"
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                          >
                            Post
                          </button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
