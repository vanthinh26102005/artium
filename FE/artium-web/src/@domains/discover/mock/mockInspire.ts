export type InspireLayoutVariant = "image" | "text";

export interface DiscoverInspireItem {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  date: string;
  layoutVariant: InspireLayoutVariant;
  imageUrl?: string;
}

export const mockInspire: DiscoverInspireItem[] = [
  {
    id: "in-001",
    categoryLabel: "Featured Artist",
    title: "Joanna Turland",
    subtitle: "Curated by Artium Editors",
    date: "Aug 12, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-002",
    categoryLabel: "Curated Collection",
    title: "Mid Century Modern Art",
    subtitle: "Textures, woods, and warm palettes",
    date: "Aug 10, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-003",
    categoryLabel: "Pattern Study",
    title: "Rhythmic Patterns and Ornamentals",
    subtitle: "Tiles, repeats, and bold motifs",
    date: "Aug 9, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-004",
    categoryLabel: "Featured Artist",
    title: "Niki Hare",
    subtitle: "Curated by Artium Editors",
    date: "Aug 8, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-005",
    categoryLabel: "Studio Notes",
    title: "Painting with mineral pigments",
    subtitle: "Color stories from the desert",
    date: "Aug 7, 2024",
    layoutVariant: "text",
  },
  {
    id: "in-006",
    categoryLabel: "Collector Guide",
    title: "Starting a print collection",
    subtitle: "Small editions, big impact",
    date: "Aug 6, 2024",
    layoutVariant: "text",
  },
  {
    id: "in-007",
    categoryLabel: "Editorial",
    title: "Glass and light installations",
    subtitle: "A field guide to luminous work",
    date: "Aug 5, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-008",
    categoryLabel: "Curated Collection",
    title: "Quiet Morning Palettes",
    subtitle: "Soft gradients and airy marks",
    date: "Aug 4, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-009",
    categoryLabel: "Editorial",
    title: "Ceramics from the coast",
    subtitle: "Salt, sand, and smooth forms",
    date: "Aug 3, 2024",
    layoutVariant: "text",
  },
  {
    id: "in-010",
    categoryLabel: "Artist Interview",
    title: "A conversation on shadow studies",
    subtitle: "With Lara M. on process",
    date: "Aug 2, 2024",
    layoutVariant: "text",
  },
  {
    id: "in-011",
    categoryLabel: "Pattern Study",
    title: "Woven geometry",
    subtitle: "Contemporary textile patterns",
    date: "Aug 1, 2024",
    layoutVariant: "image",
  },
  {
    id: "in-012",
    categoryLabel: "Curator Picks",
    title: "Sculpture for small spaces",
    subtitle: "Balance, weight, and light",
    date: "Jul 30, 2024",
    layoutVariant: "text",
  },
];
