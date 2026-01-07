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
  mediaType?: "image" | "video";
  likes: number;
  comments: number;
  shares: number;
}

export interface MomentDetailAuthor {
  username: string;
  displayName: string;
  avatarUrl: string;
  verified: boolean;
}

export interface MomentDetailArtwork {
  id: string;
  title: string;
  coverUrl: string;
  priceLabel: string;
  artistName: string;
}

export interface MomentDetailStats {
  likes: number;
  comments: number;
  shares: number;
}

export interface MomentDetail {
  id: string;
  title: string;
  caption: string;
  mediaUrl: string;
  posterUrl?: string;
  mediaType: "image" | "video";
  author: MomentDetailAuthor;
  stats: MomentDetailStats;
  linkedArtwork?: MomentDetailArtwork;
  isLiked: boolean;
  isSaved: boolean;
  createdAt: string;
}

export interface MomentComment {
  id: string;
  author: {
    username: string;
    displayName: string;
    avatarUrl: string;
  };
  content: string;
  createdAt: string;
}

export interface ProfileMoodboard {
  id: string;
  title: string;
  author: string;
  featuredArtist?: string;
  coverUrl: string;
  secondaryCoverUrl?: string;
  isPrivate?: boolean;
}

export interface ProfileOverviewData {
  user: ProfileUser;
  stats: ProfileStats;
  artworks: ProfileArtwork[];
  moments: ProfileMoment[];
  moodboards: ProfileMoodboard[];
}
