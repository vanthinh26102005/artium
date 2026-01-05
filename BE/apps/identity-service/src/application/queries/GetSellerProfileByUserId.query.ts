/**
 * Query to retrieve a seller profile by user ID
 *
 * Use Cases:
 * - Check if user has a seller profile
 * - User accessing their own seller profile
 * - System fetching seller info for artworks
 */
export class GetSellerProfileByUserIdQuery {
  constructor(public readonly userId: string) {}
}
