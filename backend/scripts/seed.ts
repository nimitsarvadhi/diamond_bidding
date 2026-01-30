/**
 * Run with: npx ts-node -r tsconfig-paths/register scripts/seed.ts
 */
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../.env') });

import sequelize from '../src/config/database';

// Load config to ensure dotenv is loaded before models
import '../src/config';
import seed from '../src/database/seed';
import '../src/models';

async function run(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');
    await sequelize.sync({ alter: true });
    await seed();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

run();
