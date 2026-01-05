/**
 * Query to retrieve featured seller profiles
 *
 * Use Cases:
 * - Homepage featured sellers section
 * - Marketing campaigns showcasing top sellers
 * - Curated seller recommendations
 *
 * Returns only verified, active sellers marked as featured
 */
export class GetFeaturedSellerProfilesQuery {
  constructor(public readonly limit: number = 10) {}
}
