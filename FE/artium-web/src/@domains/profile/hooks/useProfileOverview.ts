import { useEffect, useMemo, useState } from 'react'

import artworkApis from '@shared/apis/artworkApis'
import profileApis, { type SellerProfilePayload } from '@shared/apis/profileApis'
import { useAuthStore } from '@domains/auth/stores/useAuthStore'
import { profileOverviewData as fallbackProfile } from '@domains/profile/constants/mockProfileData'
import {
  mapProfileOverviewData,
  resolveProfileUsername,
} from '@domains/profile/utils/profileApiMapper'
import type { ProfileOverviewData } from '@domains/profile/types'

type UseProfileOverviewOptions = {
  username?: string
}

type UseProfileOverviewResult = {
  data: ProfileOverviewData
  sellerProfile: SellerProfilePayload | null
  isLoading: boolean
  error: string | null
  resolvedUsername: string
}

export const useProfileOverview = ({
  username,
}: UseProfileOverviewOptions): UseProfileOverviewResult => {
  const authUser = useAuthStore((state) => state.user)
  const [data, setData] = useState<ProfileOverviewData | null>(null)
  const [sellerProfile, setSellerProfile] = useState<SellerProfilePayload | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  console.log('[useProfileOverview] Hook render - username:', username, 'authUser:', authUser?.id)

  useEffect(() => {
    console.log('[useProfileOverview] useEffect RUNNING - username:', username, 'authUser:', authUser?.id)
    let isActive = true

    const loadProfile = async () => {
      console.log('[useProfileOverview] loadProfile START - username:', username)
      setIsLoading(true)
      setError(null)

      try {
        let profile: SellerProfilePayload | null = null

        if (username) {
          console.log('[useProfileOverview] Fetching profile by slug:', username)
          try {
            profile = await profileApis.getSellerProfileBySlug(username)
            console.log('[useProfileOverview] Profile by slug fetched:', profile?.displayName, profile?.slug)
          } catch (err) {
            console.error('[useProfileOverview] Error fetching by slug:', err)
            throw err
          }
        } else if (authUser?.id) {
          console.log('[useProfileOverview] Fetching own profile by userId:', authUser.id)
          try {
            profile = await profileApis.getSellerProfileByUserId(authUser.id)
            console.log('[useProfileOverview] Own profile fetched successfully:', profile?.displayName)
          } catch (err) {
            console.error('[useProfileOverview] Error fetching profile by user ID:', err)
            throw err
          }
        } else {
          console.warn('[useProfileOverview] No username and no authUser.id - cannot fetch')
        }

        if (!isActive) return
        if (!profile) {
          console.error('[useProfileOverview] No profile found!')
          setSellerProfile(null)
          setData(fallbackProfile)
          setError('Profile not found.')
          return
        }

        console.log('[useProfileOverview] Profile loaded successfully, fetching related data...')
        setSellerProfile(profile)

        const [artworksResponse, momentsResponse, moodboardsResponse] = await Promise.all([
          artworkApis
            .listArtworksPaginated({
              sellerId: profile.userId,
              take: 24,
              skip: 0,
            })
            .then((response) => response)
            .catch(() => ({
              data: [],
              pagination: {
                total: 0,
                skip: 0,
                take: 0,
                totalPages: 0,
                currentPage: 0,
                hasNext: false,
                hasPrev: false,
              },
            })),
          profileApis.listUserMoments(profile.userId).catch(() => []),
          profileApis.listUserMoodboards(profile.userId).catch(() => []),
        ])

        if (!isActive) return

        const mapped = mapProfileOverviewData({
          sellerProfile: profile,
          artworks: artworksResponse.data,
          artworksTotal: artworksResponse.pagination?.total,
          moments: momentsResponse,
          moodboards: moodboardsResponse,
        })

        console.log('[useProfileOverview] Data mapped successfully for:', mapped.user.displayName)
        setData(mapped)
      } catch (fetchError) {
        if (!isActive) return
        setError(fetchError instanceof Error ? fetchError.message : 'Failed to load profile.')
        setData(fallbackProfile)
        setSellerProfile(null)
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    void loadProfile()

    return () => {
      isActive = false
    }
  }, [username, authUser?.id])

  const resolvedUsername = useMemo(
    () => resolveProfileUsername(sellerProfile, username || authUser?.username!),
    [sellerProfile, username, authUser?.username],
  )

  return {
    data: data ?? fallbackProfile,
    sellerProfile,
    isLoading,
    error,
    resolvedUsername,
  }
}

export type { UseProfileOverviewOptions, UseProfileOverviewResult }
