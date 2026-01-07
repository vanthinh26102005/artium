import { MomentDetail } from "@domains/profile/types";

export const mockMomentDetail: MomentDetail = {
  id: "moment-1",
  title: "Testing brushwork and light reflections.",
  caption: "Birdie is ready for a new home. \"Beginning Again\" oil on canvas",
  mediaUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  posterUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
  mediaType: "video",
  author: {
    username: "tarakas",
    displayName: "Tara Astari",
    avatarUrl: "https://placehold.co/112x112.png?text=TA",
    verified: true,
  },
  stats: {
    likes: 2,
    comments: 0,
    shares: 0,
  },
  linkedArtwork: {
    id: "p1",
    title: "Beginning Again",
    coverUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=600&q=80",
    priceLabel: "$6,800",
    artistName: "Marian Pham",
  },
  isLiked: false,
  isSaved: false,
  createdAt: "2024-01-15T10:30:00Z",
};
