import { Artwork, User } from "@shared/types";

export type ProfileTabKey = "overview" | "artworks" | "moments" | "moodboards";

export type ProfileStats = {
  artworks: number;
  followers: number;
  following: number;
  collectors: number;
  worksSold: number;
  testimonials: number;
};

export type ProfileUser = User & {
  role?: string;
  location?: string;
  secondaryLocation?: string;
  verified?: boolean;
  headline?: string;
};

export type ProfileArtwork = Artwork & {
  medium?: string;
  dimensions?: string;
  actionLabel?: string;
  isSold?: boolean;
};

export type ProfileMoment = {
  id: string;
  title: string;
  imageUrl: string;
  mediaType?: "image" | "video";
  likes: number;
  comments: number;
  shares: number;
};

export type MomentDetailAuthor = {
  username: string;
  displayName: string;
  avatarUrl: string;
  verified: boolean;
};

export type MomentDetailArtwork = {
  id: string;
  title: string;
  coverUrl: string;
  priceLabel: string;
  artistName: string;
};

export type MomentDetailStats = {
  likes: number;
  comments: number;
  shares: number;
};

export type MomentDetail = {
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
};

export type MomentCommentAuthor = {
  username: string;
  displayName: string;
  avatarUrl: string;
};

export type MomentComment = {
  id: string;
  author: MomentCommentAuthor;
  content: string;
  createdAt: string;
};

export type ProfileMoodboard = {
  id: string;
  title: string;
  author: string;
  featuredArtist?: string;
  coverUrl: string;
  secondaryCoverUrl?: string;
  isPrivate?: boolean;
};

export type ProfileOverviewData = {
  user: ProfileUser;
  stats: ProfileStats;
  artworks: ProfileArtwork[];
  moments: ProfileMoment[];
  moodboards: ProfileMoodboard[];
};
