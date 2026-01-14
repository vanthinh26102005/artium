export type EditorialItem = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  imageUrl: string;
  author: string;
  readTime: string;
  publishedAt: string;
  tags: string[];
  featured?: boolean;
};

export const EDITORIAL_ITEMS: EditorialItem[] = [
  {
    id: "editorial-san-francisco-galleries",
    title: "A bridged guide to San Francisco art galleries in one afternoon",
    category: "Gallery Guides",
    excerpt:
      "A mapped loop through Tenderloin studios, nonprofit spaces, and the blue-chip dens tucked around Union Square.",
    imageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=80",
    author: "Artium Editorial Desk",
    readTime: "6 min read",
    publishedAt: "2024-12-08",
    tags: ["City", "Galleries", "Itinerary"],
    featured: true,
  },
  {
    id: "editorial-young-collectors",
    title: "What young collectors are asking for at winter fairs",
    category: "Market Notes",
    excerpt:
      "From ceramics with provenance to large-format photography, here are the buying signals we picked up on the ground.",
    imageUrl:
      "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=2000&q=80",
    author: "Maya Richter",
    readTime: "7 min read",
    publishedAt: "2025-01-12",
    tags: ["Fairs", "Collectors"],
  },
  {
    id: "editorial-studio-visit-oakland",
    title: "Studio visit: translating sound into pigment in Oakland",
    category: "Studio Visits",
    excerpt:
      "A day with musician-turned-painter Lia Tran as she scores canvases with modular synths and analog tape loops.",
    imageUrl:
      "https://images.unsplash.com/photo-1505685296765-3a2736de412f?auto=format&fit=crop&w=2000&q=80",
    author: "Tayo Bello",
    readTime: "5 min read",
    publishedAt: "2024-11-22",
    tags: ["Process", "Sound", "West Coast"],
  },
  {
    id: "editorial-collector-playbook",
    title: "The modern collector playbook: building a focused first 10",
    category: "Collector Guides",
    excerpt:
      "How to set a thesis, work with advisors, and document acquisitions without losing the thrill of discovery.",
    imageUrl:
      "https://images.unsplash.com/photo-1529108190281-9a4f620bc01c?auto=format&fit=crop&w=2000&q=80",
    author: "Artium Research",
    readTime: "8 min read",
    publishedAt: "2025-01-04",
    tags: ["Guides", "Strategy"],
  },
  {
    id: "editorial-seoul-night-guide",
    title: "Seoul after dark: project spaces and late-night openings",
    category: "Gallery Guides",
    excerpt:
      "Independent spaces in Euljiro and Seongsu that keep their doors open for collectors hopping between fairs.",
    imageUrl:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=2000&q=80",
    author: "Jun Park",
    readTime: "4 min read",
    publishedAt: "2024-10-30",
    tags: ["Asia", "City", "Night"],
  },
  {
    id: "editorial-digital-hospitality",
    title: "Designing digital hospitality for galleries",
    category: "Digital Strategies",
    excerpt:
      "Simple microcopy, warm follow-ups, and frictionless viewing rooms that make online collectors feel expected.",
    imageUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=2000&q=80",
    author: "Ruthie Carlin",
    readTime: "6 min read",
    publishedAt: "2025-01-10",
    tags: ["Product", "UX", "Galleries"],
  },
  {
    id: "editorial-material-memory",
    title: "Material memory: clay, fiber, and the stories they keep",
    category: "Artist Spotlight",
    excerpt:
      "Four makers on working with tactile materials to archive family narratives and collective histories.",
    imageUrl:
      "https://images.unsplash.com/photo-1523419400524-223f0e202fcc?auto=format&fit=crop&w=2000&q=80",
    author: "Imani Rosario",
    readTime: "5 min read",
    publishedAt: "2024-12-18",
    tags: ["Makers", "Process", "Material"],
  },
  {
    id: "editorial-fair-calendar",
    title: "Your spring fair calendar with three efficient routes",
    category: "Events",
    excerpt:
      "Link out to art weeks in New York, Mexico City, and Berlin with routes that pair satellite shows and studios.",
    imageUrl:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2000&q=80",
    author: "Artium Editorial Desk",
    readTime: "3 min read",
    publishedAt: "2024-12-28",
    tags: ["Itinerary", "Travel", "Calendar"],
  },
  {
    id: "editorial-book-shelf",
    title: "On the shelf: writing about art without jargon",
    category: "Books & Media",
    excerpt:
      "An annotated reading list for press releases, wall text, and emails that feel human and precise.",
    imageUrl:
      "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=2000&q=80",
    author: "Vera Sutton",
    readTime: "4 min read",
    publishedAt: "2024-11-04",
    tags: ["Books", "Language"],
  },
  {
    id: "editorial-artist-toolkit",
    title: "Artist toolkit: pricing, pacing drops, and staying visible",
    category: "Artist Spotlight",
    excerpt:
      "A tactical checklist for independent artists: edition logic, waitlists, and collaborating with pop-ups.",
    imageUrl:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=2000&q=80",
    author: "Leah Benton",
    readTime: "7 min read",
    publishedAt: "2024-12-01",
    tags: ["Career", "Pricing", "Distribution"],
  },
  {
    id: "editorial-archipelago",
    title: "Archipelago thinking: building a distributed program",
    category: "Market Notes",
    excerpt:
      "Why the strongest emerging galleries are acting like networks--running salons, roving residencies, and digital drops.",
    imageUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=2000&q=80",
    author: "Marcelo Ortega",
    readTime: "6 min read",
    publishedAt: "2024-12-15",
    tags: ["Strategy", "Galleries", "Remote"],
  },
];
