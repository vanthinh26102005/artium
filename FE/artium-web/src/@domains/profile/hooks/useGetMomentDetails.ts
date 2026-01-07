import { MomentDetail } from "@domains/profile/types";
import { mockMomentDetail } from "@domains/profile/constants/mockMomentDetail";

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
  // Mock implementation - returns mock data immediately
  // In real implementation, this would use React Query to fetch from API

  return {
    data: mockMomentDetail,
    isLoading: false,
    error: null,
  };
};

// Export queryKey for cache invalidation when using React Query
export const getMomentDetailsQueryKey = (momentId: string) => ['getMomentDetails', momentId];
