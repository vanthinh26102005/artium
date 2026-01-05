
import { ArtworkStatus, TagStatus } from '@app/common';
import { Tag, Artwork, ArtworkFolder } from '../../domain';

// Replace with actual seller ID from identity service
const SELLER_ID = 'f47ac10b-58cc-4372-a567-0e02b2c3d479'; // Placeholder

export const tagsSeed: Partial<Tag>[] = [
  {
    name: 'Abstract',
    status: TagStatus.SYSTEM,
  },
  {
    name: 'Modern',
    status: TagStatus.SYSTEM,
  },
  {
    name: 'Contemporary',
    status: TagStatus.CUSTOM,
    sellerId: SELLER_ID,
  },
];

export const artworkFoldersSeed: Partial<ArtworkFolder>[] = [
  {
    name: 'My Collection',
    sellerId: SELLER_ID,
  },
  {
    name: 'Sold Items',
    sellerId: SELLER_ID,
  },
];

export const artworksSeed: Partial<Artwork>[] = [
  {
    title: 'Sunset Over the Ocean',
    description: 'A beautiful painting of a sunset over the ocean.',
    creationYear: 2023,
    price: '1500.00',
    currency: 'USD',
    status: ArtworkStatus.SOLD,
    isPublished: true,
    sellerId: SELLER_ID,
    quantity: 1,
    // tags: [tagsSeed[0], tagsSeed[1]], // Assign tags
    // folder: artworkFoldersSeed[0], // Assign to a folder
  },
  {
    title: 'City at Night',
    description: 'An abstract view of a bustling city at night.',
    creationYear: 2022,
    price: '2500.00',
    currency: 'USD',
    status: ArtworkStatus.DRAFT,
    isPublished: false,
    sellerId: SELLER_ID,
    quantity: 1,
    // tags: [tagsSeed[2]],
    // folder: artworkFoldersSeed[0],
  },
];
