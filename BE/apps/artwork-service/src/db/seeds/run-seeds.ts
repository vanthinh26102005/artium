import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ArtworkSeeder } from './artwork.seed';
import { Artwork } from '../../domain/entities/artworks.entity';
import { ArtworkFolder } from '../../domain/entities/artwork-folder.entity';
import { Tag } from '../../domain/entities/tags.entity';
import { ArtworkTag } from '../../domain/entities/artwork-tag.entity';
import { ArtworkComment } from '../../domain/entities/artwork-comment.entity';
import { ArtworkCommentLike } from '../../domain/entities/artwork-comment-like.entity';
import { ArtworkLike } from '../../domain/entities/artwork-like.entity';

export async function runArtworkSeeds(
  dataSource: DataSource,
  userIds: string[],
  sellerIds: string[],
): Promise<void> {
  const seeder = new ArtworkSeeder();
  await seeder.run(dataSource, userIds, sellerIds);
}

// Main execution when run directly
async function main() {
  console.log(
    '⚠️  WARNING: Running artwork seeder requires existing users from identity service!\n',
  );
  console.log('🔧 Initializing Artwork Service Database Connection...\n');

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5434'),
    username: process.env.DB_USER || 'artwork_user',
    password: process.env.DB_PASS || '1',
    database: process.env.DB_NAME || 'artwork_db',
    entities: [
      Artwork,
      ArtworkFolder,
      Tag,
      ArtworkTag,
      ArtworkComment,
      ArtworkCommentLike,
      ArtworkLike,
    ],
    synchronize: true, // Auto-create tables for seeding
    logging: false,
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connected\n');

    // For standalone execution, we need to fetch user IDs from identity service
    console.log('📋 Fetching user IDs from identity service...');

    // Mock user IDs - in real scenario, you should run seed:identity first or use seed script
    // Using valid UUIDs to avoid "invalid input syntax for type uuid" errors
    const mockUserIds = Array.from({ length: 60 }, () => uuidv4());
    const mockSellerIds = Array.from({ length: 31 }, () => uuidv4());

    console.log(
      '⚠️  Using mock IDs (valid UUIDs). For real data integration, use "npm run seed" instead!\n',
    );

    await runArtworkSeeds(dataSource, mockUserIds, mockSellerIds);

    await dataSource.destroy();
    console.log('✅ Database connection closed\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

// Run main if this file is executed directly
if (require.main === module) {
  main();
}
