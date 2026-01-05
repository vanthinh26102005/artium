# Artwork Service GraphQL API

This document outlines the GraphQL API for the Artwork Service.

## Queries

### Artwork Queries

- **artwork(id: String!): ArtworkObject**
  - **Description**: Retrieves a single artwork by its ID.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to retrieve.
  - **Returns**: The artwork, or `null` if not found.

- **artworks(options: FindManyArtworkInput): [ArtworkObject!]**
  - **Description**: Retrieves a list of artworks, with optional filtering and pagination.
  - **Arguments**:
    - `options` (FindManyArtworkInput): Options for filtering and pagination.
  - **Returns**: A list of artworks.

- **searchArtworks(sellerId: String!, q: String!, skip: Int, take: Int): [ArtworkObject!]**
  - **Description**: Searches for artworks based on a query string and seller ID.
  - **Arguments**:
    - `sellerId` (String!): The ID of the seller to search within.
    - `q` (String!): The search query.
    - `skip` (Int): The number of items to skip for pagination.
    - `take` (Int): The number of items to take for pagination.
  - **Returns**: A list of artworks that match the search query.

- **artworksByTags(sellerId: String!, tagIds: [String!]!, match: String, skip: Int, take: Int): [ArtworkObject!]**
  - **Description**: Finds artworks by their associated tags.
  - **Arguments**:
    - `sellerId` (String!): The ID of the seller.
    - `tagIds` ([String!]!): The IDs of the tags to search for.
    - `match` (String): Whether to match `any` or `all` of the specified tags.
    - `skip` (Int): The number of items to skip for pagination.
    - `take` (Int): The number of items to take for pagination.
  - **Returns**: A list of artworks that match the specified tags.

- **artworkCountsByStatus(sellerId: String!): String**
  - **Description**: Counts artworks by their status for a given seller.
  - **Arguments**:
    - `sellerId` (String!): The ID of the seller.
  - **Returns**: A JSON string representing the counts of artworks for each status.

### Artwork Folder Queries

- **artworkFolder(id: String!): ArtworkFolderObject**
  - **Description**: Retrieves a single artwork folder by its ID.
  - **Arguments**:
    - `id` (String!): The ID of the folder to retrieve.
  - **Returns**: The artwork folder, or `null` if not found.

- **artworkFolders(options: FindManyArtworkFolderInput): [ArtworkFolderObject!]**
  - **Description**: Retrieves a list of artwork folders, with optional filtering.
  - **Arguments**:
    - `options` (FindManyArtworkFolderInput): Options for filtering.
  - **Returns**: A list of artwork folders.

- **artworkFolderTree(sellerId: String!): [ArtworkFolderObject!]**
  - **Description**: Retrieves the folder hierarchy for a seller.
  - **Arguments**:
    - `sellerId` (String!): The ID of the seller.
  - **Returns**: The root folders of the seller's folder tree.

- **artworksInFolder(folderId: String!): [ArtworkObject!]**
  - **Description**: Retrieves the artworks within a specific folder.
  - **Arguments**:
    - `folderId` (String!): The ID of the folder.
  - **Returns**: A list of artworks in the folder.

- **countArtworksInFolder(folderId: String!): Int**
  - **Description**: Counts the number of artworks within a specific folder.
  - **Arguments**:
    - `folderId` (String!): The ID of the folder.
  - **Returns**: The number of artworks in the folder.

### Tag Queries

- **tag(id: String!): TagObject**
  - **Description**: Retrieves a single tag by its ID.
  - **Arguments**:
    - `id` (String!): The ID of the tag to retrieve.
  - **Returns**: The tag, or `null` if not found.

- **tags(sellerId: String, status: String, skip: Int, take: Int): [TagObject!]**
  - **Description**: Retrieves a list of tags, with optional filtering and pagination.
  - **Arguments**:
    - `sellerId` (String): The ID of the seller to filter by.
    - `status` (String): The status of the tags to filter by.
    - `skip` (Int): The number of items to skip for pagination.
    - `take` (Int): The number of items to take for pagination.
  - **Returns**: A list of tags.

- **searchTags(q: String!, sellerId: String, limit: Int): [TagObject!]**
  - **Description**: Searches for tags based on a query string.
  - **Arguments**:
    - `q` (String!): The search query.
    - `sellerId` (String): The ID of the seller to search within.
    - `limit` (Int): The maximum number of results to return.
  - **Returns**: A list of tags that match the search query.

## Mutations

### Artwork Mutations

- **createArtwork(input: CreateArtworkInput!): ArtworkObject**
  - **Description**: Creates a new artwork.
  - **Arguments**:
    - `input` (CreateArtworkInput!): The data for the new artwork.
  - **Returns**: The newly created artwork.

- **updateArtwork(id: String!, input: UpdateArtworkInput!): ArtworkObject**
  - **Description**: Updates an existing artwork.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to update.
    - `input` (UpdateArtworkInput!): The data to update the artwork with.
  - **Returns**: The updated artwork.

- **deleteArtwork(id: String!): Boolean**
  - **Description**: Deletes an artwork.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to delete.
  - **Returns**: A boolean indicating whether the deletion was successful.

- **markArtworkAsSold(id: String!, quantity: Int): ArtworkObject**
  - **Description**: Marks an artwork as sold.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to mark as sold.
    - `quantity` (Int): The number of items sold.
  - **Returns**: The updated artwork.

- **addImagesToArtwork(id: String!, images: [ArtworkImageInput!]!): ArtworkObject**
  - **Description**: Adds images to an artwork.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to add images to.
    - `images` ([ArtworkImageInput!]!): The images to add.
  - **Returns**: The updated artwork.

- **removeImagesFromArtwork(id: String!, imageIds: [String!]!): ArtworkObject**
  - **Description**: Removes images from an artwork.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to remove images from.
    - `imageIds` ([String!]!): The IDs of the images to remove.
  - **Returns**: The updated artwork.

- **updateArtworkImages(id: String!, images: [ArtworkImageInput!]!): ArtworkObject**
  - **Description**: Updates the images of an artwork.
  - **Arguments**:
    - `id` (String!): The ID of the artwork to update.
    - `images` ([ArtworkImageInput!]!): The new list of images for the artwork.
  - **Returns**: The updated artwork.

### Artwork Folder Mutations

- **createArtworkFolder(input: CreateArtworkFolderInput!): ArtworkFolderObject**
  - **Description**: Creates a new artwork folder.
  - **Arguments**:
    - `input` (CreateArtworkFolderInput!): The data for the new folder.
  - **Returns**: The newly created folder.

- **updateArtworkFolder(id: String!, input: UpdateArtworkFolderInput!): ArtworkFolderObject**
  - **Description**: Updates an existing artwork folder.
  - **Arguments**:
    - `id` (String!): The ID of the folder to update.
    - `input` (UpdateArtworkFolderInput!): The data to update the folder with.
  - **Returns**: The updated folder.

- **deleteArtworkFolder(id: String!): Boolean**
  - **Description**: Deletes an artwork folder.
  - **Arguments**:
    - `id` (String!): The ID of the folder to delete.
  - **Returns**: A boolean indicating whether the deletion was successful.

- **moveArtworkFolder(input: MoveFolderInput!): ArtworkFolderObject**
  - **Description**: Moves an artwork folder to a new parent folder.
  - **Arguments**:
    - `input` (MoveFolderInput!): The data for the move operation, including the folder ID and the new parent ID.
  - **Returns**: The moved folder.

- **createDefaultRootFolder(sellerId: String!): ArtworkFolderObject**
  - **Description**: Creates a default root folder for a new seller.
  - **Arguments**:
    - `sellerId` (String!): The ID of the seller.
  - **Returns**: The newly created root folder.

### Tag Mutations

- **createTag(input: CreateTagInput!): TagObject**
  - **Description**: Creates a new tag.
  - **Arguments**:
    - `input` (CreateTagInput!): The data for the new tag.
  - **Returns**: The newly created tag.

- **updateTag(id: String!, input: UpdateTagInput!): TagObject**
  - **Description**: Updates an existing tag.
  - **Arguments**:
    - `id` (String!): The ID of the tag to update.
    - `input` (UpdateTagInput!): The data to update the tag with.
  - **Returns**: The updated tag.

- **deleteTag(id: String!): Boolean**
  - **Description**: Deletes a tag.
  - **Arguments**:
    - `id` (String!): The ID of the tag to delete.
  - **Returns**: A boolean indicating whether the deletion was successful.
