// next
import Image from 'next/image'
import Link from 'next/link'

// third-party
import { BadgeCheck, MapPin, Pencil, Share } from 'lucide-react'

// @shared - utils
import { cn } from '@shared/lib/utils'

// @domains - profile
import { ProfileStats, ProfileUser } from '@domains/profile/types'

type ProfileHeroProps = {
  user: ProfileUser
  stats: ProfileStats
}

const formatStat = (value: number) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`
  if (value >= 1000) return `${Math.floor(value / 1000)}k+`
  return value.toString()
}

export const ProfileHero = ({ user, stats }: ProfileHeroProps) => {
  const handleShare = async () => {
    if (typeof window === 'undefined') {
      return
    }

    const url = window.location.href
    const title = `${user.displayName} (@${user.username})`
    const text = user.headline ? user.headline : `View ${user.displayName}'s profile`

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        alert('Link copied to clipboard!')
      }
    } catch (error) {
      console.error('Failed to share profile', error)
    }
  }

  return (
    <section className="w-full py-8 font-['Inter'] lg:py-12">
      <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full flex-col items-start gap-3 lg:flex-row lg:items-center lg:gap-4">
          <div className="flex w-auto items-center justify-center p-2 lg:p-6">
            <div className="relative h-28 w-28 overflow-hidden rounded-full border border-black/10 bg-slate-100 shadow sm:h-32 sm:w-32 lg:h-36 lg:w-36">
              <Image
                src={user.avatarUrl}
                alt={user.displayName}
                fill
                sizes="144px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex-auto space-y-1 lg:flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl leading-[1.05] font-semibold text-slate-900 sm:text-[28px] lg:text-[32px]">
                {user.displayName}
              </h1>
              {user.verified ? <BadgeCheck className="h-5 w-5 text-blue-600" /> : null}
            </div>
            <p className="text-sm font-medium text-slate-600 sm:text-base">@{user.username}</p>
            {user.headline ? (
              <p className="text-base font-semibold text-slate-800 sm:text-lg">{user.headline}</p>
            ) : null}
            {user.location ? (
              <div className="inline-flex items-center gap-2 text-sm text-slate-600 sm:text-base">
                <MapPin className="h-4 w-4 text-slate-500" />
                <span>{user.location}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Desktop stats + actions */}
        <div className="hidden w-1/2 pt-0 lg:block">
          <div className="inline-flex h-[51px] w-full justify-center">
            <div className="inline-flex h-full items-center justify-end lg:w-[500px] lg:justify-center">
              <StatBlock label="artworks" value={stats.artworks} />
              <Divider />
              <StatBlock label="followers" value={stats.followers} />
              <Divider />
              <StatBlock label="following" value={stats.following} />
            </div>
          </div>
          <div className="mt-8 inline-flex h-[50px] w-full items-stretch justify-center gap-2">
            <Link
              href={`/profile/${user.username}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-slate-900 hover:shadow-md"
            >
              <Pencil className="h-4 w-4" />
              <span className="ml-1 text-[12px] font-medium lg:ml-2 lg:text-[16px]">
                Edit Profile
              </span>
            </Link>
            <button
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-slate-900 hover:shadow-md"
              aria-label="Share profile"
            >
              <Share className="h-4 w-4" />
              <span className="sr-only">Share</span>
            </button>
          </div>
        </div>

        {/* Mobile / tablet stats + actions */}
        <div className="flex w-full flex-col gap-3 lg:hidden">
          <div className="flex items-center justify-start gap-3 text-sm text-slate-600">
            <StatBlock label="artworks" value={stats.artworks} compact />
            <Divider />
            <StatBlock label="followers" value={stats.followers} compact />
            <Divider />
            <StatBlock label="following" value={stats.following} compact />
          </div>
          <div className="inline-flex h-[44px] w-full items-stretch justify-start gap-2">
            <Link
              href={`/profile/${user.username}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-slate-900 hover:shadow-sm"
            >
              <Pencil className="h-4 w-4" />
              <span className="text-[12px] font-medium">Edit Profile</span>
            </Link>
            <button
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-slate-900 hover:shadow-sm"
              aria-label="Share profile"
            >
              <Share className="h-4 w-4" />
              <span className="sr-only">Share</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

type StatBlockProps = {
  label: string
  value: number
  compact?: boolean
}

const StatBlock = ({ label, value, compact }: StatBlockProps) => (
  <div className={cn('flex flex-col items-center', compact ? 'px-2' : 'px-4')}>
    <span
      className={cn(
        compact ? 'text-base' : 'text-xl',
        'leading-tight font-semibold text-slate-900',
      )}
    >
      {formatStat(value)}
    </span>
    <span className={cn(compact ? 'text-xs' : 'text-sm', 'leading-snug text-slate-500')}>
      {label}
    </span>
  </div>
)

const Divider = () => <span className="mx-1 h-8 w-px bg-slate-300" />
