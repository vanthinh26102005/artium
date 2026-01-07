import { Artwork, User } from "@shared/types";

export type ProfileTabKey = "overview" | "artworks" | "moments" | "moodboards";

export interface ProfileStats {
  artworks: number;
  followers: number;
  following: number;
  collectors: number;
  worksSold: number;
  testimonials: number;
}

export interface ProfileUser extends User {
  role?: string;
  location?: string;
  secondaryLocation?: string;
  verified?: boolean;
  headline?: string;
}

export interface ProfileArtwork extends Artwork {
  medium?: string;
  dimensions?: string;
  actionLabel?: string;
  isSold?: boolean;
}

export interface ProfileMoment {
  id: string;
  title: string;
  imageUrl: string;
  likes: number;
  comments: number;
  shares: number;
}

export interface ProfileMoodboard {
  id: string;
  title: string;
  author: string;
  authorAvatarUrl?: string;
  featuredArtist?: string;
  coverUrl: string;
  secondaryCoverUrl?: string;
  artworkCoverUrls?: string[];
  isPrivate?: boolean;
}

export interface ProfileSalesPoint {
  label: string;
  value: number;
}

export interface ProfileSalesStats {
  averagePrice: number;
  medianPrice: number;
  currency: string;
  recentSales: ProfileSalesPoint[];
}

export interface ProfileAbout {
  biography: string;
  websiteUrl: string;
  instagram: string;
  twitter: string;
  profileCategories: string[];
  roles: string[];
  artisticVibes: string[];
  artisticValues: string[];
  artisticMediums: string[];
  connectionAffiliations: string;
  connectionSeenAt: string;
  connectionCurrently: string;
  inspireVibes: string[];
  inspireValues: string[];
  inspireMediums: string[];
}

export interface ProfileOverviewData {
  user: ProfileUser;
  stats: ProfileStats;
  salesStats: ProfileSalesStats;
  about: ProfileAbout;
  artworks: ProfileArtwork[];
  moments: ProfileMoment[];
  moodboards: ProfileMoodboard[];
}
