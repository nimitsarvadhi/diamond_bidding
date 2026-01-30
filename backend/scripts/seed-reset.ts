/**
 * Delete all seeded data and run seed again.
 * Run with: npm run seed:reset
 */
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../.env') });

import sequelize from '../src/config/database';
import '../src/config';
import seed from '../src/database/seed';
import { Result, BidHistory, UserBid, Bid, Diamond, User } from '../src/models';

async function run(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');
    await sequelize.sync({ alter: true });

    console.log('🗑️  Deleting existing data...');
    // Delete in order (child tables first due to foreign keys)
    await Result.destroy({ where: {} });
    await BidHistory.destroy({ where: {} });
    await UserBid.destroy({ where: {} });
    await Bid.destroy({ where: {} });
    await Diamond.destroy({ where: {} });
    await User.destroy({ where: {} });
    console.log('✅ Existing data deleted.\n');

    await seed();
    process.exit(0);
  } catch (error) {
    console.error('Seed reset failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

run();
