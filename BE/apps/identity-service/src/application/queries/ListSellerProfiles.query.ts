/**
 * Query to list seller profiles with filters and pagination
 *
 * Use Cases:
 * - Public browsing all sellers
 * - Admin viewing all seller profiles
 * - Search/filter sellers by location, type, verification status
 * - Featured sellers on homepage
 *
 * Supports:
 * - Filtering by profileType, isActive, isVerified, isFeatured, location
 * - Full-text search on displayName and bio
 * - Pagination with skip/take
 * - Sorting by various fields
 */
export class ListSellerProfilesQuery {
  constructor(
    public readonly filters: {
      profileType?: string;
      isActive?: boolean;
      isVerified?: boolean;
      isFeatured?: boolean;
      location?: string;
      searchQuery?: string;
    },
    public readonly skip: number = 0,
    public readonly take: number = 20,
    public readonly sortBy: string = 'createdAt',
    public readonly sortOrder: 'ASC' | 'DESC' = 'DESC',
  ) {}
}
