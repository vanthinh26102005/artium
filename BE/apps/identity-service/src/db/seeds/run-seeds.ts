import { DataSource } from 'typeorm';
import { IdentitySeeder } from './identity.seed';
import { User } from '../../domain/entities/user.entity';
import { SellerProfile } from '../../domain/entities/seller_profiles.entity';
import { SellerWebsite } from '../../domain/entities/seller_websites.entity';

export async function runIdentitySeeds(
  dataSource: DataSource,
): Promise<{ userIds: string[]; sellerIds: string[] }> {
  const seeder = new IdentitySeeder();
  await seeder.run(dataSource);

  // Get all user IDs and seller IDs for artwork service
  const userRepo = dataSource.getRepository('User');
  const sellerProfileRepo = dataSource.getRepository('SellerProfile');

  const users = await userRepo.find({ select: ['id'] });
  const sellers = await sellerProfileRepo.find({ select: ['userId'] });

  const userIds = users.map((u: any) => u.id);
  const sellerIds = sellers.map((s: any) => s.userId);

  return { userIds, sellerIds };
}

// Main execution when run directly
async function main() {
  console.log('🔧 Initializing Identity Service Database Connection...\n');

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5437'),
    username: process.env.DB_USER || 'identity_user',
    password: process.env.DB_PASS || '1',
    database: process.env.DB_NAME || 'identity_db',
    entities: [User, SellerProfile, SellerWebsite],
    synchronize: false,
    logging: false,
  });

  try {
    await dataSource.initialize();
    console.log('✅ Database connected\n');

    const { userIds, sellerIds } = await runIdentitySeeds(dataSource);

    console.log('\n📊 Final Summary:');
    console.log('═══════════════════════════════════════');
    console.log(`✅ Total Users:     ${userIds.length}`);
    console.log(`✅ Total Sellers:   ${sellerIds.length}`);
    console.log('═══════════════════════════════════════\n');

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
