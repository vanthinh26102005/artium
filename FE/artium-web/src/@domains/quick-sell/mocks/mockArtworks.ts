// Mock artworks for PR2 - Replace with API in PR3+

export type MockArtwork = {
  id: string
  name: string
  imageUrl: string
  artistName: string
  price: number
}

export const mockArtworks: MockArtwork[] = [
  {
    id: 'artwork-001',
    name: 'Sunset Dreams',
    imageUrl: '/images/placeholder-artwork.jpg',
    artistName: 'Jane Artist',
    price: 1500,
  },
  {
    id: 'artwork-002',
    name: 'Urban Reflections',
    imageUrl: '/images/placeholder-artwork.jpg',
    artistName: 'Jane Artist',
    price: 2500,
  },
  {
    id: 'artwork-003',
    name: 'Abstract Harmony',
    imageUrl: '/images/placeholder-artwork.jpg',
    artistName: 'Jane Artist',
    price: 3500,
  },
]
