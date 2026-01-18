import { ProfileOverviewData } from "@domains/profile/types";
import { MOMENTS } from "@domains/profile/constants/moments";

const profileUser = {
  username: "tarakas",
  displayName: "Tara Astari Kasenda",
  bio: "Textural, vibrant narratives that blend figurative forms with bold palettes.",
  avatarUrl: "https://placehold.co/112x112.png?text=TA",
  role: "Artist",
  location: "Jakarta, Indonesia",
  secondaryLocation: "Paris",
  verified: true,
  headline: "Upcoming show @: Silhouettes in motion | 2023",
};

const userMomentsSource = MOMENTS.filter((moment) => moment.author.username === profileUser.username);
const profileMomentsSource = userMomentsSource.length > 0 ? userMomentsSource : MOMENTS.slice(0, 6);
const profileMoments = profileMomentsSource.map((moment, index) => ({
  id: moment.id,
  title: moment.caption,
  imageUrl: moment.posterUrl || moment.mediaUrl,
  mediaType: moment.type,
  likes: 2 + index * 3,
  comments: index % 3,
  shares: 0,
}));

export const profileOverviewData: ProfileOverviewData = {
  user: profileUser,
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
  moments: profileMoments,
  moodboards: [
    {
      id: "b1",
      title: "Private Moodboard",
      author: "Huu Phan",
      featuredArtist: "Ernest Compta Llinas",
      coverUrl: "https://placehold.co/400x260.png?text=Moodboard+01",
      secondaryCoverUrl: "https://placehold.co/320x220.png?text=Saved+02",
      isPrivate: true,
    },
    {
      id: "b2",
      title: "Layered Botanics",
      author: "Huu Phan",
      featuredArtist: "Ernest Compta Llinas",
      coverUrl: "https://placehold.co/400x260.png?text=Moodboard+02",
      secondaryCoverUrl: "https://placehold.co/320x220.png?text=Saved+03",
    },
    {
      id: "b3",
      title: "Muted Tones",
      author: "Huu Phan",
      featuredArtist: "Ernest Compta Llinas",
      coverUrl: "https://placehold.co/400x260.png?text=Moodboard+03",
      secondaryCoverUrl: "https://placehold.co/320x220.png?text=Saved+04",
    },
  ],
};
