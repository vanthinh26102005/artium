import { MomentDetail } from "@domains/profile/types";
import { mockMomentDetail, mockMomentDetailImage } from "@domains/profile/constants/mockMomentDetail";
import { MOMENTS } from "@domains/profile/constants/moments";

/**
 * Hook to fetch moment details
 *
 * TODO: Replace with TanStack React Query when API is ready
 *
 * Example with React Query:
 * ```ts
 * import { useQuery } from '@tanstack/react-query'
 * import { profileApis } from '@shared/apis/profileApis'
 *
 * export const useGetMomentDetails = (momentId: string) => {
 *   return useQuery({
 *     queryKey: ['getMomentDetails', momentId],
 *     queryFn: () => profileApis.getMomentDetails(momentId),
 *     enabled: !!momentId,
 *   })
 * }
 * ```
 */
export const useGetMomentDetails = (momentId: string): {
  data: MomentDetail;
  isLoading: boolean;
  error: Error | null;
} => {
  // Mock implementation - returns mock data based on momentId
  // In real implementation, this would use React Query to fetch from API

  // Find the moment in MOMENTS array to determine type
  const moment = MOMENTS.find((m) => m.id === momentId);

  // If found and it's an image type, return image mock data
  // Otherwise return video mock data
  const mockData = moment?.type === "image" ? mockMomentDetailImage : mockMomentDetail;

  return {
    data: mockData,
    isLoading: false,
    error: null,
  };
};

// Export queryKey for cache invalidation when using React Query
export const getMomentDetailsQueryKey = (momentId: string) => ['getMomentDetails', momentId];
