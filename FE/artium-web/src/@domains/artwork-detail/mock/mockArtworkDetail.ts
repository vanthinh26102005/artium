import { ArtworkDetail } from '../types'
import { DiscoverArtwork, mockArtworks } from '@domains/discover/mock/mockArtworks'
import { TopPicksArtwork, mockTopPicksArtworks } from '@domains/discover/mock/mockTopPicksArtworks'

// Price formatter
const priceFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
})

// Mock descriptions for artworks
const MOCK_DESCRIPTIONS = [
    `This captivating piece explores the interplay of light and shadow, creating a mesmerizing visual experience. The artist's unique technique brings depth and emotion to every brushstroke.

Signed on the back & ready to hang. Ships with certificate of authenticity.`,

    `A stunning work that invites contemplation and reflection. The subtle color palette evokes a sense of tranquility while the composition draws the viewer into its narrative.

This artwork comes framed and ready to display.`,

    `Created with passion and precision, this piece represents the artist's exploration of form and texture. Each element has been carefully considered to create a harmonious whole.

Includes a Certificate of Authenticity. Ships worldwide.`,

    `This artwork is a testament to the artist's mastery of their medium. The dynamic composition and bold use of color create an unforgettable visual impact.

Ready to hang. Professional packaging for safe delivery.`,

    `A thoughtful exploration of nature's beauty, this piece captures a moment of serenity that resonates with viewers. The artist's distinctive style shines through in every detail.

Signed by the artist. Gallery-quality presentation.`,
]

// Mock additional details
const MOCK_MEDIUMS = [
    'Acrylics on canvas',
    'Oil on stretched canvas',
    'Mixed media on panel',
    'Watercolor on paper',
    'Digital print on fine art paper',
    'Photography - C-Type print',
    'Acrylic and sand on canvas',
    'Oil and cold wax medium',
]

const MOCK_FRAMES = [
    'framed',
    'unframed - ready to hang',
    'gallery wrapped',
    'floater frame included',
    undefined,
]

// Generate dimensions based on image ratio
const generateDimensions = (width?: number, height?: number): string => {
    const w = width || 640
    const h = height || 480
    const ratio = h / w
    const baseWidth = Math.floor(20 + Math.random() * 20)
    const baseHeight = Math.floor(baseWidth * ratio)
    const depth = (0.5 + Math.random() * 1.5).toFixed(2)

    // Convert to cm
    const widthCm = (baseWidth * 2.54).toFixed(2)
    const heightCm = (baseHeight * 2.54).toFixed(2)
    const depthCm = (parseFloat(depth) * 2.54).toFixed(2)

    return `${baseWidth} × ${baseHeight} × ${depth} in | ${widthCm} × ${heightCm} × ${depthCm} cm`
}

// Generate weight
const generateWeight = (): string => {
    const kg = (1 + Math.random() * 4).toFixed(2)
    const lbs = (parseFloat(kg) * 2.205).toFixed(2)
    return `${kg} kg | ${lbs} lbs`
}

// Convert DiscoverArtwork to ArtworkDetail
export const convertToArtworkDetail = (artwork: DiscoverArtwork): ArtworkDetail => {
    const descriptionIndex = Math.floor(Math.random() * MOCK_DESCRIPTIONS.length)
    const mediumIndex = Math.floor(Math.random() * MOCK_MEDIUMS.length)
    const frameIndex = Math.floor(Math.random() * MOCK_FRAMES.length)

    // Generate multiple images for gallery (main + variations)
    const images = [
        {
            id: `${artwork.id}-1`,
            url: artwork.imageMedium,
            alt: `${artwork.title} - Main view`,
        },
        {
            id: `${artwork.id}-2`,
            url: artwork.imageMedium.replace(/seed\/[^/]+/, `seed/${artwork.id}-detail1`),
            alt: `${artwork.title} - Detail view 1`,
        },
        {
            id: `${artwork.id}-3`,
            url: artwork.imageMedium.replace(/seed\/[^/]+/, `seed/${artwork.id}-detail2`),
            alt: `${artwork.title} - Detail view 2`,
        },
    ]

    // Generate year (2020-2024)
    const year = 2020 + Math.floor(Math.random() * 5)

    // Generate likes count
    const likesCount = 10 + Math.floor(Math.random() * 90)

    return {
        id: artwork.id,
        title: artwork.title,
        artistName: artwork.creator.fullName,
        priceLabel: artwork.isSold ? 'Sold' : priceFormatter.format(artwork.price),
        coverUrl: artwork.imageMedium,
        likesCount,
        year,
        medium: MOCK_MEDIUMS[mediumIndex],
        dimensions: generateDimensions(artwork.imageMediumWidth, artwork.imageMediumHeight),
        weight: generateWeight(),
        frame: MOCK_FRAMES[frameIndex],
        isUnique: Math.random() > 0.3, // 70% chance of being unique
        hasCertificate: Math.random() > 0.2, // 80% chance of having certificate
        description: MOCK_DESCRIPTIONS[descriptionIndex],
        likedByUser: false,
        savedByUser: false,
        images,
        creator: {
            username: artwork.creator.username,
            displayName: artwork.creator.fullName,
            bio: `Artist and creator of unique artworks`,
            avatarUrl: artwork.creator.coverImage || `https://i.pravatar.cc/150?u=${artwork.creator.id}`,
            verified: true,
            buyers: Math.floor(Math.random() * 50) + 1,
            worksSold: Math.floor(Math.random() * 200) + 10,
            testimonials: Math.floor(Math.random() * 20) + 1,
        },
    }
}

// Convert TopPicksArtwork to ArtworkDetail
export const convertTopPicksToArtworkDetail = (artwork: TopPicksArtwork): ArtworkDetail => {
    const descriptionIndex = Math.floor(Math.random() * MOCK_DESCRIPTIONS.length)
    const mediumIndex = Math.floor(Math.random() * MOCK_MEDIUMS.length)
    const frameIndex = Math.floor(Math.random() * MOCK_FRAMES.length)

    // Parse price from string (e.g., "$1,250" -> 1250)
    const priceString = artwork.badges.price || '$0'
    const priceNumber = parseInt(priceString.replace(/[$,]/g, ''), 10) || 0

    // Generate multiple images for gallery (main + variations)
    const images = [
        {
            id: `${artwork.id}-1`,
            url: artwork.imageUrl,
            alt: `${artwork.title} - Main view`,
        },
        {
            id: `${artwork.id}-2`,
            url: artwork.imageUrl.replace(/seed\/[^/]+/, `seed/${artwork.id}-detail1`),
            alt: `${artwork.title} - Detail view 1`,
        },
        {
            id: `${artwork.id}-3`,
            url: artwork.imageUrl.replace(/seed\/[^/]+/, `seed/${artwork.id}-detail2`),
            alt: `${artwork.title} - Detail view 2`,
        },
    ]

    // Generate year (2020-2024)
    const year = 2020 + Math.floor(Math.random() * 5)

    // Generate likes count
    const likesCount = 10 + Math.floor(Math.random() * 90)

    // Capitalize username for display name
    const displayName = artwork.username.charAt(0).toUpperCase() + artwork.username.slice(1)

    return {
        id: artwork.id,
        title: artwork.title,
        artistName: displayName,
        priceLabel: priceString,
        coverUrl: artwork.imageUrl,
        likesCount,
        year,
        medium: MOCK_MEDIUMS[mediumIndex],
        dimensions: generateDimensions(600, artwork.height * 2), // Estimate based on card height
        weight: generateWeight(),
        frame: MOCK_FRAMES[frameIndex],
        isUnique: Math.random() > 0.3,
        hasCertificate: Math.random() > 0.2,
        description: MOCK_DESCRIPTIONS[descriptionIndex],
        likedByUser: false,
        savedByUser: false,
        images,
        creator: {
            username: artwork.username,
            displayName: displayName,
            bio: `Artist and creator of unique artworks`,
            avatarUrl: artwork.avatarUrl,
            verified: true,
            buyers: Math.floor(Math.random() * 50) + 1,
            worksSold: Math.floor(Math.random() * 200) + 10,
            testimonials: Math.floor(Math.random() * 20) + 1,
        },
    }
}

// Get artwork detail by ID - supports both discover artworks (aw-xxx) and top picks (tp-xxx)
export const getArtworkDetailById = (id: string): ArtworkDetail | null => {
    // Check if it's a top picks artwork
    if (id.startsWith('tp-')) {
        const artwork = mockTopPicksArtworks.find(a => a.id === id)
        if (artwork) return convertTopPicksToArtworkDetail(artwork)
    }

    // Check in discover artworks
    const artwork = mockArtworks.find(a => a.id === id)
    if (artwork) return convertToArtworkDetail(artwork)

    return null
}

// Get all artwork details (converted from discover artworks)
export const getAllArtworkDetails = (): ArtworkDetail[] => {
    return mockArtworks.map(convertToArtworkDetail)
}

// Backward compatibility - export the first artwork as default
export const MOCK_ARTWORK_DETAIL: ArtworkDetail = convertToArtworkDetail(mockArtworks[0])
