# Artwork Images Implementation with Cloudinary

This document outlines the implementation of image support for artwork entities using Cloudinary as the storage provider.

## Overview

The artwork entity has been enhanced to support multiple images with full Cloudinary integration. This implementation provides:

- Image upload and storage via Cloudinary
- Automatic image management (add, remove, update)
- GraphQL and REST API endpoints
- Metadata preservation (dimensions, size, format, etc.)
- Proper error handling and validation

## Architecture

### Database Schema
- Added `images` column to `artworks` table as JSON array
- Stores Cloudinary metadata for each image

### Components

#### 1. Common Library (`libs/common/src/interfaces/artwork-image.interface.ts`)
- `ArtworkImage` interface - Complete image metadata structure
- `ArtworkImageInput` interface - Input validation for GraphQL/mutation operations
- `CreateArtworkImageInput` interface - For upload operations

#### 2. Cloudinary Service (`libs/common/src/services/cloudinary.service.ts`)
- Complete Cloudinary integration
- Image upload/delete operations
- Metadata processing
- Configuration validation

#### 3. Artwork Entity Updates
- New `images` property with proper TypeORM JSON column
- Integration with existing artwork properties

#### 4. Command Handlers
- `CreateArtworkHandler` - Processes images during artwork creation
- `UpdateArtworkHandler` - Updates artwork with image management
- `AddImagesToArtworkHandler` - Adds images to existing artwork
- `RemoveImagesFromArtworkHandler` - Safely removes images and Cloudinary cleanup
- `UpdateArtworkImagesHandler` - Complete image replacement with cleanup

#### 5. GraphQL Resolvers
- New mutations: `addImagesToArtwork`, `removeImagesFromArtwork`, `updateArtworkImages`
- Updated `artwork` query to include images
- Proper validation and error handling

#### 6. HTTP Controllers
- REST endpoints: `POST /:id/images`, `DELETE /:id/images`, `PUT /:id/images`
- File validation and processing
- Comprehensive error handling

#### 7. Media Service Enhancement
- Dedicated image upload endpoints
- File validation (type, size)
- Health check for Cloudinary configuration

## Setup and Configuration

### Environment Variables
```bash
# Add to your .env.local files
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Dependencies
- `cloudinary`: ^2.5.1 (added to package.json)
- `@nestjs/platform-express`: For file uploads
- `@nestjs/swagger`: For API documentation

## API Usage

### GraphQL Mutations

#### Add Images to Artwork
```graphql
mutation AddImagesToArtwork($id: ID!, $images: [ArtworkImageInput!]!) {
  addImagesToArtwork(id: $id, images: $images) {
    id
    title
    images {
      id
      publicId
      secureUrl
      format
      width
      height
      altText
      isPrimary
    }
  }
}
```

#### Remove Images from Artwork
```graphql
mutation RemoveImagesFromArtwork($id: ID!, $imageIds: [String!]!) {
  removeImagesFromArtwork(id: $id, imageIds: $imageIds) {
    id
    title
    images {
      id
      publicId
      secureUrl
    }
  }
}
```

#### Update Artwork Images
```graphql
mutation UpdateArtworkImages($id: ID!, $images: [ArtworkImageInput!]!) {
  updateArtworkImages(id: $id, images: $images) {
    id
    title
    images {
      id
      publicId
      secureUrl
      altText
      isPrimary
    }
  }
}
```

### REST Endpoints

#### Upload Image
```bash
POST /media/upload/image
Content-Type: multipart/form-data

File: image.jpg
Body {
  "folder": "artwork-images",
  "altText": "Beautiful artwork"
}
```

#### Add Images to Artwork
```bash
POST /artworks/{id}/images
Content-Type: application/json

{
  "images": [
    {
      "publicId": "artwork-images/image1",
      "secureUrl": "https://res.cloudinary.com/...",
      "format": "jpg",
      "width": 1920,
      "height": 1080,
      "altText": "Primary artwork view",
      "isPrimary": true
    }
  ]
}
```

#### Remove Images from Artwork
```bash
DELETE /artworks/{id}/images
Content-Type: application/json

{
  "imageIds": ["img_123", "img_456"]
}
```

#### Update Artwork Images
```bash
PUT /artworks/{id}/images
Content-Type: application/json

{
  "images": [
    {
      "id": "img_123",
      "publicId": "artwork-images/image1",
      "secureUrl": "https://res.cloudinary.com/...",
      "altText": "Updated description"
    }
  ]
}
```

## Image Metadata Structure

```typescript
interface ArtworkImage {
  id: string;                    // Unique identifier
  publicId: string;             // Cloudinary public ID
  url: string;                  // Cloudinary URL
  secureUrl: string;            // HTTPS URL
  format?: string;              // Image format (jpg, png, etc.)
  width?: number;               // Image width in pixels
  height?: number;              // Image height in pixels
  size?: number;                // File size in bytes
  resourceType?: string;        // Resource type (image)
  folder?: string;             // Cloudinary folder
  createdAt?: Date;             // Upload timestamp
  altText?: string;             // Alt text for accessibility
  order?: number;               // Display order
  isPrimary?: boolean;          // Primary image flag
}
```

## File Upload Integration

For complete file upload functionality, integrate with the media service:

1. Upload files to `/media/upload/image` endpoint
2. Receive Cloudinary metadata in response
3. Use metadata to update artwork via image management endpoints

## Error Handling

The implementation includes comprehensive error handling:

- **Validation Errors**: Missing required fields, invalid file types/sizes
- **Configuration Errors**: Missing Cloudinary credentials
- **Not Found Errors**: Artwork or image not found
- **Cloudinary Errors**: Upload failures, deletion failures
- **Database Errors**: Persistence failures

## Security Considerations

- File type validation (only images allowed)
- File size limiting (10MB default)
- Cloudinary authentication required
- Input sanitization for metadata
- Proper error responses without sensitive information

## Future Enhancements

Potential improvements for the image management system:

1. **Image Transformations**: On-the-fly resizing, cropping, and filters
2. **CDN Optimization**: Automatic CDN delivery
3. **Image Optimization**: Automatic compression and format conversion
4. **Bulk Operations**: Support for bulk upload/delete
5. **Image Analysis**: AI-powered tagging and categorization
6. **Version Control**: Image versioning and rollback capabilities
7. **Watermarking**: Automatic watermark application
8. **Analytics**: Image view/download statistics

## Testing

The implementation includes validation for:

- Entity models and relationships
- Command/query handlers
- API endpoint responses
- Error scenarios
- Configuration validation

## Migration Notes

When updating existing artwork entities:

1. Existing artworks will have `images` as `null` initially
2. Database migration should add the `images` column without affecting existing data
3. Backward compatibility is maintained for artworks without images
4. GraphQL schema is updated to support optional images field

## Troubleshooting

### Common Issues

1. **Cloudinary Configuration**: Ensure all required environment variables are set
2. **File Upload Failures**: Check file size and type restrictions
3. **Image Deletion**: Verify proper permissions in Cloudinary
4. **Database Issues**: Ensure JSON column type is properly configured

### Debug Logging

All components include comprehensive logging with request IDs for traceability:

```typescript
private readonly logger = new Logger(ComponentName.name);
this.logger.log(`[reqId=${requestId}] Operation details`);
```

This implementation provides a robust, scalable solution for artwork image management with full Cloudinary integration.
