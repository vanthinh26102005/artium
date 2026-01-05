/**
 * Query to retrieve a seller profile by its unique slug
 *
 * Use Cases:
 * - Public viewing seller profile pages
 * - SEO-friendly URL routing: /sellers/{slug}
 * - Checking slug availability during profile creation
 */
export class GetSellerProfileBySlugQuery {
  constructor(public readonly slug: string) {}
}
