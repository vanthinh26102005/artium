/**
 * Query to retrieve a seller profile by its unique profile ID
 *
 * Use Cases:
 * - Admin viewing seller profile details
 * - Seller viewing their own profile
 * - System fetching profile for updates
 */
export class GetSellerProfileByIdQuery {
  constructor(public readonly profileId: string) {}
}
