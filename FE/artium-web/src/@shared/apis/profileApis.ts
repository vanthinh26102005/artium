import { apiFetch } from '@shared/services/apiClient'

type SellerProfilePayload = {
  profileId: string
  userId: string
  profileType?: string
  displayName: string
  slug: string
  bio?: string | null
  profileImageUrl?: string | null
  coverImageUrl?: string | null
  websiteUrl?: string | null
  location?: string | null
  instagramUrl?: string | null
  facebookUrl?: string | null
  twitterUrl?: string | null
  linkedinUrl?: string | null
  businessPhone?: string | null
  businessAddress?: {
    line1?: string | null
    line2?: string | null
    city?: string | null
    state?: string | null
    postalCode?: string | null
    country?: string | null
  } | null
  stripeOnboardingComplete?: boolean
  paypalOnboardingComplete?: boolean
  isActive?: boolean
  isVerified?: boolean
  soldArtworkCount?: number
  totalSales?: string
  averageRating?: string | null
  isFeatured?: boolean
  metaDescription?: string | null
  tagIds?: string[] | null
  createdAt?: string
  updatedAt?: string
}

type UpdateSellerProfileInput = {
  profileType?: string
  displayName?: string
  slug?: string
  bio?: string | null
  profileImageUrl?: string | null
  coverImageUrl?: string | null
  websiteUrl?: string | null
  location?: string | null
  instagramUrl?: string | null
  facebookUrl?: string | null
  twitterUrl?: string | null
  linkedinUrl?: string | null
  businessRegistration?: string | null
  taxId?: string | null
  businessPhone?: string | null
  businessAddress?: {
    line1?: string | null
    line2?: string | null
    city?: string | null
    state?: string | null
    postalCode?: string | null
    country?: string | null
  } | null
  isActive?: boolean
  metaDescription?: string | null
  tagIds?: string[] | null
}

type UpdateSellerProfileResponse = {
  success: boolean
  message: string
  sellerProfile: SellerProfilePayload
}

type MomentApiItem = {
  id: string
  userId: string
  mediaUrl: string
  mediaType: 'image' | 'video'
  thumbnailUrl?: string | null
  caption?: string | null
  isPinned: boolean
  isArchived: boolean
  expiresAt?: string | null
  viewCount: number
  likeCount: number
  commentCount: number
  location?: string | null
  hashtags?: string[] | null
  durationSeconds?: number | null
  createdAt: string
  updatedAt?: string | null
}

type MoodboardApiItem = {
  id: string
  userId: string
  title: string
  description?: string | null
  coverImageUrl?: string | null
  isPrivate: boolean
  artworkCount: number
  likeCount: number
  viewCount: number
  shareCount: number
  isCollaborative: boolean
  collaboratorIds?: string[] | null
  tags?: string[] | null
  displayOrder: number
  createdAt: string
  updatedAt?: string | null
}

const buildQuery = (params?: Record<string, string | number | boolean | null | undefined>) => {
  if (!params) return ''
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  )
  if (entries.length === 0) return ''
  const query = new URLSearchParams(entries.map(([key, value]) => [key, String(value)]))
  return `?${query.toString()}`
}

export const profileApis = {
  getSellerProfileBySlug: (slug: string) =>
    apiFetch<SellerProfilePayload>(`/identity/seller-profiles/slug/${slug}`, {
      auth: false,
      cache: 'no-store',
    }),
  getSellerProfileByUserId: (userId: string) =>
    apiFetch<SellerProfilePayload>(`/identity/seller-profiles/user/${userId}`, {
      auth: true,
      cache: 'no-store',
    }),
  updateSellerProfile: (profileId: string, input: UpdateSellerProfileInput) =>
    apiFetch<UpdateSellerProfileResponse>(`/identity/seller-profiles/${profileId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  listUserMoments: (userId: string, options?: { skip?: number; take?: number; includeArchived?: boolean }) =>
    apiFetch<MomentApiItem[]>(`/community/moments/user/${userId}${buildQuery(options)}`, {
      auth: false,
      cache: 'no-store',
    }),
  getMoment: (momentId: string) =>
    apiFetch<MomentApiItem | null>(`/community/moments/${momentId}`, {
      auth: false,
      cache: 'no-store',
    }),
  listUserMoodboards: (userId: string, options?: { skip?: number; take?: number; includePrivate?: boolean }) =>
    apiFetch<MoodboardApiItem[]>(
      `/community/moodboards/user/${userId}${buildQuery(options)}`,
      {
        auth: false,
        cache: 'no-store',
      },
    ),
  getMoodboard: (moodboardId: string) =>
    apiFetch<MoodboardApiItem | null>(`/community/moodboards/${moodboardId}`, {
      auth: false,
      cache: 'no-store',
    }),
}

export type {
  SellerProfilePayload,
  UpdateSellerProfileInput,
  UpdateSellerProfileResponse,
  MomentApiItem,
  MoodboardApiItem,
}

export default profileApis
