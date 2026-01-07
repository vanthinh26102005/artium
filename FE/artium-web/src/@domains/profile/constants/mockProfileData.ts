import { ProfileOverviewData } from "@domains/profile/types";

export const profileOverviewData: ProfileOverviewData = {
  user: {
    username: "tarakas",
    displayName: "Tara Astari Kasenda",
    bio: "Textural, vibrant narratives that blend figurative forms with bold palettes.",
    avatarUrl: "https://placehold.co/112x112.png?text=TA",
    role: "Artist",
    location: "Jakarta, Indonesia",
    secondaryLocation: "Paris",
    verified: true,
    headline: "Upcoming show @: Silhouettes in motion | 2023",
  },
  stats: {
    artworks: 999000,
    followers: 999000,
    following: 999000,
    collectors: 999000,
    worksSold: 999000,
    testimonials: 999000,
  },
  artworks: [
    {
      id: "p1",
      title: "Silhouettes in Motion",
      artistName: "Tara Astari Kasenda",
      priceLabel: "$6,800",
      coverUrl:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      likesCount: 154,
      medium: "Acrylic on canvas",
      dimensions: "36.02in x 36.02in",
      actionLabel: "Buy now",
    },
    {
      id: "p2",
      title: "Color Bloom",
      artistName: "Tara Astari Kasenda",
      priceLabel: "$4,200",
      coverUrl:
        "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
      likesCount: 98,
      medium: "Oil and mixed media",
      dimensions: "27.56in x 35.43in",
      actionLabel: "Buy now",
    },
    {
      id: "p3",
      title: "Monochrome Dream",
      artistName: "Tara Astari Kasenda",
      priceLabel: "$2,400",
      coverUrl:
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
      likesCount: 126,
      medium: "Charcoal and oil on canvas",
      dimensions: "15.75in x 23.62in",
      actionLabel: "Send offer",
    },
    {
      id: "p4",
      title: "Fragments of Light",
      artistName: "Tara Astari Kasenda",
      priceLabel: "$3,800",
      coverUrl:
        "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
      likesCount: 205,
      medium: "Oil on canvas",
      dimensions: "30.00in x 30.00in",
      actionLabel: "Buy now",
      isSold: true,
    },
    {
      id: "p5",
      title: "Everyday Wonders",
      artistName: "Tara Astari Kasenda",
      priceLabel: "$1,850",
      coverUrl:
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
      likesCount: 88,
      medium: "Mixed media on board",
      dimensions: "11.81in x 11.81in",
      actionLabel: "Send offer",
    },
    {
      id: "p6",
      title: "Midnight Flora",
      artistName: "Tara Astari Kasenda",
      priceLabel: "$5,100",
      coverUrl:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      likesCount: 174,
      medium: "Oil on canvas",
      dimensions: "28.00in x 28.00in",
      actionLabel: "Buy now",
    },
  ],
  moments: [
    {
      id: "m1",
      title: "New layer studies for the weekend series.",
      imageUrl:
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80",
      likes: 12,
      comments: 1,
      shares: 0,
    },
    {
      id: "m2",
      title: "First pass on a botanical collage.",
      imageUrl:
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
      likes: 8,
      comments: 2,
      shares: 0,
    },
    {
      id: "m3",
      title: "Sketchbook warmups before the studio day.",
      imageUrl:
        "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
      likes: 14,
      comments: 0,
      shares: 1,
    },
    {
      id: "m4",
      title: "Trying a looser brushwork style on this piece.",
      imageUrl:
        "https://images.unsplash.com/photo-1500336624523-d727130c3328?auto=format&fit=crop&w=900&q=80",
      likes: 21,
      comments: 3,
      shares: 0,
    },
    {
      id: "m5",
      title: "Palette for tonight - leaning into cool tones.",
      imageUrl:
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
      likes: 10,
      comments: 0,
      shares: 0,
    },
  ],
  moodboards: [
    {
      id: "b1",
      title: "Private Moodboard",
      author: "Huu Phan",
      authorAvatarUrl: "https://placehold.co/64x64.png?text=HP",
      featuredArtist: "Ernest Compta Llinas",
      coverUrl: "https://placehold.co/400x260.png?text=Moodboard+01",
      secondaryCoverUrl: "https://placehold.co/320x220.png?text=Saved+02",
      artworkCoverUrls: [
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
      ],
      isPrivate: true,
    },
    {
      id: "b2",
      title: "Layered Botanics",
      author: "Huu Phan",
      authorAvatarUrl: "https://placehold.co/64x64.png?text=HP",
      featuredArtist: "Ernest Compta Llinas",
      coverUrl: "https://placehold.co/400x260.png?text=Moodboard+02",
      secondaryCoverUrl: "https://placehold.co/320x220.png?text=Saved+03",
      artworkCoverUrls: [
        "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      ],
    },
    {
      id: "b3",
      title: "Muted Tones",
      author: "Huu Phan",
      authorAvatarUrl: "https://placehold.co/64x64.png?text=HP",
      featuredArtist: "Ernest Compta Llinas",
      coverUrl: "https://placehold.co/400x260.png?text=Moodboard+03",
      secondaryCoverUrl: "https://placehold.co/320x220.png?text=Saved+04",
      artworkCoverUrls: [
        "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1500336624523-d727130c3328?auto=format&fit=crop&w=1200&q=80",
      ],
    },
  ],
};
