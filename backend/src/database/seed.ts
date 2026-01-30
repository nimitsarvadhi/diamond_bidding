import bcrypt from 'bcryptjs';
import { User, Diamond, Bid } from '../models';
import { UserRole } from '../types';
import { BidStatus } from '../types';

const SALT_ROUNDS = 12;

async function seed(): Promise<void> {
  console.log('🌱 Starting database seed...');

  const existingUsers = await User.count();
  if (existingUsers > 0) {
    console.log('⚠️  Database already has data. Skipping seed.');
    return;
  }

  const hashedPassword = await bcrypt.hash('password123', SALT_ROUNDS);

  const users = await User.bulkCreate([
    { name: 'Admin User', email: 'admin@diamond.com', password: hashedPassword, role: UserRole.ADMIN, isActive: true },
    { name: 'John Doe', email: 'john@example.com', password: hashedPassword, role: UserRole.USER, isActive: true },
    { name: 'Jane Smith', email: 'jane@example.com', password: hashedPassword, role: UserRole.USER, isActive: true },
    { name: 'Bob Wilson', email: 'bob@example.com', password: hashedPassword, role: UserRole.USER, isActive: true },
    { name: 'Alice Brown', email: 'alice@example.com', password: hashedPassword, role: UserRole.USER, isActive: true },
  ]);
  console.log(`✅ Created ${users.length} users`);

  const diamonds = await Diamond.bulkCreate([
    { name: 'Blue Star Diamond', basePrice: 50000, carat: 2.5, color: 'D', clarity: 'VS1', cut: 'Round', isActive: true },
    { name: 'Royal Emerald Cut', basePrice: 75000, carat: 3.0, color: 'E', clarity: 'VVS1', cut: 'Emerald', isActive: true },
  ]);
  console.log(`✅ Created ${diamonds.length} diamonds`);

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const lastWeek = new Date(now);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const bids = await Bid.bulkCreate([
    {
      diamondId: diamonds[0].id,
      baseBidPrice: 10000,
      startTime: lastWeek,
      endTime: nextWeek,
      status: BidStatus.ACTIVE,
    },
    {
      diamondId: diamonds[1].id,
      baseBidPrice: 15000,
      startTime: tomorrow,
      endTime: nextWeek,
      status: BidStatus.DRAFT,
    },
  ]);
  console.log(`✅ Created ${bids.length} bids`);

  console.log('\n📋 Seed Data Summary:');
  console.log('   Admin: admin@diamond.com / password123');
  console.log('   Users: john@example.com, jane@example.com, bob@example.com, alice@example.com / password123');
  console.log('   Active Bid: Bid #1 (Blue Star Diamond) - open for bidding');
  console.log('   Draft Bid: Bid #2 (Royal Emerald Cut)');
  console.log('\n✅ Seed completed successfully!');
}

export default seed;
