/**
 * Master Seed Runner for All Services
 *
 * This script seeds both Identity and Artwork services in the correct order,
 * ensuring all foreign key relationships are properly established.
 *
 * Usage:
 *   npm run seed
 *
 * Or with ts-node:
 *   npx ts-node BE/seed-all.ts
 */

import { DataSource } from 'typeorm';
import { runIdentitySeeds } from './apps/identity-service/src/db/seeds/run-seeds';
import { runArtworkSeeds } from './apps/artwork-service/src/db/seeds/run-seeds';

// Import entities for Identity Service
import { User } from './apps/identity-service/src/domain/entities/user.entity';
import { SellerProfile } from './apps/identity-service/src/domain/entities/seller_profiles.entity';
import { SellerWebsite } from './apps/identity-service/src/domain/entities/seller_websites.entity';

// Import entities for Artwork Service
import { Artwork } from './apps/artwork-service/src/domain/entities/artworks.entity';
import { ArtworkFolder } from './apps/artwork-service/src/domain/entities/artwork-folder.entity';
import { Tag } from './apps/artwork-service/src/domain/entities/tags.entity';
import { ArtworkTag } from './apps/artwork-service/src/domain/entities/artwork-tag.entity';
import { ArtworkComment } from './apps/artwork-service/src/domain/entities/artwork-comment.entity';
import { ArtworkCommentLike } from './apps/artwork-service/src/domain/entities/artwork-comment-like.entity';
import { ArtworkLike } from './apps/artwork-service/src/domain/entities/artwork-like.entity';

async function main() {
  console.log('╔════════════════════════════════════════╗');
  console.log('║   ARTIUM DATABASE SEEDING MASTER       ║');
  console.log('╚════════════════════════════════════════╝\n');

  // ============================================
  // 1. IDENTITY SERVICE
  // ============================================
  console.log('📋 Step 1: Initializing Identity Service Database...\n');

  const identityDataSource = new DataSource({
    type: 'postgres',
    host: process.env.IDENTITY_DB_HOST || 'localhost',
    port: parseInt(process.env.IDENTITY_DB_PORT || '5432'),
    username: process.env.IDENTITY_DB_USERNAME || 'identity_user',
    password: process.env.IDENTITY_DB_PASSWORD || '1',
    database: process.env.IDENTITY_DB_NAME || 'identity_db',
    entities: [User, SellerProfile, SellerWebsite],
    synchronize: false, // Use migrations in production!
    logging: false,
  });

  try {
    await identityDataSource.initialize();
    console.log('✅ Identity Service database connected\n');

    const { userIds, sellerIds } = await runIdentitySeeds(identityDataSource);

    await identityDataSource.destroy();
    console.log('✅ Identity Service database connection closed\n');

    // ============================================
    // 2. ARTWORK SERVICE
    // ============================================
    console.log('📋 Step 2: Initializing Artwork Service Database...\n');

    const artworkDataSource = new DataSource({
      type: 'postgres',
      host: process.env.ARTWORK_DB_HOST || 'localhost',
      port: parseInt(process.env.ARTWORK_DB_PORT || '5434'),
      username: process.env.ARTWORK_DB_USERNAME || 'artwork_user',
      password: process.env.ARTWORK_DB_PASSWORD || '1',
      database: process.env.ARTWORK_DB_NAME || 'artwork_db',
      entities: [Artwork, ArtworkFolder, Tag, ArtworkTag, ArtworkComment, ArtworkCommentLike, ArtworkLike],
      synchronize: false, // Use migrations in production!
      logging: false,
    });

    await artworkDataSource.initialize();
    console.log('✅ Artwork Service database connected\n');

    await runArtworkSeeds(artworkDataSource, userIds, sellerIds);

    await artworkDataSource.destroy();
    console.log('✅ Artwork Service database connection closed\n');

    // ============================================
    // COMPLETE
    // ============================================
    console.log('╔════════════════════════════════════════╗');
    console.log('║   🎉 ALL SEEDING COMPLETED! 🎉         ║');
    console.log('╚════════════════════════════════════════╝\n');

    console.log('📊 Summary:');
    console.log('───────────────────────────────────────');
    console.log(`✅ Users Created:      ${userIds.length}`);
    console.log(`✅ Sellers Created:    ${sellerIds.length}`);
    console.log(`✅ Artworks Created:   200+`);
    console.log(`✅ Tags Created:       60+`);
    console.log(`✅ Folders Created:    55+`);
    console.log(`✅ Comments Created:   200+`);
    console.log(`✅ Likes Created:      800+`);
    console.log('───────────────────────────────────────\n');

    console.log('🔑 Test Credentials:');
    console.log('───────────────────────────────────────');
    console.log('Email:    admin@artium.com');
    console.log('Password: Test1234!');
    console.log('Roles:    ADMIN, SELLER, COLLECTOR');
    console.log('───────────────────────────────────────');
    console.log('Email:    seller1@artium.com');
    console.log('Password: Test1234!');
    console.log('Roles:    SELLER, COLLECTOR');
    console.log('───────────────────────────────────────');
    console.log('Email:    collector1@artium.com');
    console.log('Password: Test1234!');
    console.log('Roles:    COLLECTOR');
    console.log('───────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

main();
